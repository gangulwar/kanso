package com.gangulwar

import com.gangulwar.firebase.FirebaseAdmin
import com.gangulwar.models.*
import com.gangulwar.repository.FirestorePlanRepository
import com.gangulwar.repository.InMemoryPlanRepository
import com.gangulwar.service.NotFoundException
import com.gangulwar.service.PlanService
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.plugins.*
import io.ktor.server.plugins.statuspages.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException

@Serializable
data class HealthResponse(val status: String, val firestore: Boolean)

@Serializable
data class AddSkillRequest(val skillId: String)

@Serializable
data class ApplyAdaptRequest(val action: AdaptAction)

private fun ApplicationCall.deviceId(): String =
    request.headers["X-Device-Id"]?.takeIf { it.isNotBlank() }
        ?: throw BadRequestException("missing X-Device-Id header")

fun Application.configureRouting() {
    val repo = FirebaseAdmin.firestore
        ?.let { FirestorePlanRepository(it) }
        ?: InMemoryPlanRepository()
    val service = PlanService(repo)

    install(StatusPages) {
        exception<NotFoundException> { call, e ->
            call.respond(HttpStatusCode.NotFound, ErrorResponse(e.message ?: "not found"))
        }
        exception<BadRequestException> { call, e ->
            call.respond(HttpStatusCode.BadRequest, ErrorResponse(e.message ?: "bad request"))
        }
        exception<SerializationException> { call, e ->
            call.respond(HttpStatusCode.BadRequest, ErrorResponse("invalid body: ${e.message}"))
        }
        exception<Throwable> { call, e ->
            call.application.log.error("unhandled", e)
            call.respond(HttpStatusCode.InternalServerError, ErrorResponse("internal error"))
        }
    }

    routing {
        get("/health") {
            call.respond(HealthResponse(status = "ok", firestore = FirebaseAdmin.isAvailable))
        }

        get("/me/plan") {
            call.respond(service.getActivePlan(call.deviceId()))
        }

        route("/plans") {
            post {
                val req = call.receive<CreatePlanRequest>()
                val plan = service.createPlan(call.deviceId(), req)
                call.respond(HttpStatusCode.Created, plan)
            }

            get("/{id}") {
                call.respond(service.getPlan(call.planId()))
            }

            get("/{id}/suggestions") {
                call.respond(service.suggestSkills(call.planId()))
            }

            post("/{id}/skills") {
                val req = call.receive<AddSkillRequest>()
                val suggestion = service.suggestSkills(call.planId())
                    .firstOrNull { it.id == req.skillId }
                    ?: throw NotFoundException("suggestion ${req.skillId} not found")
                call.respond(service.addSkill(call.planId(), suggestion))
            }

            post("/{id}/skills/{skillId}/master") {
                call.respond(service.masterSkill(call.deviceId(), call.planId(), call.skillId()))
            }

            post("/{id}/skills/{skillId}/skip") {
                call.respond(service.skipSkill(call.deviceId(), call.planId(), call.skillId()))
            }

            post("/{id}/skills/{skillId}/adapt") {
                val req = call.receive<AdaptRequest>()
                call.respond(service.adaptSkill(call.planId(), call.skillId(), req.action))
            }

            post("/{id}/skills/{skillId}/adapt/apply") {
                val req = call.receive<ApplyAdaptRequest>()
                val adapted = service.adaptSkill(call.planId(), call.skillId(), req.action)
                call.respond(service.applyAdaptation(call.deviceId(), call.planId(), call.skillId(), adapted.skill))
            }
        }
    }
}

private fun ApplicationCall.planId(): String =
    parameters["id"] ?: throw BadRequestException("missing plan id")

private fun ApplicationCall.skillId(): String =
    parameters["skillId"] ?: throw BadRequestException("missing skill id")
