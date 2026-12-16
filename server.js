const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Helper to read database
function readDB() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const data = JSON.parse(raw);
    if (!data.customers) data.customers = [];
    if (!data.products) data.products = [];
    if (!data.logs) data.logs = [];
    if (!data.alerts) data.alerts = [];
    return data;
  } catch (err) {
    console.error('Error reading DB:', err);
    return { config: {}, customers: [], products: [], logs: [], alerts: [] };
  }
}

// Helper to write database
function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing DB:', err);
    return false;
  }
}

// Helper: check if product quantity is low and update alerts
function checkAndTriggerAlerts(db) {
  const currentAlerts = [...(db.alerts || [])];

  db.products.forEach(p => {
    const threshold = p.minThreshold !== undefined ? p.minThreshold : (db.config.defaultLowStockThreshold || 5);
    const existingIndex = currentAlerts.findIndex(a => a.productId === p.id && a.status === 'ACTIVE');

    if (p.quantity <= threshold) {
      const alertMsgEn = `LOW STOCK ALERT: "${p.nameEn}" is at ${p.quantity} ${p.unit || 'units'} (Threshold: ${threshold}). Location: ${p.location}`;
      const alertMsgTe = `తక్కువ స్టాక్ హెచ్చరిక: "${p.nameTe || p.nameEn}" కేవలం ${p.quantity} ${p.unitTe || 'ముక్కలు'} మాత్రమే మిగిలి ఉన్నాయి (కనిష్ట పరిమితి: ${threshold}). స్థానం: ${p.locationTe || p.location}`;

      if (existingIndex >= 0) {
        currentAlerts[existingIndex].currentQuantity = p.quantity;
        currentAlerts[existingIndex].minThreshold = threshold;
        currentAlerts[existingIndex].customerScope = p.customerScope || 'ALL';
        currentAlerts[existingIndex].location = p.location;
        currentAlerts[existingIndex].locationTe = p.locationTe || p.location;
        currentAlerts[existingIndex].message = alertMsgEn;
        currentAlerts[existingIndex].messageTe = alertMsgTe;
        currentAlerts[existingIndex].timestamp = new Date().toISOString();
      } else {
        currentAlerts.unshift({
          id: 'alert_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          productId: p.id,
          customerScope: p.customerScope || 'ALL',
          productName: `${p.nameEn} (${p.nameTe || ''})`,
          currentQuantity: p.quantity,
          minThreshold: threshold,
          location: p.location,
          locationTe: p.locationTe || p.location,
          timestamp: new Date().toISOString(),
          status: 'ACTIVE',
          message: alertMsgEn,
          messageTe: alertMsgTe
        });
      }
    } else if (existingIndex >= 0) {
      currentAlerts[existingIndex].status = 'RESOLVED';
    }
  });

  db.alerts = currentAlerts;
}

// Helper: find matching customer by PIN or voice passphrase
function authenticateCustomer(db, rawInput, selectedCustomerId = null) {
  const input = (rawInput || '').toString().trim().toLowerCase();
  if (!input) return { matched: false, reason: 'EMPTY' };

  const activeCustomers = (db.customers || []).filter(c => c.status !== 'SUSPENDED');

  // If a specific customer is selected, verify against that customer first
  if (selectedCustomerId) {
    const target = (db.customers || []).find(c => c.id === selectedCustomerId);
    if (!target) return { matched: false, reason: 'NOT_FOUND' };
    if (target.status === 'SUSPENDED') return { matched: false, reason: 'SUSPENDED', customer: target };

    const pinMatch = (target.pin || '').toLowerCase() === input;
    const voiceWords = (target.voicePassphrases || []).map(w => w.toLowerCase());
    const voiceMatch = voiceWords.some(w => w && (input.includes(w) || w.includes(input)));

    if (pinMatch || voiceMatch) {
      return { matched: true, customer: target, method: pinMatch ? 'PIN' : 'VOICE' };
    }
    return { matched: false, reason: 'MISMATCH' };
  }

  // Otherwise auto-detect which active customer matches the PIN or voice phrase
  for (const c of activeCustomers) {
    if ((c.pin || '').toLowerCase() === input) {
      return { matched: true, customer: c, method: 'PIN' };
    }
  }
  for (const c of activeCustomers) {
    const voiceWords = (c.voicePassphrases || []).map(w => w.toLowerCase());
    if (voiceWords.some(w => w && (input.includes(w) || w.includes(input)))) {
      return { matched: true, customer: c, method: 'VOICE' };
    }
  }

  return { matched: false, reason: 'MISMATCH' };
}

function sanitizeCustomer(c) {
  return {
    id: c.id,
    code: c.code,
    name: c.name,
    nameTe: c.nameTe,
    ownerName: c.ownerName || c.name,
    department: c.department,
    departmentTe: c.departmentTe,
    phone: c.phone,
    voicePassphrases: c.voicePassphrases || [],
    monthlyLimit: c.monthlyLimit || 100,
    totalDispensed: c.totalDispensed || 0,
    status: c.status || 'ACTIVE'
  };
}

// ================= API ROUTES =================

// 1. Get system config
app.get('/api/config', (req, res) => {
  const db = readDB();
  res.json({
    systemName: db.config.systemName,
    systemNameTelugu: db.config.systemNameTelugu,
    unitId: db.config.unitId || 'VMC-04',
    defaultLowStockThreshold: db.config.defaultLowStockThreshold || 5,
    hasAdminPin: !!db.config.adminPin
  });
});

// 2. Customers List (public safe info for kiosk selector; full list if admin pin header provided)
app.get('/api/customers', (req, res) => {
  const db = readDB();
  const adminHeader = req.headers['x-admin-pin'];
  const isAdmin = adminHeader && adminHeader === (db.config.adminPin || '9999');

  const list = (db.customers || []).map(c =>
    isAdmin ? c : sanitizeCustomer(c)
  );
  res.json(list);
});

// 3. Register / Create Owner Account (Admin)
app.post('/api/customers', (req, res) => {
  const db = readDB();
  const { name, nameTe, ownerName, department, departmentTe, phone, pin, ownerPin, voicePassphrases, monthlyLimit } = req.body;

  if (!name || !pin) {
    return res.status(400).json({ success: false, message: 'Business name and Access Login PIN are required.' });
  }

  const normalizedPin = pin.toString().trim();
  const normalizedOwnerPin = (ownerPin || (normalizedPin === '5555' ? '5556' : '5555')).toString().trim();
  const adminPin = (db.config.adminPin || '9999').trim();

  if (normalizedPin === adminPin || normalizedOwnerPin === adminPin) {
    return res.status(409).json({ success: false, message: 'Cannot use the Super Admin PIN.' });
  }

  const duplicateAccessPin = (db.customers || []).some(c => (c.pin || '').trim() === normalizedPin);
  if (duplicateAccessPin) {
    return res.status(409).json({
      success: false,
      message: 'This Access Login PIN is already assigned to another owner. Please choose a unique PIN.'
    });
  }

  const duplicateOwnerPin = (db.customers || []).some(c => (c.ownerPin || '').trim() === normalizedOwnerPin);
  if (duplicateOwnerPin) {
    return res.status(409).json({
      success: false,
      message: 'This Main Owner Password is already assigned to another owner. Please choose a unique Owner PIN.'
    });
  }

  const nextNum = (db.customers || []).length + 1;
  const code = `OWN-${String(nextNum).padStart(2, '0')}`;
  const defaultVoices = Array.isArray(voicePassphrases)
    ? voicePassphrases
    : (voicePassphrases ? voicePassphrases.split(',').map(s => s.trim()).filter(Boolean) : [normalizedPin, name.split(' ')[0].toLowerCase()]);

  const newCustomer = {
    id: 'cust_' + Date.now(),
    code,
    name: name.trim(),
    nameTe: (nameTe || name).trim(),
    ownerName: (ownerName || name).trim(),
    department: (department || 'General Warehouse').trim(),
    departmentTe: (departmentTe || 'సాధారణ గోడౌన్').trim(),
    phone: (phone || '').trim(),
    ownerPin: normalizedOwnerPin,
    pin: normalizedPin,
    voicePassphrases: defaultVoices,
    monthlyLimit: parseInt(monthlyLimit, 10) || 100,
    totalDispensed: 0,
    status: 'ACTIVE'
  };

  db.customers.push(newCustomer);
  db.logs.unshift({
    id: 'log_cust_' + Date.now(),
    timestamp: new Date().toISOString(),
    action: 'OWNER_REGISTERED',
    customerId: newCustomer.id,
    customerName: `${newCustomer.name} (${newCustomer.code})`,
    productName: '-',
    quantity: '-',
    location: '-',
    verifiedBy: 'ADMIN',
    notes: `Registered owner ${newCustomer.ownerName} (${newCustomer.code})`
  });

  writeDB(db);
  res.status(201).json({ success: true, customer: newCustomer });
});

// 4. Update Owner / Customer (Admin)
app.put('/api/customers/:id', (req, res) => {
  const db = readDB();
  const idx = (db.customers || []).findIndex(c => c.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Owner not found' });
  }

  const updates = { ...req.body };
  if (typeof updates.voicePassphrases === 'string') {
    updates.voicePassphrases = updates.voicePassphrases.split(',').map(s => s.trim()).filter(Boolean);
  }
  if (updates.monthlyLimit !== undefined) {
    updates.monthlyLimit = parseInt(updates.monthlyLimit, 10) || 100;
  }

  db.customers[idx] = { ...db.customers[idx], ...updates };
  writeDB(db);
  res.json({ success: true, customer: db.customers[idx] });
});

// 4b. Owner-only Password Change (Main Owner Password & Access Login Password)
app.post('/api/owners/:id/passwords', (req, res) => {
  const db = readDB();
  const idx = (db.customers || []).findIndex(c => c.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Owner account not found.' });
  }

  const owner = db.customers[idx];
  const { currentOwnerPin, newOwnerPin, newAccessPin, newVoicePassphrases } = req.body;
  const adminPin = (db.config.adminPin || '9999').trim();

  if (!currentOwnerPin || (currentOwnerPin.toString().trim() !== (owner.ownerPin || '').trim())) {
    return res.status(401).json({
      success: false,
      message: 'Current Main Owner Password is incorrect. Only the Owner can change passwords.'
    });
  }

  if (newOwnerPin) {
    const nextOwnerPin = newOwnerPin.toString().trim();
    if (nextOwnerPin.length < 4) {
      return res.status(400).json({ success: false, message: 'Main Owner Password must be at least 4 digits.' });
    }
    if (nextOwnerPin === adminPin) {
      return res.status(409).json({ success: false, message: 'Please choose a different Owner Password.' });
    }
    const conflict = db.customers.some(c => c.id !== owner.id && (c.ownerPin || '').trim() === nextOwnerPin);
    if (conflict) {
      return res.status(409).json({ success: false, message: 'That Owner Password is already in use.' });
    }
    owner.ownerPin = nextOwnerPin;
  }

  if (newAccessPin) {
    const nextAccessPin = newAccessPin.toString().trim();
    if (nextAccessPin.length < 4) {
      return res.status(400).json({ success: false, message: 'Access Login PIN must be at least 4 digits.' });
    }
    if (nextAccessPin === adminPin) {
      return res.status(409).json({ success: false, message: 'Please choose a different Access Login PIN.' });
    }
    const conflict = db.customers.some(c => c.id !== owner.id && (c.pin || '').trim() === nextAccessPin);
    if (conflict) {
      return res.status(409).json({ success: false, message: 'That Access Login PIN is already in use.' });
    }
    owner.pin = nextAccessPin;
  }

  if (newVoicePassphrases !== undefined) {
    const list = Array.isArray(newVoicePassphrases)
      ? newVoicePassphrases
      : newVoicePassphrases.toString().split(',').map(s => s.trim()).filter(Boolean);
    if (list.length > 0) owner.voicePassphrases = list;
  }

  db.logs.unshift({
    id: 'log_pwd_' + Date.now(),
    timestamp: new Date().toISOString(),
    action: 'PASSWORDS_UPDATED',
    customerId: owner.id,
    customerName: `${owner.name} (${owner.code})`,
    productName: '-',
    quantity: '-',
    location: '-',
    verifiedBy: 'OWNER_MAIN_PIN',
    notes: 'Owner updated Main Owner Password / Access Login PIN'
  });

  writeDB(db);
  res.json({
    success: true,
    message: 'Passwords updated successfully by Owner!',
    customer: sanitizeCustomer(owner)
  });
});

// 5. Delete Customer (Admin)
app.delete('/api/customers/:id', (req, res) => {
  const db = readDB();
  db.customers = (db.customers || []).filter(c => c.id !== req.params.id);
  writeDB(db);
  res.json({ success: true, message: 'Customer deleted' });
});

// 6. Verify Password (Keypad or Voice, Multi-Customer aware)
app.post('/api/verify-password', (req, res) => {
  const { password, type, customerId } = req.body;
  const db = readDB();
  const input = (password || '').toString().trim().toLowerCase();
  const adminPin = (db.config.adminPin || '9999').toLowerCase();

  if (type === 'owner') {
    const matchedOwner = (db.customers || []).find(
      c => c.status !== 'SUSPENDED' && (c.ownerPin || '').trim().toLowerCase() === input
    );
    if (matchedOwner) {
      return res.json({
        success: true,
        role: 'owner',
        owner: sanitizeCustomer(matchedOwner),
        message: `Owner authenticated: ${matchedOwner.name}`
      });
    }
    return res.status(401).json({ success: false, message: 'Invalid Main Owner Password (తప్పుడు యజమాని పాస్‌వర్డ్)' });
  }

  if (type === 'super_admin' || type === 'admin') {
    if (input === adminPin) {
      return res.json({ success: true, role: 'super_admin', message: 'Admin authenticated' });
    }
    return res.status(401).json({ success: false, message: 'Invalid Admin Password' });
  }

  const auth = authenticateCustomer(db, input, customerId);
  if (auth.matched) {
    return res.json({
      success: true,
      role: 'customer',
      method: auth.method,
      customer: sanitizeCustomer(auth.customer),
      message: `Verified: ${auth.customer.name} (${auth.customer.code})`
    });
  }

  if (auth.reason === 'SUSPENDED') {
    return res.status(403).json({
      success: false,
      message: `Account "${auth.customer.name}" is suspended. Contact Admin.`
    });
  }

  // Also allow Admin PIN to unlock kiosk as Admin Operator if entered
  if (input === adminPin && !customerId) {
    const fallbackCust = (db.customers || [])[0];
    return res.json({
      success: true,
      role: 'admin',
      method: 'ADMIN_PIN',
      customer: fallbackCust ? sanitizeCustomer(fallbackCust) : null,
      message: 'Admin Master Override Verified'
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Authentication failed. Check customer PIN or voice phrase. (ధృవీకరణ విఫలమైంది. దయచేసి పిన్ లేదా వాయిస్ సరిచూసుకోండి.)'
  });
});

// 7. Products List (optionally filtered for a specific customer tenant)
app.get('/api/products', (req, res) => {
  const db = readDB();
  const { customerId } = req.query;
  let list = db.products || [];
  if (customerId) {
    list = list.filter(p => !p.customerScope || p.customerScope === 'ALL' || p.customerScope === customerId);
  }
  res.json(list);
});

// 8. Add Product (Service Provider / Admin)
app.post('/api/products', (req, res) => {
  const db = readDB();
  const godown = req.body.godown || 'Godown 1';
  const spot = req.body.spot || 'Rack A';
  const newProduct = {
    id: 'prod_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
    nameEn: req.body.nameEn || 'New Industrial Item',
    nameTe: req.body.nameTe || 'కొత్త వస్తువు',
    shortNameEn: req.body.shortNameEn || req.body.nameEn || 'Item',
    shortNameTe: req.body.shortNameTe || req.body.nameTe || 'వస్తువు',
    category: req.body.category || 'General',
    categoryTe: req.body.categoryTe || 'సాధారణ',
    location: req.body.location || `${godown} - ${spot}`,
    locationTe: req.body.locationTe || `${godown} - ${spot}`,
    shortLocation: (req.body.shortLocation || `${godown}: ${spot}`).toUpperCase(),
    godown,
    spot,
    customerScope: req.body.customerScope || 'ALL',
    quantity: Number.isFinite(parseInt(req.body.quantity, 10)) ? parseInt(req.body.quantity, 10) : 10,
    minThreshold: Number.isFinite(parseInt(req.body.minThreshold, 10)) ? parseInt(req.body.minThreshold, 10) : (db.config.defaultLowStockThreshold || 5),
    unit: req.body.unit || 'Pieces',
    unitTe: req.body.unitTe || 'ముక్కలు',
    image: req.body.image || '/images/toolkit.svg',
    descriptionEn: req.body.descriptionEn || '',
    descriptionTe: req.body.descriptionTe || ''
  };

  db.products.push(newProduct);
  checkAndTriggerAlerts(db);
  writeDB(db);

  res.status(201).json({ success: true, product: newProduct });
});

// 8b. Bulk Import Products from CSV/JSON (Service Provider)
app.post('/api/products/bulk', (req, res) => {
  const db = readDB();
  const items = Array.isArray(req.body.products) ? req.body.products : [];
  if (items.length === 0) {
    return res.status(400).json({ success: false, message: 'No valid products supplied for import.' });
  }

  const added = [];
  items.forEach((item, i) => {
    if (!item.nameEn) return;
    const godown = item.godown || 'Godown 1';
    const location = item.location || `${godown} - Rack A`;
    const prod = {
      id: `prod_${Date.now()}_${i}`,
      nameEn: String(item.nameEn).trim(),
      nameTe: String(item.nameTe || item.nameEn).trim(),
      shortNameEn: String(item.shortNameEn || item.nameEn).trim(),
      shortNameTe: String(item.shortNameTe || item.nameTe || item.nameEn).trim(),
      category: String(item.category || 'General').trim(),
      location,
      locationTe: String(item.locationTe || location).trim(),
      shortLocation: location.split('(')[0].replace(' - ', ': ').trim().toUpperCase(),
      godown,
      spot: item.spot || 'Bay A',
      customerScope: item.customerScope || 'ALL',
      quantity: Number.isFinite(parseInt(item.quantity, 10)) ? Math.max(0, parseInt(item.quantity, 10)) : 10,
      minThreshold: Number.isFinite(parseInt(item.minThreshold, 10)) ? Math.max(1, parseInt(item.minThreshold, 10)) : (db.config.defaultLowStockThreshold || 5),
      unit: String(item.unit || 'Pieces').trim(),
      unitTe: String(item.unitTe || 'ముక్కలు').trim(),
      image: item.image || '/images/toolkit.svg',
      descriptionEn: String(item.descriptionEn || '').trim(),
      descriptionTe: String(item.descriptionTe || '').trim()
    };
    db.products.push(prod);
    added.push(prod);
  });

  checkAndTriggerAlerts(db);
  writeDB(db);
  res.status(201).json({ success: true, count: added.length, products: added });
});

// 9. Update Product / Shift Location (Admin)
app.put('/api/products/:id', (req, res) => {
  const db = readDB();
  const index = db.products.findIndex(p => p.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const oldLocation = db.products[index].location;
  const oldQty = db.products[index].quantity;

  db.products[index] = {
    ...db.products[index],
    ...req.body,
    quantity: req.body.quantity !== undefined ? parseInt(req.body.quantity, 10) : db.products[index].quantity,
    minThreshold: req.body.minThreshold !== undefined ? parseInt(req.body.minThreshold, 10) : db.products[index].minThreshold
  };

  if (req.body.location && !req.body.shortLocation) {
    db.products[index].shortLocation = req.body.location.split('(')[0].replace(' - ', ': ').trim().toUpperCase();
  }

  if (req.body.location && req.body.location !== oldLocation) {
    db.logs.unshift({
      id: 'log_loc_' + Date.now(),
      timestamp: new Date().toISOString(),
      action: 'LOCATION_SHIFTED',
      customerId: 'ADMIN',
      customerName: 'Admin Operator',
      productName: db.products[index].nameEn,
      fromLocation: oldLocation,
      toLocation: db.products[index].location,
      location: db.products[index].location,
      verifiedBy: 'ADMIN',
      notes: `Shifted from ${oldLocation} to ${db.products[index].location}`
    });
  }

  if (req.body.quantity !== undefined && req.body.quantity > oldQty) {
    db.logs.unshift({
      id: 'log_stock_' + Date.now(),
      timestamp: new Date().toISOString(),
      action: 'RESTOCKED',
      customerId: 'ADMIN',
      customerName: 'Admin Operator',
      productName: db.products[index].nameEn,
      quantity: req.body.quantity - oldQty,
      remainingStock: req.body.quantity,
      location: db.products[index].location,
      verifiedBy: 'ADMIN'
    });
  }

  checkAndTriggerAlerts(db);
  writeDB(db);

  res.json({ success: true, product: db.products[index] });
});

// 10. Delete Product (Admin)
app.delete('/api/products/:id', (req, res) => {
  const db = readDB();
  db.products = db.products.filter(p => p.id !== req.params.id);
  db.alerts = (db.alerts || []).filter(a => a.productId !== req.params.id);
  writeDB(db);
  res.json({ success: true, message: 'Product deleted' });
});

// 11. Dispense Product(s) — supports single item OR multi-item tray + multi-customer auth
app.post('/api/dispense', (req, res) => {
  const { productId, quantity, items, password, spokenPhrase, customerId } = req.body;
  const db = readDB();

  const authInput = (password || spokenPhrase || '').toString().trim().toLowerCase();
  const adminPin = (db.config.adminPin || '9999').toLowerCase();

  let auth = authenticateCustomer(db, authInput, customerId);
  let verifiedCustomer = auth.matched ? auth.customer : null;
  let verifyMethod = auth.method || (spokenPhrase ? 'VOICE' : 'PIN');

  if (!auth.matched && authInput === adminPin) {
    verifiedCustomer = (db.customers || []).find(c => c.id === customerId) || null;
    auth = { matched: true };
    verifyMethod = 'ADMIN_PIN';
  }

  if (!auth.matched) {
    return res.status(401).json({
      success: false,
      message: auth.reason === 'SUSPENDED'
        ? 'Customer account suspended. Contact Admin.'
        : 'Authorization failed: Incorrect PIN or Voice Password. (ధృవీకరణ విఫలమైంది: తప్పుడు పిన్ లేదా వాయిస్ పాస్‌వర్డ్)'
    });
  }

  // Normalize requested items (either `items: [{productId, quantity}]` or single `productId, quantity`)
  const requestedItems = Array.isArray(items) && items.length > 0
    ? items
    : [{ productId, quantity: parseInt(quantity, 10) || 1 }];

  let totalRequestedUnits = 0;
  for (const reqItem of requestedItems) {
    const product = db.products.find(p => p.id === reqItem.productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found (వస్తువు కనుగొనబడలేదు)' });
    }
    const qtyToTake = parseInt(reqItem.quantity, 10) || 1;
    if (qtyToTake <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid dispense quantity.' });
    }
    if (product.quantity < qtyToTake) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${product.nameEn}! Only ${product.quantity} ${product.unit} available.`
      });
    }
    totalRequestedUnits += qtyToTake;
  }

  // Check customer quota
  if (verifiedCustomer && verifiedCustomer.monthlyLimit) {
    const nextTotal = (verifiedCustomer.totalDispensed || 0) + totalRequestedUnits;
    if (nextTotal > verifiedCustomer.monthlyLimit) {
      return res.status(403).json({
        success: false,
        message: `Customer quota exceeded for ${verifiedCustomer.name} (${verifiedCustomer.totalDispensed}/${verifiedCustomer.monthlyLimit} used). Contact Admin.`
      });
    }
    verifiedCustomer.totalDispensed = nextTotal;
  }

  const dispensedItems = [];
  let anyLowStock = false;
  const createdLogs = [];

  for (const reqItem of requestedItems) {
    const product = db.products.find(p => p.id === reqItem.productId);
    const qtyToTake = parseInt(reqItem.quantity, 10) || 1;
    product.quantity -= qtyToTake;

    if (product.quantity <= (product.minThreshold || 5)) {
      anyLowStock = true;
    }

    const logEntry = {
      id: 'dispense_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      timestamp: new Date().toISOString(),
      action: 'DISPENSED',
      customerId: verifiedCustomer ? verifiedCustomer.id : 'ADMIN',
      customerName: verifiedCustomer ? `${verifiedCustomer.name} (${verifiedCustomer.code})` : 'Admin Operator',
      productId: product.id,
      productName: product.nameEn,
      productNameTe: product.nameTe,
      quantity: qtyToTake,
      unit: product.unit,
      remainingStock: product.quantity,
      verifiedBy: spokenPhrase ? `VOICE: "${spokenPhrase}"` : `${verifyMethod}: ****`,
      location: product.location,
      locationTe: product.locationTe
    };

    db.logs.unshift(logEntry);
    createdLogs.push(logEntry);
    dispensedItems.push({
      id: product.id,
      nameEn: product.nameEn,
      nameTe: product.nameTe,
      quantityTaken: qtyToTake,
      remainingStock: product.quantity,
      unit: product.unit,
      location: product.location,
      locationTe: product.locationTe
    });
  }

  checkAndTriggerAlerts(db);
  writeDB(db);

  res.json({
    success: true,
    message: 'Items dispensed successfully! Please collect from the tray. (సరుకులు విజయవంతంగా విడుదల చేయబడ్డాయి!)',
    customer: verifiedCustomer ? sanitizeCustomer(verifiedCustomer) : null,
    dispensedItem: dispensedItems[0],
    dispensedItems,
    isLowStock: anyLowStock,
    log: createdLogs[0]
  });
});

// 12. Alerts Endpoint (optionally scoped to an owner's shop)
app.get('/api/alerts', (req, res) => {
  const db = readDB();
  const { customerId } = req.query;
  let active = (db.alerts || []).filter(a => a.status === 'ACTIVE');
  if (customerId) {
    active = active.filter(a => {
      const prod = (db.products || []).find(p => p.id === a.productId);
      const scope = a.customerScope || (prod ? prod.customerScope : 'ALL');
      return !scope || scope === 'ALL' || scope === customerId;
    });
  }
  res.json({
    count: active.length,
    alerts: active
  });
});

// 13. Clear/Acknowledge Alert
app.post('/api/alerts/:id/resolve', (req, res) => {
  const db = readDB();
  const alert = (db.alerts || []).find(a => a.id === req.params.id);
  if (alert) {
    alert.status = 'RESOLVED';
    writeDB(db);
    return res.json({ success: true, message: 'Alert resolved' });
  }
  res.status(404).json({ success: false, message: 'Alert not found' });
});

// 14. Audit Logs Endpoint (optionally filtered by customerId)
app.get('/api/logs', (req, res) => {
  const db = readDB();
  let logs = db.logs || [];
  if (req.query.customerId && req.query.customerId !== 'all') {
    logs = logs.filter(l => l.customerId === req.query.customerId);
  }
  res.json(logs);
});

// 15. Update Admin Settings
app.put('/api/config', (req, res) => {
  const db = readDB();
  const { adminPin, defaultLowStockThreshold } = req.body;

  if (adminPin) db.config.adminPin = adminPin;
  if (defaultLowStockThreshold) db.config.defaultLowStockThreshold = parseInt(defaultLowStockThreshold, 10);

  writeDB(db);
  res.json({ success: true, message: 'Settings updated successfully' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`======================================================`);
  console.log(`GODOWNOS MULTI-CUSTOMER VENDING KIOSK RUNNING ON:`);
  console.log(`http://localhost:${PORT}`);
  console.log(`Customers: Ravi (1234), Lakshmi (2222), Apex (3333)`);
  console.log(`Admin Master PIN: 9999`);
  console.log(`======================================================`);
});
