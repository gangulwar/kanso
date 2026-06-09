package com.gangulwar.repository

import com.gangulwar.models.Plan
import java.util.concurrent.ConcurrentHashMap

class InMemoryPlanRepository : PlanRepository {

    private val plans = ConcurrentHashMap<String, Plan>()
    private val owners = ConcurrentHashMap<String, String>()
    private val users = ConcurrentHashMap<String, UserRecord>()

    override fun savePlan(ownerId: String, plan: Plan) {
        plans[plan.id] = plan
        owners[ownerId] = plan.id
    }

    override fun getPlan(planId: String): Plan? = plans[planId]

    override fun getActivePlan(ownerId: String): Plan? = owners[ownerId]?.let { plans[it] }

    override fun updatePlan(plan: Plan) {
        plans[plan.id] = plan
    }

    override fun getUser(deviceId: String): UserRecord =
        users.getOrPut(deviceId) { UserRecord(deviceId) }

    override fun saveUser(user: UserRecord) {
        users[user.deviceId] = user
    }
}
