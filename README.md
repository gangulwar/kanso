# Kanso (簡素)

Kanso is a mobile learning app that helps users get good enough at a hobby without information overload. Instead of long courses or endless tutorials, it generates a focused path of essential skills based on the user's goal.

## Philosophy

Kanso is built around simplicity. The goal is to reduce friction in learning and help users make progress without feeling overwhelmed. That thinking also shapes the product experience: users can start without signup, explore the product first, and see value before any long-term account layer is introduced.

## Product Summary

- Users can start without signup.
- The app generates a structured learning plan for a selected hobby.
- Skill details are generated in the background so the user can start exploring immediately.
- Users can complete, skip, or adapt skills as they progress.

## Technical Summary

- Frontend: React Native + TypeScript
- Backend: Kotlin + Ktor
- Persistence: Firestore
- AI support: Gemini for validation and content generation
- Session model: persistent device ID + signed session token

## Product Flow

1. User opens the app without login.
2. The app creates a device-bound session.
3. The user selects a hobby and goal.
4. The backend returns a learning plan.
5. Detailed skill content is generated asynchronously.

## Monorepo Structure

```text
kanso/
├── kanso/           # React Native app
├── kanso-backend/   # Kotlin Ktor backend
├── setup.sh         # Local setup script
└── README.md
```

## Local Setup

```bash
chmod +x setup.sh
./setup.sh
```

The setup script checks required tools, configures the backend environment, starts the backend and Metro server, and deploys the app to a connected Android device or emulator.

For backend API details, see [kanso-backend/README.md](./kanso-backend/README.md).
