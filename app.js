const card = document.getElementById('card');
const stepIndicator = document.getElementById('step-indicator');
const tunBadge = document.getElementById('tun-badge');

const scene1 = document.getElementById('scene-1');
const scene2 = document.getElementById('scene-2');
const scene3 = document.getElementById('scene-3');
const scene4 = document.getElementById('scene-4');

const introMsg = "Me cuesta un poco decirte esto con palabras, así que traje a alguien para que lo diga por mí...";
const typewriterEl = document.getElementById('typewriter-text');
let charIdx = 0;

function typeWriter() {
  if (charIdx < introMsg.length) {
    typewriterEl.textContent += introMsg.charAt(charIdx);
    charIdx++;
    setTimeout(typeWriter, 32);
  }
}

function restartTypewriter() {
  typewriterEl.textContent = '';
  charIdx = 0;
  typeWriter();
}

typeWriter();

function showScene(target, label) {
  [scene1, scene2, scene3, scene4].forEach(s => s.classList.add('hidden'));
  target.classList.remove('hidden');
  stepIndicator.textContent = label;
}

document.getElementById('btn-to-scene-2').addEventListener('click', () => {
  showScene(scene2, 'Viñeta 2 / 4');
  card.classList.add('shake');
  tunBadge.classList.add('show');
  setTimeout(() => card.classList.remove('shake'), 400);
});

document.getElementById('btn-to-scene-3').addEventListener('click', () => {
  tunBadge.classList.remove('show');
  showScene(scene3, 'Viñeta 3 / 4');
});

const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');
const moodImg = document.getElementById('snoopy-mood-img');
const moodText = document.getElementById('mood-text');

const initialMoodText = 'Perdón por haberme equivocado, mi chiquistriquis. Eres lo más bonito que tengo y solo quiero verte sonreír.';

// Cambios progresivos de estado de Snoopy al pulsar "No"
const noStages = [
  {
    img: 'img/3-triste.png',
    alt: 'Snoopy triste y pensativo',
    text: 'Ey, por favor, piénsalo bien... Mira cómo se puso Snoopy de triste 😢',
    noLabel: '¿Segura?'
  },
  {
    img: 'img/4-suplicando.png',
    alt: 'Snoopy suplicando con Woodstock',
    text: 'Dice que te quiere muchísimo y prometió portarse súper bien. ¡Por favooor! 🥺',
    noLabel: 'Piénsalo bien...'
  },
  {
    img: 'img/5-flor.png',
    alt: 'Snoopy ofreciendo una flor',
    text: '¿Ni siquiera por esta florcita? Dale otra oportunidad, ándale... 🌼',
    noLabel: 'Última oportunidad'
  }
];

let noCount = 0;

function moveButtonSafely() {
  btnNo.style.position = 'absolute';
  const cardRect = card.getBoundingClientRect();
  const btnRect = btnNo.getBoundingClientRect();

  const padding = 16;
  const maxX = Math.max(padding, cardRect.width - btnRect.width - padding);
  const maxY = Math.max(60, cardRect.height - btnRect.height - padding);

  const randomX = Math.floor(Math.random() * (maxX - padding)) + padding;
  const randomY = Math.floor(Math.random() * (maxY - 60)) + 60;

  btnNo.style.left = randomX + 'px';
  btnNo.style.top = randomY + 'px';
}

btnNo.addEventListener('click', (e) => {
  e.preventDefault();

  if (noCount < noStages.length) {
    const stage = noStages[noCount];
    moodImg.src = stage.img;
    moodImg.alt = stage.alt;
    moodImg.classList.remove('pop-in');
    void moodImg.offsetWidth;
    moodImg.classList.add('pop-in');

    moodText.textContent = stage.text;
    btnNo.textContent = stage.noLabel;

    const yesScale = 1 + (noCount + 1) * 0.12;
    const noScale = 1 - (noCount + 1) * 0.1;
    btnYes.style.transform = `scale(${yesScale})`;
    btnNo.style.transform = `scale(${noScale})`;

    card.classList.add('shake');
    setTimeout(() => card.classList.remove('shake'), 350);
    noCount++;
  } else {
    btnNo.textContent = '¡Nop, por acá! 💨';
    moveButtonSafely();
  }
});

btnNo.addEventListener('touchstart', (e) => {
  if (noCount >= noStages.length) {
    e.preventDefault();
    moveButtonSafely();
  }
}, { passive: false });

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

btnYes.addEventListener('click', () => {
  btnNo.style.display = 'none';
  showScene(scene4, '¡Final Feliz! ❤️');
  spawnHearts();
});

const btnClaim = document.getElementById('btn-claim');
const voucherBox = document.getElementById('voucher-box');
btnClaim.addEventListener('click', () => {
  voucherBox.classList.add('visible');
  btnClaim.classList.add('hidden');
  spawnHearts();
});

document.getElementById('btn-restart').addEventListener('click', () => {
  noCount = 0;
  moodImg.src = 'img/2-regalo.png';
  moodImg.alt = 'Snoopy ilusionado con un regalo';
  moodText.textContent = initialMoodText;
  btnYes.style.transform = 'scale(1)';
  btnNo.style.display = 'inline-block';
  btnNo.style.position = 'static';
  btnNo.style.transform = 'scale(1)';
  btnNo.textContent = 'No';
  voucherBox.classList.remove('visible');
  btnClaim.classList.remove('hidden');
  showScene(scene1, 'Viñeta 1 / 4');
  restartTypewriter();
});