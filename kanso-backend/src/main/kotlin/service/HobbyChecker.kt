package com.gangulwar.service

import com.gangulwar.models.HobbyCheckResponse
import java.io.File
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.add
import kotlinx.serialization.json.buildJsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put
import org.slf4j.LoggerFactory

object HobbyChecker {

    private val log = LoggerFactory.getLogger(HobbyChecker::class.java)
    private val http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build()
    private val json = Json { ignoreUnknownKeys = true }
    private val model = System.getenv("GEMINI_MODEL")?.takeIf { it.isNotBlank() } ?: "gemini-2.5-flash"

    private val apiKey: String? =
        System.getenv("GEMINI_API_KEY")?.takeIf { it.isNotBlank() }
            ?: File(".env").takeIf { it.exists() }?.readLines()
                ?.firstOrNull { it.startsWith("GEMINI_API_KEY=") }
                ?.substringAfter("=")?.trim()?.takeIf { it.isNotBlank() }

    private val accept = HobbyCheckResponse(valid = true)

    fun check(hobby: String): HobbyCheckResponse {
        val key = apiKey ?: run {
            log.warn("hobby check: GEMINI_API_KEY not set, accepting '$hobby'")
            return accept
        }

        return try {
            val prompt = """
                Is "$hobby" a real hobby or skill a person can learn and practice?
                Gibberish, random characters, or things nobody can practice are invalid.
                Reply with only JSON:
                {"valid": true|false,
                 "reason": "<one short friendly sentence, only when invalid>",
                 "goalQuestion": "<only when valid: one warm, casual question asking what 'good enough' at $hobby would look like for them — a coach speaking, under 20 words>",
                 "goalChips": ["<only when valid: 3 modest, casual goals for $hobby, each under 5 words>"]}
            """.trimIndent()

            val body = buildJsonObject {
                put("contents", buildJsonArray {
                    add(buildJsonObject {
                        put("parts", buildJsonArray { add(buildJsonObject { put("text", prompt) }) })
                    })
                })
                put("generationConfig", buildJsonObject { put("responseMimeType", "application/json") })
            }

            val request = HttpRequest.newBuilder()
                .uri(URI("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent"))
                .header("X-goog-api-key", key)
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(15))
                .POST(HttpRequest.BodyPublishers.ofString(body.toString()))
                .build()

            val response = http.send(request, HttpResponse.BodyHandlers.ofString())
            if (response.statusCode() != 200) {
                log.warn("hobby check: gemini returned ${response.statusCode()}: ${response.body().take(300)}")
                return accept
            }

            val text = json.parseToJsonElement(response.body()).jsonObject["candidates"]!!
                .jsonArray[0].jsonObject["content"]!!
                .jsonObject["parts"]!!.jsonArray[0].jsonObject["text"]!!.jsonPrimitive.content
            val verdict = json.parseToJsonElement(text).jsonObject
            HobbyCheckResponse(
                valid = verdict["valid"]?.jsonPrimitive?.content?.toBooleanStrictOrNull() ?: true,
                reason = verdict["reason"]?.jsonPrimitive?.content,
                goalQuestion = verdict["goalQuestion"]?.jsonPrimitive?.content,
                goalChips = runCatching {
                    verdict["goalChips"]?.jsonArray?.map { it.jsonPrimitive.content }?.take(3)
                }.getOrNull(),
            )
        } catch (e: Exception) {
            log.warn("hobby check failed, accepting '$hobby': ${e.message}")
            accept
        }
    }
}
