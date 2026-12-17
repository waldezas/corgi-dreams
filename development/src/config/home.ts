export const sleepStages = [
  { count: 0, name: 'Wide Awake' }, { count: 1, name: 'Getting Sleepy' },
  { count: 3, name: 'Sweet Dreams' }, { count: 7, name: 'Deep Sleep' },
  { count: 14, name: 'Legendary Nap' },
]

export const decor = {
  bow: { title: 'Peach bow tie', price: 20 },
  flowers: { title: 'Star flowers', price: 10 },
  bed: { title: 'Berry bed', price: 20 },
  lanterns: { title: 'Honey lanterns', price: 30 },
}
export type Item = keyof typeof decor
export const items = Object.keys(decor) as Item[]
export const residents = [[-1.6, 0.9], [1.65, 0.7], [-2.4, -0.5], [2.4, -0.65],
  [-2.8, 1.4], [2.85, 1.45], [-1.25, -1.3], [1.25, -1.5]]
export const bedtime = { delay: 0.65, settle: 1.8 }
export const fleece=[0xfff8ec,0xffbc28,0xc0adff,0x68e4d7]
export const variety=(id:number)=>id===16?1:[8,17].includes(id)?2:[6,13].includes(id)?3:0
