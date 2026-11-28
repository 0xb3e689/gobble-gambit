// Overlay UI screens: Title Screen, Mid-Run Route Choice, Pause, and Escaped / Caught End Screen.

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

  showTitle(bestScore) {
    if (this.activeScreen === 'title') return;
    this.activeScreen = 'title';
    this.el.className = 'overlay-layer interactive';
    this.el.innerHTML = `
      <section class="card-panel title-card">
        ${FEATHER_CREST_SVG}
        <div class="ribbon-tag">Thanksgiving Great Escape</div>
        <h1 class="game-title">Gobble Gambit</h1>
        <p class="game-subtitle">Outsmart Farmer Jeb, dodge the Roasting Oven &amp; Carving Knife, and sprint from Farmyard to Kitchen Freedom!</p>
        <div class="controls-grid">
          <div class="control-item"><span class="kbd">A / D</span> Move left &amp; right</div>
          <div class="control-item"><span class="kbd">W / Space</span> Jump &amp; Hold Flutter</div>
          <div class="control-item"><span class="kbd">S / Shift</span> Duck &amp; Hide in Cover</div>
          <div class="control-item"><span class="kbd">E / Click</span> Feather Dash</div>
        </div>
        <div class="btn-row">
          <button id="btn-play" class="action-btn">Play Escape</button>
          <button id="btn-mute" class="action-btn secondary">Sound: ON</button>
        </div>
        ${bestScore > 0 ? `<p style="margin-top:10px;font-size:13px;font-weight:800;color:#6c3b1e;">BEST ESCAPE SCORE: ${bestScore.toLocaleString('en-US')}</p>` : ''}
      </section>
    `;
    this.el.querySelector('#btn-play').addEventListener('click', () => this.callbacks.onStart());
    const muteBtn = this.el.querySelector('#btn-mute');
    muteBtn.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      muteBtn.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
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

  showChoice(choice) {
    if (this.activeScreen === `choice-${choice.id}`) return;
    this.activeScreen = `choice-${choice.id}`;
    this.el.className = 'overlay-layer interactive';
    this.el.innerHTML = `
      <section class="card-panel choice-card">
        <div class="ribbon-tag">Mid-Run Decision</div>
        <h2 class="game-title" style="font-size:34px;">${choice.title}</h2>
        <p class="game-subtitle" style="margin-bottom:8px;">${choice.subtitle}</p>
        <div class="choice-grid">
          <button id="btn-risk" class="choice-btn risk">
            <div class="choice-head">${choice.riskTitle}</div>
            <div class="choice-desc">${choice.riskDesc}</div>
            <span class="choice-tag">${choice.riskTag}</span>
          </button>
          <button id="btn-safe" class="choice-btn safe">
            <div class="choice-head">${choice.safeTitle}</div>
            <div class="choice-desc">${choice.safeDesc}</div>
            <span class="choice-tag">${choice.safeTag}</span>
          </button>
        </div>
      </section>
    `;
    this.el.querySelector('#btn-risk').addEventListener('click', () => this.callbacks.onChoose(true));
    this.el.querySelector('#btn-safe').addEventListener('click', () => this.callbacks.onChoose(false));
  }

  showEnd({ escaped, score, bestScore, distance, cornCollected, closeCalls, cause }) {
    const key = escaped ? 'escaped' : 'caught';
    if (this.activeScreen === key) return;
    this.activeScreen = key;
    const medal = getMedalForScore(score, escaped);
    const fmtScore = Math.floor(score).toLocaleString('en-US');
    const fmtBest = Math.max(bestScore, Math.floor(score)).toLocaleString('en-US');
    const fmtDist = `${Math.floor(distance).toLocaleString('en-US')}m`;
    this.el.className = 'overlay-layer interactive';
    this.el.innerHTML = `
      <section class="card-panel" style="max-width:660px;padding:22px 30px;">
        ${escaped ? FEATHER_CREST_SVG : ''}
        <div class="ribbon-tag ${escaped ? 'escaped' : ''}">${escaped ? 'Thanksgiving Dinner Cancelled! · 3/3 Stages Cleared' : 'Caught Before Dessert!'}</div>
        <h2 class="game-title" style="font-size:44px;">${escaped ? 'ESCAPED!' : 'CAUGHT!'}</h2>
        <p class="game-subtitle">${escaped ? 'You outsmarted Farmer Jeb, cleared the 450°F Roasting Ovens &amp; Carving Knives, and burst through the Kitchen Freedom Door!' : cause}</p>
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
        <p style="margin-top:10px;font-size:13px;font-weight:800;color:#6c3b1e;">BEST SCORE: ${fmtBest} · GOAL: ${FINISH_DISTANCE.toLocaleString('en-US')}m</p>
      </section>
    `;
    this.el.querySelector('#btn-restart').addEventListener('click', () => this.callbacks.onStart());
    this.el.querySelector('#btn-title').addEventListener('click', () => this.callbacks.onTitle());
  }
}
