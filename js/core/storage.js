// LocalStorage helpers for stars/progress. Falls back to in-memory storage if
// localStorage is unavailable (e.g. private browsing restrictions).

const Storage = (() => {
  const KEY = 'nihongo-adventure-progress-v1';
  let memoryFallback = null;

  function safeParse(raw) {
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function load() {
    if (memoryFallback) return memoryFallback;
    try {
      const raw = window.localStorage.getItem(KEY);
      return safeParse(raw) || {};
    } catch (e) {
      memoryFallback = memoryFallback || {};
      return memoryFallback;
    }
  }

  function save(data) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      memoryFallback = data;
    }
  }

  function getCategoryStats(category) {
    const data = load();
    return data[category] || { totalStars: 0, plays: 0, bestPercent: 0 };
  }

  function recordResult(category, correct, total) {
    const data = load();
    const stats = data[category] || { totalStars: 0, plays: 0, bestPercent: 0 };
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
    const starsEarned = percent >= 90 ? 3 : percent >= 70 ? 2 : percent >= 40 ? 1 : 0;
    stats.totalStars += starsEarned;
    stats.plays += 1;
    stats.bestPercent = Math.max(stats.bestPercent, percent);
    data[category] = stats;
    save(data);
    return { percent, starsEarned, totalStars: stats.totalStars };
  }

  function getTotalStars() {
    const data = load();
    return Object.keys(data).reduce((sum, key) => {
      if (key === 'queues') return sum;
      return sum + (data[key].totalStars || 0);
    }, 0);
  }

  function getQueue(key) {
    const data = load();
    data.queues = data.queues || {};
    return data.queues[key] || null;
  }

  function setQueue(key, queue) {
    const data = load();
    data.queues = data.queues || {};
    data.queues[key] = queue;
    save(data);
  }

  return { getCategoryStats, recordResult, getTotalStars, getQueue, setQueue };
})();
