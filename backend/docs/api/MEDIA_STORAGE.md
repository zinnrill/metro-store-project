# Persistent media (Railway S3-compatible bucket)

The default remains local for development. Set the following service variables only after the S3-enabled backend is deployed:

```dotenv
MEDIA_STORAGE_DISK=s3
AWS_ACCESS_KEY_ID=${{METRO-STORE-MEDIA.ACCESS_KEY_ID}}
AWS_SECRET_ACCESS_KEY=${{METRO-STORE-MEDIA.SECRET_ACCESS_KEY}}
AWS_DEFAULT_REGION=${{METRO-STORE-MEDIA.REGION}}
AWS_BUCKET=${{METRO-STORE-MEDIA.BUCKET}}
AWS_ENDPOINT=${{METRO-STORE-MEDIA.ENDPOINT}}
AWS_USE_PATH_STYLE_ENDPOINT=false
APP_URL=https://metro-store-project-production-1a706300.up.railway.app
```

Use exact bucket display name in Railway references; check the URL style shown in Credentials (older buckets may need path style). Never commit credentials or share them with the mobile app. Keep the pre-existing database and APP_KEY. New uploads are stored under public/listings, public/needs and private/ktm, all in a private bucket. Public image URLs use GET /api/media/{directory}/{filename}, then redirect to a short-lived S3 GET URL. KTM files never get a public URL. Limit: 120 media requests/minute per IP. Existing upload validation is unchanged.

Database stores an s3: marker for new objects; no migration is needed. Existing local files are NOT copied automatically. Back up existing media and database before redeploy; Railway's ephemeral filesystem cannot recover files that are already gone. Do not enable the new disk without testing upload and retrieval.

For identity documents, configure a lifecycle rule covering only private/ktm/ (29 days if a maximum 30-day retention is required, as deletion is processed daily). This rule alone does not implement deletion when verification finishes or an admin verification workflow. Railway currently does not support S3 server-side encryption; use synthetic demo documents until the team approves appropriate protection for real identity documents.

Smoke test: upload a synthetic listing and synthetic KTM, confirm both bucket keys, confirm only public image can be opened, redeploy and retest the same listing. Confirm database and bucket remain present. Do not test using real student identity documents.
