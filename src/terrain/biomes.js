import { BLOCKS as B } from '../utils/config.js?v=40';

const coast = { name: 'Shore', surface: B.SAND };
const river = { name: 'River', surface: B.GRAVEL };
const peak = { name: 'Snowfields', surface: B.SNOW_GRASS };
const desert = { name: 'Dunes', surface: B.SAND };
const forest = { name: 'Woodland', surface: B.GRASS, trees: 0.041 };
const meadow = { name: 'Meadow', surface: B.GRASS, trees: 0.012 };
const alpine = { name: 'Highlands', surface: B.GRASS, trees: 0.027 };

export function biome(height, moisture) {
  if (height < 20) return river;
  if (height <= 21) return coast;
  if (height >= 43) return peak;
  if (height >= 32) return alpine;
  if (moisture > 0.64) return desert;
  return moisture < -0.24 ? forest : meadow;
}
