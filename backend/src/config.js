import 'dotenv/config'

export const PORT = Number(process.env.PORT) || 4000
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/btbs'
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-change-me'
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@btbs.local'
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'
