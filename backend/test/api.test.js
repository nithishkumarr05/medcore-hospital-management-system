import test from 'node:test';
import assert from 'node:assert';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import http from 'http';

import mongoose from 'mongoose';

let server;
let baseUrl;
let authToken;

test.before(async () => {
  await connectDB();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  baseUrl = `http://127.0.0.1:${port}/api/v1`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
});

test('1. GET /health - Returns 200 and healthy status', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.status, 'ONLINE');
  assert.ok(data.uptimeSeconds !== undefined);
});

test('2. POST /auth/login - Authenticates doctor successfully', async () => {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'dr.sharma@growwpark.com',
      password: 'password123'
    })
  });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.ok(data.token);
  assert.strictEqual(data.user.role, 'DOCTOR');
  authToken = data.token;
});

test('3. GET /auth/me - Retrieves authenticated user profile', async () => {
  const res = await fetch(`${baseUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.user.email, 'dr.sharma@growwpark.com');
});

test('4. GET /patients - Retrieves patient registry', async () => {
  const res = await fetch(`${baseUrl}/patients`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.ok(data.data.length > 0);
  assert.ok(data.data[0].mrn.startsWith('GP-'));
});

test('5. GET /appointments - Retrieves appointments list', async () => {
  const res = await fetch(`${baseUrl}/appointments`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.ok(data.count > 0);
});

test('6. GET /hospitals/beds - Retrieves hospital bed states', async () => {
  const res = await fetch(`${baseUrl}/hospitals/beds`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.ok(data.count >= 18);
});

test('7. GET /reports/dashboard-summary - Retrieves aggregated clinical statistics', async () => {
  const res = await fetch(`${baseUrl}/reports/dashboard-summary`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.ok(data.data.totalPatients > 0);
  assert.ok(data.data.totalBeds > 0);
});
