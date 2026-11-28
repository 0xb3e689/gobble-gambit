// Live Escape Objectives, Dinner Bell urgency countdown, and Character Portrait Bark queue.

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
      { id: 'farm', label: 'Clear Autumn Farmyard', done: false, bonus: 300 },
      { id: 'skill', label: 'Stealth Hide or 3 Close Calls', done: false, bonus: 350 },
      { id: 'escape', label: 'Burst Kitchen Freedom Door', done: false, bonus: 500 },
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

    // Evaluate live objectives & reward completions
    const objFarm = this.objectives[0];
    if (!objFarm.done && state.distance >= 430) {
      objFarm.done = true;
      state.addScore(objFarm.bonus, 'STAGE 1 CLEARED! +300', '#9ef0c0');
      this.say('TOM', 'triumph', 'OUT OF THE BARNYARD! ONWARD!', 3.0);
    }

    const objSkill = this.objectives[1];
    if (!objSkill.done && (this.stealthEvades >= 1 || state.closeCalls >= 3)) {
      objSkill.done = true;
      state.addScore(objSkill.bonus, 'MASTER DODGER! +350', '#ffe066');
    }
  }

  markEscaped() {
    this.objectives[0].done = true;
    this.objectives[2].done = true;
    this.say('TOM', 'triumph', 'NO ROASTING PAN FOR ME!', 4.0);
  }

  getTimeBonus() {
    return Math.round(this.dinnerBellRemaining * 15);
  }
}
