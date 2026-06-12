package com.gangulwar.session

import com.gangulwar.models.ErrorResponse
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.plugins.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Base64
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec
import kotlinx.serialization.Serializable

@Serializable
data class SessionResponse(val token: String, val expiresAt: Long)

object SessionTokens {

    private const val TTL_SECONDS = 24 * 60 * 60L

    private val secret: ByteArray =
        System.getenv("SESSION_SECRET")?.takeIf { it.isNotBlank() }?.toByteArray()
            ?: SecureRandom().generateSeed(32)

    private val b64 = Base64.getUrlEncoder().withoutPadding()

    fun issue(deviceId: String): SessionResponse {
        val expiresAt = nowSeconds() + TTL_SECONDS
        val payload = "${b64.encodeToString(deviceId.toByteArray())}.$expiresAt"
        return SessionResponse(token = "$payload.${sign(payload)}", expiresAt = expiresAt)
    }

    fun verify(token: String, deviceId: String): Boolean {
        val parts = token.split(".")
        if (parts.size != 3) return false
        val (device, expiry, signature) = parts
        val expected = sign("$device.$expiry")
        if (!MessageDigest.isEqual(expected.toByteArray(), signature.toByteArray())) return false
        if (device != b64.encodeToString(deviceId.toByteArray())) return false
        return nowSeconds() < (expiry.toLongOrNull() ?: return false)
    }

    private fun sign(payload: String): String {
        val mac = Mac.getInstance("HmacSHA256")
        mac.init(SecretKeySpec(secret, "HmacSHA256"))
        return b64.encodeToString(mac.doFinal(payload.toByteArray()))
    }

    private fun nowSeconds() = System.currentTimeMillis() / 1000
}

val SessionPlugin = createApplicationPlugin("Session") {
    onCall { call ->
        val path = call.request.local.uri
        if (path.startsWith("/health") || path.startsWith("/session")) return@onCall

        val deviceId = call.request.headers["X-Device-Id"]
        val token = call.request.headers["X-Session-Token"]
        if (deviceId.isNullOrBlank() || token.isNullOrBlank() || !SessionTokens.verify(token, deviceId)) {
            call.respond(HttpStatusCode.Unauthorized, ErrorResponse("invalid or missing session token"))
        }
    }
}

fun Application.configureSession() {
    install(SessionPlugin)
    routing {
        post("/session") {
            val deviceId = call.request.headers["X-Device-Id"]?.takeIf { it.isNotBlank() }
                ?: throw BadRequestException("missing X-Device-Id header")
            call.respond(SessionTokens.issue(deviceId))
        }
    }
}
