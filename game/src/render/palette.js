// Coherent autumn storybook palette for Farmyard, Smokehouse Porch, and Harvest Kitchen.

export const PALETTE = {
  ink: '#24130c',
  parchment: '#fdf3dc',
  gold: '#f4b942',
  amber: '#e78b33',
  pumpkin: '#d95d1e',
  crimson: '#a42422',
  plum: '#5e2230',
  sage: '#3a7d5c',
  pine: '#214d3a',
  steelLight: '#eef2f5',
  steelMid: '#b5c2cc',
  steelDark: '#5b6770',
  ovenBody: '#332926',
  ovenTrim: '#c78c40',
  ovenGlowCore: '#fff1a8',
  ovenGlowMid: '#ff8a1f',
  ovenGlowOuter: '#d9381e',
  woodDark: '#4a2a18',
  woodMid: '#7c4828',
  woodLight: '#b57442',
  hayLight: '#f3cb6c',
  hayMid: '#d49d35',
  hayDark: '#9e6c1d',
};

export const STAGE_THEMES = {
  farmyard: {
    skyTop: '#3c2b4c',
    skyMid: '#b85334',
    skyBottom: '#f7b267',
    hillFar: '#7d392d',
    hillNear: '#9f4e2a',
    groundTop: '#8e5a2b',
    groundBody: '#5b371b',
    accentLeaf: ['#d95d1e', '#f4b942', '#a42422', '#e07a38'],
  },
  porch: {
    skyTop: '#261c34',
    skyMid: '#7c332d',
    skyBottom: '#e58e49',
    hillFar: '#542a27',
    hillNear: '#6d3929',
    groundTop: '#7a4b2a',
    groundBody: '#482917',
    accentLeaf: ['#e06d24', '#f4b942', '#b23a2c', '#d1883c'],
  },
  kitchen: {
    skyTop: '#4e271c',
    skyMid: '#7d442b',
    skyBottom: '#d9a46d',
    hillFar: '#663624',
    hillNear: '#8a4f30',
    groundTop: '#c48d59',
    groundBody: '#7b4c29',
    accentLeaf: ['#ff9c3b', '#ffdf88', '#e05824', '#f4b942'],
  },
};

export function createVerticalGradient(ctx, x, y0, y1, stops) {
  const grad = ctx.createLinearGradient(x, y0, x, y1);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  return grad;
}
