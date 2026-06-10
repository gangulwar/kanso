package com.gangulwar.firebase

import com.auth0.jwk.JwkProviderBuilder
import com.auth0.jwt.JWT
import com.auth0.jwt.algorithms.Algorithm
import com.gangulwar.models.ErrorResponse
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.response.*
import java.net.URI
import java.security.interfaces.RSAPublicKey
import java.util.concurrent.TimeUnit

object AppCheckVerifier {

    private const val JWKS_URL = "https://firebaseappcheck.googleapis.com/v1/jwks"
    private const val ISSUER_BASE = "https://firebaseappcheck.googleapis.com"

    private val jwkProvider = JwkProviderBuilder(URI(JWKS_URL).toURL())
        .cached(10, 24, TimeUnit.HOURS)
        .rateLimited(10, 1, TimeUnit.MINUTES)
        .build()

    fun verify(token: String, projectNumber: String) {
        val decoded = JWT.decode(token)
        val jwk = jwkProvider.get(decoded.keyId)
        val algorithm = Algorithm.RSA256(jwk.publicKey as RSAPublicKey, null)
        JWT.require(algorithm)
            .withIssuer("$ISSUER_BASE/$projectNumber")
            .withAudience("projects/$projectNumber")
            .build()
            .verify(token)
    }
}

val AppCheckPlugin = createApplicationPlugin("AppCheck") {
    val enforced = System.getenv("APP_CHECK_ENFORCED") == "true"
    val projectNumber = System.getenv("FIREBASE_PROJECT_NUMBER")

    onCall { call ->
        if (!enforced) return@onCall
        if (call.request.local.uri.startsWith("/health")) return@onCall

        if (projectNumber.isNullOrBlank()) {
            call.respond(HttpStatusCode.ServiceUnavailable, ErrorResponse("app check enforced but FIREBASE_PROJECT_NUMBER not set"))
            return@onCall
        }

        val token = call.request.headers["X-Firebase-AppCheck"]
        if (token == null) {
            call.respond(HttpStatusCode.Unauthorized, ErrorResponse("missing app check token"))
            return@onCall
        }

        try {
            AppCheckVerifier.verify(token, projectNumber)
        } catch (e: Exception) {
            call.application.log.warn("app check verification failed: ${e.message}")
            call.respond(HttpStatusCode.Unauthorized, ErrorResponse("invalid app check token"))
        }
    }
}

fun Application.configureAppCheck() {
    install(AppCheckPlugin)
}
