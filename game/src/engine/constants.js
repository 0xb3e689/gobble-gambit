// Core constants, physics tuning, stage definitions, and scoring rules for Gobble Gambit.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 592;
export const FINISH_DISTANCE = 1350;

export const PHYSICS = {
  gravity: 2150,
  flutterGravity: 420,
  maxFallSpeed: 880,
  flutterMaxFall: 175,
  jumpVelocity: -760,
  moveSpeed: 310,
  dashSpeed: 540,
  dashDuration: 0.24,
  dashCooldown: 1.45,
  coyoteTime: 0.11,
  jumpBuffer: 0.12,
  invulnDuration: 1.6,
  baseScrollSpeed: 295,
};

export const STAGES = [
  {
    id: 0,
    key: 'farmyard',
    name: 'Autumn Farmyard',
    shortLabel: 'STAGE 1/3 · FARMYARD',
    startDist: 0,
    endDist: 430,
    scrollMult: 1.0,
    farmerSpeed: 225,
    ovenChance: 0.22,
    knifeChance: 0.34,
    coverChance: 0.32,
  },
  {
    id: 1,
    key: 'porch',
    name: 'Smokehouse Porch',
    shortLabel: 'STAGE 2/3 · SMOKEHOUSE',
    startDist: 430,
    endDist: 880,
    scrollMult: 1.14,
    farmerSpeed: 265,
    ovenChance: 0.34,
    knifeChance: 0.4,
    coverChance: 0.24,
  },
  {
    id: 2,
    key: 'kitchen',
    name: 'Harvest Kitchen',
    shortLabel: 'STAGE 3/3 · KITCHEN',
    startDist: 880,
    endDist: FINISH_DISTANCE,
    scrollMult: 1.26,
    farmerSpeed: 300,
    ovenChance: 0.44,
    knifeChance: 0.44,
    coverChance: 0.2,
  },
];

export const SCORING = {
  cornPoints: 100,
  acornPoints: 250,
  closeCallPoints: 150,
  stealthEvadePoints: 180,
  escapeBonus: 1000,
  lifeBonus: 350,
};

export const MEDALS = [
  { minScore: 5200, title: 'GOLDEN FEATHER LEGEND', color: '#f4b942' },
  { minScore: 3400, title: 'SILVER GOBBLE ACE', color: '#c9d1d9' },
  { minScore: 1800, title: 'BRONZE BARNYARD RUNNER', color: '#cd7f32' },
  { minScore: 0, title: 'PLUCKY SURVIVOR', color: '#9e7b66' },
];

export function getStageForDistance(distance) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (distance >= STAGES[i].startDist) return STAGES[i];
  }
  return STAGES[0];
}

export function getMedalForScore(score, escaped) {
  if (!escaped) return { title: 'STUFFING CONTENDER', color: '#b85c38' };
  return MEDALS.find((m) => score >= m.minScore) ?? MEDALS[MEDALS.length - 1];
}
