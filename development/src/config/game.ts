export const flight = {
  step: 1 / 60, maxFrame: 0.15,
  initial: 7, cruise: 14, accelerationTime: 1.5,
  horizontal: 9, pitchSpeed: 6, response: 0.125, coast: 0.18,
  halfWidth: 24, edge: 4,
  bank: 22, pitch: 12, yaw: 15, leanTime: 0.085,
}

export const camera = {
  fov: 70, near: 0.1, far: 550, distance: 12.9, height: 5.42,
  azimuth: 0, yaw: 0, pitch: -9, followTime: 0.1, lateralLag: 0.55, verticalLag: 0.38,
  slopePitch: 4, boostFov: 4, windFov: 6, windLift: 0.12, windTime: 0.5,
  narrowAspect: 1.4, narrowPullback: 0.4,
}

export const visual = {
  maxPixelRatio: 1.6, touchPixelRatio: 1.15, fog: 0xffc7cf, fogNear: 27, fogFar: 205,
  sheepRange: 148, windRange: 130, sceneryRange: 240,
  bob: 0.085, bobRate: 2.8,
  corgi: {
    sideAngle: 55, glanceAngle: 61, chinLift: 7, turnTime: 0.24,
    glances: [[-14, 43], [90, 60], [208, 25], [356, 34], [541, 46], [775, 55], [930, 31], [1100, 62], [1750, 43], [1317,37], [1590,35]],
    hops: [[116, 32], [362, 22], [558, 24], [990, 16]],
    wiggles: [[91, 29], [521, 19], [661, 23]],
    waves: [[3, 29], [201, 30], [544, 32], [776, 54], [929, 32], [1216, 32]],
    yawns: [[363, 25], [1011, 36]],
    flips: [[441, 39], [879, 40], [1110, 47]],
    shakes: [[57, 14], [257, 19], [622, 22], [1069, 21]],
    rolls: [[279, 29], [585, 34], [710, 24]],
  },
  sparkles: 200, burst: 28, burstSeconds: 0.8, statsPeriod: 0.5,
  sheepFade: 25, behind: 4,
}

export const pickup = {
  halfWidth: 1.68, depth: 1.55, lift: 0.32, floatRate: 1.65, points: 10,
  maxScale: 3.2, distanceScale: 0.026, hugSeconds: 1.04, poofSeconds: 0.72,
}

export const flock = {
  perSide: 7, joinSeconds: 1.82, spreadSeconds: 0.72,
  innerGap: 2.34, spacing: 1.12, depth: 1.65, depthStep: 0.12,
  staggerHeight: 1.12, staggerDepth: 0.68,
  scale: 0.63, bob: 0.15, bobRate: 2.6,
  lag: 0.5, verticalLag: 0.31, bend: 0.056, followTime: 0.16,
}

export const surfing = {
  windSpeed: 16, windResponse: 0.21, maxExtra: 19, downhillSpeed: 2, ringSpeed: 7, boostSeconds: 2.45,
  speedResponse: 0.45, ringRadius: 2.75, ringRange: 125,
  rampWidth: 4.4, rampClearance: 2.55, rampRange: 135,
}

export const neonPlatforms = {
  lanes: 3,
  colors: [0xff285e, 0xff8844, 0x21dfff, 0xce55ff, 0x5755ff, 0xffdf35],
}

export const keys = {
  left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  pause: ['Escape', 'KeyP'], reset: ['KeyR'], stats: ['F3'],
}
