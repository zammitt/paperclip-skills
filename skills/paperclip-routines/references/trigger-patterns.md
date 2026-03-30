# Trigger Patterns

Common patterns for setting up and managing routine triggers in Paperclip.

## Webhook Trigger Setup

### Basic Setup

1. Create a routine (if not already existing)
2. Create a trigger on the routine:
   ```bash
   curl -s -X POST "$PAPERCLIP_API_URL/routines/<ROUTINE_ID>/triggers" \
     -H "Content-Type: application/json" \
     -d '{"kind":"webhook"}'
   ```
3. Capture the response — it contains `publicId` and `secret`
4. Store the secret securely (it's shown only once)

### Fire URL

The public fire endpoint:
```
POST $PAPERCLIP_API_URL/routine-triggers/public/<PUBLIC_ID>/fire
```

### Authentication Options

**Bearer token:**
```bash
curl -X POST ".../fire" \
  -H "Authorization: Bearer <SECRET>"
```

**HMAC signature:**
```bash
curl -X POST ".../fire" \
  -H "X-Paperclip-Signature: <HMAC_SHA256_OF_BODY>" \
  -H "X-Paperclip-Timestamp: <UNIX_TIMESTAMP>" \
  -d '{"data":"..."}'
```

## Idempotency

Use the `Idempotency-Key` header to prevent duplicate trigger fires:
```bash
curl -X POST ".../fire" \
  -H "Idempotency-Key: unique-request-id-123" \
  -H "Authorization: Bearer <SECRET>"
```

This is useful when:
- Retrying after network failures
- Webhooks from external services that may fire twice
- CI/CD pipelines that may re-run

## Common Trigger Sources

### Cron / Scheduled Tasks

Use your system's scheduler to fire the trigger on a schedule:

```bash
# Example: daily at 9am UTC
0 9 * * * curl -s -X POST "http://your-paperclip/routine-triggers/public/<ID>/fire" \
  -H "Authorization: Bearer <SECRET>" > /dev/null 2>&1
```

### GitHub Actions

```yaml
on:
  schedule:
    - cron: '0 9 * * *'
jobs:
  trigger:
    runs-on: ubuntu-latest
    steps:
      - run: |
          curl -s -X POST "${{ secrets.PAPERCLIP_TRIGGER_URL }}" \
            -H "Authorization: Bearer ${{ secrets.PAPERCLIP_TRIGGER_SECRET }}"
```

### Secret Rotation

When rotating a trigger secret:
1. Rotate: `POST /routine-triggers/<ID>/rotate-secret`
2. Capture the new secret from the response
3. Update all external services using the old secret
4. Test the fire endpoint with the new secret

The old secret is invalidated immediately — update external services promptly.
