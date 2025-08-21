import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export const {
  NODE_ENV,
  PORT,
  EXPIRES_IN,
  REFRESH_EXPIRES_IN,
  JWT_SECRET,
  REFRESH_JWT_SECRET,
  COOKIE_SECRET
} = process.env;

export const PUBLIC_ROUTES = [
  '/favicon.ico',
  '/auth/login',
  '/auth/register'
];
