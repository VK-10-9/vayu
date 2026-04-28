FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
# better-sqlite3 requires python and build tools on alpine
RUN apk add --no-cache python3 make g++ 
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

# Ensure sqlite3 bindings work by copying node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/src ./src

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["npm", "start"]
