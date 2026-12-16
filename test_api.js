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
  console.log('1. Checking /api/customers (sanitized vs admin)...');
  const pubCusts = await jsonFetch('/api/customers');
  assert.strictEqual(pubCusts.status, 200);
  assert.strictEqual(pubCusts.data[0].pin, undefined, 'Public /api/customers must NOT expose PINs');

  const adminCusts = await jsonFetch('/api/customers', { headers: { 'x-admin-pin': '9999' } });
  assert.strictEqual(adminCusts.status, 200);
  assert(adminCusts.data[0].pin, 'Admin /api/customers includes PINs');

  console.log('2. Testing bulk CSV import endpoint (/api/products/bulk)...');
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
  assert.strictEqual(bulk.data.count, 1);
  const privateProdId = bulk.data.products[0].id;

  console.log('3. Verifying customer product scope isolation...');
  const cust1Prods = await jsonFetch('/api/products?customerId=cust_1');
  const cust2Prods = await jsonFetch('/api/products?customerId=cust_2');
  assert(!cust1Prods.data.some(p => p.id === privateProdId), 'Customer 1 should NOT see Customer 2 private item');
  assert(cust2Prods.data.some(p => p.id === privateProdId), 'Customer 2 SHOULD see Customer 2 private item');

  console.log('4. Verifying PIN & Telugu voice dispense...');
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

  console.log('5. Cleaning up test product and restoring stock...');
  await jsonFetch(`/api/products/${privateProdId}`, { method: 'DELETE' });
  await jsonFetch('/api/products/prod_1', {
    method: 'PUT',
    body: JSON.stringify({ quantity: ropesBefore })
  });
  console.log('ALL SERVICE-PROVIDER & CUSTOMER-ISOLATION TESTS PASSED!');
}

runTests().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
