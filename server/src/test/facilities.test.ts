import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app';
import { ENV } from '../config/env';

const app = createApp();

describe('Healthcare Facility, Medicine & Directory API', () => {
  const adminToken = jwt.sign(
    { id: 'user_admin_1', email: 'admin@careconnect.health', role: 'ADMIN' },
    ENV.JWT_SECRET,
    { expiresIn: '1h' }
  );

  let createdFacilityId = '';

  it('allows ADMIN to add a verified healthcare facility', async () => {
    const res = await request(app)
      .post('/api/admin/facilities')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Sassoon General Hospital',
        type: 'hospital',
        address: 'Jayprakash Narayan Road, Near Pune Railway Station, Pune',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
        latitude: 18.5267,
        longitude: 73.8717,
        phoneNumber: '+91 20 2612 8000',
        isOpen24Hours: true,
        servicesAvailable: ['24/7 Emergency', 'Trauma Unit', 'General Medicine'],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isVerified).toBe(true);
    createdFacilityId = res.body.data.id;
  });

  it('searches facilities and calculates distance when user coordinates are provided', async () => {
    const res = await request(app).get('/api/facilities?lat=18.5204&lng=73.8567&includeOsm=false');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]).toHaveProperty('distanceKm');
    expect(typeof res.body.data[0].distanceKm).toBe('number');
  });

  it('retrieves facility details by ID', async () => {
    const res = await request(app).get(`/api/facilities/${createdFacilityId}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toContain('Sassoon');
  });

  it('lists NLEM/Jan Aushadhi medicines and WHO/MoHFW first-aid protocols', async () => {
    const [medRes, faRes] = await Promise.all([
      request(app).get('/api/care/medicines'),
      request(app).get('/api/care/first-aid'),
    ]);

    expect(medRes.status).toBe(200);
    expect(medRes.body.data.length).toBeGreaterThanOrEqual(8);
    expect(faRes.status).toBe(200);
    expect(faRes.body.data.length).toBeGreaterThanOrEqual(5);
  });
});
