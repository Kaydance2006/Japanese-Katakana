// Speaks Japanese text using the browser's built-in speech synthesis (no audio files needed).

const Speech = (() => {
  let voices = [];
  let jaVoice = null;
  let supported = 'speechSynthesis' in window;

  function loadVoices() {
    if (!supported) return;
    voices = window.speechSynthesis.getVoices();
    jaVoice = voices.find(v => v.lang === 'ja-JP') || voices.find(v => v.lang && v.lang.startsWith('ja'));
  }

  if (supported) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speak(text, rate) {
    if (!supported || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = rate || 0.75;
    utter.pitch = 1.05;
    if (jaVoice) utter.voice = jaVoice;
    window.speechSynthesis.speak(utter);
  }

  function isSupported() {
    return supported && !!jaVoice;
  }

  // Simple synthesized chime/buzz feedback tones (no audio files needed).
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }

  function playTone(freqs, duration) {
    const ctx = getCtx();
    if (!ctx) return;
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * duration;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    });
  }

  function playCorrect() {
    playTone([523.25, 659.25, 783.99], 0.13); // C-E-G happy chime
  }

  function playWrong() {
    playTone([196.0, 174.61], 0.18); // low gentle buzz
  }

  function playCheer() {
    playTone([523.25, 659.25, 783.99, 1046.5], 0.14);
  }

  return { speak, isSupported, playCorrect, playWrong, playCheer };
})();
