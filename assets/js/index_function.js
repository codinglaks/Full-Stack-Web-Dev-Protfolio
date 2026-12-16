(function() {
            if (window.emailjs) emailjs.init({ publicKey: "t_yS5blFKpLSaByQp" });
        })();
    

        // Dynamic Footer Year
        document.getElementById('year').textContent = new Date().getFullYear();

        // Theme Toggle Logic
        const themeToggleBtn = document.getElementById('themeToggle');
        const themeIcon = themeToggleBtn.querySelector('i');

        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            if (currentTheme === 'light') {
                document.body.removeAttribute('data-theme');
                themeIcon.className = 'fa-solid fa-moon';
            } else {
                document.body.setAttribute('data-theme', 'light');
                themeIcon.className = 'fa-solid fa-sun';
            }
        });

        // Sticky Navigation Background on Scroll
        const header = document.getElementById('header');
        window.addEventListener('scroll', () => {
            if (window.scrollY > 40) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });

        // Scroll Progress Bar Logic
        window.addEventListener('scroll', () => {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (winScroll / height) * 100;
            document.getElementById('scrollProgress').style.width = scrolled + '%';
        });

        // Mobile Menu Toggle
        const hamburger = document.getElementById('hamburger');
        const navLinks = document.getElementById('navLinks');

        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.innerHTML = navLinks.classList.contains('active') 
                ? '<i class="fa-solid fa-xmark"></i>' 
                : '<i class="fa-solid fa-bars"></i>';
        });

        // Close Mobile Menu on Click
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.innerHTML = '<i class="fa-solid fa-bars"></i>';
            });
        });

        // Highlight Active Link on Scroll
        const sections = document.querySelectorAll('section');
        const navItems = document.querySelectorAll('.nav-links a');

        const observerOptions = {
            threshold: 0.3
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const currentId = entry.target.getAttribute('id');
                    navItems.forEach(item => {
                        item.classList.remove('active');
                        if (item.getAttribute('href') === `#${currentId}`) {
                            item.classList.add('active');
                        }
                    });
                }
            });
        }, observerOptions);

        sections.forEach(section => observer.observe(section));

        // Contact Form Submission via EmailJS
        const contactForm = document.getElementById('contactForm');
        const contactSubmitBtn = document.getElementById('contactSubmitBtn');
        const contactFormStatus = document.getElementById('contactFormStatus');

        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const originalBtnHTML = contactSubmitBtn.innerHTML;
            contactSubmitBtn.disabled = true;
            contactSubmitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
            contactFormStatus.textContent = '';

            emailjs.send('service_zck3h23', 'template_n0pdxgo', {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                subject: document.getElementById('subject').value,
                message: document.getElementById('message').value
            })
            .then(function() {
                contactFormStatus.style.color = 'var(--accent-sky-blue)';
                contactFormStatus.textContent = 'Thank you! Your message has been sent successfully.';
                contactForm.reset();
            })
            .catch(function(error) {
                contactFormStatus.style.color = 'var(--accent-light-red)';
                contactFormStatus.textContent = 'Something went wrong. Please try again or email me directly.';
                console.error('EmailJS error:', error);
            })
            .finally(function() {
                contactSubmitBtn.disabled = false;
                contactSubmitBtn.innerHTML = originalBtnHTML;
            });
        });
    

/* ===== Category switcher: Languages & Tools / Gaming & Games / Editing ===== */
(function () {
  'use strict';
  const wrap = document.getElementById('catSelect');
  if (!wrap) return;
  const toggle = document.getElementById('catToggle');
  const menu = document.getElementById('catMenu');
  const current = document.getElementById('catCurrent');
  const sub = document.getElementById('catSub');
  const opts = Array.from(menu.querySelectorAll('[role="option"]'));
  const INFO = {
    tech:    { title: 'Languages & Tools', text: 'A strong foundation in web development and programming — continuously growing through practical projects and modern technologies.' },
    gaming:  { title: 'Gaming & Games', text: 'The games I love, the platforms I play on and the way I like to play. Tap any icon to preview it.' },
    editing: { title: 'Editing & Creative Tools', text: 'The software and techniques behind my photo, video, audio and design work. Tap any icon to preview it.' }
  };
  let active = 'tech';
  let hi = 0;

  function setHighlight(i) {
    hi = (i + opts.length) % opts.length;
    opts.forEach(function (o, k) { o.classList.toggle('is-active', k === hi); });
    menu.setAttribute('aria-activedescendant', opts[hi].id);
  }
  function openMenu() {
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    setHighlight(opts.findIndex(function (o) { return o.dataset.cat === active; }));
  }
  function closeMenu(focusToggle) {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    opts.forEach(function (o) { o.classList.remove('is-active'); });
    if (focusToggle) toggle.focus();
  }
  function choose(key) {
    active = key;
    opts.forEach(function (o) { o.setAttribute('aria-selected', String(o.dataset.cat === key)); });
    document.querySelectorAll('.cat-panel').forEach(function (p) { p.hidden = p.dataset.cat !== key; });
    current.textContent = INFO[key].title;
    sub.textContent = INFO[key].text;
    closeMenu(true);
  }

  toggle.addEventListener('click', function () {
    if (menu.classList.contains('is-open')) closeMenu(); else { openMenu(); menu.focus({ preventScroll: true }); }
  });
  toggle.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openMenu(); menu.focus({ preventScroll: true }); }
  });
  menu.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlight(hi + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlight(hi - 1); }
    else if (e.key === 'Home') { e.preventDefault(); setHighlight(0); }
    else if (e.key === 'End') { e.preventDefault(); setHighlight(opts.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opts[hi].dataset.cat); }
    else if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
    else if (e.key === 'Tab') { closeMenu(); }
  });
  opts.forEach(function (o, i) {
    o.addEventListener('click', function () { choose(o.dataset.cat); });
    o.addEventListener('mousemove', function () { if (hi !== i) setHighlight(i); });
  });
  document.addEventListener('click', function (e) {
    if (!wrap.contains(e.target)) closeMenu();
  });
})();


/* ===== Clickable icons: preview popup + safe fallback for missing icon files ===== */
(function () {
  'use strict';

  function monogram(name) {
    const words = String(name || '?').replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/);
    const text = (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 360;
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="hsl(' + hash + ',70%,52%)"/><stop offset="1" stop-color="hsl(' + ((hash + 50) % 360) + ',70%,32%)"/></linearGradient></defs>' +
      '<rect width="128" height="128" rx="28" fill="url(#g)"/><text x="64" y="82" text-anchor="middle" font-family="Arial,sans-serif" font-size="46" font-weight="800" fill="#fff">' + text + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function recover(img) {
    if (!img.classList.contains('tool-tile')) return;
    if (img.dataset.fallback && !img.dataset.fbTried) { img.dataset.fbTried = '1'; img.src = img.dataset.fallback; return; }
    if (img.dataset.mono) return;
    img.dataset.mono = '1';
    const btn = img.closest('.tool');
    img.src = monogram(btn ? btn.dataset.name : img.alt);
  }
  document.addEventListener('error', function (e) {
    if (e.target instanceof HTMLImageElement) recover(e.target);
  }, true);
  document.querySelectorAll('img.tool-tile').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) recover(img);
  });

  const pop = document.getElementById('toolPop');
  if (!pop) return;
  const card = pop.querySelector('.tool-pop-card');
  const iconBox = document.getElementById('toolPopIcon');
  const nameEl = document.getElementById('toolPopName');
  const groupEl = document.getElementById('toolPopGroup');
  let lastFocus = null, timer = null;

  function open(btn) {
    clearTimeout(timer);
    lastFocus = btn;
    iconBox.textContent = '';
    const img = btn.querySelector('img');
    if (img) {
      const big = document.createElement('img');
      big.src = img.currentSrc || img.src; big.alt = ''; big.width = 112; big.height = 112;
      iconBox.appendChild(big);
    } else {
      iconBox.innerHTML = '<span class="tool-tile tool-tile--custom"><svg class="icon"><use href="#' + btn.dataset.symbol + '"></use></svg></span>';
    }
    nameEl.textContent = btn.dataset.name || '';
    groupEl.textContent = btn.dataset.group || '';
    pop.hidden = false;
    window.requestAnimationFrame(function () { pop.classList.add('is-open'); card.focus({ preventScroll: true }); });
  }
  function close() {
    pop.classList.remove('is-open');
    timer = window.setTimeout(function () { pop.hidden = true; }, 240);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.tool');
    if (btn) { open(btn); return; }
    if (!pop.hidden && e.target.closest('[data-close]') && pop.contains(e.target)) close();
  });
  document.addEventListener('keydown', function (e) {
    if (pop.hidden) return;
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); card.querySelector('.tool-pop-close').focus(); }
  }, true);
})();