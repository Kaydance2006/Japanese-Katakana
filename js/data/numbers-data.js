// Japanese numbers 1-100, generated with standard readings.

const ONES_KANJI = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const ONES_ROMAJI = ['', 'ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyuu'];

function buildNumberEntry(n) {
  if (n === 100) {
    return { value: 100, kanji: '百', romaji: 'hyaku' };
  }
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  let kanji = '';
  let romaji = '';

  if (tens > 0) {
    if (tens === 1) {
      kanji += '十';
      romaji += 'juu';
    } else {
      kanji += ONES_KANJI[tens] + '十';
      romaji += ONES_ROMAJI[tens] + 'juu';
    }
  }
  if (ones > 0) {
    kanji += ONES_KANJI[ones];
    romaji += ONES_ROMAJI[ones];
  }
  return { value: n, kanji, romaji };
}

const NUMBERS_POOL = [];
for (let n = 1; n <= 100; n++) {
  const entry = buildNumberEntry(n);
  NUMBERS_POOL.push({
    id: 'num-' + n,
    value: n,
    kanji: entry.kanji,
    romaji: entry.romaji
  });
}

// A smaller "core" set (1-20 plus each multiple of 10) used for the Learn screen
// so a 10-year-old isn't shown 100 flashcards at once.
const NUMBERS_LEARN_SET = NUMBERS_POOL.filter(n => n.value <= 20 || n.value % 10 === 0);
