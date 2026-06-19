package com.gangulwar.service

import com.gangulwar.models.Skill
import java.io.File
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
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

object ContentGenerator {

    private val log = LoggerFactory.getLogger(ContentGenerator::class.java)
    private val http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build()
    private val json = Json { ignoreUnknownKeys = true }
    private val model = System.getenv("GEMINI_MODEL")?.takeIf { it.isNotBlank() } ?: "gemini-2.5-flash"
    private val scope = CoroutineScope(Dispatchers.IO)

    private val apiKey: String? =
        System.getenv("GEMINI_API_KEY")?.takeIf { it.isNotBlank() }
            ?: File(".env").takeIf { it.exists() }?.readLines()
                ?.firstOrNull { it.startsWith("GEMINI_API_KEY=") }
                ?.substringAfter("=")?.trim()?.takeIf { it.isNotBlank() }

    fun generateAsync(planId: String, hobby: String, goal: String, level: String, skills: List<Skill>) {
        scope.launch {
            try {
                val contentMap = generate(hobby, goal, level, skills)
                contentMap.forEach { (skillId, content) ->
                    ContentStore.put(planId, skillId, content)
                }
                log.info("content generation complete for plan $planId (${contentMap.size} skills)")
            } catch (e: Exception) {
                log.warn("background content generation failed for plan $planId: ${e.message}")
            }
        }
    }

    private fun generate(hobby: String, goal: String, level: String, skills: List<Skill>): Map<String, String> {
        val key = apiKey ?: run {
            log.warn("content generation: GEMINI_API_KEY not set, skipping")
            return emptyMap()
        }

        val skillList = skills.joinToString("\n") { "- [${it.id}] ${it.title}: ${it.why}" }

        val prompt = """
            You are a friendly, practical coach for someone learning $hobby.
            Their level: $level.
            Their goal: $goal.

            For each skill below, write a short, practical guide (150–250 words) that:
            - Explains exactly how to do or practice this skill step by step
            - Is written directly to the learner (use "you")
            - Mentions concrete actions, not vague advice
            - Is tailored to their goal ("$goal") and level ("$level")

            Formatting rules (strictly follow):
            - Use "• " to start each bullet point (one action or tip per bullet)
            - Wrap key terms or important phrases in **double asterisks** like **this**
            - Group bullets under a short intro sentence when helpful
            - No markdown headers (#), no dashes for bullets, no extra blank lines between bullets
            - Separate distinct sections with a single blank line

            Skills:
            $skillList

            Reply with ONLY a JSON object where each key is the skill ID and the value is the guide text string.
            Example: {"skill-0-foo": "Guide text here...", "skill-1-bar": "Guide text here..."}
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
            .timeout(Duration.ofSeconds(30))
            .POST(HttpRequest.BodyPublishers.ofString(body.toString()))
            .build()

        val response = http.send(request, HttpResponse.BodyHandlers.ofString())
        if (response.statusCode() != 200) {
            log.warn("content generation: gemini returned ${response.statusCode()}: ${response.body().take(300)}")
            return emptyMap()
        }

        val text = json.parseToJsonElement(response.body()).jsonObject["candidates"]!!
            .jsonArray[0].jsonObject["content"]!!
            .jsonObject["parts"]!!.jsonArray[0].jsonObject["text"]!!.jsonPrimitive.content

        val parsed = json.parseToJsonElement(text).jsonObject
        return parsed.entries.associate { (k, v) -> k to v.jsonPrimitive.content }
    }
}
