# --- Stage 1: Build ---
# We need Node.js here only to run "npm run build" and produce static files.
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .

# Passed in from docker-compose at build time (see docker-compose.yml).
# Vite bakes VITE_ prefixed vars into the static bundle at build time -
# this is fine here since it's just a URL, not a secret.
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build
# Output: a dist/ folder of plain HTML/CSS/JS - no Node.js needed to run it anymore.

# --- Stage 2: Serve ---
# We throw away the whole Node.js build environment (~1GB with node_modules)
# and start fresh from a tiny web server image. This is called a "multi-stage build" -
# the final image only contains what's needed to SERVE the app, not build it.
FROM nginx:alpine

# Copy just the built static files from Stage 1 into Nginx's web root
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
