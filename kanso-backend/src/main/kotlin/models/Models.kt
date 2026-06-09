package com.gangulwar.models

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
enum class Difficulty {
    @SerialName("easy") EASY,
    @SerialName("medium") MEDIUM,
    @SerialName("hard") HARD,
}

@Serializable
enum class SkillStatus {
    @SerialName("upcoming") UPCOMING,
    @SerialName("current") CURRENT,
    @SerialName("completed") COMPLETED,
    @SerialName("skipped") SKIPPED,
}

@Serializable
enum class ResourceKind {
    @SerialName("video") VIDEO,
    @SerialName("guide") GUIDE,
}

@Serializable
data class Resource(
    val id: String,
    val kind: ResourceKind,
    val title: String,
    val duration: String,
)

@Serializable
data class Skill(
    val id: String,
    val title: String,
    val why: String,
    val minutes: Int,
    val difficulty: Difficulty,
    val status: SkillStatus,
    val resources: List<Resource>,
    val unlocks: String,
)

@Serializable
data class Achievement(
    val id: String,
    val title: String,
    val description: String,
    val threshold: Int,
)

@Serializable
data class Plan(
    val id: String,
    val hobby: String,
    val goal: String,
    val milestone: String,
    val skills: List<Skill>,
    val achievements: List<Achievement>,
)
