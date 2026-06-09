package com.gangulwar.service

import com.gangulwar.data.PlanTemplates
import com.gangulwar.models.*
import com.gangulwar.repository.PlanRepository
import java.time.LocalDate
import java.time.ZoneOffset
import java.util.UUID

class NotFoundException(message: String) : Exception(message)

class PlanService(private val repo: PlanRepository) {

    fun createPlan(ownerId: String, req: CreatePlanRequest): Plan {
        val template = PlanTemplates.forHobby(req.hobby)
        val plan = Plan(
            id = "plan-${UUID.randomUUID()}",
            hobby = template.hobby,
            goal = req.goal,
            milestone = template.milestone,
            skills = template.skills.take(6).mapIndexed { i, seed -> PlanTemplates.seedToSkill(seed, i) },
            achievements = template.achievements,
        )
        repo.savePlan(ownerId, plan)
        return plan
    }

    fun getPlan(planId: String): Plan =
        repo.getPlan(planId) ?: throw NotFoundException("plan $planId not found")

    fun getActivePlan(ownerId: String): Plan =
        repo.getActivePlan(ownerId) ?: throw NotFoundException("no active plan for this device")

    fun masterSkill(ownerId: String, planId: String, skillId: String): ProgressResponse {
        val plan = getPlan(planId)
        requireSkill(plan, skillId)

        val skills = normalize(
            plan.skills.map { if (it.id == skillId) it.copy(status = SkillStatus.COMPLETED) else it }
        )
        val updated = plan.copy(skills = skills)
        repo.updatePlan(updated)

        val user = repo.getUser(ownerId)
        val today = LocalDate.now(ZoneOffset.UTC).toEpochDay()
        val bumped = if (user.lastMasteredDay == today) user
        else user.copy(streak = user.streak + 1, lastMasteredDay = today)
        repo.saveUser(bumped)

        val completed = skills.count { it.status == SkillStatus.COMPLETED }
        val unlocked = updated.achievements.firstOrNull { it.threshold == completed }

        return ProgressResponse(plan = updated, streak = bumped.streak, unlockedAchievement = unlocked)
    }

    fun skipSkill(ownerId: String, planId: String, skillId: String): ProgressResponse {
        val plan = getPlan(planId)
        requireSkill(plan, skillId)

        val skills = normalize(
            plan.skills.map { if (it.id == skillId) it.copy(status = SkillStatus.SKIPPED) else it }
        )
        val updated = plan.copy(skills = skills)
        repo.updatePlan(updated)
        return ProgressResponse(plan = updated, streak = repo.getUser(ownerId).streak)
    }

    fun adaptSkill(planId: String, skillId: String, action: AdaptAction): AdaptResponse {
        val plan = getPlan(planId)
        val skill = requireSkill(plan, skillId)
        val goal = plan.goal.lowercase().trimEnd('.')

        return when (action) {
            AdaptAction.SKIP -> AdaptResponse(
                skill = null,
                message = "No problem — we'll park “${skill.title}” for later. Your path continues without losing momentum.",
            )

            AdaptAction.EASIER -> {
                val easier = skill.copy(
                    title = "${skill.title} — Step by Step",
                    why = "Same skill, broken into smaller wins so each session feels doable.",
                    minutes = maxOf(5, (skill.minutes * 0.6).toInt()),
                    difficulty = Difficulty.EASY,
                )
                AdaptResponse(
                    skill = easier,
                    message = "Since your goal is “$goal”, we broke this into smaller steps. Slower is fine — quitting is the only failure mode.",
                )
            }

            AdaptAction.REPLACE -> {
                val template = PlanTemplates.forHobby(plan.hobby)
                val usedTitles = plan.skills.map { it.title }.toSet()
                val spare = template.spares.firstOrNull { it.title !in usedTitles } ?: template.spares.first()
                val replacement = PlanTemplates.seedToSkill(spare, plan.skills.size)
                    .copy(id = skill.id, status = skill.status)
                AdaptResponse(
                    skill = replacement,
                    message = "Since your goal is “$goal”, we replaced this with an easier technique that gets you the same result.",
                )
            }
        }
    }

    fun applyAdaptation(ownerId: String, planId: String, skillId: String, adapted: Skill?): Plan {
        if (adapted == null) return skipSkill(ownerId, planId, skillId).plan

        val plan = getPlan(planId)
        requireSkill(plan, skillId)
        val updated = plan.copy(skills = plan.skills.map { if (it.id == skillId) adapted else it })
        repo.updatePlan(updated)
        return updated
    }

    fun suggestSkills(planId: String): List<Skill> {
        val plan = getPlan(planId)
        val template = PlanTemplates.forHobby(plan.hobby)
        val usedTitles = plan.skills.map { it.title }.toSet()
        return (template.skills.drop(6) + template.spares)
            .filter { it.title !in usedTitles }
            .take(3)
            .mapIndexed { i, seed -> PlanTemplates.seedToSkill(seed, plan.skills.size + i) }
    }

    fun addSkill(planId: String, skill: Skill): Plan {
        val plan = getPlan(planId)
        val updated = plan.copy(
            skills = normalize(plan.skills + skill.copy(status = SkillStatus.UPCOMING))
        )
        repo.updatePlan(updated)
        return updated
    }

    private fun normalize(skills: List<Skill>): List<Skill> {
        var currentAssigned = false
        return skills.map { skill ->
            when {
                skill.status == SkillStatus.COMPLETED || skill.status == SkillStatus.SKIPPED -> skill
                !currentAssigned -> {
                    currentAssigned = true
                    skill.copy(status = SkillStatus.CURRENT)
                }
                else -> skill.copy(status = SkillStatus.UPCOMING)
            }
        }
    }

    private fun requireSkill(plan: Plan, skillId: String): Skill =
        plan.skills.firstOrNull { it.id == skillId }
            ?: throw NotFoundException("skill $skillId not found in plan ${plan.id}")
}
