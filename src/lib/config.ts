/**
 * Qdine App Base Configuration
 * Defaults to production (app.getqdine.com).
 * Can be overridden via NEXT_PUBLIC_QDINE_APP_URL environment variable.
 */
export const QDINE_APP_BASE_URL = 
  (process.env.NEXT_PUBLIC_QDINE_APP_URL || 'https://app.getqdine.com').replace(/\/$/, '');
