// ========================================
// BassMap - Ear Training Quiz Module
// ========================================

const EarTraining = (() => {
  const NOTES = ['C','D','E','F','G','A','B'];
  const NOTES_KR = ['도','레','미','파','솔','라','시'];
  // C4 to B4 frequencies (Hz)
  const FREQS = {
    'C': 261.63, 'D': 293.66, 'E': 329.63,
    'F': 349.23, 'G': 392.00, 'A': 440.00, 'B': 493.88
  };

  let audioCtx = null;
  let currentNote = null;
  let score = 0;
  let wrongCount = 0;
  let bestScore = parseInt(localStorage.getItem('bassmap-ear-best')) || 0;
  let isPlaying = false;
  let isLocked = false;
  let gameActive = false;

  function init() {
    document.getElementById('ear-best-score').textContent = bestScore;
    document.getElementById('ear-play-btn').addEventListener('click', playCurrentNote);
    document.getElementById('ear-restart-btn').addEventListener('click', resetGame);
    renderAnswerButtons();
    resetGame();
  }

  function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
  }

  function playNote(freq, duration = 1.0) {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    // Use triangle wave for warmer bass-like tone
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    // Low-pass filter for warmth
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, ctx.currentTime);
    filter.Q.setValueAtTime(1, ctx.currentTime);

    // ADSR-like envelope
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }

  function renderAnswerButtons() {
    const c = document.getElementById('ear-answers');
    c.innerHTML = '';
    NOTES.forEach((note, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-btn';
      btn.textContent = NOTES_KR[i];
      btn.dataset.note = note;
      btn.addEventListener('click', () => checkAnswer(note, btn));
      c.appendChild(btn);
    });
  }

  function newRound() {
    isLocked = false;
    currentNote = NOTES[Math.floor(Math.random() * NOTES.length)];
    document.getElementById('ear-status').innerHTML =
      '<span style="color:var(--text-muted)">▶ 버튼을 눌러 음을 듣고 맞춰보세요</span>';

    // Clear button states
    document.querySelectorAll('#ear-answers .quiz-btn').forEach(b => {
      b.classList.remove('correct','wrong');
      b.disabled = false;
    });
  }

  function playCurrentNote() {
    if (!currentNote || !gameActive) return;
    playNote(FREQS[currentNote], 1.2);

    // Visual feedback on play button
    const btn = document.getElementById('ear-play-btn');
    btn.style.transform = 'scale(0.92)';
    setTimeout(() => btn.style.transform = '', 150);
  }

  function checkAnswer(note, btn) {
    if (isLocked || !gameActive) return;
    isLocked = true;

    const st = document.getElementById('ear-status');
    const krAnswer = NOTES_KR[NOTES.indexOf(currentNote)];

    if (note === currentNote) {
      score++;
      btn.classList.add('correct');
      st.innerHTML = `<span class="feedback correct">정답! 🎉 ${krAnswer} (${currentNote})</span>`;
    } else {
      wrongCount++;
      btn.classList.add('wrong');
      // Show correct answer
      document.querySelectorAll('#ear-answers .quiz-btn').forEach(b => {
        if (b.dataset.note === currentNote) b.classList.add('correct');
      });
      st.innerHTML = `<span class="feedback wrong">오답! 정답은 ${krAnswer} (${currentNote})</span>`;
    }

    updateDisplay();

    if (wrongCount >= 3) {
      setTimeout(() => endGame(), 1000);
      return;
    }

    setTimeout(() => newRound(), 1200);
  }

  function updateDisplay() {
    document.getElementById('ear-score').textContent = score;
    document.getElementById('ear-wrong').textContent = wrongCount;

    // Update hearts
    for (let i = 0; i < 3; i++) {
      const heart = document.getElementById(`heart-${i}`);
      if (heart) heart.classList.toggle('lost', i < wrongCount);
    }
  }

  function endGame() {
    gameActive = false;
    let isNewRecord = false;
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem('bassmap-ear-best', bestScore);
      document.getElementById('ear-best-score').textContent = bestScore;
      isNewRecord = true;
    }

    const overlay = document.getElementById('game-over-overlay');
    document.getElementById('go-final-score').textContent = score;
    const bestEl = document.getElementById('go-best-score');

    if (isNewRecord) {
      bestEl.innerHTML = `<span class="new-record">🏆 새로운 최고 기록!</span>`;
    } else {
      bestEl.textContent = `최고 기록: ${bestScore}점`;
    }

    overlay.classList.add('show');
  }

  function resetGame() {
    score = 0;
    wrongCount = 0;
    gameActive = true;
    updateDisplay();

    // Reset hearts
    for (let i = 0; i < 3; i++) {
      const heart = document.getElementById(`heart-${i}`);
      if (heart) heart.classList.remove('lost');
    }

    // Hide game over
    document.getElementById('game-over-overlay').classList.remove('show');

    newRound();
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => EarTraining.init());
