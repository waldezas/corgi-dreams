// Palette and landmark IDs refer to the original art library, independent of menu order.
export const zones = [
  ['Cotton Candy Sky', 0xffc7cf, 0xfff3fb, 0, 'cotton-candy-skies'],
  ['Sea of Pines', 0x9bdfe8, 0xfff0cc, 5, 'tidal-lullaby'],
  ['Winter Wonderland', 0xc3dffc, 0xd8ecff, 6, 'snow-pillow'],
  ['Neon Night Ride', 0x251245, 0x68f7ff, 7, 'on-synthwave-loop'],
] as const
export const tracks=zones.map(zone=>zone[4])
export const trackVolume:Record<string,number>={'on-synthwave-loop':0.85}
export const rainbow={min:3,max:5,seconds:6}

const props=[
  [0,1,2,3,4,0,1,2,3,4],
  [5,5,5,5,5,5,5,5,5,5],
  [6,6,6,6,6,6,6,6,6,6],
  [5,5,5,5,5,5,5,5,5,5],
]
export const landmarksByLevel=props.map((ids,level)=>ids.map((region,i)=>({
  region, level, x:(i%2?1:-1)*(9+i%3*2), at:65+i*173+level*7,
})))
