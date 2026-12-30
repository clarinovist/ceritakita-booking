/**
 * End-to-end smoke test against a running instance with an EMPTY, disposable database.
 * Never point this at production: it logs in and creates bookings and leads.
 * Run: SMOKE_USERNAME=... SMOKE_PASSWORD=... node scripts/smoke-app.mjs http://127.0.0.1:3999
 */
import assert from 'node:assert/strict';

const LOCAL_HOSTS = ['127.0.0.1', 'localhost'];
const STARTUP_ATTEMPTS = 60;
const STARTUP_DELAY_MS = 1000;
const BOOKING_DAYS_AHEAD = 14;
const DAY_MS = 24 * 60 * 60 * 1000;
const PNG_HEADER = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const UNSUPPORTED_CONTENT = [...Buffer.from('0000 not an image')];

// Admin-only endpoints: every one must reject a request without a session.
const PROTECTED_ENDPOINTS = [
  ...['homepage/content', 'testimonials', 'value-props', 'service-categories'].map((name) => ['GET', `/api/admin/${name}`]),
  ['PUT', '/api/admin/homepage/content'],
  ...['testimonials', 'value-props', 'service-categories'].flatMap((name) => [
    ['POST', `/api/admin/${name}`],
    ['PUT', `/api/admin/${name}/missing`],
    ['DELETE', `/api/admin/${name}/missing`],
  ]),
  ...['ads', 'adsets', 'attribution', 'backfill', 'backfill-attribution', 'campaigns', 'health', 'history', 'insights'].map((name) => ['GET', `/api/meta/${name}`]),
  ...['backfill', 'backfill-attribution', 'manage'].map((name) => ['POST', `/api/meta/${name}`]),
  ['GET', '/api/test-b2'],
  ['POST', '/api/test-b2'],
  ['GET', '/api/debug/attribution'],
];
const ADMIN_READS = ['/api/admin/homepage/content', '/api/admin/testimonials', '/api/admin/value-props', '/api/admin/service-categories', '/api/meta/campaigns', '/api/meta/ads', '/api/meta/adsets', '/api/meta/attribution'];

const baseUrl = new URL(process.argv[2] ?? 'http://127.0.0.1:3999');
const { SMOKE_USERNAME: username, SMOKE_PASSWORD: password } = process.env;
assert.ok(LOCAL_HOSTS.includes(baseUrl.hostname), 'smoke test only runs against a local instance');
assert.ok(username && password, 'SMOKE_USERNAME and SMOKE_PASSWORD are required');

const cookies = new Map();

async function request(path, { headers = {}, ...options } = {}) {
  const cookie = [...cookies].map(([name, value]) => `${name}=${value}`).join('; ');
  const response = await fetch(new URL(path, baseUrl), { redirect: 'manual', ...options, headers: { cookie, ...headers } });
  for (const entry of response.headers.getSetCookie()) {
    const [pair] = entry.split(';');
    const separator = pair.indexOf('=');
    cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
  }
  return response;
}

const sendJson = (path, method, body) =>
  request(path, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

function submitBooking(service, proofBytes) {
  const date = new Date(Date.now() + BOOKING_DAYS_AHEAD * DAY_MS).toISOString().split('T')[0];
  const total = service.basePrice - (service.discountValue ?? 0);
  const form = new FormData();
  form.append('data', JSON.stringify({
    customer: { name: 'Smoke Test', whatsapp: '6281200000001', email: '', category: service.name, serviceId: service.id },
    booking: { date: `${date}T10:00`, notes: '', location_link: '' },
    finance: { total_price: total, payments: [{ date, amount: total, note: 'DP Awal' }], service_base_price: service.basePrice, base_discount: service.discountValue ?? 0, addons_total: 0, coupon_discount: 0 },
  }));
  form.append('proof', new Blob([new Uint8Array(proofBytes)], { type: 'image/png' }), 'proof.png');
  return request('/api/bookings', { method: 'POST', body: form });
}

async function waitUntilHealthy() {
  for (let attempt = 1; attempt <= STARTUP_ATTEMPTS; attempt++) {
    try {
      const response = await request('/api/health');
      if (response.ok && (await response.json()).status === 'healthy') return;
    } catch {
      // The server is not accepting connections yet.
    }
    await new Promise((resolve) => setTimeout(resolve, STARTUP_DELAY_MS));
  }
  throw new Error('application did not become healthy');
}

async function check(name, work) {
  try {
    await work();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    throw error;
  }
}

async function expectStatus(path, status, options) {
  const response = await request(path, options);
  assert.equal(response.status, status, `${path} returned ${response.status}`);
  return response;
}

async function main() {
  await waitUntilHealthy();

  for (const path of ['/', '/booking', '/gallery', '/login', '/privacy', '/blog', '/robots.txt', '/sitemap.xml']) {
    await check(`page ${path}`, () => expectStatus(path, 200));
  }
  for (const path of ['/opengraph-image', '/api/homepage', '/api/services', '/api/payment-settings']) {
    await check(`public ${path}`, () => expectStatus(path, 200));
  }
  await check('optimized image', async () => {
    const response = await expectStatus('/_next/image?url=%2Fimages%2Fstudio_interior.png&w=640&q=75', 200, { headers: { accept: 'image/webp' } });
    assert.equal(response.headers.get('content-type'), 'image/webp');
  });
  await check('optional catch-all params', async () => {
    const response = await request('/api/wa');
    assert.ok(response.status < 500, `/api/wa returned ${response.status}`);
  });

  let bookingId;
  await check('public booking with payment proof', async () => {
    const services = await (await expectStatus('/api/services', 200)).json();
    const service = services.find(({ isActive, name }) => isActive && !/outdoor/i.test(name));
    assert.ok(service, 'no active service to book');
    assert.equal((await submitBooking(service, UNSUPPORTED_CONTENT)).status, 400);
    const created = await submitBooking(service, PNG_HEADER);
    assert.equal(created.status, 201, `booking returned ${created.status}: ${await created.clone().text()}`);
    bookingId = (await created.json()).id;
  });

  await check('admin requires login', async () => {
    const response = await expectStatus('/admin', 307);
    assert.equal(new URL(response.headers.get('location'), baseUrl).pathname, '/api/auth/signin');
    // Behind the reverse proxy the redirect must stay relative, never expose the internal host.
    const proxied = await expectStatus('/admin', 307, { headers: { 'x-forwarded-proto': 'https', 'x-forwarded-host': 'example.test' } });
    assert.match(proxied.headers.get('location') ?? '', /^\/api\/auth\/signin/);
    const signIn = await expectStatus('/api/auth/signin', 302);
    assert.equal(new URL(signIn.headers.get('location'), baseUrl).pathname, '/login');
    await expectStatus('/api/bookings', 401);
    await expectStatus('/api/uploads/2026-01/missing.jpg', 401);
  });
  await check('admin endpoints reject anonymous requests', async () => {
    const open = [];
    for (const [method, path] of PROTECTED_ENDPOINTS) {
      const response = method === 'GET' ? await request(path) : await sendJson(path, method, {});
      if (response.status !== 401) open.push(`${method} ${path} -> ${response.status}`);
    }
    assert.deepEqual(open, []);
  });
  await check('login', async () => {
    const { csrfToken } = await (await expectStatus('/api/auth/csrf', 200)).json();
    await request('/api/auth/callback/credentials', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ csrfToken, username, password, json: 'true' }),
    });
    const session = await (await expectStatus('/api/auth/session', 200)).json();
    assert.equal(session.user?.name, username);
  });

  await check('admin pages', async () => {
    await expectStatus('/admin', 200);
    await expectStatus('/admin/invoices/missing', 200);
  });
  await check('admin endpoints accept a session', async () => {
    for (const path of ADMIN_READS) await expectStatus(path, 200);
    const created = await sendJson('/api/admin/testimonials', 'POST', { quote: 'Smoke', author_name: 'Smoke Test', author_title: '', is_active: 0 });
    assert.equal(created.status, 200);
    const testimonials = await (await expectStatus('/api/admin/testimonials', 200)).json();
    const testimonial = testimonials.find(({ author_name: author }) => author === 'Smoke Test');
    assert.ok(testimonial, 'created testimonial is not listed');
    assert.equal((await sendJson(`/api/admin/testimonials/${testimonial.id}`, 'DELETE', {})).status, 200);
    assert.equal((await sendJson('/api/meta/manage', 'POST', {})).status, 400);
  });
  await check('dynamic route params', async () => {
    await expectStatus('/api/bookings', 200);
    await expectStatus('/api/bookings/missing', 404);
    await expectStatus(`/api/bookings/${bookingId}`, 200);
    await expectStatus('/api/leads/missing', 404);

    const created = await sendJson('/api/leads', 'POST', { name: 'Smoke Test', whatsapp: '6281200000000', source: 'Organic', status: 'New' });
    assert.ok(created.ok, `lead creation returned ${created.status}: ${await created.clone().text()}`);
    const lead = await created.json();
    await expectStatus('/api/leads', 200);
    await expectStatus(`/api/leads/${lead.id}`, 200);
    assert.equal((await sendJson(`/api/leads/${lead.id}/convert`, 'POST', {})).status, 400);
  });
  console.log('Application smoke test passed');
}

main().catch((error) => { console.error(error); process.exit(1); });
