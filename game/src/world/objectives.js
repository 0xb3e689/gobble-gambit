// Quantified Escape Plan checklist, Dinner Bell urgency countdown, and Character Portrait Bark queue.

export class ObjectiveTracker {
  constructor() {
    this.reset('classic');
  }

  reset(difficulty = 'classic') {
    this.difficulty = difficulty;
    this.dinnerBellRemaining = difficulty === 'blitz' ? 74 : 92;
    this.stealthEvades = 0;
    this.bark = {
      speaker: 'JEB',
      mood: 'angry',
      text: "GET BACK HERE, DINNER'S AT SIX!",
      timer: 3.2,
    };
    this.objectives = [
      { id: 'farm', label: 'Clear Farmyard', progress: '0/430m', done: false, bonus: 300 },
      { id: 'stealth', label: 'Slip Past Jeb & Biscuit', progress: '0/1', done: false, bonus: 300 },
      { id: 'chain', label: 'Narrow Escapes', progress: '0/4', done: false, bonus: 350 },
      { id: 'escape', label: 'Reach Back Door', progress: '0/1,350m', done: false, bonus: 500 },
    ];
  }

  say(speaker, mood, text, duration = 2.8) {
    this.bark = { speaker, mood, text, timer: duration };
  }

  recordStealthEvade() {
    this.stealthEvades += 1;
    this.say('JEB', 'search', "WHERE'D THAT TURKEY GO?!", 3.2);
  }

  update(dt, state) {
    this.dinnerBellRemaining = Math.max(0, this.dinnerBellRemaining - dt);
    if (this.bark && this.bark.timer > 0) {
      this.bark.timer = Math.max(0, this.bark.timer - dt);
    }

    const d = Math.floor(state.distance);
    const objFarm = this.objectives[0];
    objFarm.progress = `${Math.min(430, d)}/430m`;
    if (!objFarm.done && state.distance >= 430) {
      objFarm.done = true;
      state.addScore(objFarm.bonus, 'FARMYARD CLEARED! +300', '#9ef0c0');
      this.say('TOM', 'triumph', 'OUT OF THE BARNYARD! ONWARD!', 3.0);
    }

    const objStealth = this.objectives[1];
    objStealth.progress = `${Math.min(1, this.stealthEvades)}/1`;
    if (!objStealth.done && this.stealthEvades >= 1) {
      objStealth.done = true;
      state.addScore(objStealth.bonus, 'OUTSMARTED JEB! +300', '#9ef0c0');
    }

    const objChain = this.objectives[2];
    objChain.progress = `${Math.min(4, state.closeCalls)}/4`;
    if (!objChain.done && state.closeCalls >= 4) {
      objChain.done = true;
      state.addScore(objChain.bonus, 'UNCARVABLE! +350', '#ffe066');
    }

    this.objectives[3].progress = `${Math.min(1350, d).toLocaleString('en-US')}/1,350m`;
  }

  markEscaped() {
    this.objectives[0].done = true;
    this.objectives[3].done = true;
    this.objectives[3].progress = '1,350/1,350m';
    this.say('TOM', 'triumph', 'NO ROASTING PAN FOR ME!', 4.0);
  }

  getTimeBonus() {
    return Math.round(this.dinnerBellRemaining * 15);
  }
}
