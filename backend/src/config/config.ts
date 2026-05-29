import 'dotenv/config';

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

export const config = {
  databaseUrl: requireEnv('DATABASE_URL'),
  accessTokenSecretKey: requireEnv('ACCESSS_TOKEN_SECRET_KEY'),
  refreshTokenSecretKey: requireEnv('REFRESH_TOKEN_SECRET_KEY'),
  accessTokenExpiry: requireEnv('ACCESS_TOKEN_EXPIRY'),
  refreshTokenExpiry: requireEnv('REFRESH_TOKEN_EXPIRY'),
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? '').split(',').filter(Boolean),
  cloudinaryCloudName: requireEnv('CLOUDINARY_CLOUD_NAME'),
  cloudinaryApiKey: requireEnv('CLOUDINARY_API_KEY'),
  cloudinaryApiSecret: requireEnv('CLOUDINARY_API_SECRET'),
  geminiApiKey: requireEnv('GEMINI_API_KEY'),
  groqApiKey: requireEnv('GROQ_API_KEY'),
  isProduction: process.env.NODE_ENV === 'production',
  demoAccounts: (process.env.DEMO_ACCOUNTS ?? '').split(',').filter(Boolean),
  interviewCompleteAudioUrl: requireEnv('INTERVIEW_COMPLETE_AUDIO_URL'),
};
