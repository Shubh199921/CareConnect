import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/careconnect_db?schema=public',
  JWT_SECRET: process.env.JWT_SECRET || 'careconnect_secure_jwt_development_secret_key_32chars',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  EMERGENCY_NATIONAL: process.env.EMERGENCY_NATIONAL || '112',
  EMERGENCY_AMBULANCE: process.env.EMERGENCY_AMBULANCE || '108',
  DEFAULT_CITY: process.env.DEFAULT_CITY || 'Pune',
  DEFAULT_STATE: process.env.DEFAULT_STATE || 'Maharashtra',
  DEFAULT_LAT: parseFloat(process.env.DEFAULT_LAT || '18.5204'),
  DEFAULT_LNG: parseFloat(process.env.DEFAULT_LNG || '73.8567'),
};
