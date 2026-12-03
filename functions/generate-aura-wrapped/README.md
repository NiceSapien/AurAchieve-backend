# Generate Aura Wrapped (`generate-aura-wrapped`)

Scheduled / manual Appwrite Function (Node.js 26, zero dependencies) that builds the 2026 **AurAchieve Wrapped** for eligible non-E2EE users, stores the result once in `wrapped_2026` with user-scoped read permissions, and sends an HTML email via Appwrite Messaging (Brevo SMTP).

## Runtime Settings (Appwrite Console)
- **Runtime:** Node.js 26 (or Node.js 22+)
- **Root Directory:** `functions/generate-aura-wrapped`
- **Entrypoint:** `index.js`
- **Build Command:** `npm install`

## Required Environment Variables
- `DATA_DATABASE_ID` (or `APPWRITE_DATABASE_ID`): `682b4f5d001a3ccf8ada`
- `MEMORYLANES_DATABASE_ID`: `6957adb500040b11e5a6`
- `MEMORYLANES_ENCRYPTION_KEY`: AES-256-GCM key used to decrypt non-E2EE Memory Lanes entries
- `VERTEX_AI_PROJECT_ID`: e.g. `utility-root-492715-s4`
- `GOOGLE_SERVICE_ACCOUNT_JSON`: Full JSON string of a Google Cloud service account with `Vertex AI User` (`roles/aiplatform.user`) permission

### Optional Environment Variables
- `VERTEX_AI_MODEL`: Defaults to `gemini-4-carbon` (switch to `gemini-4-neon` if trial quota limits apply)
- `VERTEX_AI_LOCATION`: Defaults to `us` (Gemini 4 models use `us`, `eu`, or `global`, not `us-central1`)
- `WRAPPED_APP_URL`: Defaults to `https://wrap.aurachieve.com`
- `WRAPPED_COLLECTION_ID`: Defaults to `wrapped_2026` (auto-created with `documentSecurity: true` on first run)
- `PROFILES_COLLECTION_ID`: Defaults to `682b517c00313d768786`
- `HABIT_COLLECTION_ID`: Defaults to `68a1c7e0000154c39c82`
- `MEMORYLANES_LEGACY_TABLE_PREFIX`: Defaults to `user_`
- `TESTMODE`: When `"true"`, restricts execution strictly to `TEST_USER_ID` (`688b9ad9d8897babe26a`). When `"false"` or unset, analyzes all eligible users.
- `TEST_USER_ID`: Defaults to `688b9ad9d8897babe26a`

### Appwrite Runtime Auth
Enable `databases.read`, `databases.write`, `collections.read`, `collections.write`, `documents.read`, `documents.write`, and `messages.write` in Function **Settings → Scopes** so Appwrite injects `APPWRITE_FUNCTION_API_ENDPOINT`, `APPWRITE_FUNCTION_PROJECT_ID`, and `APPWRITE_FUNCTION_API_KEY`.
