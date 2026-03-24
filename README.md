# ordify-zapier

Zapier CLI integration for Ordify APIs.

## Implemented Actions

- Chat (`POST /chat`)
- List Available Crews (`GET /a2a/available`)
- Get Crew Schema (`GET /a2a/{crew_id}`)
- Create Task (`POST /a2a/{crew_id}`)
- Get Task (`GET /jobs/{job_id}`)
- Get Task Result (`GET /jobs/{job_id}/result`)

## Authentication

Use API key auth via custom connection fields:

- `base_url` (default: `https://r.ordify.ai/`)
- `api_key`

Each request sends:

```http
api-key: <api_key>
```

## Local Development

```bash
cd ordify-zapier
npm install
npm test
```

## Reliability Notes

- Transient failures (`429` and `5xx`) are retried automatically with short backoff.
- Non-retryable failures (`401`, `403`, `404`) are surfaced immediately.
- `Get Task Result` should be called after task reaches terminal status.

## Suggested Zap Pattern

1. Trigger from another app.
2. **Create Task** with `crew_id` and `message`.
3. Delay (Zapier Delay step).
4. **Get Task** with returned `job_id`.
5. If complete, call **Get Task Result**.

## Marketplace Readiness Checklist

- Add app branding assets (logo and mark).
- Add privacy policy and terms URLs.
- Add support contact email and docs URL.
- Validate all actions in a private Zapier app.

## Private App Testing in Zapier

1. Initialize and push app version via Zapier CLI.
2. Create an invite link for testers.
3. Build a Zap with:
   - Trigger from any app
   - `Create Task`
   - Delay
   - `Get Task`
   - Filter by completed status
   - `Get Task Result`
4. Validate negative cases (invalid API key, missing crew, missing job).
