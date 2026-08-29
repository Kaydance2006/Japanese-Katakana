// Generic engine that drives Learn mode and Quiz mode for any game module.
// A "game definition" object looks like:
// {
//   key: 'hiragana',
//   title: 'Hiragana',
//   emoji: '🌸',
//   pool: [ {id, ...} ],
//   learnItems: [ {id, ...} ],
//   learnCard(item) -> { mainHtml, subLabel, speak }
//   questionTypes: [ function(item, pool) -> { promptHtml, promptSpeak, choices:[{html, correct, speak}] } ]
// }

const QuizEngine = (() => {
  const QUESTIONS_PER_ROUND = 10;
  let current = null;

  function shuffleArray(arr) {
    return fisherYatesShuffle(arr);
  }

  function pickDistractors(pool, excludeId, count) {
    const others = pool.filter(p => p.id !== excludeId);
    return shuffleArray(others).slice(0, count);
  }

  function startLearn(gameDef) {
    UI.showScreen('learn');
    const container = document.getElementById('learn-grid');
    container.innerHTML = '';
    document.getElementById('learn-title').textContent = gameDef.emoji + ' Learn ' + gameDef.title;
    gameDef.learnItems.forEach(item => {
      const card = gameDef.learnCard(item);
      const el = document.createElement('button');
      el.className = 'learn-card';
      el.innerHTML = `<div class="learn-main">${card.mainHtml}</div><div class="learn-sub">${card.subLabel}</div>`;
      el.addEventListener('click', () => {
        Speech.speak(card.speak);
        el.classList.add('pop');
        setTimeout(() => el.classList.remove('pop'), 300);
      });
      container.appendChild(el);
    });
  }

  function startQuiz(gameDef) {
    current = {
      gameDef,
      bag: current && current.bag && current.bag.storageKey === gameDef.key + '-bag'
        ? current.bag
        : new ShuffleBag(gameDef.key + '-bag', gameDef.pool.map(p => p.id)),
      order: [],
      index: 0,
      correctCount: 0
    };
    current.order = current.bag.draw(Math.min(QUESTIONS_PER_ROUND, gameDef.pool.length));
    document.getElementById('quiz-title').textContent = gameDef.emoji + ' ' + gameDef.title + ' Quiz';
    UI.showScreen('quiz');
    renderQuestion();
  }

  function getItem(gameDef, id) {
    return gameDef.pool.find(p => p.id === id);
  }

  function renderQuestion() {
    const { gameDef, order, index } = current;
    const total = order.length;
    document.getElementById('quiz-progress-label').textContent = `Question ${index + 1} of ${total}`;
    document.getElementById('quiz-progress-bar').style.width = Math.round((index / total) * 100) + '%';
    document.getElementById('quiz-feedback').textContent = '';
    document.getElementById('quiz-feedback').className = 'quiz-feedback';
    document.getElementById('quiz-next-btn').classList.add('hidden');

    const item = getItem(gameDef, order[index]);
    const typeFn = gameDef.questionTypes[Math.floor(Math.random() * gameDef.questionTypes.length)];
    const question = typeFn(item, gameDef.pool, pickDistractors);
    current.question = question;

    const promptEl = document.getElementById('quiz-prompt');
    promptEl.innerHTML = question.promptHtml;

    if (question.promptSpeak) {
      Speech.speak(question.promptSpeak);
    }
    const replayBtn = document.getElementById('quiz-replay-btn');
    replayBtn.classList.toggle('hidden', !question.promptSpeak);
    replayBtn.onclick = () => Speech.speak(question.promptSpeak);

    const choicesEl = document.getElementById('quiz-choices');
    choicesEl.innerHTML = '';
    const shuffledChoices = shuffleArray(question.choices);
    shuffledChoices.forEach(choice => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = choice.html;
      btn.addEventListener('click', () => handleAnswer(btn, choice));
      choicesEl.appendChild(btn);
    });
  }

  function handleAnswer(btn, choice) {
    const choicesEl = document.getElementById('quiz-choices');
    if (choicesEl.classList.contains('locked')) return;
    choicesEl.classList.add('locked');

    const feedbackEl = document.getElementById('quiz-feedback');
    if (choice.correct) {
      current.correctCount++;
      btn.classList.add('correct');
      feedbackEl.textContent = '🎉 Yatta! Correct!';
      feedbackEl.className = 'quiz-feedback good';
      Speech.playCorrect();
    } else {
      btn.classList.add('wrong');
      feedbackEl.textContent = '💪 Not quite, try to remember this one!';
      feedbackEl.className = 'quiz-feedback bad';
      Speech.playWrong();
      const buttons = choicesEl.querySelectorAll('.choice-btn');
      buttons.forEach(b => {
        if (b.innerHTML === correctChoiceHtml()) b.classList.add('reveal-correct');
      });
    }
    if (choice.speak) {
      setTimeout(() => Speech.speak(choice.speak), 400);
    }
    document.getElementById('quiz-next-btn').classList.remove('hidden');
  }

  function correctChoiceHtml() {
    const correct = current.question.choices.find(c => c.correct);
    return correct ? correct.html : '';
  }

  function nextQuestion() {
    document.getElementById('quiz-choices').classList.remove('locked');
    current.index++;
    if (current.index >= current.order.length) {
      finishQuiz();
    } else {
      renderQuestion();
    }
  }

  function finishQuiz() {
    const { gameDef, correctCount, order } = current;
    const result = Storage.recordResult(gameDef.key, correctCount, order.length);
    UI.showScreen('results');
    document.getElementById('results-title').textContent = gameDef.emoji + ' Round Complete!';
    document.getElementById('results-score').textContent = `${correctCount} / ${order.length} correct (${result.percent}%)`;
    document.getElementById('results-stars').innerHTML = '⭐'.repeat(result.starsEarned) + '☆'.repeat(3 - result.starsEarned);
    document.getElementById('results-total-stars').textContent = `Total stars in ${gameDef.title}: ${result.totalStars}`;
    UI.refreshMenuStars();
    if (result.percent >= 70) {
      UI.launchConfetti();
      Speech.playCheer();
    }
    document.getElementById('results-play-again-btn').onclick = () => startQuiz(gameDef);
  }

  return { startLearn, startQuiz, nextQuestion };
})();
