// ========================================
// BassMap - Keyboard Quiz Module
// ========================================

const KeyboardQuiz = (() => {
  const NOTES_EN = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const NOTES_KR = ['도','도#','레','레#','미','파','파#','솔','솔#','라','라#','시'];
  const QUIZ_EN = ['C','D','E','F','G','A','B'];
  const QUIZ_KR = ['도','레','미','파','솔','라','시'];
  const KEYS = [
    {note:'C',type:'white'},{note:'C#',type:'black'},{note:'D',type:'white'},
    {note:'D#',type:'black'},{note:'E',type:'white'},{note:'F',type:'white'},
    {note:'F#',type:'black'},{note:'G',type:'white'},{note:'G#',type:'black'},
    {note:'A',type:'white'},{note:'A#',type:'black'},{note:'B',type:'white'}
  ];

  let useKorean = false, currentTarget = null, score = 0, total = 0, isLocked = false;

  function init() {
    renderPiano(); renderAnswerButtons(); bindSwitch(); newQuestion();
  }

  function bindSwitch() {
    const track = document.getElementById('notation-switch');
    track.addEventListener('click', () => {
      useKorean = !useKorean;
      track.classList.toggle('on', useKorean);
      document.getElementById('label-en').classList.toggle('active', !useKorean);
      document.getElementById('label-kr').classList.toggle('active', useKorean);
      renderPiano(); renderAnswerButtons();
      if (currentTarget) highlightKey(currentTarget);
    });
  }

  function renderPiano() {
    const c = document.getElementById('piano-keyboard');
    c.innerHTML = '';
    KEYS.forEach(key => {
      const el = document.createElement('div');
      el.className = `piano-key ${key.type}`;
      el.dataset.note = key.note;
      const i = NOTES_EN.indexOf(key.note);
      el.textContent = useKorean ? NOTES_KR[i] : key.note;
      c.appendChild(el);
    });
  }

  function renderAnswerButtons() {
    const c = document.getElementById('keyboard-answers');
    const notes = useKorean ? QUIZ_KR : QUIZ_EN;
    c.innerHTML = '';
    notes.forEach((note, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-btn';
      btn.textContent = note;
      btn.dataset.note = QUIZ_EN[i];
      btn.addEventListener('click', () => checkAnswer(QUIZ_EN[i], btn));
      c.appendChild(btn);
    });
  }

  function newQuestion() {
    isLocked = false;
    currentTarget = QUIZ_EN[Math.floor(Math.random() * QUIZ_EN.length)];
    clearKeyHL(); highlightKey(currentTarget);
    document.getElementById('keyboard-status').innerHTML =
      '<span style="color:var(--text-muted)">하이라이트된 건반의 음을 맞춰보세요!</span>';
  }

  function highlightKey(note) {
    document.querySelectorAll('#piano-keyboard .piano-key').forEach(k => {
      if (k.dataset.note === note) k.classList.add('highlight');
    });
  }

  function clearKeyHL() {
    document.querySelectorAll('#piano-keyboard .piano-key').forEach(k => {
      k.classList.remove('highlight','correct','wrong');
    });
  }

  function checkAnswer(note, btn) {
    if (isLocked) return;
    isLocked = true; total++;
    const st = document.getElementById('keyboard-status');
    const kr = NOTES_KR[NOTES_EN.indexOf(currentTarget)];

    if (note === currentTarget) {
      score++; btn.classList.add('correct');
      document.querySelectorAll('#piano-keyboard .piano-key').forEach(k => {
        if (k.dataset.note === currentTarget) { k.classList.remove('highlight'); k.classList.add('correct'); }
      });
      st.innerHTML = `<span class="feedback correct">정답! 🎉 ${currentTarget} = ${kr}</span>`;
    } else {
      btn.classList.add('wrong');
      document.querySelectorAll('#piano-keyboard .piano-key').forEach(k => {
        if (k.dataset.note === currentTarget) { k.classList.remove('highlight'); k.classList.add('correct'); }
      });
      st.innerHTML = `<span class="feedback wrong">오답! 정답은 ${currentTarget} (${kr})</span>`;
    }

    document.getElementById('keyboard-score').textContent = score;
    document.getElementById('keyboard-total').textContent = total;

    setTimeout(() => {
      document.querySelectorAll('#keyboard-answers .quiz-btn').forEach(b => b.classList.remove('correct','wrong'));
      newQuestion();
    }, 1200);
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => KeyboardQuiz.init());
