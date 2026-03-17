// =============================================
// INTERNATIONALISATION (i18n)
// =============================================

let currentLang = localStorage.getItem('sensi-lang') || 'fr';
let translations = {};

async function loadTranslations() {
  try {
    const res = await fetch('i18n.json');
    translations = await res.json();
    applyLang(currentLang);
  } catch (e) {
    // Fallback inline translations if fetch fails
    console.warn('Could not load i18n.json, using fallback.');
  }
}

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('sensi-lang', lang);
  applyLang(lang);

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

function applyLang(lang) {
  const t = translations[lang];
  if (!t) return;

  // Text content
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (t[key] !== undefined) {
      el.textContent = t[key];
    }
  });

  // Placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (t[key] !== undefined) {
      el.placeholder = t[key];
    }
  });

  // HTML lang attribute
  document.documentElement.lang = lang;
}

function t(key) {
  const lang = translations[currentLang];
  if (!lang) return key;
  return lang[key] || key;
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  loadTranslations().then(() => {
    // Mark active lang button
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });
  });
});
