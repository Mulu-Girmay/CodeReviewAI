# 1. Base image
FROM node:22-alpine

# 2. Working directory
WORKDIR /app

# 3. Copy dependency files
COPY package*.json ./

# 4. Install dependencies
RUN npm ci

# 5. Copy application source
COPY . .

# 6. Generate Prisma client
RUN DATABASE_URL="postgresql://postgres:postgres@localhost:5432/code_review_assistant" npx prisma generate
# 7. Build TypeScript
RUN npm run build

# 8. Expose application port
EXPOSE 3000

# 9. Start application
CMD ["npm", "run", "start"]