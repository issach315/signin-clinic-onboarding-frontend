# syntax=docker/dockerfile:1

FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

# Vite env vars are baked in at build time — unlike BACKEND_INTERNAL_URL
# below (a runtime nginx concern), these must be supplied as Docker build
# args. On Railway: Settings → Build → set these as "Build-time variables"
# for the frontend service (not the usual runtime "Variables" tab).
ARG VITE_API_BASE_URL=/api/v1
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_AUTH_DOMAIN
ARG VITE_FIREBASE_PROJECT_ID
ARG VITE_FIREBASE_APP_ID
ARG VITE_GOOGLE_MAPS_API_KEY
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_FIREBASE_API_KEY=$VITE_FIREBASE_API_KEY \
    VITE_FIREBASE_AUTH_DOMAIN=$VITE_FIREBASE_AUTH_DOMAIN \
    VITE_FIREBASE_PROJECT_ID=$VITE_FIREBASE_PROJECT_ID \
    VITE_FIREBASE_APP_ID=$VITE_FIREBASE_APP_ID \
    VITE_GOOGLE_MAPS_API_KEY=$VITE_GOOGLE_MAPS_API_KEY
RUN npm run build

FROM nginx:1.27-alpine
ENV PORT=80
ENV BACKEND_INTERNAL_URL=http://backend:8000

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
# The base image's entrypoint runs envsubst on every file under
# /etc/nginx/templates/*.template using only real environment variables
# (nginx's own request-time variables like $host are never in `env`, so
# they pass through untouched) — see docker-entrypoint.d/20-envsubst-on-templates.sh
# in the official nginx image.

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://localhost:${PORT}/healthz || exit 1
