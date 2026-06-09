package com.gangulwar.repository

import com.gangulwar.models.Plan

data class UserRecord(
    val deviceId: String,
    val streak: Int = 0,
    val lastMasteredDay: Long? = null,
)

interface PlanRepository {
    fun savePlan(ownerId: String, plan: Plan)
    fun getPlan(planId: String): Plan?
    fun getActivePlan(ownerId: String): Plan?
    fun updatePlan(plan: Plan)
    fun getUser(deviceId: String): UserRecord
    fun saveUser(user: UserRecord)
}
