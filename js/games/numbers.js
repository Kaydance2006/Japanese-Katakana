// Counting 1-100 game.

function numberToJapaneseQuestion(item, pool, pickDistractors) {
  const distractors = pickDistractors(pool, item.id, 3);
  const choices = [{ html: String(item.value), correct: true, speak: null }]
    .concat(distractors.map(d => ({ html: String(d.value), correct: false, speak: null })));
  return {
    promptHtml: `<div class="prompt-number-jp">${item.kanji}</div><div class="prompt-caption">${item.romaji} — which number is this?</div>`,
    promptSpeak: item.kanji,
    choices
  };
}

function digitToJapaneseQuestion(item, pool, pickDistractors) {
  const distractors = pickDistractors(pool, item.id, 3);
  const makeChoiceHtml = n => `<span class="choice-jp-number">${n.kanji}<br><small>${n.romaji}</small></span>`;
  const choices = [{ html: makeChoiceHtml(item), correct: true, speak: item.kanji }]
    .concat(distractors.map(d => ({ html: makeChoiceHtml(d), correct: false, speak: d.kanji })));
  return {
    promptHtml: `<div class="prompt-number-digit">${item.value}</div><div class="prompt-caption">How do you say this in Japanese?</div>`,
    promptSpeak: null,
    choices
  };
}

function listenForNumberQuestion(item, pool, pickDistractors) {
  const distractors = pickDistractors(pool, item.id, 3);
  const choices = [{ html: String(item.value), correct: true, speak: null }]
    .concat(distractors.map(d => ({ html: String(d.value), correct: false, speak: null })));
  return {
    promptHtml: `<div class="prompt-listen">🔊</div><div class="prompt-caption">Listen carefully! Which number did you hear?</div>`,
    promptSpeak: item.kanji,
    choices
  };
}

const NumbersGame = {
  key: 'numbers',
  title: 'Numbers 1-100',
  emoji: '🔢',
  pool: NUMBERS_POOL,
  learnItems: NUMBERS_LEARN_SET,
  learnCard(item) {
    return {
      mainHtml: `<span class="learn-number-digit">${item.value}</span>`,
      subLabel: `${item.kanji} (${item.romaji})`,
      speak: item.kanji
    };
  },
  questionTypes: [numberToJapaneseQuestion, digitToJapaneseQuestion, listenForNumberQuestion]
};
