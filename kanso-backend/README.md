# kanso-backend

Ktor backend for **Kanso** — an AI companion that builds a small, personalized path of 5–8 skills to get you "good enough" at a hobby without learning everything.

## Stack

- **Ktor 3.5** (Netty) + Kotlin 2.3, JVM 21
- **Firebase Admin SDK** — Firestore for storage
- **Firebase App Check** — Play Integrity attestation, verified as JWTs against Firebase JWKS
- kotlinx.serialization for the JSON contract (mirrors the app's TypeScript types)

## Architecture

```
src/main/kotlin/
├── models/       # API contract: Plan, Skill, Achievement, DTOs
├── data/         # Curated plan templates + generic fallback
├── repository/   # PlanRepository — Firestore impl + in-memory dev fallback
├── service/      # PlanService — generation, progression, streaks, adaptation
├── firebase/     # Admin SDK bootstrap, App Check verification plugin
└── Routing.kt    # HTTP surface + error handling
```

Identity is anonymous by design: every request carries an `X-Device-Id` header — a full user without a login wall. Login is deferred until there's progress worth saving.

## API

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/health` | Liveness + Firestore status |
| POST | `/plans` | Generate a personalized plan from onboarding answers |
| GET | `/plans/{id}` | Fetch a plan |
| GET | `/me/plan` | Active plan for this device |
| POST | `/plans/skills/master` | Complete a skill → streak, achievements |
| POST | `/plans/skills/skip` | Skip a skill |
| POST | `/plans/skills/adapt` | Preview an adaptation (easier / replace / skip) |
| POST | `/plans/skills/adapt/apply` | Apply it (recomputed server-side) |
| GET | `/plans/{id}/suggestions` | Skills the planner trimmed, for extending the path |
| POST | `/plans/skills` | Add a suggested skill to the path |

Skill POSTs identify the target via `planId` / `skillId` in the JSON body instead of URL params.

Headers: `X-Device-Id` (required), `X-Firebase-AppCheck` (when enforcement is on).

## Running

```bash
./gradlew run        # http://localhost:8080
./gradlew test
```

App Check enforcement (off by default so local dev works without a device):

```bash
APP_CHECK_ENFORCED=true \
FIREBASE_PROJECT_NUMBER=<project number from Firebase console> \
./gradlew run
```

Tokens are verified as JWTs against Firebase's public JWKS (issuer + audience bound to the project number). `/health` stays open for probes.

Without Firebase credentials the server runs on an in-memory store (`/health` reports `"firestore": false`) — full API works for local development.

## Configuration

| Env var | Purpose |
|---------|---------|
| `FIREBASE_SERVICE_ACCOUNT` | The service-account JSON itself — raw or base64-encoded. Preferred for deploys. |
| `GOOGLE_APPLICATION_CREDENTIALS` | Path to the Firebase service-account JSON (or drop `service-account.json` in the project root — gitignored) |
| `APP_CHECK_ENFORCED` | `true` to require valid App Check tokens on every route |
| `FIREBASE_PROJECT_NUMBER` | Project number for App Check issuer/audience validation |

## Roadmap

- LLM-powered plan generation for any hobby (templates become the fallback)
- Server-side resource curation
- Deferred social login once there's a streak worth protecting
