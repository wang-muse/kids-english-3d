export class TerrainNoise {
  constructor(seed) {
    this.simplex = new SimplexNoise(seed);
    this.seed = Array.from(seed).reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 0);
  }

  // Coordinate hash keeps decorations and deposits stable across chunk reloads.
  random(x, z, y = 0) {
    let v = this.seed ^ Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(y, 19349663);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }

  getElevation(x, z) {
    const n = (u, v) => this.simplex.noise2D(u, v);
    const river = Math.abs(z + 22 + 12 * Math.sin(x * 0.055) + 16 * n(x * 0.009, z * 0.008));
    const ridges = Math.max(0, n(x * 0.006 + 5, z * 0.007) + 0.16);
    const hills =
      8 + 6 * n(x * 0.014, z * 0.014) + 2.5 * n(x * 0.039, z * 0.039) + 0.8 * n(x * 0.078, z * 0.078);
    const h = 16 + Math.min(1, river / 16) * (hills + Math.min(1, river / 50) * 28 * ridges ** 2);
    // A grassy overlook gives each seed a clear starting view down to the river.
    const valley = Math.abs(x - 6 * Math.sin(z * 0.13));
    const bank = Math.max(valley - 5, z + 12);
    const upland = 25 + 4 * n(x * 0.023, z * 0.023) + Math.min(1, Math.abs(x) / 30) * ridges * 18;
    const basin = 17 + Math.min(1, Math.max(0, bank / 10)) * (upland - 17);
    const mix = Math.max(0, Math.min(1, (72 - Math.hypot(x, z)) / 20));
    const start = Math.max(0, 1 - Math.hypot(x, z) / 12);
    const overlook = 30 + Math.min(0, z + 3) * 1.05 + 0.3 * n(x * 0.04, z * 0.04);
    const height =
      mix * basin +
      (1 - mix) * h +
      Math.min(1, Math.max(0, (-z - 46) / 22)) * 15 * Math.max(0, 1 - Math.hypot(x, z + 70) / 42);
    return Math.floor(Math.min(54, height * (1 - start) + overlook * start));
  }

  getBiomeNoise(x, z) {
    return this.simplex.noise2D(7 + x * 0.007, z * 0.007);
  }
  getCaveNoise(x, y, z) {
    return this.simplex.noise3D(x * 0.05, y * 0.07, z * 0.05);
  }
}
