// Screen navigation, menu star refresh, and confetti celebration effect.

const GAMES = {}; // populated in main.js once game defs exist

const UI = (() => {
  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + name).classList.add('active');
    document.getElementById('app').scrollTo?.(0, 0);
    window.scrollTo(0, 0);
  }

  function refreshMenuStars() {
    document.getElementById('menu-total-stars').textContent = Storage.getTotalStars();
    document.querySelectorAll('.game-card').forEach(card => {
      const key = card.dataset.game;
      const stats = Storage.getCategoryStats(key);
      const starEl = card.querySelector('.game-card-stars');
      if (starEl) starEl.textContent = '⭐ ' + stats.totalStars;
    });
  }

  function launchConfetti() {
    const colors = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#ff8fab', '#c77dff'];
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    document.body.appendChild(layer);
    for (let i = 0; i < 60; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = (Math.random() * 0.4) + 's';
      piece.style.animationDuration = (2 + Math.random() * 1.5) + 's';
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(piece);
    }
    setTimeout(() => layer.remove(), 3800);
  }

  return { showScreen, refreshMenuStars, launchConfetti };
})();
