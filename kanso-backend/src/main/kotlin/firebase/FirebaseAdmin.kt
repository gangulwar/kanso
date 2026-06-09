package com.gangulwar.firebase

import com.google.auth.oauth2.GoogleCredentials
import com.google.cloud.firestore.Firestore
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.cloud.FirestoreClient
import io.ktor.server.application.*
import java.io.File
import java.io.FileInputStream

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
            log.warn("No Firebase credentials found — running without Firestore. Set GOOGLE_APPLICATION_CREDENTIALS or drop service-account.json in the project root.")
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
