package com.gangulwar.firebase

import com.google.auth.oauth2.GoogleCredentials
import com.google.cloud.firestore.Firestore
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.cloud.FirestoreClient
import io.ktor.server.application.*
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileInputStream
import java.util.Base64

object FirebaseAdmin {

    var firestore: Firestore? = null
        private set

    val isAvailable: Boolean get() = firestore != null

    fun init(log: org.slf4j.Logger) {
        if (FirebaseApp.getApps().isNotEmpty()) {
            firestore = FirestoreClient.getFirestore()
            return
        }

        val credentials = resolveCredentials()
        if (credentials == null) {
            log.warn("No Firebase credentials found — running without Firestore. Set FIREBASE_SERVICE_ACCOUNT (json), GOOGLE_APPLICATION_CREDENTIALS (path), or drop service-account.json in the project root.")
            return
        }

        val options = FirebaseOptions.builder()
            .setCredentials(credentials)
            .build()
        FirebaseApp.initializeApp(options)
        firestore = FirestoreClient.getFirestore()
        log.info("Firebase Admin initialized, Firestore ready")
    }

    private fun resolveCredentials(): GoogleCredentials? {
        System.getenv("FIREBASE_SERVICE_ACCOUNT")?.takeIf { it.isNotBlank() }?.let { value ->
            val json = if (value.trimStart().startsWith("{")) value
            else String(Base64.getDecoder().decode(value.trim()))
            return GoogleCredentials.fromStream(ByteArrayInputStream(json.toByteArray()))
        }
        System.getenv("GOOGLE_APPLICATION_CREDENTIALS")?.let { path ->
            File(path).takeIf { it.exists() }?.let {
                return GoogleCredentials.fromStream(FileInputStream(it))
            }
        }
        File("service-account.json").takeIf { it.exists() }?.let {
            return GoogleCredentials.fromStream(FileInputStream(it))
        }
        return null
    }
}

fun Application.configureFirebase() {
    FirebaseAdmin.init(log)
}
