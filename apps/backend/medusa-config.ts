import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

function shouldUseDatabaseSsl(databaseUrl?: string): boolean {
  if (process.env.DATABASE_SSL === "true") {
    return true
  }
  if (process.env.DATABASE_SSL === "false") {
    return false
  }
  if (process.env.NODE_ENV === "production") {
    return true
  }
  if (!databaseUrl) {
    return false
  }
  try {
    const { hostname } = new URL(databaseUrl)
    return !["localhost", "127.0.0.1", "::1"].includes(hostname)
  } catch {
    return false
  }
}

const useDatabaseSsl = shouldUseDatabaseSsl(process.env.DATABASE_URL)

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    databaseDriverOptions: useDatabaseSsl
      ? {
          connection: {
            ssl: {
              rejectUnauthorized: false,
            },
          },
        }
      : {},
    redisUrl: process.env.REDIS_URL || undefined,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  modules: [
    {
      resolve: "./src/modules/product-review",
    },
  ],
})
