// =============================================
// MAIN SCRIPT - SENSI GENERATOR PRO
// Dual mode: basic + advanced
// =============================================

let currentMode = 'basic';
window._lastResults = {};

// =============================================
// MODE SWITCHER
// =============================================
function switchMode(mode) {
  currentMode = mode;

  const basicSection = document.getElementById('basic-section');
  const advSection = document.getElementById('advanced-section');
  const basicBtn = document.getElementById('mode-basic-btn');
  const advBtn = document.getElementById('mode-advanced-btn');

  if (mode === 'basic') {
    basicSection.classList.remove('hidden');
    advSection.classList.add('hidden');
    basicBtn.classList.add('active');
    advBtn.classList.remove('active');
  } else {
    basicSection.classList.add('hidden');
    advSection.classList.remove('hidden');
    basicBtn.classList.remove('active');
    advBtn.classList.add('active');
  }
}

// =============================================
// PLATFORM SELECTOR
// =============================================
function setPlatform(platform, btn, mode) {
  if (mode === 'basic') {
    currentPlatformBasic = platform;
  } else {
    currentPlatformAdvanced = platform;
  }

  // Only update tabs within the correct section
  const sectionId = mode === 'basic' ? 'basic-section' : 'advanced-section';
  const section = document.getElementById(sectionId);
  if (section) {
    section.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  }
  if (btn) btn.classList.add('active');

  // Reset autocomplete
  const inputId = mode === 'basic' ? 'basic-device-model' : 'adv-device-model';
  const dropdownId = mode === 'basic' ? 'basic-autocomplete' : 'adv-autocomplete';
  const input = document.getElementById(inputId);
  const dropdown = document.getElementById(dropdownId);
  if (input) input.value = '';
  if (dropdown) dropdown.classList.remove('open');

  clearModeFields(mode);
}

function clearModeFields(mode) {
  if (mode === 'basic') {
    ['basic-ram'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  } else {
    ['adv-ram','adv-storage','adv-resolution','adv-gpu'].forEach(id => {
      const el = document.getElementById(id); if (el) el.value = '';
    });
  }
}

// =============================================
// GENERATE SENSI
// =============================================
async function generateSensi(mode) {
  const modelId = mode === 'basic' ? 'basic-device-model' : 'adv-device-model';
  const model = document.getElementById(modelId)?.value.trim();
  if (!model) {
    shakeInput(modelId);
    return;
  }

  const formId = mode === 'basic' ? 'basic-form' : 'advanced-form';
  const loadingId = mode === 'basic' ? 'basic-loading' : 'adv-loading';
  const resultId = mode === 'basic' ? 'basic-result' : 'adv-result';
  const prefix = mode === 'basic' ? 'basic' : 'adv';

  document.getElementById(formId).classList.add('hidden');
  document.getElementById(resultId).classList.add('hidden');
  document.getElementById(loadingId).classList.remove('hidden');

  resetSteps(prefix);

  await wait(1200); setStep(prefix + '-step1');
  await wait(1000); setStep(prefix + '-step2');
  await wait(900);  setStep(prefix + '-step3');
  await wait(800);  setStep(prefix + '-step4');
  await wait(600);

  showResults(model, mode);
}

// =============================================
// SHOW RESULTS
// =============================================
function showResults(model, mode) {
  const prefix = mode === 'basic' ? 'basic' : 'adv';
  const loadingId = prefix + '-loading';
  const resultId = prefix + '-result';

  document.getElementById(loadingId).classList.add('hidden');
  document.getElementById(resultId).classList.remove('hidden');

  const device = findDevice(model, mode);
  const dpi = device ? device.dpi : Math.floor(Math.random() * (800 - 400) + 400);

  const sv = device ? device.sensi : {
    general: rand(180, 220),
    reddot: rand(150, 200),
    scope2x: rand(150, 200),
    scope4x: rand(150, 195),
    scope6x: rand(130, 175),
    awm: rand(100, 160),
    gyro: (mode === 'basic' ? currentPlatformBasic : currentPlatformAdvanced) === 'emulator' ? 0 : rand(60, 120)
  };

  const platform = mode === 'basic' ? currentPlatformBasic : currentPlatformAdvanced;

  // Device name
  document.getElementById(prefix + '-res-name').textContent = model;

  // Platform badge
  const badges = { android: 'ANDROID', ios: 'iOS', emulator: 'EMULATOR' };
  document.getElementById(prefix + '-res-badge').textContent = badges[platform] || 'ANDROID';

  // Platform icon
  const icons = { android: 'fa-brands fa-android', ios: 'fa-brands fa-apple', emulator: 'fa-solid fa-desktop' };
  document.getElementById(prefix + '-res-icon').className = icons[platform] || 'fa-brands fa-android';

  // DPI
  document.getElementById(prefix + '-res-dpi').textContent = dpi;
  animateDPICircle(prefix + '-dpi-circle', dpi);

  // Sensi rows
  const container = document.getElementById(prefix + '-sensi-values');
  container.innerHTML = '';

  const sensiConfig = [
    { key: 'general',  icon: 'fa-solid fa-crosshairs',              i18n: 'sensi_general', max: 300, color: 'var(--primary)' },
    { key: 'reddot',   icon: 'fa-solid fa-circle-dot',              i18n: 'sensi_reddot',  max: 300, color: '#ff4500' },
    { key: 'scope2x',  icon: 'fa-solid fa-magnifying-glass-plus',   i18n: 'sensi_2x',      max: 300, color: '#00bfff' },
    { key: 'scope4x',  icon: 'fa-solid fa-magnifying-glass',        i18n: 'sensi_4x',      max: 300, color: '#00ff88' },
    { key: 'scope6x',  icon: 'fa-solid fa-binoculars',              i18n: 'sensi_6x',      max: 300, color: '#ffcc00' },
    { key: 'awm',      icon: 'fa-solid fa-gun',                     i18n: 'sensi_awm',     max: 300, color: 'var(--accent)' },
    { key: 'gyro',     icon: 'fa-solid fa-rotate',                  i18n: 'sensi_gyro',    max: 200, color: '#cc88ff' }
  ];

  sensiConfig.forEach((cfg, i) => {
    const val = sv[cfg.key] || 0;
    const pct = Math.min((val / cfg.max) * 100, 100).toFixed(1);
    const label = t(cfg.i18n) || cfg.i18n;
    const rowId = `pf-${prefix}-${i}`;

    const row = document.createElement('div');
    row.className = 'sensi-row';
    row.innerHTML = `
      <div class="sensi-label-text">
        <i class="${cfg.icon}"></i>${label}
      </div>
      <div class="progress-bar">
        <div class="progress-fill" id="${rowId}" style="background: linear-gradient(90deg, ${cfg.color}, ${cfg.color}55); width: 0%"></div>
      </div>
      <div class="sensi-value">${val}</div>
    `;
    container.appendChild(row);

    setTimeout(() => {
      const fill = document.getElementById(rowId);
      if (fill) fill.style.width = pct + '%';
    }, 100 + i * 80);
  });

  window._lastResults[mode] = { model, dpi, sensiValues: sv, platform };
}

// =============================================
// RESET FORM
// =============================================
function resetForm(mode) {
  const prefix = mode === 'basic' ? 'basic' : 'adv';
  document.getElementById(prefix + '-result').classList.add('hidden');
  document.getElementById(prefix === 'basic' ? 'basic-form' : 'advanced-form').classList.remove('hidden');

  const inputId = prefix + '-device-model';
  const el = document.getElementById(inputId);
  if (el) el.value = '';

  clearModeFields(mode);
  resetSteps(prefix);
  resetStepIcons(prefix);
}

// =============================================
// COPY RESULTS
// =============================================
function copyResults(mode) {
  const r = window._lastResults[mode];
  if (!r) return;

  const lines = [
    '=== SENSI GENERATOR PRO ===',
    `Appareil : ${r.model}`,
    `Mode     : ${mode === 'basic' ? 'BASIQUE' : 'AVANCEE'}`,
    `Platform : ${r.platform.toUpperCase()}`,
    `DPI      : ${r.dpi}`,
    '---',
    `General  : ${r.sensiValues.general}`,
    `Red Dot  : ${r.sensiValues.reddot}`,
    `Mire 2x  : ${r.sensiValues.scope2x}`,
    `Mire 4x  : ${r.sensiValues.scope4x}`,
    `Mire 6x  : ${r.sensiValues.scope6x}`,
    `AWM      : ${r.sensiValues.awm}`,
    `Gyro     : ${r.sensiValues.gyro}`,
    '==========================='
  ].join('\n');

  const prefix = mode === 'basic' ? 'basic' : 'adv';
  const iconId = prefix + '-copy-icon';

  navigator.clipboard.writeText(lines).then(() => {
    const icon = document.getElementById(iconId);
    if (icon) {
      icon.className = 'fa-solid fa-circle-check';
      setTimeout(() => { icon.className = 'fa-solid fa-copy'; }, 2000);
    }
  }).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = lines;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  });
}

// =============================================
// HELPERS
// =============================================
function wait(ms) { return new Promise(res => setTimeout(res, ms)); }
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function resetSteps(prefix) {
  ['step1','step2','step3','step4'].forEach(s => {
    const el = document.getElementById(prefix + '-' + s);
    if (el) el.classList.remove('done');
  });
}

function resetStepIcons(prefix) {
  ['step1','step2','step3','step4'].forEach(s => {
    const el = document.getElementById(prefix + '-' + s);
    if (el) {
      const icon = el.querySelector('i');
      if (icon) icon.className = 'fa-solid fa-circle-dot';
    }
  });
}

function setStep(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('done');
  const icon = el.querySelector('i');
  if (icon) icon.className = 'fa-solid fa-circle-check';
}

function shakeInput(id) {
  const input = document.getElementById(id);
  if (!input) return;
  input.style.borderColor = 'var(--accent)';
  input.style.boxShadow = '0 0 0 3px rgba(255,0,64,0.2)';
  setTimeout(() => {
    input.style.borderColor = '';
    input.style.boxShadow = '';
  }, 1000);
}

function animateDPICircle(circleId, dpi) {
  const circle = document.getElementById(circleId);
  if (!circle) return;
  const circumference = 327;
  const pct = Math.min(dpi / 1000, 1);
  circle.style.strokeDashoffset = circumference;
  setTimeout(() => {
    circle.style.strokeDashoffset = circumference - (pct * circumference);
  }, 100);
}

// =============================================
// 3D TILT (desktop only)
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  const card = document.getElementById('main-card');
  if (!card || window.matchMedia('(pointer: coarse)').matches) return;

  document.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (window.innerWidth / 2);
    const dy = (e.clientY - cy) / (window.innerHeight / 2);
    card.style.transform = `rotateX(${dy * -4}deg) rotateY(${dx * 4}deg)`;
  });

  document.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
});
