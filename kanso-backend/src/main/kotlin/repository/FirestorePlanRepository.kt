package com.gangulwar.repository

import com.gangulwar.models.Plan
import com.google.cloud.firestore.Firestore
import kotlinx.serialization.json.Json

class FirestorePlanRepository(private val db: Firestore) : PlanRepository {

    private val json = Json { ignoreUnknownKeys = true }

    override fun savePlan(ownerId: String, plan: Plan) {
        db.collection(PLANS).document(plan.id).set(
            mapOf(
                "ownerId" to ownerId,
                "hobby" to plan.hobby,
                "createdAt" to System.currentTimeMillis(),
                "payload" to json.encodeToString(Plan.serializer(), plan),
            )
        ).get()
        db.collection(USERS).document(ownerId)
            .set(mapOf("activePlanId" to plan.id), com.google.cloud.firestore.SetOptions.merge())
            .get()
    }

    override fun getPlan(planId: String): Plan? {
        val doc = db.collection(PLANS).document(planId).get().get()
        val payload = doc.getString("payload") ?: return null
        return json.decodeFromString(Plan.serializer(), payload)
    }

    override fun getActivePlan(ownerId: String): Plan? {
        val user = db.collection(USERS).document(ownerId).get().get()
        val planId = user.getString("activePlanId") ?: return null
        return getPlan(planId)
    }

    override fun updatePlan(plan: Plan) {
        db.collection(PLANS).document(plan.id)
            .update("payload", json.encodeToString(Plan.serializer(), plan))
            .get()
    }

    override fun getUser(deviceId: String): UserRecord {
        val doc = db.collection(USERS).document(deviceId).get().get()
        if (!doc.exists()) return UserRecord(deviceId)
        return UserRecord(
            deviceId = deviceId,
            streak = (doc.getLong("streak") ?: 0L).toInt(),
            lastMasteredDay = doc.getLong("lastMasteredDay"),
        )
    }

    override fun saveUser(user: UserRecord) {
        db.collection(USERS).document(user.deviceId).set(
            mapOf(
                "streak" to user.streak,
                "lastMasteredDay" to user.lastMasteredDay,
            ),
            com.google.cloud.firestore.SetOptions.merge(),
        ).get()
    }

    private companion object {
        const val PLANS = "plans"
        const val USERS = "users"
    }
}
