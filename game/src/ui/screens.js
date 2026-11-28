// Overlay UI screens: Title Screen (with mode selector & 3-stage roadmap), Pause, and Escaped / Caught End Screen.

import { getMedalForScore, FINISH_DISTANCE } from '../engine/constants.js';

const FEATHER_CREST_SVG = `<svg width="68" height="28" viewBox="0 0 68 28" aria-hidden="true" style="display:block;margin:0 auto 4px;">
  <ellipse cx="18" cy="18" rx="6" ry="13" transform="rotate(-40 18 18)" fill="#a42422" stroke="#23120b" stroke-width="2"/>
  <ellipse cx="26" cy="14" rx="6" ry="14" transform="rotate(-18 26 14)" fill="#e06d24" stroke="#23120b" stroke-width="2"/>
  <ellipse cx="34" cy="13" rx="6.5" ry="15" fill="#f4b942" stroke="#23120b" stroke-width="2"/>
  <ellipse cx="42" cy="14" rx="6" ry="14" transform="rotate(18 42 14)" fill="#e06d24" stroke="#23120b" stroke-width="2"/>
  <ellipse cx="50" cy="18" rx="6" ry="13" transform="rotate(40 50 18)" fill="#a42422" stroke="#23120b" stroke-width="2"/>
</svg>`;

export class ScreenUI {
  constructor(overlayEl, callbacks) {
    this.el = overlayEl;
    this.callbacks = callbacks;
    this.activeScreen = null;
  }

  clear() {
    if (this.activeScreen === null) return;
    this.activeScreen = null;
    this.el.className = 'overlay-layer';
    this.el.innerHTML = '';
  }

  showTitle(bestScore, difficulty = 'classic') {
    if (this.activeScreen === 'title') return;
    this.activeScreen = 'title';
    this.el.className = 'overlay-layer interactive';
    this.el.innerHTML = `
      <section class="card-panel title-card">
        ${FEATHER_CREST_SVG}
        <div class="ribbon-tag">Thanksgiving Great Escape · Feathers &amp; Fire</div>
        <h1 class="game-title">Gobble Gambit</h1>
        <p class="game-subtitle">Outsmart Farmer Jeb &amp; Biscuit the Hound, dodge 450°F Ovens, Carving Knives &amp; Rope Nets, and beat the Dinner Bell!</p>
        <div class="journey-strip">
          <span class="journey-pill">1. Farmyard</span>
          <span class="journey-arrow">→</span>
          <span class="journey-pill">2. Smokehouse</span>
          <span class="journey-arrow">→</span>
          <span class="journey-pill">3. Harvest Kitchen</span>
          <span class="journey-arrow">→</span>
          <span class="journey-pill goal">Freedom Door</span>
        </div>
        <div class="controls-grid">
          <div class="control-item"><span class="kbd">A / D</span> Move left &amp; right</div>
          <div class="control-item"><span class="kbd">W / Space</span> Jump &amp; Flutter</div>
          <div class="control-item"><span class="kbd">S / Shift</span> Duck &amp; Hide</div>
          <div class="control-item"><span class="kbd">E / Click</span> Feather Dash</div>
        </div>
        <div class="mode-row">
          <button id="btn-mode-classic" class="mode-pill ${difficulty === 'classic' ? 'active' : ''}">Classic Escape</button>
          <button id="btn-mode-blitz" class="mode-pill ${difficulty === 'blitz' ? 'active' : ''}">Blitz Mode (2× Score)</button>
        </div>
        <div class="btn-row">
          <button id="btn-play" class="action-btn">Play Escape</button>
          <button id="btn-mute" class="action-btn secondary">Sound: ON</button>
        </div>
        ${bestScore > 0 ? `<p style="margin-top:8px;font-size:12px;font-weight:800;color:#6c3b1e;">BEST ESCAPE SCORE: ${bestScore.toLocaleString('en-US')}</p>` : ''}
      </section>
    `;
    this.el.querySelector('#btn-play').addEventListener('click', () => this.callbacks.onStart());
    const muteBtn = this.el.querySelector('#btn-mute');
    muteBtn.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      muteBtn.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
    });
    const classicBtn = this.el.querySelector('#btn-mode-classic');
    const blitzBtn = this.el.querySelector('#btn-mode-blitz');
    classicBtn.addEventListener('click', () => {
      this.callbacks.onDifficulty('classic');
      classicBtn.classList.add('active');
      blitzBtn.classList.remove('active');
    });
    blitzBtn.addEventListener('click', () => {
      this.callbacks.onDifficulty('blitz');
      blitzBtn.classList.add('active');
      classicBtn.classList.remove('active');
    });
  }

  showPause() {
    if (this.activeScreen === 'pause') return;
    this.activeScreen = 'pause';
    this.el.className = 'overlay-layer interactive';
    this.el.innerHTML = `
      <section class="card-panel" style="max-width:480px;">
        <div class="ribbon-tag">Run Paused</div>
        <h2 class="game-title" style="font-size:40px;">Catch Your Breath!</h2>
        <p class="game-subtitle">Farmer Jeb is waiting right behind you.</p>
        <div class="btn-row">
          <button id="btn-resume" class="action-btn">Resume [P]</button>
          <button id="btn-restart" class="action-btn secondary">Restart [R]</button>
        </div>
      </section>
    `;
    this.el.querySelector('#btn-resume').addEventListener('click', () => this.callbacks.onResume());
    this.el.querySelector('#btn-restart').addEventListener('click', () => this.callbacks.onStart());
  }

  showEnd({ escaped, score, bestScore, distance, cornCollected, closeCalls, timeBonus = 0, cause }) {
    const key = escaped ? 'escaped' : 'caught';
    if (this.activeScreen === key) return;
    this.activeScreen = key;
    const medal = getMedalForScore(score, escaped);
    const fmtScore = Math.floor(score).toLocaleString('en-US');
    const fmtBest = Math.max(bestScore, Math.floor(score)).toLocaleString('en-US');
    const fmtDist = `${Math.floor(distance).toLocaleString('en-US')}m`;
    this.el.className = 'overlay-layer interactive';
    this.el.innerHTML = `
      <section class="card-panel" style="max-width:670px;padding:20px 28px;">
        ${escaped ? FEATHER_CREST_SVG : ''}
        <div class="ribbon-tag ${escaped ? 'escaped' : ''}">${escaped ? 'Thanksgiving Dinner Cancelled! · Beat the Bell' : 'Caught Before Dessert!'}</div>
        <h2 class="game-title" style="font-size:42px;">${escaped ? 'ESCAPED!' : 'CAUGHT!'}</h2>
        <p class="game-subtitle" style="margin-bottom:10px;">${escaped ? `You outsmarted Farmer Jeb, cleared the 450°F Roasting Ovens &amp; Carving Knives, and earned a +${timeBonus} Dinner Bell Time Bonus!` : cause}</p>
        ${
          escaped
            ? `<div class="journey-strip" style="margin-bottom:10px;">
                <span class="journey-pill cleared">✓ Farmyard</span>
                <span class="journey-pill cleared">✓ Smokehouse</span>
                <span class="journey-pill cleared">✓ Harvest Kitchen</span>
              </div>`
            : ''
        }
        <div class="medal-banner">★ ${medal.title} ★</div>
        <div class="stats-grid">
          <div class="stat-box"><div class="stat-label">Final Score</div><div class="stat-value">${fmtScore}</div></div>
          <div class="stat-box"><div class="stat-label">Distance</div><div class="stat-value">${fmtDist}</div></div>
          <div class="stat-box"><div class="stat-label">Corn &amp; Acorns</div><div class="stat-value">${cornCollected}</div></div>
          <div class="stat-box"><div class="stat-label">Close Calls</div><div class="stat-value">${closeCalls}</div></div>
        </div>
        <div class="btn-row">
          <button id="btn-restart" class="action-btn">Play Again [Enter]</button>
          <button id="btn-title" class="action-btn secondary">Title Screen</button>
        </div>
        <p style="margin-top:9px;font-size:13px;font-weight:800;color:#6c3b1e;">BEST SCORE: ${fmtBest} · GOAL: ${FINISH_DISTANCE.toLocaleString('en-US')}m</p>
      </section>
    `;
    this.el.querySelector('#btn-restart').addEventListener('click', () => this.callbacks.onStart());
    this.el.querySelector('#btn-title').addEventListener('click', () => this.callbacks.onTitle());
  }
}
