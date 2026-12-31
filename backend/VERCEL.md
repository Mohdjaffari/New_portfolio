# Deploying the backend on Vercel

Create a separate Vercel project for this repository. Set Root Directory to `backend`, select the Express preset if available, and leave the output directory and build command at their defaults. The entry point is `app.js`. Local development and long-running hosts can continue to use `npm start`.

## Environment variables

Set these in the backend project for the environments you deploy to, then redeploy.

- `NODE_ENV` = `production`
- `MONGODB_URI` = your MongoDB connection string
- `JWT_SECRET` = a strong random secret
- `JWT_EXPIRES_IN` = `1d`
- `CLIENT_ORIGIN` = the exact HTTPS frontend origin, without a trailing slash. Separate multiple origins with commas.
- `COOKIE_SAME_SITE` = `none` when the frontend and API are on different sites
- `ALLOW_REGISTRATION` = `false` after creating the admin account

For a new admin account, temporarily set `ALLOW_REGISTRATION=true`, redeploy, register, and restore it to `false` with another redeploy. Do not commit environment files.

In the frontend Vercel project set `VITE_API_URL=https://YOUR-BACKEND.vercel.app/api` and redeploy the frontend. Vite embeds this value at build time.

## Verify

Open `https://YOUR-BACKEND.vercel.app/` for the application response and `https://YOUR-BACKEND.vercel.app/api/health` for the database readiness response. The health endpoint requires a successful database connection. Review the function logs if it fails. Confirm the MongoDB service accepts connections from your deployment environment.

On Vercel, new uploads are stored in the `portfolio_media` MongoDB collection. Existing files in the local uploads directory are not automatically migrated. Vercel limits request bodies to 4.5 MB, including multipart overhead. Upload smaller images and send project images in smaller batches. For larger media workflows, use a dedicated object storage service with direct uploads.

Local and long-running deployments continue to use the uploads directory. Back up existing media before migrating it.
