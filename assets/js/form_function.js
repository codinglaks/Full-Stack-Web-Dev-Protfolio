const $ = id => document.getElementById(id);
// Public address only. Never put passwords or keys in this file.
const API_URL = ['localhost', '127.0.0.1'].includes(location.hostname)
  ? 'http://127.0.0.1:5000/api/contact'
  : 'https://YOUR-BACKEND-DOMAIN/api/contact';
const form = $('collabForm');
const platforms = ['YouTube', 'Instagram', 'Facebook', 'Pinterest', 'LinkedIn'];
const selects = [...document.querySelectorAll('.platform')];

selects.forEach(s => {
  s.add(new Option('Choose a platform', ''));
  platforms.forEach(p => s.add(new Option(p)));
});

// Fixed prices in rupees
const workPrices = {
  'Portfolio Site': 1199,
  'Promotional Static Site': 1999,
  'Celebration Card Page': 799,
  'Static Site': 3499,
  'Full-Stack Site': 4999
};
const promoPrices = {
  'YouTube Only': 1499,
  'Instagram Only': 1499,
  'Facebook Only': 1499,
  'Pinterest Only': 1499,
  'LinkedIn Only': 1499,
  'Select Any Two': 2799,
  'All': 7999
};

function updatePrice() {
  const price = $('type').value === 'Work'
    ? workPrices[form.elements.work.value]
    : promoPrices[$('promotion').value];
  $('price').value = price ? `Rs. ${price}` : '';
}

// Hidden fields are disabled, so they are neither required nor submitted
function show(box, visible) {
  box.hidden = !visible;
  box.querySelectorAll('select').forEach(s => {
    s.disabled = !visible;
    if (!visible) { s.value = ''; clearError(s); }
  });
}

function update() {
  show($('workBox'), $('type').value === 'Work');
  show($('promoBox'), $('type').value === 'Promotion');
  show($('twoBox'), $('promotion').value === 'Select Any Two');
  // The same platform cannot be picked twice
  selects.forEach((s, i) => [...s.options].forEach(o => {
    o.disabled = o.value !== '' && o.value === selects[1 - i].value;
  }));
  updatePrice();
}

function syncPhone() {
  const same = $('samePhone').checked;
  $('whatsapp').readOnly = same;
  if (same) { $('whatsapp').value = $('phone').value; clearError($('whatsapp')); }
}

function clearError(el) {
  el.classList.remove('invalid');
  el.closest('label')?.querySelector('.error')?.remove();
}

function errorFor(el) {
  const value = el.value.trim();
  if (el.type === 'checkbox') return el.required && !el.checked ? 'Please tick this box.' : '';
  if (el.required && !value) return 'This field is required.';
  if (!value) return '';
  if (el.type === 'tel' && !(/^\+?[\d\s-]+$/.test(value) && /^\d{10,15}$/.test(value.replace(/\D/g, ''))))
    return 'Enter a valid number with 10 to 15 digits.';
  if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.';
  if (el.type === 'url' && !el.validity.valid) return 'Enter a full link starting with https://';
  if (el.name === 'deadline' && value < el.min) return 'Choose today or a later date.';
  if (el.minLength > 0 && value.length < el.minLength) return `Write at least ${el.minLength} characters.`;
  return '';
}

function validate(el) {
  clearError(el);
  const message = errorFor(el);
  if (message) {
    el.classList.add('invalid');
    const span = document.createElement('span');
    span.className = 'error';
    span.textContent = message;
    el.closest('label').appendChild(span);
  }
  return !message;
}

function showPopup(message) {
  const box = document.createElement('dialog');
  box.style.cssText = 'margin:auto;max-width:min(360px,90vw);padding:28px;text-align:center;background:#161616;color:#fff;border:1px solid #E63946;border-radius:16px;font-family:inherit';
  const text = document.createElement('p');
  text.textContent = message;
  const ok = document.createElement('button');
  ok.textContent = 'OK';
  ok.className = 'btn btn-primary';
  ok.style.marginTop = '18px';
  ok.onclick = () => box.close();
  box.append(text, ok);
  box.addEventListener('close', () => box.remove());
  document.body.append(box);
  box.showModal();
}

form.addEventListener('input', e => {
  $('status').textContent = '';
  if (e.target.classList.contains('invalid')) validate(e.target);
  $('count').textContent = `${$('description').value.length} / 1000`;
  syncPhone();
});
form.addEventListener('change', () => { update(); syncPhone(); });

form.addEventListener('submit', async e => {
  e.preventDefault();
  const fields = [...form.querySelectorAll('input, select, textarea')].filter(el => !el.disabled);
  const bad = fields.filter(el => !validate(el));
  if (bad.length) { bad[0].focus(); showPopup('Please fix the highlighted fields.'); return; }

  const data = Object.fromEntries(new FormData(form));
  const button = form.querySelector('[type=submit]');
  button.disabled = true;
  $('status').textContent = 'Sending...';
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined
    });
    const result = await res.json();
    if (result.ok) form.reset();
    // runs after the reset handler, so the message is not wiped
    setTimeout(() => { $('status').textContent = result.message; });
    showPopup(result.message);
  } catch {
    $('status').textContent = 'Could not reach the server. Please try again later.';
    showPopup($('status').textContent);
  } finally {
    button.disabled = false;
  }
});

form.addEventListener('reset', () => setTimeout(() => {
  form.querySelectorAll('input, select, textarea').forEach(clearError);
  $('count').textContent = '0 / 1000';
  $('status').textContent = '';
  update();
  syncPhone();
}));

const now = new Date();
$('deadline').min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
update();