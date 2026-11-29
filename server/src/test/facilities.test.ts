import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';

const app = createApp();

describe('Healthcare Facility & Directory API', () => {
  it('lists facilities and supports category filtering', async () => {
    const res = await request(app).get('/api/facilities?type=hospital');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.every((f: any) => f.type === 'hospital')).toBe(true);
  });

  it('calculates distance when user coordinates are provided', async () => {
    // Pune coordinates: 18.5204, 73.8567
    const res = await request(app).get('/api/facilities?lat=18.5204&lng=73.8567');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]).toHaveProperty('distanceKm');
    expect(typeof res.body.data[0].distanceKm).toBe('number');
  });

  it('retrieves facility details by ID', async () => {
    const res = await request(app).get('/api/facilities/fac_1');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toContain('Sancheti');
  });

  it('lists registered doctors in directory', async () => {
    const res = await request(app).get('/api/facilities/doctors');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]).toHaveProperty('qualifications');
  });
});
