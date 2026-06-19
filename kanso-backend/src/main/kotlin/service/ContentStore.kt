package com.gangulwar.service

import java.util.concurrent.ConcurrentHashMap

object ContentStore {

    private val store = ConcurrentHashMap<String, ConcurrentHashMap<String, String>>()

    fun put(planId: String, skillId: String, content: String) {
        store.getOrPut(planId) { ConcurrentHashMap() }[skillId] = content
    }

    fun get(planId: String, skillId: String): String? =
        store[planId]?.get(skillId)

    fun isReady(planId: String, skillId: String): Boolean =
        store[planId]?.containsKey(skillId) == true
}
