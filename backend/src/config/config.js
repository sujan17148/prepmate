import 'dotenv/config';
export const config = {
  databaseURl: process.env.DATABASE_URL,
  accessTokenSecretKey: process.env.ACCESSS_TOKEN_SECRET_KEY,
  refreshTokenSecretKey: process.env.REFRESH_TOKEN_SECRET_KEY,
  accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY,
  refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY,
  allowedOrigins: process.env.ALLOWED_ORIGINS,
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
  geminiApiKey: process.env.GEMINI_API_KEY,
  groqApiKey: process.env.GROQ_API_KEY,
  isProduction: process.env.NODE_ENV === 'production',
  demoAccounts: process.env?.DEMO_ACCOUNTS ?? [],
};
