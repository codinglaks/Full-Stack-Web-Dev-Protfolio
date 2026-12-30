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
    

/* ===== Play Zone: Tic-Tac-Toe, Snake, Sudoku (plain JavaScript) ===== */
(function () {
  'use strict';
  const section = document.getElementById('games');
  if (!section) return;

  const store = {
    get: function (k, d) { try { const v = localStorage.getItem('lk_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('lk_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  function el(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function randOf(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* Result overlay shown on fail / pass */
  function makeOverlay(stage) {
    const box = el('div', 'game-result');
    box.hidden = true;
    box.innerHTML =
      '<div class="game-result-card" role="status" aria-live="polite">' +
        '<div class="gr-emoji" aria-hidden="true"></div>' +
        '<h4 class="gr-title"></h4>' +
        '<p class="gr-score"><span>Score</span><strong></strong></p>' +
        '<p class="gr-extra"></p>' +
        '<button type="button" class="game-btn game-btn--primary gr-btn"></button>' +
      '</div>';
    stage.appendChild(box);
    const q = function (s) { return box.querySelector(s); };
    let handler = null;
    q('.gr-btn').addEventListener('click', function () { if (handler) handler(); });
    return {
      show: function (o) {
        box.dataset.kind = o.kind;
        q('.gr-emoji').textContent = o.emoji || '';
        q('.gr-title').textContent = o.title;
        q('.gr-score').classList.toggle('is-hidden', o.score === undefined);
        q('.gr-score strong').textContent = o.score === undefined ? '' : o.score;
        q('.gr-extra').textContent = o.extra || '';
        q('.gr-btn').textContent = o.button || 'Play again';
        handler = o.onAction;
        box.hidden = false;
        q('.gr-btn').focus({ preventScroll: true });
      },
      hide: function () { box.hidden = true; },
      isOpen: function () { return !box.hidden; }
    };
  }

  function statBox(label, id, cls) {
    return '<div class="game-stat' + (cls ? ' ' + cls : '') + '"><strong id="' + id + '">0</strong><span>' + label + '</span></div>';
  }

  /* ---------------- Tic-Tac-Toe ---------------- */
  function initTTT(panel) {
    const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const saved = store.get('ttt', null) || {};
    const num = function (v) { return Number.isSafeInteger(v) && v >= 0 ? v : 0; };
    const tally = { w: num(saved.w), d: num(saved.d), l: num(saved.l) };
    let board, over, busy, gameNo = 0, cells = [];

    panel.innerHTML =
      '<div class="game-layout">' +
        '<div class="game-card">' +
          '<div class="game-top"><h3>Tic-Tac-Toe</h3><span class="game-status" aria-live="polite"></span></div>' +
          '<div class="game-stage"><div class="ttt-board" role="group" aria-label="Tic-tac-toe board"></div></div>' +
          '<div class="game-actions"><button type="button" class="game-btn game-btn--primary" data-act="new">New game</button>' +
          '<button type="button" class="game-btn game-btn--ghost" data-act="reset">Reset score</button></div>' +
        '</div>' +
        '<aside class="game-info"><h3>How to play</h3>' +
          '<p>You are <b>X</b>, the computer is <b>O</b>. Get three in a row — across, down or diagonally — before the computer does.</p>' +
          '<ul><li>Win a game and you score 1 point</li><li>If the computer wins, the computer scores 1 point</li><li>A draw gives no points to anyone</li></ul>' +
          '<div class="game-stats">' + statBox('You (X)', 'ttt-w', 'game-stat--x') + statBox('Computer (O)', 'ttt-l', 'game-stat--o') + statBox('Draws', 'ttt-d') + '</div>' +
        '</aside>' +
      '</div>';

    const boardEl = panel.querySelector('.ttt-board');
    const stage = panel.querySelector('.game-stage');
    const statusEl = panel.querySelector('.game-status');
    const overlay = makeOverlay(stage);

    for (let i = 0; i < 9; i++) {
      const b = el('button', 'ttt-cell');
      b.type = 'button';
      b.dataset.i = i;
      b.addEventListener('click', function () { playerMove(i); });
      boardEl.appendChild(b);
      cells.push(b);
    }

    function renderStats() {
      panel.querySelector('#ttt-w').textContent = tally.w;
      panel.querySelector('#ttt-d').textContent = tally.d;
      panel.querySelector('#ttt-l').textContent = tally.l;
    }
    function render(winLine) {
      cells.forEach(function (c, i) {
        const v = board[i];
        c.dataset.v = v;
        if (c._v !== v) { c.innerHTML = v ? '<span>' + v + '</span>' : ''; c._v = v; }
        c.disabled = over || !!v;
        c.classList.toggle('is-win', !!winLine && winLine.indexOf(i) !== -1);
        c.setAttribute('aria-label', 'Row ' + (Math.floor(i / 3) + 1) + ', column ' + (i % 3 + 1) + ': ' + (v || 'empty'));
      });
    }
    function winner(b) {
      for (let k = 0; k < LINES.length; k++) {
        const L = LINES[k];
        if (b[L[0]] && b[L[0]] === b[L[1]] && b[L[0]] === b[L[2]]) return { who: b[L[0]], line: L };
      }
      return null;
    }
    function newGame() {
      board = Array(9).fill('');
      over = false; busy = false;
      overlay.hide();
      const compFirst = gameNo % 2 === 1;
      gameNo++;
      render();
      if (compFirst) {
        busy = true;
        statusEl.textContent = 'Computer starts…';
        window.setTimeout(computerMove, 450);
      } else {
        statusEl.textContent = 'Your turn (X)';
      }
    }
    function finish(result, line) {
      over = true; busy = false;
      render(line);
      if (result === 'X') tally.w++; else if (result === 'O') tally.l++; else tally.d++;
      store.set('ttt', tally);
      renderStats();
      const info = {
        X:    { kind: 'win',  emoji: '🎉', title: 'You win!',      extra: 'You score 1 point.' },
        O:    { kind: 'lose', emoji: '😅', title: 'Computer wins', extra: 'The computer scores 1 point.' },
        draw: { kind: 'draw', emoji: '🤝', title: "It's a draw",   extra: 'Draw: no one scores.' }
      }[result];
      statusEl.textContent = info.title;
      window.setTimeout(function () {
        overlay.show({
          kind: info.kind, emoji: info.emoji, title: info.title,
          score: tally.w + ' – ' + tally.l,
          extra: info.extra + ' You ' + tally.w + ' · Computer ' + tally.l + ' · Draws ' + tally.d,
          button: 'Play again', onAction: newGame
        });
      }, result === 'draw' ? 300 : 800);
    }
    function afterMove() {
      const w = winner(board);
      if (w) { finish(w.who, w.line); return true; }
      if (board.every(Boolean)) { finish('draw'); return true; }
      return false;
    }
    function playerMove(i) {
      if (over || busy || board[i]) return;
      board[i] = 'X';
      render();
      if (afterMove()) return;
      busy = true;
      statusEl.textContent = 'Computer is thinking…';
      window.setTimeout(computerMove, 420);
    }
    function findLine(p) {
      for (let k = 0; k < LINES.length; k++) {
        const L = LINES[k];
        const vals = L.map(function (i) { return board[i]; });
        if (vals.filter(function (v) { return v === p; }).length === 2 && vals.indexOf('') !== -1) return L[vals.indexOf('')];
      }
      return -1;
    }
    function computerMove() {
      if (over) return;
      let m = -1;
      if (Math.random() < 0.85) {            // mostly smart, sometimes slips — so you can win
        m = findLine('O');
        if (m < 0) m = findLine('X');
        if (m < 0 && !board[4]) m = 4;
        if (m < 0) {
          const corners = [0, 2, 6, 8].filter(function (i) { return !board[i]; });
          if (corners.length) m = randOf(corners);
        }
      }
      if (m < 0) m = randOf(board.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; }));
      board[m] = 'O';
      busy = false;
      render();
      if (!afterMove()) statusEl.textContent = 'Your turn (X)';
    }

    panel.querySelector('[data-act="new"]').addEventListener('click', newGame);
    panel.querySelector('[data-act="reset"]').addEventListener('click', function () {
      tally.w = tally.d = tally.l = 0;
      store.set('ttt', tally);
      renderStats();
      newGame();
    });
    renderStats();
    newGame();
    return { show: function () {}, hide: function () {} };
  }

  /* ---------------- Snake ---------------- */
  function initSnake(panel) {
    const N = 18, CELL = 20, SIZE = N * CELL;
    let best = store.get('snake_best', 0);
    let snake, dir, queue, food, score, speed, timer = null, running = false, over = false, touchStart = null;

    panel.innerHTML =
      '<div class="game-layout">' +
        '<div class="game-card">' +
          '<div class="game-top"><h3>Snake</h3><div class="snake-hud"><span>Score <b id="sn-score">0</b></span><span>Best <b id="sn-best">0</b></span></div></div>' +
          '<div class="game-stage snake-wrap"><canvas class="snake-canvas" aria-label="Snake game board"></canvas></div>' +
          '<div class="dpad" aria-label="Direction buttons">' +
            '<button type="button" class="up" data-d="up" aria-label="Up">▲</button>' +
            '<button type="button" class="left" data-d="left" aria-label="Left">◀</button>' +
            '<button type="button" class="down" data-d="down" aria-label="Down">▼</button>' +
            '<button type="button" class="right" data-d="right" aria-label="Right">▶</button>' +
          '</div>' +
          '<div class="game-actions"><button type="button" class="game-btn game-btn--primary" data-act="restart">Restart</button>' +
          '<button type="button" class="game-btn game-btn--ghost" data-act="pause">Pause</button></div>' +
        '</div>' +
        '<aside class="game-info"><h3>How to play</h3>' +
          '<p>Guide the snake to the glowing dot. Every dot you eat adds 10 points and makes the snake longer and faster.</p>' +
          '<ul><li>Arrow keys or W A S D to steer</li><li>On phones: swipe on the board or use the buttons</li><li>Space pauses the game</li><li>Hitting a wall or yourself ends the game</li></ul>' +
          '<div class="game-stats">' + statBox('Last score', 'sn-last') + statBox('Best score', 'sn-best2') + '</div>' +
        '</aside>' +
      '</div>';

    const canvas = panel.querySelector('canvas');
    const stage = panel.querySelector('.snake-wrap');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr; canvas.height = SIZE * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const overlay = makeOverlay(stage);
    const scoreEl = panel.querySelector('#sn-score');
    const bestEls = [panel.querySelector('#sn-best'), panel.querySelector('#sn-best2')];
    const lastEl = panel.querySelector('#sn-last');
    let last = 0;

    function updateHud() {
      scoreEl.textContent = score;
      bestEls.forEach(function (n) { n.textContent = best; });
      lastEl.textContent = last;
    }
    function placeFood() {
      const free = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (!snake.some(function (s) { return s.x === x && s.y === y; })) free.push({ x: x, y: y });
      }
      food = free.length ? randOf(free) : null;
    }
    function reset() {
      snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }];
      dir = { x: 1, y: 0 }; queue = [];
      score = 0; speed = 130;
      placeFood(); draw(); updateHud();
    }
    function lerp(a, b, t) { return Math.round(a + (b - a) * t); }
    function draw() {
      ctx.fillStyle = '#0F0B1D';
      ctx.fillRect(0, 0, SIZE, SIZE);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if ((x + y) % 2 === 0) { ctx.fillStyle = 'rgba(124,77,255,.07)'; ctx.fillRect(x * CELL, y * CELL, CELL, CELL); }
      }
      if (food) {
        const fx = food.x * CELL + CELL / 2, fy = food.y * CELL + CELL / 2;
        const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, CELL * 0.9);
        g.addColorStop(0, '#FFB3C8'); g.addColorStop(0.45, '#E63969'); g.addColorStop(1, 'rgba(230,57,105,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(fx, fy, CELL * 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(fx, fy, CELL * 0.2, 0, Math.PI * 2); ctx.fill();
      }
      snake.forEach(function (s, i) {
        const t = snake.length > 1 ? i / (snake.length - 1) : 0;
        ctx.fillStyle = 'rgb(' + lerp(255, 124, t) + ',' + lerp(92, 77, t) + ',' + lerp(138, 255, t) + ')';
        const pad = i === 0 ? 1 : 2;
        const x = s.x * CELL + pad, y = s.y * CELL + pad, w = CELL - pad * 2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, w, 6); else ctx.rect(x, y, w, w);
        ctx.fill();
      });
      const h = snake[0];
      ctx.fillStyle = '#0F0B1D';
      const ex = dir.y === 0 ? 0 : 4, ey = dir.x === 0 ? 0 : 4;
      [[-1], [1]].forEach(function (k) {
        ctx.beginPath();
        ctx.arc(h.x * CELL + CELL / 2 + dir.x * 4 + k[0] * ex, h.y * CELL + CELL / 2 + dir.y * 4 + k[0] * ey, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    function loop() {
      timer = window.setTimeout(function () { step(); if (running) loop(); }, speed);
    }
    function step() {
      if (queue.length) dir = queue.shift();
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N) return gameOver();
      const eat = food && head.x === food.x && head.y === food.y;
      const body = eat ? snake : snake.slice(0, -1);
      if (body.some(function (s) { return s.x === head.x && s.y === head.y; })) return gameOver();
      snake.unshift(head);
      if (eat) {
        score += 10;
        speed = Math.max(70, 130 - Math.floor(score / 50) * 8);
        placeFood();
        if (!food) return gameOver(true);
      } else snake.pop();
      draw(); updateHud();
    }
    function gameOver(cleared) {
      running = false; over = true;
      window.clearTimeout(timer);
      draw();
      const record = score > best;
      if (record) { best = score; store.set('snake_best', best); }
      last = score;
      updateHud();
      overlay.show({
        kind: cleared ? 'win' : 'lose', emoji: cleared ? '🏆' : '💥',
        title: cleared ? 'Board cleared!' : 'Game over', score: score,
        extra: record && score > 0 ? 'New best score!' : 'Best: ' + best,
        button: 'Play again', onAction: function () { reset(); start(); }
      });
    }
    function start() {
      window.clearTimeout(timer);
      over = false; running = true;
      overlay.hide();
      loop();
    }
    function pause() {
      if (!running) return;
      running = false;
      window.clearTimeout(timer);
      overlay.show({ kind: 'pause', emoji: '⏸️', title: 'Paused', extra: 'Score: ' + score, button: 'Resume', onAction: start });
    }
    function setDir(dx, dy) {
      const ref = queue.length ? queue[queue.length - 1] : dir;
      if ((dx === -ref.x && dy === -ref.y) || (dx === ref.x && dy === ref.y)) return;
      if (queue.length < 2) queue.push({ x: dx, y: dy });
    }
    const KEYS = {
      ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
      ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
    };
    document.addEventListener('keydown', function (e) {
      if (panel.hidden || !running) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (KEYS[e.key]) { e.preventDefault(); setDir(KEYS[e.key][0], KEYS[e.key][1]); }
      else if (e.key === ' ') { e.preventDefault(); pause(); }
    });
    panel.querySelectorAll('.dpad button').forEach(function (b) {
      const m = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[b.dataset.d];
      b.addEventListener('click', function () { if (running) setDir(m[0], m[1]); });
    });
    canvas.addEventListener('touchstart', function (e) {
      const t = e.changedTouches[0]; touchStart = { x: t.clientX, y: t.clientY };
    }, { passive: true });
    canvas.addEventListener('touchend', function (e) {
      if (!touchStart || !running) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y;
      touchStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0); else setDir(0, dy > 0 ? 1 : -1);
    }, { passive: true });
    panel.querySelector('[data-act="restart"]').addEventListener('click', function () { reset(); start(); });
    panel.querySelector('[data-act="pause"]').addEventListener('click', function () { if (running) pause(); });

    reset();
    overlay.show({ kind: 'start', emoji: '🐍', title: 'Ready to play?', extra: 'Eat the glowing dots. Don’t hit the walls!', button: 'Play', onAction: start });
    return { show: function () {}, hide: pause };
  }

  /* ---------------- Sudoku ---------------- */
  function initSudoku(panel) {
    const LEVELS = { easy: { label: 'Easy', remove: 36, bonus: 200 }, medium: { label: 'Medium', remove: 46, bonus: 400 }, hard: { label: 'Hard', remove: 52, bonus: 700 } };
    const MAX_MISTAKES = 3;
    let level = 'easy', puzzle, solution, values, selected = 0, mistakes = 0, hints = 0, seconds = 0, timer = null, over = false, started = false;
    const cells = [];

    panel.innerHTML =
      '<div class="game-layout">' +
        '<div class="game-card">' +
          '<div class="sudoku-bar"><div class="sudoku-levels" role="group" aria-label="Difficulty"></div>' +
          '<div class="sudoku-hud"><span>Time <b id="sd-time">0:00</b></span><span>Mistakes <b id="sd-miss">0/' + MAX_MISTAKES + '</b></span></div></div>' +
          '<div class="game-stage"><div class="sudoku-grid" role="group" aria-label="Sudoku board"></div></div>' +
          '<div class="numpad" role="group" aria-label="Number pad"></div>' +
          '<div class="game-actions"><button type="button" class="game-btn game-btn--primary" data-act="new">New puzzle</button>' +
          '<button type="button" class="game-btn" data-act="erase">Erase</button>' +
          '<button type="button" class="game-btn" data-act="hint">Hint (−20)</button></div>' +
        '</div>' +
        '<aside class="game-info"><h3>How to play</h3>' +
          '<p>Fill the grid so every row, column and 3×3 box contains the digits 1 to 9 exactly once.</p>' +
          '<ul><li>Tap a cell, then a number (or type 1–9)</li><li>Arrow keys move around the board</li><li>3 mistakes and the game is over</li><li>Score: +10 per correct number, bonus for finishing fast, −30 per mistake, −20 per hint</li></ul>' +
          '<div class="game-stats">' + statBox('Last score', 'sd-last') + statBox('Best score', 'sd-best') + '</div>' +
        '</aside>' +
      '</div>';

    const grid = panel.querySelector('.sudoku-grid');
    const stage = panel.querySelector('.game-stage');
    const overlay = makeOverlay(stage);
    const levelsEl = panel.querySelector('.sudoku-levels');
    const pad = panel.querySelector('.numpad');
    let best = store.get('sudoku_best', 0), last = 0;
    panel.querySelector('#sd-best').textContent = best;

    Object.keys(LEVELS).forEach(function (k) {
      const b = el('button', 'game-btn', LEVELS[k].label);
      b.type = 'button'; b.dataset.level = k; b.setAttribute('aria-pressed', k === level);
      b.addEventListener('click', function () { level = k; syncLevels(); newGame(); });
      levelsEl.appendChild(b);
    });
    function syncLevels() {
      levelsEl.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.level === level); });
    }
    for (let n = 1; n <= 9; n++) {
      const b = el('button', null, String(n));
      b.type = 'button'; b.dataset.n = n; b.setAttribute('aria-label', 'Place ' + n);
      b.addEventListener('click', function () { place(n); });
      pad.appendChild(b);
    }
    for (let i = 0; i < 81; i++) {
      const r = Math.floor(i / 9), c = i % 9;
      const b = el('button', 'sd-cell' + (c % 3 === 2 && c < 8 ? ' box-r' : '') + (r % 3 === 2 && r < 8 ? ' box-b' : '') + (c === 8 ? ' col-last' : '') + (r === 8 ? ' row-last' : ''));
      b.type = 'button'; b.dataset.i = i; b.tabIndex = -1;
      b.addEventListener('click', function () { select(i); });
      grid.appendChild(b);
      cells.push(b);
    }

    /* --- puzzle generation --- */
    function candidates(g, i) {
      const r = Math.floor(i / 9), c = i % 9, used = {};
      for (let k = 0; k < 9; k++) { used[g[r * 9 + k]] = 1; used[g[k * 9 + c]] = 1; }
      const br = r - r % 3, bc = c - c % 3;
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) used[g[(br + y) * 9 + bc + x]] = 1;
      const out = [];
      for (let v = 1; v <= 9; v++) if (!used[v]) out.push(v);
      return out;
    }
    function countSolutions(g, limit) {
      let bestI = -1, bestOpts = null;
      for (let i = 0; i < 81; i++) {
        if (g[i] === 0) {
          const o = candidates(g, i);
          if (o.length === 0) return 0;
          if (!bestOpts || o.length < bestOpts.length) { bestI = i; bestOpts = o; if (o.length === 1) break; }
        }
      }
      if (bestI === -1) return 1;
      let n = 0;
      for (let k = 0; k < bestOpts.length; k++) {
        g[bestI] = bestOpts[k];
        n += countSolutions(g, limit - n);
        if (n >= limit) break;
      }
      g[bestI] = 0;
      return n;
    }
    function solvedBoard() {
      const g3 = shuffle([0, 1, 2]);
      const rows = [], cols = [];
      g3.forEach(function (g) { shuffle([0, 1, 2]).forEach(function (r) { rows.push(g * 3 + r); }); });
      shuffle([0, 1, 2]).forEach(function (g) { shuffle([0, 1, 2]).forEach(function (c) { cols.push(g * 3 + c); }); });
      const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const b = [];
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) b.push(nums[(3 * (rows[r] % 3) + Math.floor(rows[r] / 3) + cols[c]) % 9]);
      return b;
    }
    function makePuzzle(sol, remove) {
      const p = sol.slice();
      let removed = 0;
      const order = shuffle(Array.from({ length: 81 }, function (_, i) { return i; }));
      for (let k = 0; k < order.length && removed < remove; k++) {
        const i = order[k], v = p[i];
        p[i] = 0;
        if (countSolutions(p.slice(), 2) === 1) removed++; else p[i] = v;
      }
      return p;
    }

    /* --- rendering --- */
    function fmt(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
    function render() {
      const sv = values[selected];
      const sr = Math.floor(selected / 9), sc = selected % 9;
      cells.forEach(function (b, i) {
        const r = Math.floor(i / 9), c = i % 9, v = values[i];
        b.textContent = v || '';
        const given = puzzle[i] !== 0;
        b.classList.toggle('given', given);
        b.classList.toggle('err', !given && v !== 0 && v !== solution[i]);
        b.classList.toggle('sel', i === selected);
        const peer = i !== selected && (r === sr || c === sc || (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3)));
        b.classList.toggle('peer', peer);
        b.classList.toggle('same', i !== selected && sv !== 0 && v === sv);
        b.tabIndex = i === selected ? 0 : -1;
        b.setAttribute('aria-label', 'Row ' + (r + 1) + ', column ' + (c + 1) + ': ' + (v || 'empty') + (given ? ', given' : ''));
      });
      const counts = {};
      values.forEach(function (v) { if (v) counts[v] = (counts[v] || 0) + 1; });
      pad.querySelectorAll('button').forEach(function (b) { b.disabled = over || (counts[b.dataset.n] || 0) >= 9; });
      panel.querySelector('#sd-miss').textContent = mistakes + '/' + MAX_MISTAKES;
      panel.querySelector('#sd-time').textContent = fmt(seconds);
      panel.querySelector('#sd-last').textContent = last;
    }
    function select(i, focus) {
      selected = Math.max(0, Math.min(80, i));
      render();
      if (focus) cells[selected].focus({ preventScroll: true });
    }

    /* --- scoring --- */
    function correctFilled() {
      let n = 0;
      for (let i = 0; i < 81; i++) if (puzzle[i] === 0 && values[i] === solution[i]) n++;
      return n;
    }
    function currentScore(won) {
      let s = correctFilled() * 10 - mistakes * 30 - hints * 20;
      if (won) s += LEVELS[level].bonus + Math.max(0, 300 - seconds);
      return Math.max(0, s);
    }
    function end(won) {
      over = true;
      window.clearInterval(timer);
      const s = currentScore(won);
      last = s;
      const record = s > best;
      if (record) { best = s; store.set('sudoku_best', best); panel.querySelector('#sd-best').textContent = best; }
      render();
      overlay.show({
        kind: won ? 'win' : 'lose', emoji: won ? '🎉' : '😵',
        title: won ? 'Puzzle solved!' : 'Game over', score: s,
        extra: (won ? 'Time ' + fmt(seconds) + ' · ' : MAX_MISTAKES + ' mistakes · ') + 'Mistakes ' + mistakes + (record && s > 0 ? ' · New best!' : ''),
        button: 'New puzzle', onAction: newGame
      });
    }

    /* --- actions --- */
    function place(n) {
      if (over || puzzle[selected] !== 0) return;
      if (values[selected] === n) return;
      values[selected] = n;
      if (n !== solution[selected]) {
        mistakes++;
        render();
        if (mistakes >= MAX_MISTAKES) end(false);
        return;
      }
      render();
      if (values.every(function (v, i) { return v === solution[i]; })) end(true);
    }
    function erase() {
      if (over || puzzle[selected] !== 0) return;
      values[selected] = 0;
      render();
    }
    function hint() {
      if (over) return;
      let i = selected;
      if (puzzle[i] !== 0 || values[i] === solution[i]) {
        const open = [];
        for (let k = 0; k < 81; k++) if (puzzle[k] === 0 && values[k] !== solution[k]) open.push(k);
        if (!open.length) return;
        i = randOf(open);
      }
      selected = i;
      values[i] = solution[i];
      hints++;
      render();
      if (values.every(function (v, k) { return v === solution[k]; })) end(true);
    }
    function newGame() {
      window.clearInterval(timer);
      overlay.hide();
      solution = solvedBoard();
      puzzle = makePuzzle(solution, LEVELS[level].remove);
      values = puzzle.slice();
      mistakes = 0; hints = 0; seconds = 0; over = false; started = true;
      selected = puzzle.indexOf(0);
      if (selected < 0) selected = 0;
      render();
      timer = window.setInterval(function () {
        if (over || panel.hidden || document.hidden) return;
        seconds++;
        panel.querySelector('#sd-time').textContent = fmt(seconds);
      }, 1000);
    }

    grid.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const r = Math.floor(selected / 9), c = selected % 9;
      let handled = true;
      if (e.key === 'ArrowUp') select(r > 0 ? selected - 9 : selected, true);
      else if (e.key === 'ArrowDown') select(r < 8 ? selected + 9 : selected, true);
      else if (e.key === 'ArrowLeft') select(c > 0 ? selected - 1 : selected, true);
      else if (e.key === 'ArrowRight') select(c < 8 ? selected + 1 : selected, true);
      else if (/^[1-9]$/.test(e.key)) place(Number(e.key));
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') erase();
      else handled = false;
      if (handled) e.preventDefault();
    });
    panel.querySelector('[data-act="new"]').addEventListener('click', newGame);
    panel.querySelector('[data-act="erase"]').addEventListener('click', erase);
    panel.querySelector('[data-act="hint"]').addEventListener('click', hint);

    return { show: function () { if (!started) newGame(); }, hide: function () {} };
  }

  /* --- tabs --- */
  const tabs = Array.from(section.querySelectorAll('[role="tab"]'));
  const games = {
    ttt: initTTT(document.getElementById('panel-ttt')),
    snake: initSnake(document.getElementById('panel-snake')),
    sudoku: initSudoku(document.getElementById('panel-sudoku'))
  };
  function selectTab(key, focus) {
    tabs.forEach(function (t) {
      const on = t.dataset.game === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById('panel-' + t.dataset.game).hidden = !on;
      if (on && focus) t.focus();
    });
    Object.keys(games).forEach(function (k) { if (k !== key) games[k].hide(); });
    games[key].show();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t.dataset.game); });
    t.addEventListener('keydown', function (e) {
      let n = -1;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (n >= 0) { e.preventDefault(); selectTab(tabs[n].dataset.game, true); }
    });
  });

  // Pause Snake when the tab/page is hidden or the Play Zone scrolls out of view
  document.addEventListener('visibilitychange', function () { if (document.hidden) games.snake.hide(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) games.snake.hide();
    }, { threshold: 0 }).observe(section);
  }
})();



/* Skill card popup */
(function () {
  var pop = document.getElementById('skPop'), last;
  function $(id) { return document.getElementById(id); }
  function close() { pop.hidden = true; if (last) last.focus(); }
  function open(card) {
    last = card;
    $('skIcon').className = card.querySelector('i').className.replace('skill-icon', '');
    $('skName').textContent = card.querySelector('.skill-name').textContent;
    $('skDesc').textContent = card.querySelector('.skill-desc').textContent;
    var head = card.parentElement.previousElementSibling;
    $('skCat').textContent = head ? head.textContent.trim() : '';
    pop.hidden = false; $('skClose').focus();
  }
  document.querySelectorAll('.skill-card').forEach(function (c) {
    c.tabIndex = 0; c.setAttribute('role', 'button');
    c.addEventListener('click', function () { open(c); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(c); } });
  });
  pop.addEventListener('click', function (e) { if (e.target === pop || e.target.id === 'skClose') close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) close(); });
})();

/* Mobile menu (moved from index.html so inline scripts can stay blocked) */
(() => {
  const menu = document.getElementById('navLinks'), btn = document.getElementById('hamburger');
  btn.setAttribute('role', 'button'); btn.tabIndex = 0;
  const open = () => menu.classList.contains('active');
  const sync = () => {
    btn.setAttribute('aria-expanded', open());
    btn.setAttribute('aria-label', open() ? 'Close menu' : 'Open menu');
    btn.querySelector('i').className = 'fa-solid ' + (open() ? 'fa-xmark' : 'fa-bars');
    document.documentElement.classList.toggle('menu-open', open());
  };
  new MutationObserver(sync).observe(menu, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('click', e => {
    if (open() && !e.target.closest('#navLinks, #hamburger, #themeToggle')) { e.preventDefault(); btn.click(); }
    else if (open() && e.target.closest('#navLinks a')) setTimeout(() => open() && btn.click());
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open()) btn.click();
    if (e.target === btn && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); btn.click(); }
  });
  matchMedia('(min-width: 1200px)').addEventListener('change', e => { if (e.matches && open()) btn.click(); });
  sync();
})();
/* ===== Compact layout: tabs keep all content in the page ===== */
(function(){
  function tabs(id, extra){
    const s=document.getElementById(id); if(!s) return;
    const items=[...s.querySelectorAll('.category-heading')].map(h=>({label:h.textContent.trim(),head:h,panel:h.nextElementSibling}));
    (extra||[]).forEach(([src,label])=>{
      const from=document.getElementById(src); if(!from) return;
      const box=document.createElement('div');
      [...from.children].filter(c=>c.tagName!=='H2').forEach(c=>box.appendChild(c));
      s.appendChild(box); items.push({label,panel:box});
    });
    if(items.length<2) return;
    const bar=document.createElement('div'); bar.className='c-tabs'; bar.setAttribute('role','tablist');
    const pick=n=>items.forEach((it,i)=>{it.panel.classList.toggle('c-off',i!==n);bar.children[i].setAttribute('aria-selected',i===n);});
    items.forEach((it,i)=>{
      const b=document.createElement('button'); b.type='button'; b.setAttribute('role','tab'); b.textContent=it.label; b.onclick=()=>pick(i);
      bar.appendChild(b); it.panel.classList.add('c-panel'); if(it.head) it.head.classList.add('c-off');
    });
    const title=s.querySelector('h2'); const after=title.nextElementSibling&&title.nextElementSibling.tagName==='P'?title.nextElementSibling:title;
    after.after(bar); pick(0);
  }
  tabs('education',[['journey','My journey']]);
  tabs('skills',[['languages','Spoken languages']]);
  tabs('career');
  const g=document.getElementById('games');
  if(g){
    const b=document.createElement('button'); b.type='button'; b.className='game-tab c-play'; b.textContent='Play a game';
    g.querySelector('h2').after(b); g.classList.add('c-closed');
    const open=()=>{g.classList.remove('c-closed');b.remove();window.dispatchEvent(new Event('resize'));};
    b.onclick=open;
    document.querySelectorAll('a[href="#games"]').forEach(a=>a.addEventListener('click',open));
  }
})();