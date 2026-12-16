(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const buzz = (pattern) => { try { navigator.vibrate && navigator.vibrate(pattern); } catch (e) {} };

  /* ---------- Avisos a tu celular (ntfy.sh) ----------
     1) Instala la app "ntfy" en tu cel (Android / iPhone).
     2) Toca "+" y suscríbete a este mismo tema (tal cual, en minúsculas).
     Para probar tú sin que te llegue aviso, abre la página con ?nonotify al final. */
  const NTFY_TOPIC = 'sorry-gamal-a9a831a36e501c2e';
  // Respaldo por Gmail: URL de tu Apps Script (termina en /exec). Si está vacío, no se usa.
  const GMAIL_URL = 'https://script.google.com/macros/s/AKfycbwkElsJXWr_c5qWgQpqjmTE8Qvi6-mBxpPeyUQ8Pr2pW5yGgf8F_vZ1epcApIiDwLmF/exec';
  const GMAIL_KEY = 'sorry-key-4f7c1e92';

  const params = new URLSearchParams(location.search);
  const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
  const notifyOff = params.has('nonotify') || (isLocal && !params.has('notify'));

  /* ---------- ¿Quién entró? Etiqueta del link + dispositivo + ID anónimo ----------
     A ella le mandas el link con ?para=ella  -> el aviso dice "link: ella".
     Sin etiqueta, el aviso lo marca como "link SIN etiqueta" (alguien más lo abrió).
     Solo se guarda tipo de dispositivo y un ID aleatorio; no IP ni ubicación. */
  function describeVisitor() {
    const ua = navigator.userAgent || '';
    const os = /Android/i.test(ua) ? 'Android'
      : /iPhone/i.test(ua) ? 'iPhone'
      : /iPad/i.test(ua) ? 'iPad'
      : /Windows/i.test(ua) ? 'Windows'
      : /Mac OS X|Macintosh/i.test(ua) ? 'Mac'
      : /Linux|X11/i.test(ua) ? 'Linux' : 'SO desconocido';
    const browser = /SamsungBrowser/i.test(ua) ? 'Samsung Internet'
      : /Edg\//i.test(ua) ? 'Edge'
      : /OPR\/|Opera/i.test(ua) ? 'Opera'
      : /Firefox|FxiOS/i.test(ua) ? 'Firefox'
      : /CriOS|Chrome/i.test(ua) ? 'Chrome'
      : /Safari/i.test(ua) ? 'Safari' : 'navegador desconocido';
    const scr = `${screen.width}×${screen.height}`;
    const lang = navigator.language || '?';

    let vid = null, visits = 1, isNew = true;
    try {
      vid = localStorage.getItem('sorry_vid');
      if (vid) {
        isNew = false;
        visits = (parseInt(localStorage.getItem('sorry_visits'), 10) || 1) + 1;
      } else {
        vid = Math.random().toString(36).slice(2, 8);
      }
      localStorage.setItem('sorry_vid', vid);
      localStorage.setItem('sorry_visits', String(visits));
    } catch (e) { vid = 'sin-id'; }

    const tag = (params.get('para') || '').trim().slice(0, 30);
    return {
      tag,
      line: `${tag ? 'link: ' + tag : '⚠️ link SIN etiqueta'} · ${os} · ${browser} · ${scr} · ${lang}` +
            ` · ${isNew ? 'dispositivo NUEVO' : 'ya había entrado'} (id ${vid}, visita ${visits})`
    };
  }
  const visitor = describeVisitor();

  // mail = true -> además del aviso push, manda un correo de respaldo (solo eventos importantes)
  function notify(message, title = 'Sorry 🐾', tags = ['paw_prints'], priority = 3, mail = false) {
    if (notifyOff) return;
    const full = `${message}\n— ${visitor.line}`;
    const fullTitle = visitor.tag ? title : `❓ ${title}`;
    try {
      fetch('https://ntfy.sh/', {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        body: JSON.stringify({ topic: NTFY_TOPIC, title: fullTitle, message: full, tags, priority })
      }).catch(() => {});
    } catch (e) { /* si falla el aviso, la página sigue normal */ }

    if (mail && GMAIL_URL) {
      try {
        // GET con parámetros: es lo más confiable con Apps Script desde otra página
        const q = new URLSearchParams({ key: GMAIL_KEY, subject: fullTitle, body: full });
        fetch(`${GMAIL_URL}?${q.toString()}`, { method: 'GET', mode: 'no-cors' }).catch(() => {});
      } catch (e) {}
    }
  }
  // Aviso apenas abre el link (una vez por sesión del navegador)
  try {
    if (!sessionStorage.getItem('sorry_seen')) {
      sessionStorage.setItem('sorry_seen', '1');
      notify('Abrió el link 👀', 'Ya abrió el link 💌', ['love_letter'], 4, true);
    }
  } catch (e) {}
  let openedNotified = false;

  const card = $('card');
  const stepIndicator = $('step-indicator');
  const tunBadge = $('tun-badge');
  const dots = Array.from($('dots').children);
  const scenes = [$('scene-1'), $('scene-2'), $('scene-3'), $('scene-4')];

  // Precarga de imágenes para que los cambios de ánimo sean instantáneos
  ['1-carta', '2-regalo', '3-triste', '4-suplicando', '5-flor', '6-final']
    .forEach((n) => { new Image().src = `img/${n}.webp`; });

  /* ---------- Fondo flotante (patitas, corazones...) ---------- */
  (function buildBackground() {
    if (reduceMotion) return;
    const bg = $('bg-float');
    const items = ['🐾', '💛', '✨', '🍫', '🐾', '💖'];
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('span');
      s.textContent = items[i % items.length];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.fontSize = (14 + Math.random() * 18) + 'px';
      s.style.animationDuration = (16 + Math.random() * 14) + 's';
      s.style.animationDelay = (-Math.random() * 30) + 's';
      bg.appendChild(s);
    }
  })();

  /* ---------- Escena 1: máquina de escribir (toca para saltar) ---------- */
  const introMsg = 'Me cuesta un poco decirte esto con palabras, así que traje a alguien para que lo diga por mí...';
  const typewriterEl = $('typewriter-text');
  let typeTimer = null;
  let typing = false;

  function finishType() {
    clearTimeout(typeTimer);
    typewriterEl.textContent = introMsg;
    typewriterEl.classList.remove('typing');
    typing = false;
  }

  function startType() {
    clearTimeout(typeTimer);
    typewriterEl.textContent = '';
    typewriterEl.classList.add('typing');
    typing = true;
    let i = 0;
    (function step() {
      if (i < introMsg.length) {
        typewriterEl.textContent += introMsg.charAt(i++);
        typeTimer = setTimeout(step, 32);
      } else {
        finishType();
      }
    })();
  }

  $('intro-box').addEventListener('click', () => { if (typing) finishType(); });
  startType();

  /* ---------- Navegación entre escenas ---------- */
  function showScene(index, label) {
    scenes.forEach((s) => s.classList.add('hidden'));
    const target = scenes[index];
    target.classList.remove('hidden');
    target.classList.remove('scene-enter');
    void target.offsetWidth;
    target.classList.add('scene-enter');
    stepIndicator.textContent = label;
    dots.forEach((d, i) => d.classList.toggle('on', i <= index));
  }

  $('btn-to-scene-2').addEventListener('click', () => {
    finishType();
    if (!openedNotified) {
      openedNotified = true;
      notify('Pasó la intro: le dio a "¿Quién es?" 👀', 'Siguió leyendo 💌', ['eyes']);
    }
    showScene(1, 'Viñeta 2 / 4');
    card.classList.add('shake');
    tunBadge.classList.add('show');
    buzz(40);
    setTimeout(() => card.classList.remove('shake'), 400);
  });

  $('btn-to-scene-3').addEventListener('click', () => {
    tunBadge.classList.remove('show');
    showScene(2, 'Viñeta 3 / 4');
  });

  /* ---------- Efectos: emoji flotante al tocar a Snoopy ---------- */
  function floatEmoji(x, y) {
    const e = document.createElement('div');
    e.className = 'fx-pop';
    e.textContent = ['💛', '🐾', '✨', '💖'][Math.floor(Math.random() * 4)];
    e.style.left = x + 'px';
    e.style.top = y + 'px';
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 900);
  }

  card.addEventListener('pointerdown', (ev) => {
    const img = ev.target.closest('.snoopy-img');
    if (!img) return;
    img.classList.remove('pop-in', 'wiggle');
    void img.offsetWidth;
    img.classList.add('wiggle');
    img.addEventListener('animationend', () => img.classList.remove('wiggle'), { once: true });
    floatEmoji(ev.clientX, ev.clientY);
    buzz(12);
  });

  /* ---------- Escena 3: el botón "No" ---------- */
  const btnYes = $('btn-yes');
  const btnNo = $('btn-no');
  const moodImg = $('snoopy-mood-img');
  const moodText = $('mood-text');
  const initialMoodText = moodText.textContent.trim();

  const noStages = [
    { img: 'img/3-triste.webp', alt: 'Snoopy triste y pensativo',
      text: 'Ey, por favor, piénsalo bien... Mira cómo se puso Snoopy de triste 😢', noLabel: '¿Segura?' },
    { img: 'img/4-suplicando.webp', alt: 'Snoopy suplicando con Woodstock',
      text: 'Dice que te quiere muchísimo y prometió portarse súper bien. ¡Por favooor! 🥺', noLabel: 'Piénsalo bien...' },
    { img: 'img/5-flor.webp', alt: 'Snoopy ofreciendo una flor',
      text: '¿Ni siquiera por esta florcita? Dale otra oportunidad, ándale... 🌼', noLabel: 'Última oportunidad' }
  ];
  const dodgeLabels = ['¡Nop, por acá! 💨', '¡Casi! 😜', '¡Muy lento! 🐢', 'Jiji, ni lo intentes 😏', '¡Fallaste! 🎯'];

  let noCount = 0;
  let dodgeCount = 0;

  const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function moveButtonSafely() {
    btnNo.textContent = dodgeLabels[dodgeCount++ % dodgeLabels.length];
    if (dodgeCount === 1) notify('Ya está persiguiendo el botón "No" 😂', 'Sigue diciendo que no...', ['joy']);
    else if (dodgeCount % 5 === 0) notify(`Lleva ${dodgeCount} intentos persiguiendo el "No" 🏃‍♀️💨`, 'Sigue intentando 😂', ['running']);
    btnNo.style.position = 'absolute';

    const w = btnNo.offsetWidth;
    const h = btnNo.offsetHeight;
    const pad = 14;
    const minY = 70; // debajo del encabezado
    const maxX = Math.max(pad, card.clientWidth - w - pad);
    const maxY = Math.max(minY, card.clientHeight - h - pad);

    // Zona del botón "Sí" (con margen) para no taparlo nunca
    const cardRect = card.getBoundingClientRect();
    const y = btnYes.getBoundingClientRect();
    const yes = {
      x: y.left - cardRect.left - card.clientLeft - 12,
      y: y.top - cardRect.top - card.clientTop - 12,
      w: y.width + 24,
      h: y.height + 24
    };

    // Tampoco tapar el texto del globo (la pregunta tiene que poder leerse)
    const s = card.querySelector('#scene-3 .speech-box').getBoundingClientRect();
    const text = {
      x: s.left - cardRect.left - card.clientLeft - 6,
      y: s.top - cardRect.top - card.clientTop - 6,
      w: s.width + 12,
      h: s.height + 12
    };

    let best = null;
    for (let i = 0; i < 60; i++) {
      const c = {
        x: pad + Math.random() * (maxX - pad),
        y: minY + Math.random() * (maxY - minY),
        w, h
      };
      if (!overlaps(c, yes) && !overlaps(c, text)) { best = c; break; }
    }
    if (!best) best = { x: pad, y: minY }; // emergencia: sobre la ilustración

    btnNo.style.left = Math.round(best.x) + 'px';
    btnNo.style.top = Math.round(best.y) + 'px';
    buzz(15);
  }

  btnNo.addEventListener('click', (e) => {
    e.preventDefault();

    if (noCount < noStages.length) {
      const stage = noStages[noCount];
      moodImg.src = stage.img;
      moodImg.alt = stage.alt;
      moodImg.classList.remove('pop-in', 'wiggle');
      void moodImg.offsetWidth;
      moodImg.classList.add('pop-in');

      moodText.textContent = stage.text;
      btnNo.textContent = stage.noLabel;
      notify(`Le dio "No" (${noCount + 1}/${noStages.length}) 😭`, 'Dijo que no...', ['cry']);

      btnYes.style.transform = `scale(${1 + (noCount + 1) * 0.12})`;
      btnNo.style.transform = `scale(${1 - (noCount + 1) * 0.1})`;

      card.classList.add('shake');
      setTimeout(() => card.classList.remove('shake'), 350);
      buzz(35);
      noCount++;
    } else {
      moveButtonSafely();
    }
  });

  // Ya sin intentos: en computadora el botón huye al acercar el mouse
  btnNo.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && noCount >= noStages.length) moveButtonSafely();
  });
  // En celular huye en cuanto lo tocan
  btnNo.addEventListener('touchstart', (e) => {
    if (noCount >= noStages.length) {
      e.preventDefault();
      moveButtonSafely();
    }
  }, { passive: false });

  /* ---------- Corazones y confeti ---------- */
  function spawnHearts() {
    const emojis = ['❤️', '💖', '🐾', '🍫', '✨'];
    for (let i = 0; i < 26; i++) {
      setTimeout(() => {
        const heart = document.createElement('div');
        heart.className = 'heart-particle';
        heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        heart.style.left = Math.random() * 94 + 'vw';
        heart.style.animationDuration = (Math.random() * 2 + 2.4) + 's';
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 4500);
      }, i * 110);
    }
  }

  function confetti() {
    const c = document.createElement('canvas');
    c.className = 'confetti';
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const colors = ['#e63946', '#ffd166', '#52b788', '#4a2c2a', '#ffffff', '#f4a261'];
    const parts = Array.from({ length: 140 }, () => {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const sp = 7 + Math.random() * 9;
      return {
        x: c.width / 2, y: c.height * 0.55,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        s: 6 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        col: colors[Math.floor(Math.random() * colors.length)]
      };
    });
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, c.width, c.height);
      parts.forEach((p) => {
        p.vy += 0.28; p.vx *= 0.99;
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.6);
        ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }

  /* ---------- Escena 4: vale rascable ---------- */
  const wrap = $('voucher-wrap');
  const scratch = $('scratch');
  const sctx = scratch.getContext('2d', { willReadFrequently: true });
  const scratchHint = $('scratch-hint');
  const btnReveal = $('btn-reveal');
  const captureHint = $('capture-hint');
  let scratching = false;
  let revealed = false;
  let last = null;
  let moves = 0;

  function fillVoucherMeta() {
    const d = new Date();
    $('voucher-date').textContent = d.toLocaleDateString('es-SV', { day: 'numeric', month: 'long', year: 'numeric' });
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    $('voucher-code').textContent = `N.º SNPY-${mm}${dd}`;
  }

  function initScratch() {
    revealed = false;
    scratch.classList.remove('gone');
    scratchHint.classList.remove('hidden');
    btnReveal.classList.remove('hidden');
    captureHint.classList.remove('visible');
    fillVoucherMeta();

    const r = wrap.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scratch.width = Math.round(r.width * dpr);
    scratch.height = Math.round(r.height * dpr);
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.globalCompositeOperation = 'source-over';

    const g = sctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, '#8a5a45');
    g.addColorStop(0.5, '#6b3f33');
    g.addColorStop(1, '#4a2c2a');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, r.width, r.height);

    // Textura de chocolate
    for (let i = 0; i < 90; i++) {
      sctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`;
      sctx.beginPath();
      sctx.arc(Math.random() * r.width, Math.random() * r.height, 2 + Math.random() * 6, 0, Math.PI * 2);
      sctx.fill();
    }
    sctx.strokeStyle = 'rgba(0,0,0,0.25)';
    sctx.lineWidth = 2;
    for (let x = 0; x <= r.width; x += r.width / 4) { sctx.beginPath(); sctx.moveTo(x, 0); sctx.lineTo(x, r.height); sctx.stroke(); }
    for (let y = 0; y <= r.height; y += r.height / 2) { sctx.beginPath(); sctx.moveTo(0, y); sctx.lineTo(r.width, y); sctx.stroke(); }

    sctx.fillStyle = '#f8ede3';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.font = '700 22px "Comic Neue", cursive';
    sctx.fillText('🍫 RASCA AQUÍ 🍫', r.width / 2, r.height / 2);
  }

  function scratchAt(e) {
    const r = scratch.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    sctx.globalCompositeOperation = 'destination-out';
    sctx.strokeStyle = '#000'; // opaco: con destination-out el alpha del trazo es lo que borra
    sctx.lineWidth = 38;
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';
    sctx.beginPath();
    if (last) sctx.moveTo(last.x, last.y); else sctx.moveTo(x - 0.1, y);
    sctx.lineTo(x, y);
    sctx.stroke();
    last = { x, y };
    if (++moves % 6 === 0) checkReveal();
  }

  function clearedRatio() {
    const { width, height } = scratch;
    const data = sctx.getImageData(0, 0, width, height).data;
    let total = 0, clear = 0;
    const step = 8;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        total++;
        if (data[(y * width + x) * 4 + 3] < 40) clear++;
      }
    }
    return total ? clear / total : 0;
  }

  function checkReveal() {
    if (!revealed && clearedRatio() > 0.45) reveal();
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    notify('Rascó el vale y descubrió el rol de chocolate 🍫', 'Ya vio su premio, ahora paga desgraciao', ['chocolate_bar']);
    scratch.classList.add('gone');
    scratchHint.classList.add('hidden');
    btnReveal.classList.add('hidden');
    captureHint.classList.add('visible');
    confetti();
    spawnHearts();
    buzz([30, 40, 30]);
  }

  scratch.addEventListener('pointerdown', (e) => {
    if (revealed) return;
    scratching = true;
    last = null;
    scratch.setPointerCapture(e.pointerId);
    scratchAt(e);
  });
  scratch.addEventListener('pointermove', (e) => { if (scratching && !revealed) scratchAt(e); });
  const endScratch = () => { if (scratching) { scratching = false; last = null; checkReveal(); } };
  scratch.addEventListener('pointerup', endScratch);
  scratch.addEventListener('pointercancel', endScratch);
  btnReveal.addEventListener('click', reveal);

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!scenes[3].classList.contains('hidden') && !revealed) initScratch();
    }, 200);
  });

  /* ---------- "Sí" y reinicio ---------- */
  btnYes.addEventListener('click', () => {
    notify(
      noCount || dodgeCount
        ? `¡Le dio a "Sí, te perdono"! 💚 (antes intentó el "No" ${noCount + dodgeCount} veces 😂, no la sigas cagando)`
        : '¡Le dio a "Sí, te perdono" a la primera! 💚, no la sigas cagando',
      '¡TE PERDONÓ! 🎉', ['tada', 'green_heart'], 5, true
    );
    btnNo.style.display = 'none';
    showScene(3, '¡Final Feliz! ❤️');
    spawnHearts();
    confetti();
    buzz([20, 30, 20]);
    requestAnimationFrame(initScratch);
  });

  $('btn-restart').addEventListener('click', () => {
    noCount = 0;
    dodgeCount = 0;
    moodImg.src = 'img/2-regalo.webp';
    moodImg.alt = 'Snoopy ilusionado con un regalo';
    moodText.textContent = initialMoodText;
    btnYes.style.transform = 'scale(1)';
    btnNo.style.display = 'inline-block';
    btnNo.style.position = 'static';
    btnNo.style.left = '';
    btnNo.style.top = '';
    btnNo.style.transform = 'scale(1)';
    btnNo.textContent = 'No';
    showScene(0, 'Viñeta 1 / 4');
    startType();
  });
})();
