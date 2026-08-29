// Shared question-type builders and game factory for Hiragana and Katakana,
// since both scripts use the identical {id, kana, romaji} shape.

function kanaToRomajiQuestion(item, pool, pickDistractors) {
  const distractors = pickDistractors(pool, item.id, 3);
  const choices = [{ html: item.romaji, correct: true, speak: null }]
    .concat(distractors.map(d => ({ html: d.romaji, correct: false, speak: null })));
  return {
    promptHtml: `<div class="prompt-kana">${item.kana}</div><div class="prompt-caption">What sound does this make?</div>`,
    promptSpeak: item.kana,
    choices
  };
}

function romajiToKanaQuestion(item, pool, pickDistractors) {
  const distractors = pickDistractors(pool, item.id, 3);
  const choices = [{ html: `<span class="choice-kana">${item.kana}</span>`, correct: true, speak: item.kana }]
    .concat(distractors.map(d => ({ html: `<span class="choice-kana">${d.kana}</span>`, correct: false, speak: d.kana })));
  return {
    promptHtml: `<div class="prompt-romaji">${item.romaji}</div><div class="prompt-caption">🔊 Tap the kana that makes this sound!</div>`,
    promptSpeak: item.kana,
    choices
  };
}

function makeKanaGame(key, title, emoji, pool) {
  return {
    key,
    title,
    emoji,
    pool,
    learnItems: pool,
    learnCard(item) {
      return {
        mainHtml: `<span class="kana-char">${item.kana}</span>`,
        subLabel: item.romaji,
        speak: item.kana
      };
    },
    questionTypes: [kanaToRomajiQuestion, romajiToKanaQuestion]
  };
}
