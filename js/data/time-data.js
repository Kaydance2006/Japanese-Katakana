// Japanese clock-time data: hours 1-12, minutes in 5-minute steps, AM/PM.

const HOUR_READINGS = {
  1: { kanji: '一時', romaji: 'ichiji' },
  2: { kanji: '二時', romaji: 'niji' },
  3: { kanji: '三時', romaji: 'sanji' },
  4: { kanji: '四時', romaji: 'yoji' },
  5: { kanji: '五時', romaji: 'goji' },
  6: { kanji: '六時', romaji: 'rokuji' },
  7: { kanji: '七時', romaji: 'shichiji' },
  8: { kanji: '八時', romaji: 'hachiji' },
  9: { kanji: '九時', romaji: 'kuji' },
  10: { kanji: '十時', romaji: 'juuji' },
  11: { kanji: '十一時', romaji: 'juuichiji' },
  12: { kanji: '十二時', romaji: 'juuniji' }
};

// Keyed by minute (multiples of 5). 0 has no spoken minute part ("o'clock").
const MINUTE_READINGS = {
  0: { kanji: '', romaji: '' },
  5: { kanji: '五分', romaji: 'gofun' },
  10: { kanji: '十分', romaji: 'juppun' },
  15: { kanji: '十五分', romaji: 'juugofun' },
  20: { kanji: '二十分', romaji: 'nijuppun' },
  25: { kanji: '二十五分', romaji: 'nijuugofun' },
  30: { kanji: '半', romaji: 'han' },
  35: { kanji: '三十五分', romaji: 'sanjuugofun' },
  40: { kanji: '四十分', romaji: 'yonjuppun' },
  45: { kanji: '四十五分', romaji: 'yonjuugofun' },
  50: { kanji: '五十分', romaji: 'gojuppun' },
  55: { kanji: '五十五分', romaji: 'gojuugofun' }
};

const PERIOD_READINGS = {
  AM: { kanji: '午前', romaji: 'gozen', label: 'AM (morning)' },
  PM: { kanji: '午後', romaji: 'gogo', label: 'PM (afternoon/night)' }
};

function buildTimeEntry(hour, minute, period) {
  const h = HOUR_READINGS[hour];
  const m = MINUTE_READINGS[minute];
  const p = PERIOD_READINGS[period];
  const kanji = p.kanji + h.kanji + m.kanji;
  const romaji = p.romaji + ' ' + h.romaji + (m.romaji ? ' ' + m.romaji : '');
  const displayMinute = minute === 0 ? '00' : String(minute).padStart(2, '0');
  const digital = hour + ':' + displayMinute + ' ' + period;
  return {
    id: 'time-' + period + '-' + hour + '-' + minute,
    hour, minute, period,
    kanji, romaji, digital
  };
}

const TIME_POOL = [];
const MINUTE_STEPS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
for (const period of ['AM', 'PM']) {
  for (let hour = 1; hour <= 12; hour++) {
    for (const minute of MINUTE_STEPS) {
      TIME_POOL.push(buildTimeEntry(hour, minute, period));
    }
  }
}

// Smaller learn set: on-the-hour and half-hour times only.
const TIME_LEARN_SET = TIME_POOL.filter(t => t.minute === 0 || t.minute === 30);
