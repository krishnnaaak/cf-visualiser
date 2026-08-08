# --- Base image ---
# node:20-alpine = Node.js 20 on Alpine Linux (a tiny, minimal Linux distro).
# Using "alpine" keeps the image small (~50MB vs ~300MB+ for full Debian-based images).
FROM node:20-alpine

# All following commands run from /app inside the container
WORKDIR /app

# Copy only the dependency manifests first (not the whole codebase yet).
# This is a caching trick: Docker rebuilds a layer only if its inputs change.
# If you only edit index.js later, Docker reuses the cached "npm install" layer
# instead of reinstalling every dependency from scratch - much faster rebuilds.
COPY package*.json ./
RUN npm install --omit=dev

# Now copy the rest of the backend source code
COPY . .

# Document which port this container listens on (informational, doesn't publish it)
EXPOSE 4000

# The command that runs when the container starts
CMD ["node", "index.js"]
