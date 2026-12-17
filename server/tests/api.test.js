import test, { afterEach, describe } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Subscription } from '../src/models/Subscription.js';

const app = createApp();

describe('SubTrack API validation and routes', () => {
  afterEach(() => {
    test.mock.restoreAll();
  });

  test('GET /api/health returns service ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok', service: 'subtrack-api' });
  });

  test('POST /api/subscriptions rejects invalid payload with 400', async () => {
    const res = await request(app).post('/api/subscriptions').send({
      name: 'A',
      amount: -10,
      billingCycle: 'weekly',
      nextRenewalDate: 'not-a-date',
    });

    assert.equal(res.status, 400);
    assert.ok(res.body.error);
    assert.ok(Array.isArray(res.body.details));
    assert.equal(res.body.details.length, 4);
  });

  test('POST /api/subscriptions creates a validated subscription', async () => {
    const mockCreated = {
      _id: '65f000000000000000000001',
      name: 'GitHub Copilot',
      provider: 'GitHub',
      category: 'Cloud & Dev',
      amount: 850,
      billingCycle: 'monthly',
      nextRenewalDate: '2026-12-20T00:00:00.000Z',
      status: 'active',
      notes: '',
    };

    const createStub = test.mock.method(Subscription, 'create', async () => mockCreated);

    const res = await request(app).post('/api/subscriptions').send({
      name: '  GitHub Copilot  ',
      provider: 'GitHub',
      category: 'Cloud & Dev',
      amount: 850,
      billingCycle: 'monthly',
      nextRenewalDate: '2026-12-20',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.name, 'GitHub Copilot');
    assert.equal(createStub.mock.callCount(), 1);
  });

  test('PATCH /api/subscriptions/:id/status rejects invalid status', async () => {
    const res = await request(app)
      .patch('/api/subscriptions/65f000000000000000000001/status')
      .send({ status: 'archived' });

    assert.equal(res.status, 400);
    assert.match(res.body.error, /Status must be one of/);
  });

  test('GET /api/subscriptions/unknown returns 404 or 400 CastError cleanly', async () => {
    test.mock.method(Subscription, 'findById', () => ({
      lean: async () => {
        const err = new Error('Cast failed');
        err.name = 'CastError';
        throw err;
      },
    }));

    const res = await request(app).get('/api/subscriptions/not-an-object-id');
    assert.equal(res.status, 400);
    assert.equal(res.body.error, 'Invalid subscription ID format.');
  });

  test('GET /api/unknown-route returns 404 JSON', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.match(res.body.error, /Route not found/);
  });

  // NEW: PUT /api/subscriptions/:id updates subscription
  test('PUT /api/subscriptions/:id updates subscription', async () => {
    const mockUpdated = {
      _id: '65f000000000000000000001',
      name: 'Updated Name',
      provider: 'GitHub',
      category: 'Cloud & Dev',
      amount: 850,
      billingCycle: 'monthly',
      nextRenewalDate: '2026-12-20T00:00:00.000Z',
      status: 'active',
      notes: '',
    };

    test.mock.method(Subscription, 'findByIdAndUpdate', () => ({
      lean: async () => ({ ...mockUpdated }),
    }));

    const res = await request(app).put('/api/subscriptions/65f000000000000000000001').send({
      name: 'Updated Name',
      provider: 'GitHub',
      category: 'Cloud & Dev',
      amount: 850,
      billingCycle: 'monthly',
      nextRenewalDate: '2026-12-20',
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.name, 'Updated Name');
  });

  // NEW: DELETE /api/subscriptions/:id deletes subscription
  test('DELETE /api/subscriptions/:id deletes subscription', async () => {
    const mockDeleted = {
      _id: '65f000000000000000000001',
      name: 'GitHub Copilot',
      provider: 'GitHub',
      category: 'Cloud & Dev',
      amount: 850,
      billingCycle: 'monthly',
      nextRenewalDate: '2026-12-20T00:00:00.000Z',
      status: 'active',
      notes: '',
    };

    test.mock.method(Subscription, 'findByIdAndDelete', () => ({
      lean: async () => ({ ...mockDeleted }),
    }));

    const res = await request(app).delete('/api/subscriptions/65f000000000000000000001');

    assert.equal(res.status, 200);
    assert.match(res.body.message, /Subscription deleted./);
    assert.equal(res.body.data._id, '65f000000000000000000001');
  });
});