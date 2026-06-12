package com.gangulwar.models

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class CreatePlanRequest(
    val hobby: String,
    val level: String,
    val goal: String,
    val time: String,
)

@Serializable
enum class AdaptAction {
    @SerialName("easier") EASIER,
    @SerialName("replace") REPLACE,
    @SerialName("skip") SKIP,
}

@Serializable
data class AdaptRequest(
    val planId: String,
    val skillId: String,
    val action: AdaptAction,
)

@Serializable
data class AdaptResponse(
    val skill: Skill?,
    val message: String,
)

@Serializable
data class ProgressResponse(
    val plan: Plan,
    val streak: Int,
    val unlockedAchievement: Achievement? = null,
)

@Serializable
data class HobbyCheckRequest(
    val hobby: String,
)

@Serializable
data class HobbyCheckResponse(
    val valid: Boolean,
    val reason: String? = null,
    val goalQuestion: String? = null,
    val goalChips: List<String>? = null,
)

@Serializable
data class ErrorResponse(
    val error: String,
)
