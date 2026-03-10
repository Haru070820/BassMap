// ========================================
// BassMap - Fretboard Memorization Module
// ========================================

const Fretboard = (() => {
  const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  
  // Open string notes for each bass type (from lowest to highest pitch)
  const STRING_CONFIGS = {
    4: ['E', 'A', 'D', 'G'],
    5: ['B', 'E', 'A', 'D', 'G'],
    6: ['B', 'E', 'A', 'D', 'G', 'C']
  };

  const FRET_MARKERS = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
  const DOUBLE_MARKERS = [12, 24];
  const MAX_FRET = 24;

  let currentStrings = 4;
  let selectedNote = null;

  function init() {
    // String toggle buttons
    document.querySelectorAll('.string-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentStrings = parseInt(btn.dataset.strings);
        document.querySelectorAll('.string-toggle-btn').forEach(b => 
          b.classList.toggle('active', b === btn)
        );
        render();
      });
    });

    // Note selection buttons
    document.querySelectorAll('#fretboard-notes .note-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const note = btn.dataset.note;
        if (selectedNote === note) {
          selectedNote = null;
          btn.classList.remove('active');
        } else {
          selectedNote = note;
          document.querySelectorAll('#fretboard-notes .note-btn').forEach(b => 
            b.classList.remove('active')
          );
          btn.classList.add('active');
        }
        render();
      });
    });

    // Default select
    document.querySelector('.string-toggle-btn[data-strings="4"]').classList.add('active');
    render();
  }

  function getNoteAtFret(openNote, fret) {
    const openIndex = NOTES.indexOf(openNote);
    return NOTES[(openIndex + fret) % 12];
  }

  function getFretsForNote(openNote, targetNote) {
    const frets = [];
    for (let f = 0; f <= MAX_FRET; f++) {
      if (getNoteAtFret(openNote, f) === targetNote) {
        frets.push(f);
      }
    }
    return frets;
  }

  function render() {
    renderFretboard();
    renderNoteInfo();
  }

  function renderFretboard() {
    const container = document.getElementById('fretboard-svg-container');
    const strings = STRING_CONFIGS[currentStrings];
    const numStrings = strings.length;

    // SVG dimensions
    const fretWidth = 56;
    const stringSpacing = 30;
    const topPadding = 30;
    const bottomPadding = 30;
    const leftPadding = 50;
    const nutWidth = 6;
    
    const svgWidth = leftPadding + nutWidth + (MAX_FRET + 1) * fretWidth + 20;
    const svgHeight = topPadding + (numStrings - 1) * stringSpacing + bottomPadding;

    let svg = `<svg class="fretboard-svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}" xmlns="http://www.w3.org/2000/svg">`;

    // Background (wood grain)
    svg += `<defs>
      <linearGradient id="woodGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#3e2723;stop-opacity:1"/>
        <stop offset="40%" style="stop-color:#4e342e;stop-opacity:1"/>
        <stop offset="70%" style="stop-color:#5d4037;stop-opacity:1"/>
        <stop offset="100%" style="stop-color:#6d4c41;stop-opacity:1"/>
      </linearGradient>
      <linearGradient id="nutGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style="stop-color:#e0e0e0;stop-opacity:1"/>
        <stop offset="50%" style="stop-color:#f5f5f5;stop-opacity:1"/>
        <stop offset="100%" style="stop-color:#bdbdbd;stop-opacity:1"/>
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
        <feComposite in="SourceGraphic" in2="coloredBlur" operator="over"/>
      </filter>
    </defs>`;

    // Fretboard body
    const fbX = leftPadding;
    const fbY = topPadding - 12;
    const fbW = nutWidth + (MAX_FRET + 1) * fretWidth;
    const fbH = (numStrings - 1) * stringSpacing + 24;
    svg += `<rect x="${fbX}" y="${fbY}" width="${fbW}" height="${fbH}" rx="4" fill="url(#woodGrad)"/>`;

    // Nut
    svg += `<rect x="${leftPadding}" y="${fbY}" width="${nutWidth}" height="${fbH}" rx="2" fill="url(#nutGrad)"/>`;

    const fretStartX = leftPadding + nutWidth;

    // Fret markers (dots)
    FRET_MARKERS.forEach(fret => {
      const x = fretStartX + (fret - 0.5) * fretWidth;
      const centerY = topPadding + (numStrings - 1) * stringSpacing / 2;
      if (DOUBLE_MARKERS.includes(fret)) {
        svg += `<circle cx="${x}" cy="${centerY - stringSpacing * 0.6}" r="5" fill="rgba(255,255,255,0.15)"/>`;
        svg += `<circle cx="${x}" cy="${centerY + stringSpacing * 0.6}" r="5" fill="rgba(255,255,255,0.15)"/>`;
      } else {
        svg += `<circle cx="${x}" cy="${centerY}" r="5" fill="rgba(255,255,255,0.15)"/>`;
      }
    });

    // Fret wires
    for (let f = 0; f <= MAX_FRET; f++) {
      const x = fretStartX + f * fretWidth;
      svg += `<line x1="${x}" y1="${fbY}" x2="${x}" y2="${fbY + fbH}" stroke="rgba(200,200,200,0.4)" stroke-width="${f === 0 ? 0 : 1.5}"/>`;
    }

    // Fret numbers
    for (let f = 1; f <= MAX_FRET; f++) {
      const x = fretStartX + (f - 0.5) * fretWidth;
      svg += `<text x="${x}" y="${topPadding - 18}" text-anchor="middle" fill="${FRET_MARKERS.includes(f) ? '#8b949e' : '#484f58'}" font-size="10" font-family="Inter, sans-serif" font-weight="600">${f}</text>`;
    }

    // Strings and notes
    strings.forEach((openNote, i) => {
      const y = topPadding + i * stringSpacing;
      
      // String thickness varies (thickest at top for lowest string)
      const thickness = 3.5 - i * 0.4;
      svg += `<line x1="${leftPadding}" y1="${y}" x2="${fretStartX + (MAX_FRET + 0.5) * fretWidth}" y2="${y}" stroke="rgba(220,200,170,${0.6 + i * 0.05})" stroke-width="${thickness}"/>`;

      // String label
      svg += `<text x="${leftPadding - 12}" y="${y + 4}" text-anchor="middle" fill="#00d4ff" font-size="12" font-family="JetBrains Mono, monospace" font-weight="700">${openNote}</text>`;

      // Highlighted note positions
      if (selectedNote) {
        const frets = getFretsForNote(openNote, selectedNote);
        frets.forEach(fret => {
          let cx, cy = y;
          if (fret === 0) {
            cx = leftPadding - 2;
          } else {
            cx = fretStartX + (fret - 0.5) * fretWidth;
          }
          // Glow circle
          svg += `<circle cx="${cx}" cy="${cy}" r="14" fill="rgba(0, 212, 255, 0.15)" filter="url(#glow)"/>`;
          // Main circle
          svg += `<circle cx="${cx}" cy="${cy}" r="12" fill="${fret === 0 ? '#a855f7' : '#00d4ff'}" opacity="0.9"/>`;
          // Note text
          svg += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#fff" font-size="9" font-family="JetBrains Mono, monospace" font-weight="700">${selectedNote}</text>`;
        });
      }
    });

    svg += '</svg>';
    container.innerHTML = svg;
  }

  function renderNoteInfo() {
    const infoContainer = document.getElementById('fretboard-note-info');
    if (!selectedNote) {
      infoContainer.innerHTML = '<div class="ear-instruction">음을 선택하면 각 현별 프렛 위치가 표시됩니다</div>';
      return;
    }

    const strings = STRING_CONFIGS[currentStrings];
    let html = '';
    strings.forEach(openNote => {
      const frets = getFretsForNote(openNote, selectedNote);
      html += `
        <div class="note-info-row">
          <span class="note-info-string">${openNote}현</span>
          <div class="note-info-frets">
            ${frets.map(f => `<span class="note-info-fret">${f === 0 ? 'Open' : f + 'F'}</span>`).join('')}
          </div>
        </div>`;
    });
    infoContainer.innerHTML = html;
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => {
  Fretboard.init();
});
