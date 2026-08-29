// Wires up menu navigation and screen transitions. Loaded last, after all
// game data/definitions exist.

(function () {
  GAMES.hiragana = HiraganaGame;
  GAMES.katakana = KatakanaGame;
  GAMES.numbers = NumbersGame;
  GAMES.time = TimeGame;

  let activeGameKey = null;

  function openSubmenu(key) {
    activeGameKey = key;
    const gameDef = GAMES[key];
    document.getElementById('submenu-emoji').textContent = gameDef.emoji;
    document.getElementById('submenu-title').textContent = gameDef.title;
    const stats = Storage.getCategoryStats(key);
    document.getElementById('submenu-stats').textContent =
      `Best score: ${stats.bestPercent}% · Stars earned: ${stats.totalStars} · Rounds played: ${stats.plays}`;
    UI.showScreen('submenu');
  }

  document.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => openSubmenu(card.dataset.game));
  });

  document.getElementById('submenu-back-btn').addEventListener('click', () => {
    UI.refreshMenuStars();
    UI.showScreen('menu');
  });

  document.getElementById('submenu-learn-btn').addEventListener('click', () => {
    QuizEngine.startLearn(GAMES[activeGameKey]);
  });

  document.getElementById('submenu-quiz-btn').addEventListener('click', () => {
    QuizEngine.startQuiz(GAMES[activeGameKey]);
  });

  document.getElementById('learn-back-btn').addEventListener('click', () => {
    UI.showScreen('submenu');
  });

  document.getElementById('quiz-back-btn').addEventListener('click', () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    UI.showScreen('submenu');
  });

  document.getElementById('quiz-next-btn').addEventListener('click', () => {
    QuizEngine.nextQuestion();
  });

  document.getElementById('results-menu-btn').addEventListener('click', () => {
    UI.refreshMenuStars();
    UI.showScreen('menu');
  });

  UI.refreshMenuStars();
})();
