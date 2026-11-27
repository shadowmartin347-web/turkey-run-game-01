// config.js — every tuning number for Gobble Run in one place.
// Distances are in metres along the escape route; speeds in px per second
// on a 1280x720 stage. The route runs farmyard -> barnyard -> kitchen ->
// the forest gate where the turkey is free.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 596; // top of the ground strip the actors run on
export const ESCAPE_DISTANCE = 1500; // metres to the forest gate

export const TURKEY_X = 330; // the turkey's fixed screen x; the world scrolls
export const TURKEY_W = 92;
export const TURKEY_H = 74;

export const GRAVITY = 2500;
export const JUMP_VELOCITY = 1080;
export const DOUBLE_JUMP_VELOCITY = 900;

export const BASE_SCROLL = 335; // px/s at the start of the run
export const MAX_SCROLL = 640; // px/s deep in the kitchen
export const PX_PER_METRE = 9;

export const START_LIVES = 3;
export const CORN_SCORE = 25;
export const METRE_SCORE = 1;

// The farmer starts behind the turkey; this gap (px) is his distance.
// Hitting something lets him close in; clean running pushes him back.
export const FARMER_START_GAP = 430;
export const FARMER_MIN_GAP = 46; // at or below this he has the turkey
export const FARMER_RECOVER = 13; // px/s he falls back while the run is clean
export const FARMER_HIT_GAIN = 130; // px he gains when the turkey stumbles

// Stage bands by distance: name, sky and ground colours, obstacle mix.
export const STAGES = [
  { until: 500, name: 'FARMYARD', sky: '#f7b733', skyLow: '#fc4a1a', ground: '#8a5a2b', dirt: '#6f4520' },
  { until: 1000, name: 'BARNYARD', sky: '#e2703a', skyLow: '#9c3d54', ground: '#7a4a26', dirt: '#5d3719' },
  { until: 1501, name: 'THE KITCHEN', sky: '#5b2333', skyLow: '#2e1118', ground: '#4a2c2a', dirt: '#38201e' },
];

export function stageAt(distance) {
  for (const s of STAGES) if (distance < s.until) return s;
  return STAGES[STAGES.length - 1];
}
