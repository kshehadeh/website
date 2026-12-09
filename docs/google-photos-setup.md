# Google Photos Integration Setup

The sketchbook upload and modify routes copy the final image to a Google Photos
album in addition to the existing Cloudflare R2 upload. This is best-effort: if
Google Photos is not connected or the upload fails, the R2 upload still
succeeds and a warning is returned.

The Google connection is initiated from the sketchbook upload page via an
interactive OAuth flow. The refresh token and album ID are stored in Redis.

## Prerequisites

1. A Google account with Google Photos enabled.
2. Access to the [Google Cloud Console](https://console.cloud.google.com/).
3. An Upstash Redis database connected to the Vercel project.

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project (or reuse an existing one), e.g. `sketchbook-uploader`.

## Step 2: Enable the Google Photos Library API

1. In the Cloud Console, go to **APIs & Services > Library**.
2. Search for **Google Photos Library API**.
3. Click **Enable**.

## Step 3: Create OAuth 2.0 Credentials

1. Go to **APIs & Services > OAuth consent screen**.
2. Configure the consent screen (External is fine for personal use).
3. Add your Google account email as a **Test user**.
4. Go to **APIs & Services > Credentials > Create credentials > OAuth client ID**.
5. Choose **Web application**.
6. Add these **Authorized redirect URIs**:
    - `http://localhost:3000/api/auth/google/callback` (local dev)
    - `https://karim.cloud/api/auth/google/callback` (production)
7. Note the **Client ID** and **Client Secret**.

## Step 4: Set up Redis

1. Add an Upstash Redis database from the Vercel Marketplace and connect it to
   the project, or use the REST credentials from an existing database.
2. Connect it with the `STORAGE` environment variable prefix. Sketchbook uses
   the REST URL and read/write token. A read-only token cannot save OAuth state
   or connection credentials.

## Step 5: Set Environment Variables

Add these to your `.env.local` (and your Vercel project environment):

```
GOOGLE_PHOTOS_CLIENT_ID=your_client_id
GOOGLE_PHOTOS_CLIENT_SECRET=your_client_secret
STORAGE_KV_REST_API_URL=your_redis_rest_url
STORAGE_KV_REST_API_TOKEN=your_redis_rest_token
```

Redeploy after changing the production environment. For local development,
set the variables in `.env.local` or use `vercel env pull` if they're available
in the Development environment. If you switched to a new database, reconnect
Google Photos to save the connection there.

## Step 6: Connect Google Photos

1. Go to `/sketchbook/upload` on your site.
2. Enter your upload secret (bearer token).
3. Click **Connect** next to "Google Photos not connected".
4. You will be redirected to Google's consent screen. Authorize the app.
5. Google redirects back to the upload page. A "Sketchbook" album is created
   automatically in your Google Photos account.
6. The status indicator should now show "Google Photos connected".

## How It Works

- The OAuth flow stores a refresh token and the auto-created album ID in
  Redis (key: `google_photos:tokens`).
- When uploading or modifying a sketchbook image, the server reads the stored
  tokens from Redis, refreshes the access token, and uploads the image to the
  album.
- If Google Photos is not connected or the upload fails, the R2 upload still
  succeeds and a yellow warning is shown.
- Click **Disconnect** on the upload page to remove the stored tokens from Redis.

## Verification

After connecting, upload or modify a sketchbook image. The image should appear
in the Google Photos "Sketchbook" album. If something goes wrong, the upload UI
will show a yellow warning line with the error message while the R2 upload
still succeeds.
