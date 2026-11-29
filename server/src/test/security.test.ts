import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app';
import { ENV } from '../config/env';

const app = createApp();

describe('Security & Authorization Boundary Audits', () => {
  const patientToken = jwt.sign(
    { id: 'user_patient_1', email: 'user@example.com', role: 'PATIENT' },
    ENV.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const adminToken = jwt.sign(
    { id: 'user_admin_1', email: 'admin@careconnect.health', role: 'ADMIN' },
    ENV.JWT_SECRET,
    { expiresIn: '1h' }
  );

  it('rejects unauthenticated requests to admin statistics', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('prevents role escalation: patient token forbidden from admin routes', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Forbidden');
  });

  it('allows authorized ADMIN role to access admin routes', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('totalUsers');
    expect(res.body.data).toHaveProperty('verifiedFacilities');
  });

  it('rejects malformed assessment requests with invalid symptom array', async () => {
    const res = await request(app)
      .post('/api/assessments/submit')
      .send({
        age: 25,
        symptoms: [], // Empty symptoms violates .min(1)
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toHaveProperty('symptoms');
  });

  it('rejects passwords shorter than 8 characters during registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Short Pass',
        email: `short_${Date.now()}@example.com`,
        password: 'short',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toHaveProperty('password');
  });

  it('returns appropriate Helmet security headers', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers).toHaveProperty('x-dns-prefetch-control');
    expect(res.headers).toHaveProperty('x-frame-options');
    expect(res.headers).toHaveProperty('x-content-type-options');
  });
});
