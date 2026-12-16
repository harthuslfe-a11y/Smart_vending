const assert = require('assert');

const BASE = 'http://localhost:3000';

async function jsonFetch(url, opts = {}) {
  const res = await fetch(BASE + url, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts
  });
  return { status: res.status, data: await res.json() };
}

async function runTests() {
  console.log('1. Checking /api/customers (public sanitized vs Super Admin)...');
  const pubCusts = await jsonFetch('/api/customers');
  assert.strictEqual(pubCusts.status, 200);
  assert.strictEqual(pubCusts.data[0].pin, undefined, 'Public must NOT expose Access Login PIN');
  assert.strictEqual(pubCusts.data[0].ownerPin, undefined, 'Public must NOT expose Main Owner PIN');

  const adminCusts = await jsonFetch('/api/customers', { headers: { 'x-admin-pin': '9999' } });
  assert.strictEqual(adminCusts.status, 200);
  assert(adminCusts.data[0].ownerPin, 'Super Admin view includes Main Owner Password');
  assert(adminCusts.data[0].pin, 'Super Admin view includes Access Login PIN');

  console.log('2. Testing strict separation of Admin Login vs Owner Login vs Access Login...');
  const superAuth = await jsonFetch('/api/verify-password', {
    method: 'POST',
    body: JSON.stringify({ password: '9999', type: 'super_admin' })
  });
  assert.strictEqual(superAuth.status, 200);
  assert.strictEqual(superAuth.data.role, 'super_admin');

  // Owner PIN must NOT work in Admin Login
  const ownerBlockedFromSuperAdmin = await jsonFetch('/api/verify-password', {
    method: 'POST',
    body: JSON.stringify({ password: '5555', type: 'super_admin' })
  });
  assert.strictEqual(ownerBlockedFromSuperAdmin.status, 401, 'Owner PIN must NOT open Admin Login');

  const ownerAuth = await jsonFetch('/api/verify-password', {
    method: 'POST',
    body: JSON.stringify({ password: '5555', type: 'owner' })
  });
  assert.strictEqual(ownerAuth.status, 200);
  assert.strictEqual(ownerAuth.data.role, 'owner');
  assert.strictEqual(ownerAuth.data.owner.id, 'cust_1');

  // Admin PIN must NOT work in Owner Login
  const adminBlockedFromOwner = await jsonFetch('/api/verify-password', {
    method: 'POST',
    body: JSON.stringify({ password: '9999', type: 'owner' })
  });
  assert.strictEqual(adminBlockedFromOwner.status, 401, 'Admin PIN must NOT open Owner Login');

  const workerBlockedFromOwner = await jsonFetch('/api/verify-password', {
    method: 'POST',
    body: JSON.stringify({ password: '1234', type: 'owner' })
  });
  assert.strictEqual(workerBlockedFromOwner.status, 401, 'Access Login PIN must NOT open Owner Login');

  console.log('3. Testing Owner-only Password Change (both Main Owner & Access Login PINs)...');
  const badPwdChange = await jsonFetch('/api/owners/cust_1/passwords', {
    method: 'POST',
    body: JSON.stringify({ currentOwnerPin: '1234', newAccessPin: '9876' })
  });
  assert.strictEqual(badPwdChange.status, 401, 'Must reject wrong currentOwnerPin');

  const goodPwdChange = await jsonFetch('/api/owners/cust_1/passwords', {
    method: 'POST',
    body: JSON.stringify({
      currentOwnerPin: '5555',
      newOwnerPin: '5566',
      newAccessPin: '1299'
    })
  });
  assert.strictEqual(goodPwdChange.status, 200);

  const verifyNewOwner = await jsonFetch('/api/verify-password', {
    method: 'POST',
    body: JSON.stringify({ password: '5566', type: 'owner' })
  });
  assert.strictEqual(verifyNewOwner.status, 200);
  assert.strictEqual(verifyNewOwner.data.role, 'owner');

  const verifyNewAccess = await jsonFetch('/api/verify-password', {
    method: 'POST',
    body: JSON.stringify({ password: '1299', type: 'home_login' })
  });
  assert.strictEqual(verifyNewAccess.status, 200);
  assert.strictEqual(verifyNewAccess.data.customer.id, 'cust_1');

  // Restore original pins cleanly
  const restorePwd = await jsonFetch('/api/owners/cust_1/passwords', {
    method: 'POST',
    body: JSON.stringify({
      currentOwnerPin: '5566',
      newOwnerPin: '5555',
      newAccessPin: '1234'
    })
  });
  assert.strictEqual(restorePwd.status, 200);

  console.log('4. Testing bulk CSV import & customer scope isolation...');
  const bulk = await jsonFetch('/api/products/bulk', {
    method: 'POST',
    body: JSON.stringify({
      products: [
        {
          nameEn: 'Test Private Item',
          nameTe: 'టెస్ట్ ప్రైవేట్ వస్తువు',
          godown: 'Godown 2',
          location: 'Godown 2 - Bin Z1',
          quantity: 12,
          minThreshold: 4,
          unit: 'Pieces',
          customerScope: 'cust_2'
        }
      ]
    })
  });
  assert.strictEqual(bulk.status, 201);
  const privateProdId = bulk.data.products[0].id;

  const cust1Prods = await jsonFetch('/api/products?customerId=cust_1');
  const cust2Prods = await jsonFetch('/api/products?customerId=cust_2');
  assert(!cust1Prods.data.some(p => p.id === privateProdId));
  assert(cust2Prods.data.some(p => p.id === privateProdId));

  console.log('5. Verifying Telugu voice dispense & cleanup...');
  const beforeProds = await jsonFetch('/api/products');
  const ropesBefore = beforeProds.data.find(p => p.id === 'prod_1').quantity;

  const disp = await jsonFetch('/api/dispense', {
    method: 'POST',
    body: JSON.stringify({
      items: [{ productId: 'prod_1', quantity: 2 }],
      spokenPhrase: 'లక్ష్మి',
      customerId: 'cust_2'
    })
  });
  assert.strictEqual(disp.status, 200);
  assert.strictEqual(disp.data.dispensedItem.remainingStock, ropesBefore - 2);

  await jsonFetch(`/api/products/${privateProdId}`, { method: 'DELETE' });
  await jsonFetch('/api/products/prod_1', {
    method: 'PUT',
    body: JSON.stringify({ quantity: ropesBefore })
  });
  console.log('ALL OWNER TWO-PASSWORD & SUPER ADMIN TESTS PASSED!');
}

runTests().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
