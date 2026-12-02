# Generate Aura Wrapped (`generate-aura-wrapped`)

Scheduled / manual Appwrite Function (Deno) that builds the 2026 **AurAchieve Wrapped** for eligible non-E2EE users, stores the result once in `wrapped_2026` with user-scoped read permissions, and sends an HTML email via Appwrite Messaging (Brevo SMTP).

## Runtime
- **Runtime:** Deno (Appwrite Functions)
- **Entrypoint:** `index.ts`

## Required Environment Variables
- `DATA_DATABASE_ID` (or `APPWRITE_DATABASE_ID`): `682b4f5d001a3ccf8ada`
- `MEMORYLANES_DATABASE_ID`: `6957adb500040b11e5a6`
- `MEMORYLANES_ENCRYPTION_KEY`: AES-256-GCM key used to decrypt non-E2EE Memory Lanes entries
- `VERTEX_AI_PROJECT_ID`: e.g. `utility-root-492715-s4`
- `GOOGLE_SERVICE_ACCOUNT_JSON`: Full JSON string of a Google Cloud service account with `Vertex AI User` (`roles/aiplatform.user`) permission

### Optional Environment Variables
- `VERTEX_AI_MODEL`: Defaults to `gemini-4-carbon` (switch to `gemini-4-neon` if trial quota limits apply)
- `VERTEX_AI_LOCATION`: Defaults to `us-central1` (regional endpoint for data residency)
- `WRAPPED_APP_URL`: Defaults to `https://wrap.aurachieve.com`
- `WRAPPED_COLLECTION_ID`: Defaults to `wrapped_2026` (auto-created with `documentSecurity: true` on first run)
- `PROFILES_COLLECTION_ID`: Defaults to `682b517c00313d768786`
- `HABIT_COLLECTION_ID`: Defaults to `68a1c7e0000154c39c82`
- `MEMORYLANES_LEGACY_TABLE_PREFIX`: Defaults to `user_`

### Appwrite Runtime Auth
Uses Appwrite's injected runtime variables automatically (`APPWRITE_FUNCTION_API_ENDPOINT`, `APPWRITE_FUNCTION_PROJECT_ID`, `APPWRITE_FUNCTION_API_KEY`) with local fallback to `APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, `APPWRITE_API_KEY`.

## Manual Trigger Payload (Optional)
- Process all eligible users: `{}` (or empty body)
- Test a single user without writing/sending email: `{"userId": "<userId>", "dryRun": true}`
- Generate for a single user: `{"userId": "<userId>"}`
