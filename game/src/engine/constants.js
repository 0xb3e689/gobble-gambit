// Core constants, physics tuning, stage definitions, Narrow-Escape streak tiers, and scoring rules.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 586;
export const FINISH_DISTANCE = 1350;

export const PHYSICS = {
  gravity: 2150,
  flutterGravity: 420,
  maxFallSpeed: 880,
  flutterMaxFall: 175,
  jumpVelocity: -765,
  moveSpeed: 315,
  dashSpeed: 545,
  dashDuration: 0.25,
  dashCooldown: 1.4,
  coyoteTime: 0.11,
  jumpBuffer: 0.12,
  invulnDuration: 1.65,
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
    ovenChance: 0.24,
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
    ovenChance: 0.35,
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
    scrollMult: 1.24,
    farmerSpeed: 295,
    ovenChance: 0.45,
    knifeChance: 0.45,
    coverChance: 0.22,
  },
];

export const STREAK_TIERS = [
  { id: 0, label: 'PLUCKY', mult: 1, minChain: 0, color: '#7a4b3a' },
  { id: 1, label: 'NIMBLE', mult: 2, minChain: 2, color: '#d98218' },
  { id: 2, label: 'GREASED', mult: 4, minChain: 4, color: '#e05a1e' },
  { id: 3, label: 'UNCARVABLE', mult: 8, minChain: 6, color: '#c1292e' },
];

export const SCORING = {
  cornPoints: 100,
  acornPoints: 250,
  closeCallPoints: 150,
  netDodgePoints: 250,
  stealthEvadePoints: 180,
  escapeBonus: 1200,
  lifeBonus: 350,
};

export const MEDALS = [
  { minScore: 6500, title: 'GOLDEN FEATHER LEGEND', color: '#f4b942' },
  { minScore: 4000, title: 'SILVER GOBBLE ACE', color: '#c9d1d9' },
  { minScore: 2000, title: 'BRONZE BARNYARD RUNNER', color: '#cd7f32' },
  { minScore: 0, title: 'PLUCKY SURVIVOR', color: '#9e7b66' },
];

export function getStageForDistance(distance) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (distance >= STAGES[i].startDist) return STAGES[i];
  }
  return STAGES[0];
}

export function getStreakTier(chain) {
  for (let i = STREAK_TIERS.length - 1; i >= 0; i--) {
    if (chain >= STREAK_TIERS[i].minChain) return STREAK_TIERS[i];
  }
  return STREAK_TIERS[0];
}

export function getMedalForScore(score, escaped) {
  if (!escaped) return { title: 'STUFFING CONTENDER', color: '#b85c38' };
  return MEDALS.find((m) => score >= m.minScore) ?? MEDALS[MEDALS.length - 1];
}
