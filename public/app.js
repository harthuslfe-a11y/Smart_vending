// GodownOS — Clean White (60%) | Gold (30%) | Black (10%) Controller
// Supports Node.js REST API + Offline/Cloudflare Pages localStorage fallback

const DEFAULT_KIOSK_DB = {
  config: {
    adminPin: "9999",
    defaultLowStockThreshold: 5,
    systemName: "Smart Godown & Vending Board",
    systemNameTelugu: "స్మార్ట్ గోడౌన్ & వెండింగ్ బోర్డు",
    unitId: "VMC-04"
  },
  customers: [
    {
      id: "cust_1",
      code: "OWN-01",
      name: "Ravi Constructions",
      nameTe: "రవి కన్స్ట్రక్షన్స్",
      ownerName: "Ravi Kumar",
      department: "Site A · Civil & Rigging",
      departmentTe: "సైట్ A · సివిల్ & రిగ్గింగ్",
      phone: "+91 98480 11223",
      ownerPin: "5555",
      pin: "1234",
      voicePassphrases: ["1234", "ravi", "verify", "open", "తెరువు", "రవి", "సరిచూడు", "పాస్‌వర్డ్", "నమస్కారం"],
      monthlyLimit: 100,
      totalDispensed: 7,
      status: "ACTIVE"
    },
    {
      id: "cust_2",
      code: "OWN-02",
      name: "Lakshmi Logistics",
      nameTe: "లక్ష్మి లాజిస్టిక్స్",
      ownerName: "Lakshmi Devi",
      department: "Fleet & Cargo Securing",
      departmentTe: "ఫ్లీట్ & కార్గో విభాగం",
      phone: "+91 98491 44556",
      ownerPin: "6666",
      pin: "2222",
      voicePassphrases: ["2222", "lakshmi", "cargo", "లక్ష్మి", "సరుకు"],
      monthlyLimit: 80,
      totalDispensed: 2,
      status: "ACTIVE"
    },
    {
      id: "cust_3",
      code: "OWN-03",
      name: "Apex Infra Engineers",
      nameTe: "అపెక్స్ ఇన్‌ఫ్రా ఇంజనీర్స్",
      ownerName: "Suresh Reddy",
      department: "Electrical & Safety Ops",
      departmentTe: "ఎలక్ట్రికల్ & భద్రతా విభాగం",
      phone: "+91 90001 77889",
      ownerPin: "7777",
      pin: "3333",
      voicePassphrases: ["3333", "apex", "safety", "అపెక్స్", "భద్రత"],
      monthlyLimit: 60,
      totalDispensed: 1,
      status: "ACTIVE"
    }
  ],
  products: [
    {
      id: "prod_1",
      nameEn: "Heavy Duty Industrial Ropes",
      nameTe: "భారీ పారిశ్రామిక తాళ్లు",
      shortNameEn: "Ropes",
      shortNameTe: "తాళ్లు",
      category: "Lifting & Rigging",
      location: "Godown 1 - Left Corner (Bay A-01)",
      locationTe: "గోడౌన్ 1 - ఎడమ మూల (బే A-01)",
      shortLocation: "GODOWN 1 · LEFT CORNER",
      godown: "Godown 1",
      spot: "Left Corner",
      customerScope: "cust_1",
      quantity: 14,
      minThreshold: 5,
      unit: "Bundles",
      unitTe: "కట్టలు",
      image: "/images/ropes.svg",
      descriptionEn: "High tensile nylon rope, 20m coil with reinforced loops.",
      descriptionTe: "20 మీటర్ల హై-టెన్సైల్ నైలాన్ తాడు, రీన్‌ఫోర్స్డ్ లూప్‌లతో."
    },
    {
      id: "prod_2",
      nameEn: "Industrial Safety Helmets",
      nameTe: "పారిశ్రామిక రక్షణ హెల్మెట్లు",
      shortNameEn: "Safety Helmet",
      shortNameTe: "హెల్మెట్",
      category: "Safety Equipment (PPE)",
      location: "Godown 2 - Rack A3 (Top Shelf)",
      locationTe: "గోడౌన్ 2 - రాక్ A3 (పై షెల్ఫ్)",
      shortLocation: "GODOWN 2 · RACK A3",
      godown: "Godown 2",
      spot: "Rack A3",
      customerScope: "cust_1",
      quantity: 8,
      minThreshold: 5,
      unit: "Pieces",
      unitTe: "ముక్కలు",
      image: "/images/helmet.svg",
      descriptionEn: "ISI certified impact-resistant helmet with adjustable chin strap.",
      descriptionTe: "ISI సర్టిఫైడ్ ఇంపాక్ట్ రెసిస్టెంట్ హెల్మెట్."
    },
    {
      id: "prod_3",
      nameEn: "Heavy Work Gloves",
      nameTe: "భారీ పని చేతి తొడుగులు",
      shortNameEn: "Gloves",
      shortNameTe: "చేతి తొడుగులు",
      category: "Safety Equipment (PPE)",
      location: "Godown 1 - Shelf 2 (Central Aisle)",
      locationTe: "గోడౌన్ 1 - షెల్ఫ్ 2 (మధ్య నడవ)",
      shortLocation: "GODOWN 1 · SHELF 2",
      godown: "Godown 1",
      spot: "Shelf 2",
      customerScope: "cust_1",
      quantity: 4,
      minThreshold: 6,
      unit: "Pairs",
      unitTe: "జతలు",
      image: "/images/gloves.svg",
      descriptionEn: "Cut-resistant nitrile-coated safety hand gloves.",
      descriptionTe: "కట్-రెసిస్టెంట్ నైట్రైల్ కోటెడ్ భద్రతా చేతి తొడుగులు."
    },
    {
      id: "prod_4",
      nameEn: "Ratchet Cargo Tie-Down Belts",
      nameTe: "రాట్చెట్ కార్గో టై-డౌన్ బెల్టులు",
      shortNameEn: "Ratchet Belts",
      shortNameTe: "రాట్చెట్ బెల్టులు",
      category: "Securing & Fastening",
      location: "Godown 3 - Bay 4 (Right Wing)",
      locationTe: "గోడౌన్ 3 - బే 4 (కుడి విభాగం)",
      shortLocation: "GODOWN 3 · BAY 4",
      godown: "Godown 3",
      spot: "Bay 4",
      customerScope: "cust_2",
      quantity: 18,
      minThreshold: 5,
      unit: "Pieces",
      unitTe: "ముక్కలు",
      image: "/images/belts.svg",
      descriptionEn: "5-ton cargo lashing strap with zinc-plated steel ratchet.",
      descriptionTe: "5-టన్నుల కార్గో లాషింగ్ స్ట్రాప్ రాట్చెట్‌తో."
    },
    {
      id: "prod_5",
      nameEn: "Rechargeable LED Work Torch",
      nameTe: "రీఛార్జ్ చేయగల LED టార్చ్ లైట్",
      shortNameEn: "LED Torch",
      shortNameTe: "టార్చ్ లైట్",
      category: "Lighting & Electrical",
      location: "Godown 1 - Right Bin 05",
      locationTe: "గోడౌన్ 1 - కుడి బిన్ 05",
      shortLocation: "GODOWN 1 · RIGHT BIN 05",
      godown: "Godown 1",
      spot: "Right Bin 05",
      customerScope: "cust_2",
      quantity: 3,
      minThreshold: 5,
      unit: "Pieces",
      unitTe: "ముక్కలు",
      image: "/images/torch.svg",
      descriptionEn: "Waterproof aluminum inspection beam with USB-C fast charging.",
      descriptionTe: "1200 ల్యూమెన్స్ వాటర్‌ప్రూఫ్ రీఛార్జబుల్ టార్చ్."
    },
    {
      id: "prod_6",
      nameEn: "Complete Industrial Tool Kit Set",
      nameTe: "పారిశ్రామిక టూల్ కిట్ బాక్స్",
      shortNameEn: "Tool Kit",
      shortNameTe: "టూల్ కిట్",
      category: "Hand Tools",
      location: "Godown 2 - Section B (Locker 08)",
      locationTe: "గోడౌన్ 2 - విభాగం B (లాకర్ 08)",
      shortLocation: "GODOWN 2 · SECTION B",
      godown: "Godown 2",
      spot: "Section B Locker 08",
      customerScope: "cust_3",
      quantity: 9,
      minThreshold: 4,
      unit: "Sets",
      unitTe: "సెట్లు",
      image: "/images/toolkit.svg",
      descriptionEn: "48-piece chrome-vanadium industrial socket and wrench set.",
      descriptionTe: "48-ముక్కల మెకానిక్ మరియు ఎలక్ట్రీషియన్ టూల్‌కిట్."
    }
  ],
  logs: [
    {
      id: "dispense_init_01",
      timestamp: new Date().toISOString(),
      action: "DISPENSED",
      customerId: "cust_1",
      customerName: "Ravi Constructions (CUST-01)",
      productId: "prod_1",
      productName: "Heavy Duty Industrial Ropes",
      quantity: 2,
      remainingStock: 14,
      verifiedBy: "PIN: ****",
      location: "Godown 1 - Left Corner (Bay A-01)"
    },
    {
      id: "dispense_init_02",
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      action: "DISPENSED",
      customerId: "cust_2",
      customerName: "Lakshmi Logistics (CUST-02)",
      productId: "prod_3",
      productName: "Heavy Work Gloves",
      quantity: 2,
      remainingStock: 4,
      verifiedBy: 'VOICE: "lakshmi"',
      location: "Godown 1 - Shelf 2 (Central Aisle)"
    }
  ]
};

class KioskLocalStore {
  constructor() {
    this.storageKey = 'GODOWNOS_SHOP_ISOLATED_V6';
    this.init();
  }

  init() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) {
        localStorage.setItem(this.storageKey, JSON.stringify(DEFAULT_KIOSK_DB));
      }
    } catch (e) {
      console.warn('LocalStorage unavailable:', e);
    }
  }

  getData() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(DEFAULT_KIOSK_DB));
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_KIOSK_DB));
    }
  }

  saveData(data) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  }

  authenticate(rawInput, selectedCustomerId = null) {
    const db = this.getData();
    const input = (rawInput || '').toString().trim().toLowerCase();
    if (!input) return { success: false, message: 'Please enter PIN or speak password.' };

    const customers = db.customers || [];
    const active = customers.filter(c => c.status !== 'SUSPENDED');

    if (selectedCustomerId) {
      const target = customers.find(c => c.id === selectedCustomerId || c.code === selectedCustomerId);
      if (!target) return { success: false, message: 'Account not found.' };
      if (target.status === 'SUSPENDED') return { success: false, message: 'Account is suspended.' };

      const pinOk = (target.pin || '').toLowerCase() === input;
      const voiceOk = (target.voicePassphrases || []).some(w => {
        const lw = w.toLowerCase();
        return lw && (input.includes(lw) || lw.includes(input));
      });
      if (pinOk || voiceOk) {
        return { success: true, role: 'customer', method: pinOk ? 'PIN' : 'VOICE', customer: target };
      }
      return { success: false, message: 'Incorrect PIN or voice password.' };
    }

    for (const c of active) {
      if ((c.pin || '').toLowerCase() === input) {
        return { success: true, role: 'customer', method: 'PIN', customer: c };
      }
    }
    for (const c of active) {
      const voiceOk = (c.voicePassphrases || []).some(w => {
        const lw = w.toLowerCase();
        return lw && (input.includes(lw) || lw.includes(input));
      });
      if (voiceOk) {
        return { success: true, role: 'customer', method: 'VOICE', customer: c };
      }
    }

    return { success: false, message: 'Authentication failed. Check PIN or voice password.' };
  }

  dispenseItems(items, rawAuth, customerId, spokenPhrase) {
    const db = this.getData();
    const auth = this.authenticate(rawAuth, customerId);
    if (!auth.success) return { success: false, message: auth.message };

    const cust = auth.customer
      ? (db.customers || []).find(c => c.id === auth.customer.id)
      : null;

    let totalUnits = 0;
    for (const reqItem of items) {
      const p = db.products.find(pr => pr.id === reqItem.productId);
      if (!p) return { success: false, message: 'Product not found' };
      if (p.quantity < reqItem.quantity) {
        return { success: false, message: `Insufficient stock for ${p.nameEn}. Only ${p.quantity} left.` };
      }
      totalUnits += reqItem.quantity;
    }

    if (cust && cust.monthlyLimit && (cust.totalDispensed || 0) + totalUnits > cust.monthlyLimit) {
      return { success: false, message: `Limit reached (${cust.totalDispensed}/${cust.monthlyLimit}).` };
    }

    if (cust) {
      cust.totalDispensed = (cust.totalDispensed || 0) + totalUnits;
    }

    const dispensedItems = [];
    let anyLow = false;

    for (const reqItem of items) {
      const p = db.products.find(pr => pr.id === reqItem.productId);
      p.quantity -= reqItem.quantity;
      if (p.quantity <= (p.minThreshold || 5)) anyLow = true;

      db.logs.unshift({
        id: 'dispense_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        timestamp: new Date().toISOString(),
        action: 'DISPENSED',
        customerId: cust ? cust.id : 'ADMIN',
        customerName: cust ? `${cust.name} (${cust.code})` : 'Admin',
        productId: p.id,
        productName: p.nameEn,
        quantity: reqItem.quantity,
        unit: p.unit,
        remainingStock: p.quantity,
        verifiedBy: spokenPhrase ? `VOICE: "${spokenPhrase}"` : `${auth.method}: ****`,
        location: p.location
      });

      dispensedItems.push({
        id: p.id,
        nameEn: p.nameEn,
        nameTe: p.nameTe,
        quantityTaken: reqItem.quantity,
        remainingStock: p.quantity,
        unit: p.unit,
        location: p.location,
        locationTe: p.locationTe
      });
    }

    this.saveData(db);
    return {
      success: true,
      customer: cust,
      dispensedItem: dispensedItems[0],
      dispensedItems,
      isLowStock: anyLow
    };
  }

  getAlerts(customerId = null) {
    const db = this.getData();
    return (db.products || [])
      .filter(p => {
        if (p.quantity > (p.minThreshold || 5)) return false;
        if (customerId) {
          return !p.customerScope || p.customerScope === 'ALL' || p.customerScope === customerId;
        }
        return true;
      })
      .map(p => ({
        id: 'alert_' + p.id,
        productId: p.id,
        customerScope: p.customerScope || 'ALL',
        productName: `${p.nameEn} (${p.nameTe || ''})`,
        currentQuantity: p.quantity,
        minThreshold: p.minThreshold || 5,
        location: p.location,
        locationTe: p.locationTe || p.location,
        status: 'ACTIVE',
        message: `LOW STOCK: "${p.nameEn}" has ${p.quantity} ${p.unit} left (Alert Limit: ${p.minThreshold || 5}). Location: ${p.location}`,
        messageTe: `తక్కువ స్టాక్: "${p.nameTe || p.nameEn}" కేవలం ${p.quantity} ${p.unitTe || 'ముక్కలు'} మాత్రమే మిగిలి ఉన్నాయి (పరిమితి: ${p.minThreshold || 5}). స్థానం: ${p.locationTe || p.location}`
      }));
  }
}

class VendingKioskApp {
  constructor() {
    this.currentLanguage = 'en';
    this.currentScreen = 'lock-screen';
    this.enteredPin = '';
    this.dispenseEnteredPin = '';
    this.urlTenantCode = new URLSearchParams(window.location.search).get('customer');
    this.lockedTenantCustomerId = null;
    this.activeCustomer = null;
    this.customers = [];
    this.products = [];
    this.alerts = [];
    this.tray = [];
    this.pendingDispenseItems = [];
    this.selectedZone = 'all';
    this.searchQuery = '';
    this.pendingAdminTab = null;
    this.adminPinVerified = null;
    this.audioCtx = null;
    this.recognition = null;
    this.voiceContext = 'home';

    this.localStore = new KioskLocalStore();

    this.initAudioContext();
    this.initSpeechRecognition();
    this.initEventListeners();
    this.bootstrap();
  }

  async bootstrap() {
    await Promise.all([this.loadCustomers(), this.loadProducts(), this.loadAlerts()]);
    if (this.urlTenantCode) {
      const match = this.customers.find(
        c => (c.code || '').toLowerCase() === this.urlTenantCode.toLowerCase() || c.id === this.urlTenantCode
      );
      if (match) {
        this.lockedTenantCustomerId = match.id;
        const banner = document.getElementById('kioskTenantBanner');
        if (banner) {
          banner.textContent = `${match.name} (${match.code}) — Enter your PIN or speak password`;
        }
      }
    }
    this.renderProducts();
    this.renderAlerts();
  }

  // ==================== AUDIO & SPEECH ====================
  initAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) this.audioCtx = new AudioContext();
  }

  playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.1) {
    if (!this.audioCtx) return;
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start();
    osc.stop(this.audioCtx.currentTime + duration);
  }

  playKeypadBeep() { this.playTone(860, 'sine', 0.07, 0.12); }

  playSuccessChime() {
    setTimeout(() => this.playTone(523.25, 'triangle', 0.14, 0.18), 0);
    setTimeout(() => this.playTone(659.25, 'triangle', 0.14, 0.18), 110);
    setTimeout(() => this.playTone(783.99, 'triangle', 0.22, 0.2), 220);
  }

  playErrorBuzzer() {
    this.playTone(150, 'sawtooth', 0.22, 0.25);
    setTimeout(() => this.playTone(130, 'sawtooth', 0.25, 0.25), 140);
  }

  playDispenseSound() {
    this.playTone(280, 'square', 0.55, 0.12);
    setTimeout(() => this.playTone(340, 'sine', 0.35, 0.15), 280);
    setTimeout(() => this.playTone(480, 'triangle', 0.28, 0.18), 650);
  }

  speakText(textEn, textTe) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const isTelugu = this.currentLanguage === 'te';
    const text = isTelugu ? (textTe || textEn) : (textEn || textTe);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isTelugu ? 'te-IN' : 'en-IN';
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      const match = voices.find(v => v.lang && v.lang.includes(isTelugu ? 'te' : 'en'));
      if (match) utterance.voice = match;
    }
    window.speechSynthesis.speak(utterance);
  }

  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;

    this.recognition.onstart = () => {
      this.updateVoiceUI(true);
      this.playTone(620, 'sine', 0.08, 0.1);
    };

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      this.showStatusToast(`Heard: "${transcript}"`, 'info');
      if (this.voiceContext === 'home') {
        this.verifyLoginCredentials(transcript, 'VOICE');
      } else if (this.voiceContext === 'dispense') {
        this.executeDispenseConfirmation(transcript, null);
      }
    };

    this.recognition.onerror = () => {
      this.updateVoiceUI(false);
      this.showStatusToast(
        this.currentLanguage === 'te'
          ? 'వాయిస్ సరిగ్గా వినబడలేదు, మళ్ళీ చెప్పండి లేదా పిన్ నొక్కండి'
          : 'Could not recognize speech. Please try again or use keypad.',
        'warning'
      );
    };

    this.recognition.onend = () => {
      this.updateVoiceUI(false);
    };
  }

  startVoiceListening(context = 'home') {
    if (!this.recognition) {
      this.showStatusToast('Voice recognition works in Chrome or Edge over HTTPS / localhost.', 'warning');
      return;
    }
    this.voiceContext = context;
    this.recognition.lang = this.currentLanguage === 'te' ? 'te-IN' : 'en-IN';
    try {
      this.recognition.start();
    } catch (e) {
      // Ignore if already active
    }
  }

  updateVoiceUI(listening) {
    document.querySelectorAll('.voice-action-btn').forEach(btn => {
      btn.classList.toggle('voice-btn-listening', listening);
      const label = btn.querySelector('.btn-voice-text');
      if (label) {
        label.textContent = listening
          ? (this.currentLanguage === 'te' ? 'వినబడుతోంది... చెప్పండి' : 'Listening... Speak Password')
          : (this.currentLanguage === 'te' ? 'వాయిస్ పాస్‌వర్డ్ చెప్పండి' : 'Speak Password (English / తెలుగు)');
      }
    });
    document.querySelectorAll('.audio-visualizer').forEach(v => {
      v.classList.toggle('listening-active', listening);
    });
  }

  // ==================== DATA LOADING ====================
  async loadCustomers(adminPinHeader = null) {
    const pin = adminPinHeader || this.adminPinVerified;
    try {
      const headers = pin ? { 'x-admin-pin': pin } : {};
      const res = await fetch('/api/customers', { headers });
      if (res.ok) {
        this.customers = await res.json();
      } else {
        throw new Error('Fallback');
      }
    } catch (e) {
      this.customers = this.localStore.getData().customers || [];
    }

    const cnt = document.getElementById('providerCustomerCount');
    if (cnt) cnt.textContent = this.customers.length;

    if (this.adminPinVerified) {
      this.renderAdminCustomers();
      this.populateAuditCustomerFilter();
      this.populateProductCustomerScopeDropdown();
      this.populateInventoryOwnerFilter();
    }
    this.updateAdminOverview();
  }

  async loadProducts() {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        this.products = await res.json();
      } else {
        throw new Error('Fallback');
      }
    } catch (e) {
      this.products = this.localStore.getData().products || [];
    }

    const coilEl = document.getElementById('providerCoilStatus');
    if (coilEl) coilEl.textContent = `● ${this.products.length} ITEMS LINKED & READY`;

    this.updateZoneCounts();
    this.renderProducts();
    if (this.adminRole === 'owner' || this.adminPinVerified) {
      this.renderAdminInventory();
    }
    this.updateAdminOverview();
  }

  async loadAlerts() {
    const ownerScopeId = this.adminRole === 'owner' && this.currentOwnerAccount
      ? this.currentOwnerAccount.id
      : null;
    try {
      const qs = ownerScopeId ? `?customerId=${encodeURIComponent(ownerScopeId)}` : '';
      const res = await fetch('/api/alerts' + qs);
      if (res.ok) {
        const data = await res.json();
        this.alerts = data.alerts || [];
      } else {
        throw new Error('Fallback');
      }
    } catch (e) {
      this.alerts = this.localStore.getAlerts(ownerScopeId);
    }
    this.renderAlerts();
    this.updateAdminOverview();
  }

  // ==================== LOCK & UNLOCK ====================
  handleKeypadPress(digit) {
    this.playKeypadBeep();
    if (this.enteredPin.length < 6) {
      this.enteredPin += digit;
      this.updatePinDots('.pin-dot:not(.dispense-pin-dot)', this.enteredPin.length);
    }
  }

  handleKeypadClear() {
    this.playTone(300, 'sine', 0.08);
    this.enteredPin = '';
    this.updatePinDots('.pin-dot:not(.dispense-pin-dot)', 0);
  }

  updatePinDots(selector, count) {
    document.querySelectorAll(selector).forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < count);
    });
  }

  async submitHomePin() {
    if (!this.enteredPin) {
      this.showStatusToast(this.currentLanguage === 'te' ? 'దయచేసి పిన్ నొక్కండి' : 'Please enter your PIN', 'warning');
      return;
    }
    await this.verifyLoginCredentials(this.enteredPin, 'PIN');
  }

  async verifyLoginCredentials(secret, methodLabel) {
    let result = null;
    try {
      const res = await fetch('/api/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: secret,
          type: 'home_login',
          customerId: this.lockedTenantCustomerId
        })
      });
      result = await res.json();
    } catch (e) {
      result = this.localStore.authenticate(secret, this.lockedTenantCustomerId);
    }

    if (result && result.success && result.customer) {
      this.playSuccessChime();
      this.enteredPin = '';
      this.updatePinDots('.pin-dot:not(.dispense-pin-dot)', 0);

      this.activeCustomer = result.customer;
      this.updateActiveCustomerUI();
      this.updateZoneCounts();
      this.renderProducts();

      this.showStatusToast(
        `${methodLabel === 'VOICE' ? 'Voice' : 'PIN'} verified — Welcome ${this.activeCustomer.name}`,
        'success'
      );

      const enMsg = `Welcome ${this.activeCustomer.name}. You can now select items.`;
      const teMsg = `స్వాగతం ${this.activeCustomer.nameTe || this.activeCustomer.name}. మీరు ఇప్పుడు వస్తువులను ఎంచుకోవచ్చు.`;
      this.speakText(enMsg, teMsg);

      this.switchScreen('catalog-screen');
    } else {
      this.playErrorBuzzer();
      this.enteredPin = '';
      this.updatePinDots('.pin-dot:not(.dispense-pin-dot)', 0);
      this.showStatusToast((result && result.message) || 'Invalid PIN or voice password', 'danger');
    }
  }

  updateActiveCustomerUI() {
    const pill = document.getElementById('headerCustomerPill');
    const headerName = document.getElementById('headerCustomerName');
    const railName = document.getElementById('railCustomerName');
    const railCode = document.getElementById('railCustomerCode');
    const railDept = document.getElementById('railCustomerDept');
    const railQuota = document.getElementById('railCustomerQuota');
    const railQuotaBar = document.getElementById('railQuotaBar');

    if (!this.activeCustomer) {
      if (pill) pill.hidden = true;
      return;
    }

    const c = this.activeCustomer;
    const displayName = this.currentLanguage === 'te' ? (c.nameTe || c.name) : c.name;
    const displayDept = this.currentLanguage === 'te' ? (c.departmentTe || c.department) : c.department;
    const used = c.totalDispensed || 0;
    const limit = c.monthlyLimit || 100;
    const pct = Math.min(100, Math.round((used / limit) * 100));

    if (pill) pill.hidden = false;
    if (headerName) headerName.textContent = `${displayName} (${c.code})`;
    if (railCode) railCode.textContent = c.code || 'CUST';
    if (railName) railName.textContent = displayName;
    if (railDept) railDept.textContent = displayDept || '';
    if (railQuota) railQuota.textContent = `${used} / ${limit}`;
    if (railQuotaBar) railQuotaBar.style.width = `${pct}%`;
  }

  logoutCustomer() {
    this.activeCustomer = null;
    this.tray = [];
    this.updateTrayUI();
    this.updateActiveCustomerUI();
    this.enteredPin = '';
    this.updatePinDots('.pin-dot:not(.dispense-pin-dot)', 0);
    this.switchScreen('lock-screen');
  }

  // ==================== CLEAN WHITE/GOLD/BLACK CATALOG ====================
  getVisibleProductsForCustomer() {
    if (!this.activeCustomer) return this.products;
    return this.products.filter(
      p => !p.customerScope || p.customerScope === 'ALL' || p.customerScope === this.activeCustomer.id
    );
  }

  updateZoneCounts() {
    const visible = this.getVisibleProductsForCustomer();
    const allEl = document.getElementById('zoneCountAll');
    const g1El = document.getElementById('zoneCountG1');
    const g2El = document.getElementById('zoneCountG2');
    const g3El = document.getElementById('zoneCountG3');

    if (allEl) allEl.textContent = visible.length;
    if (g1El) g1El.textContent = visible.filter(p => (p.godown || p.location || '').includes('Godown 1')).length;
    if (g2El) g2El.textContent = visible.filter(p => (p.godown || p.location || '').includes('Godown 2')).length;
    if (g3El) g3El.textContent = visible.filter(p => (p.godown || p.location || '').includes('Godown 3')).length;
  }

  filterZone(zone) {
    this.selectedZone = zone;
    document.querySelectorAll('.zone-btn').forEach(btn => {
      const active = btn.dataset.zone === zone;
      btn.className = active
        ? 'zone-btn w-full flex items-center justify-between px-3.5 py-2 rounded-lg bg-gold-soft text-ink border border-gold font-semibold text-sm transition-colors'
        : 'zone-btn w-full flex items-center justify-between px-3.5 py-2 rounded-lg bg-surface text-ink border border-line hover:bg-gold-soft font-semibold text-sm transition-colors';
    });
    this.renderProducts();
  }

  handleSearch(query) {
    this.searchQuery = (query || '').trim().toLowerCase();
    this.renderProducts();
  }

  renderProducts() {
    const grid = document.getElementById('productsGrid');
    const countLabel = document.getElementById('catalog-count');
    if (!grid) return;

    const scoped = this.getVisibleProductsForCustomer();
    const filtered = scoped.filter(p => {
      const matchesZone = this.selectedZone === 'all' ||
        (p.godown === this.selectedZone) ||
        (p.location && p.location.includes(this.selectedZone));
      if (!matchesZone) return false;

      if (!this.searchQuery) return true;
      const haystack = `${p.nameEn} ${p.nameTe || ''} ${p.location} ${p.locationTe || ''} ${p.category || ''}`.toLowerCase();
      return haystack.includes(this.searchQuery);
    });

    if (countLabel) {
      countLabel.textContent = `${filtered.length} ${filtered.length === 1 ? 'ITEM' : 'ITEMS'}`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="col-span-full rounded-xl bg-card border border-line p-8 text-center text-ink-muted">No items found for this filter.</div>`;
      return;
    }

    grid.innerHTML = filtered.map(p => {
      const isOut = p.quantity <= 0;
      const shortLoc = p.shortLocation || (p.location ? p.location.split('(')[0].toUpperCase() : 'GODOWN');
      const unitLabel = this.currentLanguage === 'te' ? (p.unitTe || p.unit || 'ముక్కలు') : (p.unit || 'Units');
      const desc = this.currentLanguage === 'te' ? (p.descriptionTe || p.descriptionEn) : p.descriptionEn;
      const takeLabel = isOut
        ? (this.currentLanguage === 'te' ? 'స్టాక్ లేదు' : 'Out of Stock')
        : (this.currentLanguage === 'te' ? 'తీసుకోండి' : 'Take Item');

      return `
        <article class="catalog-card h-full bg-card border border-line hover:border-gold rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
          <div>
            <!-- Item Photo + Gold Location Tag + Black Stock Pill -->
            <div class="relative aspect-[4/3] bg-surface overflow-hidden border-b border-line">
              <img src="${p.image || '/images/toolkit.svg'}" alt="${p.nameEn}" class="w-full h-full object-cover" onerror="this.src='/images/toolkit.svg'">
              <span class="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-gold text-ink font-mono text-[11px] font-bold shadow-sm">
                📍 ${shortLoc}
              </span>
              <span class="stock-badge absolute bottom-3 right-3 px-2.5 py-1 rounded-md ${isOut ? 'bg-danger text-white' : 'bg-ink text-gold-bright'} font-mono text-[11px] font-bold shadow-sm">
                ${isOut ? 'OUT OF STOCK' : `${p.quantity} ${unitLabel.toUpperCase()}`}
              </span>
            </div>

            <!-- Card Details -->
            <div class="p-4 flex flex-col gap-2.5">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="inline-block font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-surface border border-line text-ink-muted mb-1">
                    ${p.category || 'General'}
                  </span>
                  <h3 class="font-bold text-base text-ink leading-snug">${p.nameEn}</h3>
                  <p class="text-xs font-semibold text-amber-700 mt-0.5">${p.nameTe || ''}</p>
                </div>
                <button type="button" onclick="window.kiosk.listenProduct('${p.id}')" title="Listen in English / Telugu"
                  class="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-gold-soft border border-gold-border text-ink hover:bg-gold transition-colors">
                  <span class="material-symbols-outlined text-[19px]" aria-hidden="true">volume_up</span>
                </button>
              </div>

              <!-- Where It Is Located Box -->
              <div class="px-3 py-2 rounded-lg bg-gold-soft border border-gold-border flex items-center gap-2">
                <span class="material-symbols-outlined text-[18px] text-amber-700 shrink-0" aria-hidden="true">location_on</span>
                <div class="min-w-0">
                  <p class="text-xs font-bold text-ink truncate">${p.location}</p>
                  <p class="text-[11px] text-ink-muted truncate">${p.locationTe || ''}</p>
                </div>
              </div>

              ${desc ? `<p class="text-xs text-ink-muted leading-relaxed">${desc}</p>` : ''}
            </div>
          </div>

          <!-- Footer Controls -->
          <footer class="px-4 py-3 bg-surface border-t border-line flex items-center justify-between gap-2">
            <div role="group" aria-label="Select quantity" class="inline-flex items-center rounded-lg bg-white border border-line overflow-hidden">
              <button type="button" onclick="window.kiosk.changeCardQty('${p.id}', -1)" ${isOut ? 'disabled' : ''} class="w-8 h-9 inline-flex items-center justify-center text-ink hover:bg-gold-soft disabled:opacity-40 font-bold">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">remove</span>
              </button>
              <input type="text" id="qty-input-${p.id}" value="1" readonly class="w-8 bg-transparent border-0 p-0 text-center font-mono text-sm font-bold text-ink focus:ring-0">
              <button type="button" onclick="window.kiosk.changeCardQty('${p.id}', 1)" ${isOut ? 'disabled' : ''} class="w-8 h-9 inline-flex items-center justify-center text-ink hover:bg-gold-soft disabled:opacity-40 font-bold">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
              </button>
            </div>

            <button type="button" onclick="window.kiosk.addToTray('${p.id}')" ${isOut ? 'disabled' : ''} title="Add to tray to take multiple items"
              class="h-9 px-2.5 rounded-lg bg-white border border-line text-ink hover:bg-gold-soft hover:border-gold disabled:opacity-40 inline-flex items-center justify-center transition-colors">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add_shopping_cart</span>
            </button>

            <button type="button" onclick="window.kiosk.initiateSingleDispense('${p.id}')" ${isOut ? 'disabled' : ''}
              class="flex-1 h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-gold text-ink font-bold text-sm hover:bg-gold-bright disabled:bg-gray-200 disabled:text-gray-400 transition-colors shadow-sm">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">${isOut ? 'block' : 'bolt'}</span>
              <span>${takeLabel}</span>
            </button>
          </footer>
        </article>
      `;
    }).join('');
  }

  changeCardQty(productId, delta) {
    const input = document.getElementById(`qty-input-${productId}`);
    const p = this.products.find(item => item.id === productId);
    if (!input || !p) return;

    let val = (parseInt(input.value, 10) || 1) + delta;
    if (val < 1) val = 1;
    if (val > p.quantity) {
      val = p.quantity;
      this.showStatusToast(`Max available stock is ${p.quantity}`, 'warning');
    }
    input.value = val;
    this.playKeypadBeep();
  }

  listenProduct(productId) {
    const p = this.products.find(item => item.id === productId);
    if (!p) return;
    this.playTone(620, 'sine', 0.08, 0.1);
    const en = `Item: ${p.nameEn}. Type: ${p.category || 'General'}. Location: ${p.location}. Available quantity: ${p.quantity} ${p.unit}.`;
    const te = `వస్తువు: ${p.nameTe || p.nameEn}. స్థానం: ${p.locationTe || p.location}. అందుబాటులో ఉన్న పరిమాణం: ${p.quantity} ${p.unitTe || 'ముక్కలు'}.`;
    this.speakText(en, te);
    this.showStatusToast(`Speaking details: ${p.nameEn}`, 'info');
  }

  listenAllProducts() {
    const visible = this.getVisibleProductsForCustomer();
    const ropes = visible.find(p => (p.shortNameEn || '').includes('Ropes') || p.nameEn.includes('Ropes'));
    let en = `Inventory has ${visible.length} items available. `;
    let te = `ఇన్వెంటరీలో ${visible.length} వస్తువులు అందుబాటులో ఉన్నాయి. `;
    if (ropes) {
      en += `Ropes are in ${ropes.location}, with ${ropes.quantity} ${ropes.unit} available. `;
      te += `తాళ్లు ${ropes.locationTe || ropes.location} వద్ద ఉన్నాయి, ${ropes.quantity} కట్టలు అందుబాటులో ఉన్నాయి. `;
    }
    en += `Select items and verify your password to take them.`;
    te += `వస్తువులను ఎంచుకుని, తీసుకోవడానికి మీ పాస్‌వర్డ్ నిర్ధారించండి.`;
    this.speakText(en, te);
  }

  // ==================== TRAY & DISPENSE ====================
  addToTray(productId) {
    const p = this.products.find(item => item.id === productId);
    const input = document.getElementById(`qty-input-${productId}`);
    const qty = parseInt(input ? input.value : 1, 10) || 1;
    if (!p || p.quantity < qty) return;

    const existing = this.tray.find(t => t.productId === productId);
    if (existing) {
      existing.quantity = Math.min(p.quantity, existing.quantity + qty);
    } else {
      this.tray.push({ productId, quantity: qty });
    }
    this.playKeypadBeep();
    this.updateTrayUI();
    this.showStatusToast(`Added ${qty} × ${p.shortNameEn || p.nameEn}`, 'info');
  }

  updateTrayUI() {
    const btn = document.getElementById('openTrayBtn');
    const lbl = document.getElementById('trayBtnLabel');
    if (!btn || !lbl) return;
    const total = this.tray.reduce((sum, item) => sum + item.quantity, 0);
    btn.hidden = total <= 0;
    if (total > 0) {
      lbl.textContent = `Take Selected (${total})`;
    }
  }

  openTrayCheckout() {
    if (this.tray.length === 0) return;
    this.openDispenseModalWithItems([...this.tray], true);
  }

  initiateSingleDispense(productId) {
    const input = document.getElementById(`qty-input-${productId}`);
    const qty = parseInt(input ? input.value : 1, 10) || 1;
    this.openDispenseModalWithItems([{ productId, quantity: qty }], false);
  }

  openDispenseModalWithItems(items, clearTrayOnSuccess) {
    this.pendingDispenseItems = items;
    this.clearTrayOnSuccess = clearTrayOnSuccess;
    this.dispenseEnteredPin = '';
    this.updatePinDots('.dispense-pin-dot', 0);

    const badge = document.getElementById('dispenseCustomerBadge');
    if (badge) {
      badge.textContent = this.activeCustomer
        ? `ACCOUNT: ${this.activeCustomer.name.toUpperCase()} (${this.activeCustomer.code})`
        : 'CONFIRM ORDER';
    }

    const summaryEl = document.getElementById('dispenseSummaryList');
    const firstProd = this.products.find(p => p.id === items[0].productId);
    if (summaryEl) {
      summaryEl.innerHTML = items.map(it => {
        const p = this.products.find(pr => pr.id === it.productId);
        if (!p) return '';
        return `
          <div class="p-2.5 rounded-lg bg-surface border border-line flex items-center gap-3">
            <img src="${p.image || '/images/toolkit.svg'}" class="w-12 h-12 rounded-md object-cover bg-white border border-line">
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-ink truncate">${p.nameEn} (${p.nameTe || ''})</div>
              <div class="text-xs text-ink-muted truncate">📍 ${p.location}</div>
            </div>
            <div class="font-mono text-sm font-bold text-ink bg-gold-soft px-2.5 py-1 rounded border border-gold-border shrink-0">${it.quantity} ${p.unit}</div>
          </div>
        `;
      }).join('');
    }

    const animImg = document.getElementById('animDropItem');
    if (animImg && firstProd) animImg.src = firstProd.image || '/images/ropes.svg';

    document.getElementById('dispenseAuthWrapper').classList.remove('hidden');
    document.getElementById('dispenseSimWrapper').classList.add('hidden');
    document.getElementById('dispenseModal').classList.add('active');

    const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
    const en = `Please type your PIN or speak your password to take ${totalUnits} items.`;
    const te = `${totalUnits} వస్తువులను తీసుకోవడానికి దయచేసి మీ పిన్ నొక్కండి లేదా పాస్‌వర్డ్ చెప్పండి.`;
    this.speakText(en, te);
  }

  closeDispenseModal() {
    document.getElementById('dispenseModal').classList.remove('active');
    this.pendingDispenseItems = [];
    this.dispenseEnteredPin = '';
  }

  handleDispenseKeypadPress(digit) {
    this.playKeypadBeep();
    if (this.dispenseEnteredPin.length < 6) {
      this.dispenseEnteredPin += digit;
      this.updatePinDots('.dispense-pin-dot', this.dispenseEnteredPin.length);
    }
  }

  handleDispenseKeypadClear() {
    this.playTone(300, 'sine', 0.08);
    this.dispenseEnteredPin = '';
    this.updatePinDots('.dispense-pin-dot', 0);
  }

  async submitDispenseWithPin() {
    if (!this.dispenseEnteredPin) {
      this.showStatusToast(this.currentLanguage === 'te' ? 'దయచేసి పిన్ నమోదు చేయండి' : 'Please enter password PIN', 'warning');
      return;
    }
    await this.executeDispenseConfirmation(null, this.dispenseEnteredPin);
  }

  async executeDispenseConfirmation(spokenPhrase, pin) {
    if (!this.pendingDispenseItems || this.pendingDispenseItems.length === 0) return;

    const customerId = this.activeCustomer ? this.activeCustomer.id : null;

    let result = null;
    try {
      const res = await fetch('/api/dispense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: this.pendingDispenseItems,
          password: pin,
          spokenPhrase,
          customerId
        })
      });
      result = await res.json();
    } catch (e) {
      result = this.localStore.dispenseItems(
        this.pendingDispenseItems,
        pin || spokenPhrase,
        customerId,
        spokenPhrase
      );
    }

    if (result && result.success) {
      this.playSuccessChime();
      this.playDispenseSound();

      if (result.customer) {
        this.activeCustomer = result.customer;
        this.updateActiveCustomerUI();
      }
      if (this.clearTrayOnSuccess) {
        this.tray = [];
        this.updateTrayUI();
      }

      document.getElementById('dispenseAuthWrapper').classList.add('hidden');
      document.getElementById('dispenseSimWrapper').classList.remove('hidden');

      const coil = document.getElementById('animCoil');
      const dropItem = document.getElementById('animDropItem');
      coil.classList.add('rotating');
      setTimeout(() => {
        dropItem.classList.add('dropping');
        this.playTone(400, 'triangle', 0.2, 0.28);
      }, 1100);

      const dispensed = result.dispensedItem;
      const en = `Done. ${dispensed.quantityTaken} ${dispensed.unit} of ${dispensed.nameEn} released from ${dispensed.location}.`;
      const te = `పూర్తయింది! ${dispensed.locationTe || dispensed.location} నుండి సరుకులు విడుదల చేయబడ్డాయి.`;
      this.speakText(en, te);

      await Promise.all([this.loadProducts(), this.loadAlerts(), this.loadCustomers()]);

      setTimeout(() => {
        this.closeDispenseModal();
        dropItem.classList.remove('dropping');
        coil.classList.remove('rotating');
      }, 3800);
    } else {
      this.playErrorBuzzer();
      this.dispenseEnteredPin = '';
      this.updatePinDots('.dispense-pin-dot', 0);
      this.showStatusToast((result && result.message) || 'Wrong PIN or password', 'danger');
    }
  }

  // ==================== OWNER / ADMIN ALERTS ====================
  renderAlerts() {
    document.querySelectorAll('.alert-count-badge').forEach(b => {
      b.textContent = this.alerts.length;
    });

    const adminAlerts = document.getElementById('adminAlertsContainer');
    if (!adminAlerts) return;

    if (this.alerts.length === 0) {
      adminAlerts.innerHTML = `<div class="p-4 rounded-xl bg-success-soft border border-emerald-200 text-success font-semibold text-sm">✓ All items have healthy stock above their alert limits.</div>`;
    } else {
      adminAlerts.innerHTML = this.alerts.map(a => `
        <div class="p-4 rounded-xl bg-danger-soft border border-red-200 flex flex-wrap items-center justify-between gap-4">
          <div class="flex-1 min-w-[260px]">
            <span class="inline-block font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-danger text-white">LOW STOCK ALERT · LIMIT &le; ${a.minThreshold}</span>
            <div class="font-bold text-base text-ink mt-1">${a.productName}</div>
            <p class="text-xs text-ink-muted mt-0.5">${this.currentLanguage === 'te' ? (a.messageTe || a.message) : a.message}</p>
            <div class="mt-2 p-2.5 rounded-lg bg-white border border-red-200 font-mono text-xs text-ink">
              📱 Owner SMS Alert: ${a.productName} has ${a.currentQuantity} left at ${a.location}.
            </div>
          </div>
          <div class="flex gap-2">
            <button type="button" onclick="window.kiosk.quickRestock('${a.productId}', 10)" class="px-4 py-2 rounded-lg bg-gold text-ink font-bold text-xs hover:bg-gold-bright shadow-sm">
              +10 Restock
            </button>
            <button type="button" onclick="window.kiosk.resolveAlert('${a.id}')" class="px-4 py-2 rounded-lg bg-white border border-line text-ink font-semibold text-xs hover:bg-surface">
              Dismiss
            </button>
          </div>
        </div>
      `).join('');
    }
  }

  async resolveAlert(alertId) {
    try {
      await fetch(`/api/alerts/${alertId}/resolve`, { method: 'POST' });
    } catch (e) {
      // Ignore offline
    }
    this.alerts = this.alerts.filter(a => a.id !== alertId);
    this.renderAlerts();
    this.showStatusToast('Alert dismissed', 'info');
  }

  // ==================== SEPARATE OWNER & ADMIN LOGINS ====================
  openOwnerPinPrompt(targetTab = 'inventory') {
    this.pendingAdminTab = targetTab;
    const input = document.getElementById('ownerPinInput');
    if (input) input.value = '';
    document.getElementById('ownerPinModal').classList.add('active');
    setTimeout(() => input && input.focus(), 80);
  }

  async submitOwnerPinModal() {
    const input = document.getElementById('ownerPinInput');
    const pin = (input ? input.value : '').trim();
    if (!pin) return;

    let authData = null;
    try {
      const res = await fetch('/api/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pin, type: 'owner' })
      });
      authData = await res.json();
    } catch (e) {
      const db = this.localStore.getData();
      const owner = (db.customers || []).find(c => c.status !== 'SUSPENDED' && (c.ownerPin || '') === pin);
      authData = owner ? { success: true, role: 'owner', owner } : { success: false, message: 'Invalid Main Owner Password' };
    }

    if (authData && authData.success && authData.role === 'owner') {
      this.adminRole = 'owner';
      this.currentOwnerAccount = authData.owner || null;
      this.adminPinVerified = null;

      this.closeModal('ownerPinModal');
      this.playSuccessChime();
      await Promise.all([this.loadCustomers(null), this.loadProducts(), this.loadAlerts()]);

      this.configureRoleDashboardUI();
      this.renderAdminInventory();
      this.switchScreen('admin-screen');
      this.switchAdminTab(this.pendingAdminTab || 'inventory');
      this.loadAdminLogs();
    } else {
      this.playErrorBuzzer();
      this.showStatusToast((authData && authData.message) || 'Invalid Main Owner Password', 'danger');
    }
  }

  openAdminPinPrompt(targetTab = 'customers') {
    this.pendingAdminTab = targetTab;
    const input = document.getElementById('adminPinInput');
    if (input) input.value = '';
    document.getElementById('adminPinModal').classList.add('active');
    setTimeout(() => input && input.focus(), 80);
  }

  async submitAdminPinModal() {
    const input = document.getElementById('adminPinInput');
    const pin = (input ? input.value : '').trim();
    if (!pin) return;

    let authData = null;
    try {
      const res = await fetch('/api/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pin, type: 'super_admin' })
      });
      authData = await res.json();
    } catch (e) {
      const db = this.localStore.getData();
      authData = pin === (db.config.adminPin || '9999')
        ? { success: true, role: 'super_admin' }
        : { success: false, message: 'Invalid Admin Password' };
    }

    if (authData && authData.success && authData.role === 'super_admin') {
      this.adminRole = 'super_admin';
      this.currentOwnerAccount = null;
      this.adminPinVerified = pin;

      this.closeModal('adminPinModal');
      this.playSuccessChime();
      await Promise.all([
        this.loadCustomers(this.adminPinVerified),
        this.loadProducts(),
        this.loadAlerts()
      ]);

      this.configureRoleDashboardUI();
      this.renderAdminInventory();
      this.switchScreen('admin-screen');
      this.switchAdminTab(this.pendingAdminTab || 'customers');
      this.loadAdminLogs();
    } else {
      this.playErrorBuzzer();
      this.showStatusToast((authData && authData.message) || 'Invalid Admin Password', 'danger');
    }
  }

  configureRoleDashboardUI() {
    const isSuper = this.adminRole === 'super_admin';
    const badge = document.getElementById('dashboardRoleBadge');
    const heading = document.getElementById('dashboardHeading');
    const subtitle = document.getElementById('dashboardSubtitle');

    // Strictly hide/show using HTML hidden attribute ([hidden] { display: none !important; })
    const btnCustomers = document.getElementById('tabBtnCustomers');
    const btnHardware = document.getElementById('tabBtnHardware');
    const btnPasswords = document.getElementById('tabBtnPasswords');
    const overviewBar = document.getElementById('adminOverviewBar');
    const invFilterWrap = document.getElementById('adminInventoryOwnerFilterWrapper');
    const prodScopeWrap = document.getElementById('prodScopeFieldWrapper');

    if (btnCustomers) btnCustomers.hidden = !isSuper;
    if (btnHardware) btnHardware.hidden = !isSuper;
    if (btnPasswords) btnPasswords.hidden = isSuper;
    if (overviewBar) overviewBar.hidden = !isSuper;
    if (invFilterWrap) invFilterWrap.hidden = !isSuper;
    if (prodScopeWrap) prodScopeWrap.hidden = !isSuper;

    if (!isSuper) {
      // Clear any Super Admin rows from DOM when logged in as an Owner
      const custTbody = document.getElementById('adminCustomersTbody');
      if (custTbody) custTbody.innerHTML = '';
    }

    this.updateAdminOverview();

    if (isSuper) {
      if (badge) badge.textContent = 'ADMIN CONSOLE · COMPLETE OVERVIEW';
      if (heading) heading.textContent = 'All Owners, Passwords & Godown Overview';
      if (subtitle) subtitle.textContent = 'Full overview of every business shop, owner passwords, access PINs, stock, alerts, and logs.';
    } else {
      const ownerLabel = this.currentOwnerAccount ? `${this.currentOwnerAccount.name} (${this.currentOwnerAccount.code})` : 'My Shop';
      if (badge) badge.textContent = `OWNER PANEL · ${ownerLabel.toUpperCase()}`;
      if (heading) heading.textContent = `${this.currentOwnerAccount ? this.currentOwnerAccount.name : 'My Shop'} — Stock & Passwords`;
      if (subtitle) subtitle.textContent = 'View and manage only your shop items, low-stock alerts, activity log, and passwords.';

      const pwdCurr = document.getElementById('pwdCurrentOwnerPin');
      const pwdOwn = document.getElementById('pwdNewOwnerPin');
      const pwdAcc = document.getElementById('pwdNewAccessPin');
      const pwdVoices = document.getElementById('pwdNewVoices');
      if (pwdCurr) pwdCurr.value = '';
      if (pwdOwn) pwdOwn.value = '';
      if (pwdAcc) pwdAcc.value = '';
      if (pwdVoices && this.currentOwnerAccount) {
        pwdVoices.value = (this.currentOwnerAccount.voicePassphrases || []).join(', ');
      }
    }
  }

  updateAdminOverview() {
    if (this.adminRole !== 'super_admin') return;
    const totalUnits = this.products.reduce((s, p) => s + (parseInt(p.quantity, 10) || 0), 0);
    const elOwners = document.getElementById('ovTotalOwners');
    const elProds = document.getElementById('ovTotalProducts');
    const elUnits = document.getElementById('ovTotalUnits');
    const elAlerts = document.getElementById('ovTotalAlerts');
    if (elOwners) elOwners.textContent = this.customers.length;
    if (elProds) elProds.textContent = this.products.length;
    if (elUnits) elUnits.textContent = totalUnits;
    if (elAlerts) elAlerts.textContent = this.alerts.length;
  }

  populateInventoryOwnerFilter() {
    const sel = document.getElementById('adminInventoryOwnerFilter');
    if (!sel) return;
    const curr = sel.value || 'all';
    sel.innerHTML = `<option value="all">All Shops / Owners</option>` +
      this.customers.map(c => `<option value="${c.id}">${c.name} (${c.code})</option>`).join('');
    sel.value = curr;
  }

  exitAdminPanel() {
    this.adminRole = null;
    this.currentOwnerAccount = null;
    this.adminPinVerified = null;
    this.switchScreen(this.activeCustomer ? 'catalog-screen' : 'lock-screen');
  }

  async submitOwnerPasswordChange() {
    if (this.adminRole !== 'owner' || !this.currentOwnerAccount) {
      this.showStatusToast('Only an authenticated Owner can change these passwords.', 'danger');
      return;
    }

    const currentOwnerPin = (document.getElementById('pwdCurrentOwnerPin').value || '').trim();
    const newOwnerPin = (document.getElementById('pwdNewOwnerPin').value || '').trim();
    const newAccessPin = (document.getElementById('pwdNewAccessPin').value || '').trim();
    const newVoicePassphrases = (document.getElementById('pwdNewVoices').value || '').trim();

    if (!currentOwnerPin) {
      this.showStatusToast('Please enter your current Main Owner Password.', 'warning');
      return;
    }

    let result = null;
    try {
      const res = await fetch(`/api/owners/${this.currentOwnerAccount.id}/passwords`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentOwnerPin,
          newOwnerPin: newOwnerPin || undefined,
          newAccessPin: newAccessPin || undefined,
          newVoicePassphrases: newVoicePassphrases || undefined
        })
      });
      result = await res.json();
    } catch (e) {
      const db = this.localStore.getData();
      const idx = (db.customers || []).findIndex(c => c.id === this.currentOwnerAccount.id);
      if (idx === -1) {
        result = { success: false, message: 'Owner not found.' };
      } else if ((db.customers[idx].ownerPin || '') !== currentOwnerPin) {
        result = { success: false, message: 'Current Main Owner Password is incorrect.' };
      } else {
        if (newOwnerPin) db.customers[idx].ownerPin = newOwnerPin;
        if (newAccessPin) db.customers[idx].pin = newAccessPin;
        if (newVoicePassphrases) {
          db.customers[idx].voicePassphrases = newVoicePassphrases.split(',').map(s => s.trim()).filter(Boolean);
        }
        this.localStore.saveData(db);
        result = { success: true, message: 'Passwords updated successfully by Owner!', customer: db.customers[idx] };
      }
    }

    if (result && result.success) {
      this.playSuccessChime();
      if (result.customer) {
        this.currentOwnerAccount = result.customer;
        if (this.activeCustomer && this.activeCustomer.id === result.customer.id) {
          this.activeCustomer = result.customer;
        }
      }
      document.getElementById('pwdCurrentOwnerPin').value = '';
      document.getElementById('pwdNewOwnerPin').value = '';
      document.getElementById('pwdNewAccessPin').value = '';
      this.showStatusToast(result.message || 'Passwords updated!', 'success');
      this.loadAdminLogs();
    } else {
      this.playErrorBuzzer();
      this.showStatusToast((result && result.message) || 'Password update failed', 'danger');
    }
  }

  switchAdminTab(tabName) {
    // Enforce strict role separation on tabs
    if (this.adminRole === 'owner' && (tabName === 'customers' || tabName === 'hardware')) {
      tabName = 'inventory';
    }
    if (this.adminRole === 'super_admin' && tabName === 'passwords') {
      tabName = 'customers';
    }

    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
      const active = btn.dataset.tab === tabName;
      btn.className = active
        ? 'admin-tab-btn active px-4 py-2.5 rounded-lg bg-ink text-white font-semibold text-sm inline-flex items-center gap-2 shadow-sm'
        : 'admin-tab-btn px-4 py-2.5 rounded-lg bg-card text-ink border border-line font-semibold text-sm inline-flex items-center gap-2 hover:bg-gold-soft';
    });
    document.querySelectorAll('.admin-tab-pane').forEach(pane => {
      const show = pane.id === `tab-${tabName}`;
      pane.hidden = !show;
      pane.classList.toggle('hidden', !show);
    });
    if (tabName === 'logs') this.loadAdminLogs();
    if (tabName === 'customers' && this.adminRole === 'super_admin') this.renderAdminCustomers();
    if (tabName === 'inventory') this.renderAdminInventory();
  }

  renderAdminInventory() {
    const tbody = document.getElementById('adminInventoryTbody');
    if (!tbody) return;

    let visibleList = this.products;
    if (this.adminRole === 'owner' && this.currentOwnerAccount) {
      visibleList = this.products.filter(
        p => !p.customerScope || p.customerScope === 'ALL' || p.customerScope === this.currentOwnerAccount.id
      );
    } else if (this.adminRole === 'super_admin') {
      const shopFilter = document.getElementById('adminInventoryOwnerFilter')?.value || 'all';
      if (shopFilter !== 'all') {
        visibleList = this.products.filter(p => p.customerScope === shopFilter);
      }
    }

    tbody.innerHTML = visibleList.map(p => {
      const th = p.minThreshold !== undefined ? p.minThreshold : 5;
      const isLow = p.quantity <= th;
      const scopeCust = p.customerScope && p.customerScope !== 'ALL'
        ? this.customers.find(c => c.id === p.customerScope)
        : null;
      const scopeLabel = scopeCust ? `${scopeCust.name}` : 'All Users';

      return `
        <tr>
          <td>
            <div class="flex items-center gap-3">
              <img src="${p.image || '/images/toolkit.svg'}" class="w-11 h-11 rounded-lg object-cover bg-surface border border-line">
              <div>
                <div class="font-bold text-ink">${p.nameEn}</div>
                <div class="text-xs text-amber-700 font-medium">${p.nameTe || ''}</div>
              </div>
            </div>
          </td>
          <td>
            <span class="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-surface border border-line text-ink">
              ${p.category || 'General'}
            </span>
          </td>
          <td>
            <div class="text-xs font-bold text-ink">📍 ${p.location}</div>
            <div class="text-[11px] text-ink-muted">${p.locationTe || ''}</div>
          </td>
          <td>
            <span class="font-mono text-sm font-bold ${isLow ? 'text-danger' : 'text-success'}">${p.quantity}</span>
            <span class="text-xs text-ink-muted">${p.unit}</span>
            ${isLow ? `<div class="font-mono text-[10px] font-bold text-danger">LOW (&le; ${th})</div>` : ''}
          </td>
          <td class="font-mono font-semibold text-ink">${th}</td>
          <td>
            <span class="text-xs font-semibold px-2 py-0.5 rounded ${scopeCust ? 'bg-gold-soft border border-gold-border text-ink' : 'bg-surface border border-line text-ink-muted'}">
              ${scopeLabel}
            </span>
          </td>
          <td>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="window.kiosk.openProductModal('${p.id}')" class="px-2.5 py-1 rounded-md bg-surface border border-line text-ink font-semibold text-xs hover:bg-gold-soft">
                Edit / Move
              </button>
              <button type="button" onclick="window.kiosk.quickRestock('${p.id}', 10)" class="px-2.5 py-1 rounded-md bg-gold text-ink font-bold text-xs hover:bg-gold-bright">
                +10 Stock
              </button>
              <button type="button" onclick="window.kiosk.deleteProduct('${p.id}')" class="px-2.5 py-1 rounded-md bg-danger-soft text-danger border border-red-200 font-semibold text-xs hover:bg-red-100">
                Delete
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  populateProductCustomerScopeDropdown(selectedVal = 'ALL') {
    const sel = document.getElementById('prodFormCustomerScope');
    if (!sel) return;
    sel.innerHTML = `<option value="ALL">All Customers (Shared)</option>` +
      this.customers.map(c => `<option value="${c.id}">${c.name} (${c.code}) Only</option>`).join('');
    sel.value = selectedVal || 'ALL';
  }

  toggleCustomCategory(val) {
    const customInput = document.getElementById('prodFormCategoryCustom');
    if (!customInput) return;
    customInput.hidden = val !== 'CUSTOM';
    if (val === 'CUSTOM') customInput.focus();
  }

  openProductModal(productId = null) {
    const p = productId ? this.products.find(item => item.id === productId) : null;
    const defaultScope = this.adminRole === 'owner' && this.currentOwnerAccount
      ? this.currentOwnerAccount.id
      : 'ALL';
    this.populateProductCustomerScopeDropdown(p ? (p.customerScope || 'ALL') : defaultScope);

    document.getElementById('productModalTitle').textContent = p ? `Edit / Move: ${p.nameEn}` : 'Add Item to Godown';
    document.getElementById('prodFormId').value = p ? p.id : '';
    document.getElementById('prodFormNameEn').value = p ? p.nameEn : '';
    document.getElementById('prodFormNameTe').value = p ? (p.nameTe || '') : '';
    document.getElementById('prodFormGodown').value = p ? (p.godown || 'Godown 1') : 'Godown 1';

    const catSelect = document.getElementById('prodFormCategory');
    const catCustom = document.getElementById('prodFormCategoryCustom');
    const currentCat = p ? (p.category || 'General') : 'Lifting & Rigging';
    const hasOption = Array.from(catSelect.options).some(o => o.value === currentCat);
    if (hasOption) {
      catSelect.value = currentCat;
      catCustom.hidden = true;
      catCustom.value = '';
    } else {
      catSelect.value = 'CUSTOM';
      catCustom.hidden = false;
      catCustom.value = currentCat;
    }

    const imgVal = p ? (p.image || '/images/toolkit.svg') : '/images/toolkit.svg';
    document.getElementById('prodFormImageUrl').value = imgVal;
    document.getElementById('prodFormPreview').src = imgVal;
    if (imgVal.startsWith('/images/')) {
      document.getElementById('prodFormImagePreset').value = imgVal;
    }

    document.getElementById('prodFormLocationEn').value = p ? p.location : '';
    document.getElementById('prodFormLocationTe').value = p ? (p.locationTe || '') : '';
    document.getElementById('prodFormQty').value = p ? p.quantity : 15;
    document.getElementById('prodFormThreshold').value = p ? (p.minThreshold || 5) : 5;
    document.getElementById('prodFormUnit').value = p ? (p.unit || 'Pieces') : 'Pieces';
    document.getElementById('productModal').classList.add('active');
  }

  applyPresetImage(val) {
    document.getElementById('prodFormImageUrl').value = val;
    document.getElementById('prodFormPreview').src = val;
  }

  handleProductPhotoUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 480;
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.82);
        document.getElementById('prodFormImageUrl').value = compressedUrl;
        document.getElementById('prodFormPreview').src = compressedUrl;
        this.showStatusToast('Photo attached!', 'success');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  async saveProductForm() {
    const id = document.getElementById('prodFormId').value;
    const catSelectVal = document.getElementById('prodFormCategory').value;
    const category = catSelectVal === 'CUSTOM'
      ? (document.getElementById('prodFormCategoryCustom').value.trim() || 'General')
      : catSelectVal;

    const qtyVal = parseInt(document.getElementById('prodFormQty').value, 10);
    const thVal = parseInt(document.getElementById('prodFormThreshold').value, 10);

    const scope = this.adminRole === 'owner' && this.currentOwnerAccount
      ? this.currentOwnerAccount.id
      : (document.getElementById('prodFormCustomerScope').value || 'ALL');

    const payload = {
      nameEn: document.getElementById('prodFormNameEn').value.trim(),
      nameTe: document.getElementById('prodFormNameTe').value.trim(),
      category,
      customerScope: scope,
      godown: document.getElementById('prodFormGodown').value,
      image: document.getElementById('prodFormImageUrl').value.trim() || '/images/toolkit.svg',
      location: document.getElementById('prodFormLocationEn').value.trim(),
      locationTe: document.getElementById('prodFormLocationTe').value.trim(),
      quantity: Number.isFinite(qtyVal) ? qtyVal : 0,
      minThreshold: Number.isFinite(thVal) ? thVal : 5,
      unit: document.getElementById('prodFormUnit').value.trim() || 'Pieces'
    };
    payload.shortLocation = payload.location.split('(')[0].replace(' - ', ' · ').trim().toUpperCase();

    try {
      if (id) {
        await fetch(`/api/products/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
    } catch (e) {
      const db = this.localStore.getData();
      if (id) {
        const idx = db.products.findIndex(pr => pr.id === id);
        if (idx >= 0) db.products[idx] = { ...db.products[idx], ...payload };
      } else {
        db.products.push({ id: 'prod_' + Date.now(), ...payload });
      }
      this.localStore.saveData(db);
    }

    this.closeModal('productModal');
    this.playSuccessChime();
    this.showStatusToast('Item saved to godown!', 'success');
    await Promise.all([this.loadProducts(), this.loadAlerts()]);
  }

  // ==================== WAY 2: BULK CSV IMPORT & TEMPLATE ====================
  downloadCsvTemplate() {
    const csv = [
      'nameEn,nameTe,category,godown,location,locationTe,quantity,minThreshold,unit,customerScope,image',
      'Steel Chains,స్టీల్ గొలుసులు,Lifting & Rigging,Godown 1,Godown 1 - Rack B2,గోడౌన్ 1 - రాక్ B2,20,5,Pieces,ALL,/images/ropes.svg',
      'Safety Goggles,భద్రతా కళ్ళద్దాలు,Safety Equipment (PPE),Godown 2,Godown 2 - Bin C4,గోడౌన్ 2 - బిన్ C4,15,4,Pieces,ALL,/images/helmet.svg'
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'godown_items_template.csv';
    a.click();
    URL.revokeObjectURL(url);
    this.showStatusToast('Downloaded sample CSV template', 'info');
  }

  handleBulkCsvUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target.result || '';
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        this.showStatusToast('CSV file has no product rows.', 'warning');
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
      const products = [];

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        if (!cols[0]) continue;
        const row = {};
        headers.forEach((h, idx) => { row[h] = cols[idx] || ''; });
        if (this.adminRole === 'owner' && this.currentOwnerAccount) {
          row.customerScope = this.currentOwnerAccount.id;
        }
        if (row.nameEn) products.push(row);
      }

      if (products.length === 0) {
        this.showStatusToast('No valid rows found in CSV.', 'warning');
        return;
      }

      try {
        await fetch('/api/products/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ products })
        });
      } catch (err) {
        const db = this.localStore.getData();
        products.forEach((item, idx) => {
          const godown = item.godown || 'Godown 1';
          const loc = item.location || `${godown} - Rack A`;
          db.products.push({
            id: `prod_${Date.now()}_${idx}`,
            nameEn: item.nameEn,
            nameTe: item.nameTe || item.nameEn,
            category: item.category || 'General',
            godown,
            location: loc,
            locationTe: item.locationTe || loc,
            shortLocation: loc.split('(')[0].replace(' - ', ' · ').trim().toUpperCase(),
            quantity: Number.isFinite(parseInt(item.quantity, 10)) ? parseInt(item.quantity, 10) : 10,
            minThreshold: Number.isFinite(parseInt(item.minThreshold, 10)) ? parseInt(item.minThreshold, 10) : 5,
            unit: item.unit || 'Pieces',
            customerScope: item.customerScope || 'ALL',
            image: item.image || '/images/toolkit.svg'
          });
        });
        this.localStore.saveData(db);
      }

      event.target.value = '';
      this.playSuccessChime();
      this.showStatusToast(`Uploaded ${products.length} items from CSV!`, 'success');
      await Promise.all([this.loadProducts(), this.loadAlerts()]);
    };
    reader.readAsText(file, 'UTF-8');
  }

  async quickRestock(productId, amount) {
    const p = this.products.find(item => item.id === productId);
    if (!p) return;
    const nextQty = p.quantity + amount;

    try {
      await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: nextQty })
      });
    } catch (e) {
      const db = this.localStore.getData();
      const idx = db.products.findIndex(pr => pr.id === productId);
      if (idx >= 0) db.products[idx].quantity = nextQty;
      this.localStore.saveData(db);
    }

    this.playSuccessChime();
    this.showStatusToast(`Added +${amount} stock to ${p.nameEn}. Total: ${nextQty}`, 'success');
    await Promise.all([this.loadProducts(), this.loadAlerts()]);
  }

  async deleteProduct(productId) {
    if (!confirm('Remove this item from your godown?')) return;
    try {
      await fetch(`/api/products/${productId}`, { method: 'DELETE' });
    } catch (e) {
      const db = this.localStore.getData();
      db.products = db.products.filter(p => p.id !== productId);
      this.localStore.saveData(db);
    }
    this.showStatusToast('Item deleted', 'info');
    await Promise.all([this.loadProducts(), this.loadAlerts()]);
  }

  // ==================== BUSINESS OWNERS DIRECTORY (ADMIN ONLY) ====================
  renderAdminCustomers() {
    const tbody = document.getElementById('adminCustomersTbody');
    if (!tbody) return;
    if (this.adminRole !== 'super_admin') {
      tbody.innerHTML = '';
      return;
    }

    tbody.innerHTML = this.customers.map(c => {
      const active = c.status !== 'SUSPENDED';
      const voices = (c.voicePassphrases || []).join(', ');
      return `
        <tr>
          <td>
            <div class="font-mono text-[11px] font-bold text-amber-700">${c.code}</div>
            <div class="font-bold text-ink">${c.name}</div>
            <div class="text-xs text-ink-muted">Owner: <strong>${c.ownerName || c.name}</strong> ${c.nameTe ? `· ${c.nameTe}` : ''}</div>
          </td>
          <td>
            <div class="text-xs font-medium text-ink">${c.department || '-'}</div>
            <div class="font-mono text-xs text-ink-muted">${c.phone || ''}</div>
          </td>
          <td>
            <span class="inline-block font-mono text-xs font-bold px-2.5 py-1 rounded bg-gold-soft border border-gold-border text-ink">
              OWNER PIN: ${c.ownerPin || '5555'}
            </span>
          </td>
          <td>
            <div class="font-mono text-xs font-bold text-ink">LOGIN PIN: ${c.pin || '****'}</div>
            <div class="text-xs text-ink-muted truncate max-w-[180px]" title="${voices}">${voices}</div>
          </td>
          <td class="font-mono font-semibold text-ink">${c.totalDispensed || 0} / ${c.monthlyLimit || 100}</td>
          <td>
            <span class="font-mono text-[11px] font-bold px-2 py-1 rounded ${active ? 'bg-success-soft text-success border border-emerald-200' : 'bg-danger-soft text-danger border border-red-200'}">
              ${c.status || 'ACTIVE'}
            </span>
          </td>
          <td>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="window.kiosk.copyCustomerLink('${c.code}')" title="Copy dedicated link for this owner" class="px-2.5 py-1 rounded-md bg-gold-soft border border-gold-border text-ink font-semibold text-xs hover:bg-gold-tint">Copy Link</button>
              <button type="button" onclick="window.kiosk.openCustomerModal('${c.id}')" class="px-2.5 py-1 rounded-md bg-surface border border-line text-ink font-semibold text-xs hover:bg-gold-soft">Edit</button>
              <button type="button" onclick="window.kiosk.toggleCustomerStatus('${c.id}')" class="px-2.5 py-1 rounded-md bg-surface border border-line text-ink font-semibold text-xs">
                ${active ? 'Pause' : 'Enable'}
              </button>
              <button type="button" onclick="window.kiosk.deleteCustomer('${c.id}')" class="px-2.5 py-1 rounded-md bg-danger-soft text-danger border border-red-200 font-semibold text-xs">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  copyCustomerLink(code) {
    const url = `${window.location.origin}${window.location.pathname}?customer=${encodeURIComponent(code)}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    this.showStatusToast(`Copied link for ${code}`, 'info');
  }

  openCustomerModal(customerId = null) {
    const c = customerId ? this.customers.find(item => item.id === customerId) : null;
    document.getElementById('customerModalTitle').textContent = c ? `Edit Owner: ${c.name}` : 'Add Business Owner';
    document.getElementById('custFormId').value = c ? c.id : '';
    document.getElementById('custFormName').value = c ? c.name : '';
    document.getElementById('custFormNameTe').value = c ? (c.nameTe || '') : '';
    document.getElementById('custFormOwnerName').value = c ? (c.ownerName || '') : '';
    document.getElementById('custFormDept').value = c ? (c.department || '') : '';
    document.getElementById('custFormPhone').value = c ? (c.phone || '') : '';
    document.getElementById('custFormOwnerPin').value = c ? (c.ownerPin || '5555') : '';
    document.getElementById('custFormPin').value = c ? (c.pin || '') : '';
    document.getElementById('custFormLimit').value = c ? (c.monthlyLimit || 100) : 100;
    document.getElementById('custFormVoices').value = c ? (c.voicePassphrases || []).join(', ') : '';
    document.getElementById('customerModal').classList.add('active');
  }

  async saveCustomerForm() {
    const id = document.getElementById('custFormId').value;
    const name = document.getElementById('custFormName').value.trim();
    const ownerName = document.getElementById('custFormOwnerName').value.trim() || name;
    const ownerPin = document.getElementById('custFormOwnerPin').value.trim();
    const pin = document.getElementById('custFormPin').value.trim();
    const voicesRaw = document.getElementById('custFormVoices').value.trim();

    const payload = {
      name,
      nameTe: document.getElementById('custFormNameTe').value.trim() || name,
      ownerName,
      department: document.getElementById('custFormDept').value.trim() || 'General Warehouse',
      phone: document.getElementById('custFormPhone').value.trim(),
      ownerPin,
      pin,
      monthlyLimit: parseInt(document.getElementById('custFormLimit').value, 10) || 100,
      voicePassphrases: voicesRaw
        ? voicesRaw.split(',').map(s => s.trim()).filter(Boolean)
        : [pin, name.split(' ')[0].toLowerCase()]
    };

    try {
      const res = await fetch(id ? `/api/customers/${id}` : '/api/customers', {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        this.playErrorBuzzer();
        this.showStatusToast(data.message || 'Could not save owner', 'danger');
        return;
      }
    } catch (e) {
      const db = this.localStore.getData();
      if (id) {
        const idx = db.customers.findIndex(c => c.id === id);
        if (idx >= 0) db.customers[idx] = { ...db.customers[idx], ...payload };
      } else {
        if (db.customers.some(c => c.pin === pin || c.ownerPin === ownerPin)) {
          this.showStatusToast('Access PIN or Owner PIN already assigned!', 'danger');
          return;
        }
        const code = `OWN-${String(db.customers.length + 1).padStart(2, '0')}`;
        db.customers.push({ id: 'cust_' + Date.now(), code, totalDispensed: 0, status: 'ACTIVE', ...payload });
      }
      this.localStore.saveData(db);
    }

    this.closeModal('customerModal');
    this.playSuccessChime();
    this.showStatusToast(`Saved "${name}" (Owner PIN: ${ownerPin} · Access PIN: ${pin})`, 'success');
    await this.loadCustomers(this.adminPinVerified);
  }

  async toggleCustomerStatus(customerId) {
    const c = this.customers.find(item => item.id === customerId);
    if (!c) return;
    const nextStatus = c.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';

    try {
      await fetch(`/api/customers/${customerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
    } catch (e) {
      const db = this.localStore.getData();
      const idx = db.customers.findIndex(cu => cu.id === customerId);
      if (idx >= 0) db.customers[idx].status = nextStatus;
      this.localStore.saveData(db);
    }

    this.showStatusToast(`${c.name} is now ${nextStatus}`, 'info');
    await this.loadCustomers(this.adminPinVerified);
  }

  async deleteCustomer(customerId) {
    if (this.customers.length <= 1) {
      this.showStatusToast('At least one customer account must remain.', 'warning');
      return;
    }
    if (!confirm('Remove this customer account?')) return;

    try {
      await fetch(`/api/customers/${customerId}`, { method: 'DELETE' });
    } catch (e) {
      const db = this.localStore.getData();
      db.customers = db.customers.filter(c => c.id !== customerId);
      this.localStore.saveData(db);
    }
    this.showStatusToast('Customer deleted', 'info');
    await this.loadCustomers(this.adminPinVerified);
  }

  // ==================== ACTIVITY LOGS & PERSONAL HISTORY ====================
  populateAuditCustomerFilter() {
    const sel = document.getElementById('auditCustomerFilter');
    if (!sel) return;
    const currentVal = sel.value || 'all';
    sel.innerHTML = `<option value="all">All Customers &amp; Owner</option>` +
      this.customers.map(c => `<option value="${c.id}">${c.name} (${c.code})</option>`).join('');
    sel.value = currentVal;
  }

  async loadAdminLogs() {
    const filterEl = document.getElementById('auditCustomerFilter');
    let customerId = filterEl ? filterEl.value : 'all';
    if (this.adminRole === 'owner' && this.currentOwnerAccount) {
      customerId = this.currentOwnerAccount.id;
      if (filterEl) filterEl.closest('div').hidden = true;
    } else if (filterEl) {
      filterEl.closest('div').hidden = false;
    }

    let logs = [];
    try {
      const res = await fetch(`/api/logs?customerId=${encodeURIComponent(customerId)}`);
      if (res.ok) logs = await res.json();
    } catch (e) {
      logs = this.localStore.getData().logs || [];
      if (customerId !== 'all') logs = logs.filter(l => l.customerId === customerId);
    }

    const tbody = document.getElementById('adminLogsTbody');
    if (!tbody) return;
    tbody.innerHTML = logs.map(l => `
      <tr>
        <td class="font-mono text-xs text-ink-muted">${new Date(l.timestamp).toLocaleString()}</td>
        <td class="font-semibold text-ink">${l.customerName || 'System'}</td>
        <td><span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-gold-soft border border-gold-border text-ink">${l.action}</span></td>
        <td class="text-ink">${l.productName || '-'}</td>
        <td class="font-mono font-bold text-ink">${l.quantity !== undefined ? l.quantity : '-'}</td>
        <td class="font-mono text-ink-muted">${l.remainingStock !== undefined ? l.remainingStock : '-'}</td>
        <td class="text-xs text-ink-muted">${l.location || l.toLocation || '-'}</td>
        <td class="font-mono text-xs font-semibold text-amber-700">${l.verifiedBy || l.notes || '-'}</td>
      </tr>
    `).join('');
  }

  async openCustomerHistoryModal() {
    if (!this.activeCustomer) return;
    document.getElementById('historyModalCustCode').textContent = `${this.activeCustomer.code} · ${this.activeCustomer.name}`;
    document.getElementById('historyModalTitle').textContent = this.currentLanguage === 'te' ? 'నా విడుదల చరిత్ర' : 'My History';

    let logs = [];
    try {
      const res = await fetch(`/api/logs?customerId=${encodeURIComponent(this.activeCustomer.id)}`);
      if (res.ok) logs = await res.json();
    } catch (e) {
      logs = (this.localStore.getData().logs || []).filter(l => l.customerId === this.activeCustomer.id);
    }

    const tbody = document.getElementById('customerHistoryTbody');
    if (tbody) {
      tbody.innerHTML = logs.length === 0
        ? `<tr><td colspan="5" class="text-center text-ink-muted py-6">No items taken yet.</td></tr>`
        : logs.map(l => `
            <tr>
              <td class="font-mono text-xs text-ink-muted">${new Date(l.timestamp).toLocaleString()}</td>
              <td class="font-semibold text-ink">${l.productName}</td>
              <td class="font-mono font-bold text-ink">${l.quantity}</td>
              <td class="text-xs text-ink-muted">${l.location || '-'}</td>
              <td class="font-mono text-xs text-amber-700">${l.verifiedBy || '-'}</td>
            </tr>
          `).join('');
    }
    document.getElementById('customerHistoryModal').classList.add('active');
  }

  // ==================== NAVIGATION, I18N, PWA & TOAST ====================
  switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) {
      target.classList.add('active');
      this.currentScreen = screenId;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.remove('active');
  }

  setLanguage(lang) {
    this.currentLanguage = lang;
    document.querySelectorAll('.lang-btn').forEach(btn => {
      const active = btn.dataset.lang === lang;
      btn.className = active
        ? 'lang-btn px-3.5 py-1.5 rounded-md bg-ink text-white font-semibold text-sm transition-colors'
        : 'lang-btn px-3.5 py-1.5 rounded-md text-ink-muted hover:text-ink font-semibold text-sm transition-colors';
    });

    document.querySelectorAll('[data-i18n-en]').forEach(el => {
      el.textContent = lang === 'te' ? el.getAttribute('data-i18n-te') : el.getAttribute('data-i18n-en');
    });

    this.updateActiveCustomerUI();
    this.renderProducts();
    this.renderAlerts();
    this.speakText('Language switched to English.', 'భాష తెలుగులోకి మార్చబడింది.');
  }

  showStatusToast(msg, type = 'info') {
    const toast = document.getElementById('statusToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.className = `status-toast show toast-${type}`;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
  }

  initEventListeners() {
    document.querySelectorAll('#homeNumpad .kiosk-key[data-num]').forEach(btn => {
      btn.addEventListener('click', () => this.handleKeypadPress(btn.dataset.num));
    });
    document.getElementById('homePinClear')?.addEventListener('click', () => this.handleKeypadClear());
    document.getElementById('homePinSubmit')?.addEventListener('click', () => this.submitHomePin());
    document.getElementById('homeVoiceBtn')?.addEventListener('click', () => this.startVoiceListening('home'));

    document.querySelectorAll('#dispenseNumpad .kiosk-key[data-num]').forEach(btn => {
      btn.addEventListener('click', () => this.handleDispenseKeypadPress(btn.dataset.num));
    });
    document.getElementById('dispensePinClear')?.addEventListener('click', () => this.handleDispenseKeypadClear());
    document.getElementById('dispensePinSubmit')?.addEventListener('click', () => this.submitDispenseWithPin());
    document.getElementById('dispenseVoiceBtn')?.addEventListener('click', () => this.startVoiceListening('dispense'));
    document.getElementById('closeDispenseModalBtn')?.addEventListener('click', () => this.closeDispenseModal());

    window.addEventListener('keydown', (e) => {
      const dispenseOpen = document.getElementById('dispenseModal')?.classList.contains('active');
      const anyOtherModalOpen = Array.from(document.querySelectorAll('.modal-overlay.active'))
        .some(m => m.id !== 'dispenseModal');
      if (anyOtherModalOpen) return;

      if (dispenseOpen) {
        if (e.key >= '0' && e.key <= '9') this.handleDispenseKeypadPress(e.key);
        else if (e.key === 'Backspace') this.handleDispenseKeypadClear();
        else if (e.key === 'Enter') this.submitDispenseWithPin();
        return;
      }

      if (this.currentScreen === 'lock-screen') {
        if (e.key >= '0' && e.key <= '9') this.handleKeypadPress(e.key);
        else if (e.key === 'Backspace') this.handleKeypadClear();
        else if (e.key === 'Enter') this.submitHomePin();
      }
    });

    this.initPwaSupport();
  }

  initPwaSupport() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('Service worker registration failed:', err);
      });
    }

    this.deferredInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      const btn = document.getElementById('installAppBtn');
      if (btn) btn.hidden = false;
    });

    window.addEventListener('appinstalled', () => {
      this.deferredInstallPrompt = null;
      const btn = document.getElementById('installAppBtn');
      if (btn) btn.hidden = true;
      this.showStatusToast('GodownOS App installed!', 'success');
    });
  }

  async promptInstallApp() {
    if (!this.deferredInstallPrompt) return;
    this.deferredInstallPrompt.prompt();
    const choice = await this.deferredInstallPrompt.userChoice;
    if (choice && choice.outcome === 'accepted') {
      this.deferredInstallPrompt = null;
      const btn = document.getElementById('installAppBtn');
      if (btn) btn.hidden = true;
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.kiosk = new VendingKioskApp();
});
