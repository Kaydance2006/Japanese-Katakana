// Telling time (AM/PM, hours, minutes) game, with an SVG analog clock face.

function renderClockSvg(hour, minute, period) {
  const hourAngle = (hour % 12) * 30 + minute * 0.5;
  const minuteAngle = minute * 6;
  const periodEmoji = period === 'AM' ? '🌞' : '🌙';
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const angle = i * 30;
    const rad = (angle - 90) * Math.PI / 180;
    const x1 = 70 + 58 * Math.cos(rad);
    const y1 = 70 + 58 * Math.sin(rad);
    const x2 = 70 + 50 * Math.cos(rad);
    const y2 = 70 + 50 * Math.sin(rad);
    ticks.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#6b5b95" stroke-width="2.5" stroke-linecap="round"/>`);
  }
  return `
    <div class="clock-wrap">
      <svg viewBox="0 0 140 140" class="clock-svg">
        <circle cx="70" cy="70" r="64" fill="#fff8ef" stroke="#ff8fab" stroke-width="4"/>
        ${ticks.join('')}
        <line x1="70" y1="70" x2="${(70 + 32 * Math.cos((hourAngle - 90) * Math.PI / 180)).toFixed(1)}" y2="${(70 + 32 * Math.sin((hourAngle - 90) * Math.PI / 180)).toFixed(1)}" stroke="#3a3a55" stroke-width="5" stroke-linecap="round"/>
        <line x1="70" y1="70" x2="${(70 + 48 * Math.cos((minuteAngle - 90) * Math.PI / 180)).toFixed(1)}" y2="${(70 + 48 * Math.sin((minuteAngle - 90) * Math.PI / 180)).toFixed(1)}" stroke="#ff477e" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="70" cy="70" r="4.5" fill="#3a3a55"/>
      </svg>
      <div class="clock-period">${periodEmoji}</div>
    </div>`;
}

function pickDistinctClockDistractors(item, count) {
  const seen = new Set([item.hour + '-' + item.minute]);
  const shuffled = fisherYatesShuffle(TIME_POOL);
  const result = [];
  for (const t of shuffled) {
    const key = t.hour + '-' + t.minute;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(t);
    }
    if (result.length === count) break;
  }
  return result;
}

function clockToReadingQuestion(item, pool, pickDistractors) {
  const distractors = pickDistractors(pool, item.id, 3);
  const choices = [{ html: `${item.kanji}<br><small>${item.romaji}</small>`, correct: true, speak: item.kanji }]
    .concat(distractors.map(d => ({ html: `${d.kanji}<br><small>${d.romaji}</small>`, correct: false, speak: d.kanji })));
  return {
    promptHtml: `${renderClockSvg(item.hour, item.minute, item.period)}<div class="prompt-caption">What time is it?</div>`,
    promptSpeak: null,
    choices
  };
}

function digitalToReadingQuestion(item, pool, pickDistractors) {
  const distractors = pickDistractors(pool, item.id, 3);
  const choices = [{ html: `${item.kanji}<br><small>${item.romaji}</small>`, correct: true, speak: item.kanji }]
    .concat(distractors.map(d => ({ html: `${d.kanji}<br><small>${d.romaji}</small>`, correct: false, speak: d.kanji })));
  return {
    promptHtml: `<div class="prompt-digital">${item.digital}</div><div class="prompt-caption">Pick the Japanese way to say this!</div>`,
    promptSpeak: null,
    choices
  };
}

function readingToClockQuestion(item) {
  const distractors = pickDistinctClockDistractors(item, 3);
  const choices = [{ html: renderClockSvg(item.hour, item.minute, item.period), correct: true, speak: item.kanji }]
    .concat(distractors.map(d => ({ html: renderClockSvg(d.hour, d.minute, d.period), correct: false, speak: d.kanji })));
  return {
    promptHtml: `<div class="prompt-number-jp">${item.kanji}</div><div class="prompt-caption">${item.romaji} — tap the matching clock!</div>`,
    promptSpeak: item.kanji,
    choices
  };
}

const TimeGame = {
  key: 'time',
  title: 'Tell Time',
  emoji: '⏰',
  pool: TIME_POOL,
  learnItems: TIME_LEARN_SET,
  learnCard(item) {
    return {
      mainHtml: renderClockSvg(item.hour, item.minute, item.period),
      subLabel: `${item.digital}<br>${item.kanji} (${item.romaji})`,
      speak: item.kanji
    };
  },
  questionTypes: [clockToReadingQuestion, digitalToReadingQuestion, readingToClockQuestion]
};
