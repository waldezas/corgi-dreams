// Coordinates use positive distance along the course, right and up.
export const length = 1764
export const sections = [
  'Sunrise Clearing', 'Cotton Candy Gardens', 'Whispering Winds', 'Dreamlight Passage',
] as const
export const sectionSize = length / sections.length

// Targets are [distance, horizontal position]. All elevations use the same path.
export const sheep = [
  [42, 0], [78, -10], [158, 10], [196, 4], [242, 4],
  [325, -8], [398, 8], [505, 15],
  [654, 0], [743, -11], [842, 3],
  [971, 14], [1058, -8], [1186, 0], [1304,0],[1372,-7],[1462,7],[1555,0],[1634,8],[1713,-3],
] as const

// Every crest and valley has a level tangent, including the loop boundary.
export const hills = [
  [0, 0], [55, 5], [114, -6], [177, 9], [225, 2], [278, 7],
  [354, -7], [410, 3], [483, -3], [550, 6], [610, -7],
  [692, 10], [752, -3], [811, 6], [895, -4], [967, 5],
  [1036, -7], [1117, 10], [1192, -4], [1260,0],[1332,-4],[1406,7],[1472,-3],[1512,0],[1578,5],[1640,-5],[1704,6],[length, 0],
] as const

// A smooth rise towards one side makes high and low routes that rejoin.
export const forks = [
  { start: 395, span: 160, halfWidth: 12, rise: 5 },
  { start: 823, span: 166, halfWidth: 12, rise: -5 },
]

export const rings = [
  [61, 0], [145, 8], [262, 4], [344, -6],
  [468, -12], [468, 12], [580, 3], [705, -7],
  [904, -12], [904, 12], [1016, 0], [1144, -2], [1335,-4],[1440,6],[1593,4],[1688,0],
] as const

export const ramps = [
  [120, 157, 5], [365, 397, 1], [416, 483, -12], [416, 483, 12],
  [615, 668, 0], [851, 923, -12], [851, 923, 12], [1042, 1092, -6], [1340,1402,-7],[1640,1694,5],
] as const

export const winds = [
  { start: 90, span: 62, x: 2, radius: 11, dx: 1.55 },
  { start: 418, span: 72, x: 9, radius: 10, dx: 1.6 },
  { start: 665, span: 81, x: -3, radius: 13, dx: -2.8 },
  { start: 763, span: 74, x: -8, radius: 12, dx: 3.1 },
  { start: 1377, span: 74, x: -3, radius: 11, dx: 2 },
  { start: 1640, span: 62, x: 4, radius: 12, dx: -2 },
  { start: 1095, span: 66, x: -7, radius: 11, dx: 2.1 },
]

export function ahead(at: number, distance: number) {
  const d = at - distance
  return d < -length / 2 ? d + length : d > length / 2 ? d - length : d
}

// Keep shared capacities for the pools. Each course has a separate line through
// the hills and gates. Shoreline glides are low, winter climbs over snow banks.
type Target=readonly [number,number]
function layout(base:readonly Target[], lanes:number[]):Target[]{
  return base.map(([at],i)=>[at,lanes[i]])
}
export const routes=[
  {sheep,rings,hills},
  {
    sheep:layout(sheep,[0,6,12,7,-2,-10,-14,-4,8,14,6,-6,-12,0,10,5,-4,-12,-6,4]),
    rings:layout(rings,[3,10,0,-12,-9,10,3,12,-9,10,-10,-4,9,-2,-10,0]),
    hills:hills.map(([d,h]):Target=>[d,h*.45+2.2*Math.sin(8*Math.PI*d/length)]),
  },
  {
    sheep:layout(sheep,[0,-5,4,0,-8,6,12,-4,-11,0,10,-5,6,-8,0,9,-2,7,-5,0]),
    rings:layout(rings,[-3,5,-6,8,-11,11,-8,-4,-10,9,1,-6,5,0,2,-3]),
    hills:hills.map(([d,h]):Target=>[d,-h*.64+3.1*Math.sin(12*Math.PI*d/length)]),
  },
  {
    sheep:layout(sheep,[0,8,-8,0,12,-10,5,-12,9,-4,12,0,-12,7,-6,9,0,-10,6,0]),
    rings:layout(rings,[0,8,-8,3,-12,12,0,6,-12,12,-8,4,8,-4,6,0]),
    hills:hills.map(([d,h]):Target=>[d,h*.7+2*Math.sin(16*Math.PI*d/length)]),
  },
]
