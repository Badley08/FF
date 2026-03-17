// =============================================
// DEVICE DATABASE
// Charge data.json + data1.json et les fusionne
// =============================================

let deviceDB = { android: [], ios: [], emulator: [] };
let currentPlatformBasic    = 'android';
let currentPlatformAdvanced = 'android';

// =============================================
// CHARGEMENT ET FUSION DES DEUX JSON
// =============================================
async function loadDeviceDB() {
  try {
    const [res0, res1] = await Promise.all([
      fetch('data.json'),
      fetch('data1.json')
    ]);

    const d0 = res0.ok ? await res0.json() : { android: [], ios: [], emulator: [] };
    const d1 = res1.ok ? await res1.json() : { android: [], ios: [], emulator: [] };

    deviceDB = mergeDBs(d0, d1);

    console.log(
      `Base de données chargée — Android: ${deviceDB.android.length}, iOS: ${deviceDB.ios.length}, Emulateur: ${deviceDB.emulator.length}`
    );
  } catch (e) {
    console.warn('Erreur de chargement des bases de données:', e);
  }
}

// data1.json a priorité — on ajoute de data.json seulement les modèles absents
function mergeDBs(d0, d1) {
  const result = {};
  const platforms = ['android', 'ios', 'emulator'];

  platforms.forEach(plat => {
    const base    = d1[plat] || [];
    const extras  = d0[plat] || [];
    const seen    = new Set(base.map(d => d.model.toLowerCase().trim()));
    const unique  = extras.filter(d => !seen.has(d.model.toLowerCase().trim()));
    result[plat]  = [...base, ...unique];
  });

  return result;
}

// =============================================
// ACCESSEURS
// =============================================
function getDevicesForMode(mode) {
  const plat = mode === 'basic' ? currentPlatformBasic : currentPlatformAdvanced;
  return deviceDB[plat] || [];
}

function findDevice(modelName, mode) {
  if (!modelName) return null;
  const q = modelName.toLowerCase().trim();
  return getDevicesForMode(mode).find(d => d.model.toLowerCase().trim() === q) || null;
}

function searchDevices(query, mode) {
  if (!query || query.length < 1) return [];
  const q = query.toLowerCase();
  return getDevicesForMode(mode)
    .filter(d => d.model.toLowerCase().includes(q))
    .slice(0, 10);
}

// =============================================
// AUTOCOMPLETE — indépendant par mode
// =============================================
let selectedIndexBasic = -1;
let selectedIndexAdv   = -1;

document.addEventListener('DOMContentLoaded', () => {
  loadDeviceDB().then(() => {
    initAutocomplete('basic-device-model', 'basic-autocomplete', 'basic');
    initAutocomplete('adv-device-model',   'adv-autocomplete',   'advanced');
  });
});

function initAutocomplete(inputId, dropdownId, mode) {
  const input    = document.getElementById(inputId);
  const dropdown = document.getElementById(dropdownId);
  if (!input || !dropdown) return;

  // Saisie
  input.addEventListener('input', () => {
    const query   = input.value.trim();
    const results = searchDevices(query, mode);

    if (mode === 'basic') selectedIndexBasic = -1;
    else                  selectedIndexAdv   = -1;

    if (!query || results.length === 0) {
      dropdown.classList.remove('open');
      dropdown.innerHTML = '';
      return;
    }

    dropdown.innerHTML = results.map((d, i) => `
      <div class="autocomplete-item" data-index="${i}"
           onclick="selectDevice('${escQ(d.model)}', '${mode}')">
        <i class="fa-solid fa-mobile-screen-button"></i>
        <span>${d.model}</span>
        <small class="ac-ram">${d.ram}GB</small>
      </div>
    `).join('');

    dropdown.classList.add('open');
  });

  // Navigation clavier
  input.addEventListener('keydown', (e) => {
    const items = dropdown.querySelectorAll('.autocomplete-item');
    if (!items.length) return;

    let idx = mode === 'basic' ? selectedIndexBasic : selectedIndexAdv;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      idx = Math.min(idx + 1, items.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      idx = Math.max(idx - 1, 0);
    } else if (e.key === 'Enter' && idx >= 0) {
      e.preventDefault();
      const label = items[idx].querySelector('span')?.textContent.trim();
      if (label) selectDevice(label, mode);
      return;
    } else if (e.key === 'Escape') {
      dropdown.classList.remove('open');
      return;
    }

    if (mode === 'basic') selectedIndexBasic = idx;
    else                  selectedIndexAdv   = idx;

    items.forEach((item, i) => item.classList.toggle('highlighted', i === idx));
  });

  // Fermer au clic extérieur
  document.addEventListener('click', (e) => {
    if (!e.target.closest(`#${inputId}`) && !e.target.closest(`#${dropdownId}`)) {
      dropdown.classList.remove('open');
    }
  });
}

// =============================================
// SÉLECTION D'UN APPAREIL — auto-remplissage
// =============================================
function selectDevice(model, mode) {
  const isBasic    = mode === 'basic';
  const inputId    = isBasic ? 'basic-device-model' : 'adv-device-model';
  const dropdownId = isBasic ? 'basic-autocomplete'  : 'adv-autocomplete';

  const input    = document.getElementById(inputId);
  const dropdown = document.getElementById(dropdownId);
  if (!input || !dropdown) return;

  input.value = model;
  dropdown.classList.remove('open');

  const device = findDevice(model, mode);
  if (!device) return;

  if (isBasic) {
    // Mode basique : remplit seulement la RAM
    const ramEl = document.getElementById('basic-ram');
    if (ramEl) ramEl.value = device.ram + ' GB';
  } else {
    // Mode avancé : remplit tous les champs
    const fields = {
      'adv-ram':        device.ram + ' GB',
      'adv-storage':    device.storage + ' GB',
      'adv-resolution': device.resolution || '',
      'adv-gpu':        device.gpu || ''
    };
    Object.entries(fields).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    });
  }
}

// =============================================
// UTILITAIRES
// =============================================
function escQ(str) {
  return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}