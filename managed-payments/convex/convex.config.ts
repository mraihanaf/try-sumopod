import { defineApp } from 'convex/server'
import { v } from 'convex/values'

export default defineApp({
  env: {
    SITE_URL: v.optional(v.string()),
    SUMOPOD_API_KEY: v.optional(v.string()),
    SUMOPOD_API_URL: v.optional(v.string()),
    SUMOPOD_WEBHOOK_TOKEN: v.optional(v.string()),
    SUMOPOD_WEBHOOK_SECRET: v.optional(v.string()),
  },
})
