import { test, expect } from './check'

test('rainbow remains visible over opaque objects and later transparent scenery', async ({ page }) => {
  await page.goto('/')
  const pixels = await page.evaluate(async () => {
    const threePath = '/node_modules/.vite/deps/three.js'
    const rainbowPath = '/src/effects/rainbow.ts'
    const T = await import(threePath)
    const { makeRainbow } = await import(rainbowPath)
    const renderer = new T.WebGLRenderer()
    renderer.setSize(64, 64)
    const target = new T.WebGLRenderTarget(64, 64)
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-2, 2, 2, -2, .1, 20)
    camera.position.set(0, 10, 5)
    camera.up.set(0, 0, -1)
    camera.lookAt(0, 0, 5)
    const rainbow = makeRainbow()
    rainbow.update({ view: { time: 1 }, rainbowAt: 0, cursor: 0,
      trail: Array.from({ length: 31 }, () => ({ x: 0, y: .61 })) })
    scene.add(rainbow.mesh)
    const geometry = new T.PlaneGeometry(20, 20)
    const layers = [0, 1, 2].map(order => {
      const plane = new T.Mesh(geometry, new T.MeshBasicMaterial({
        color: 0x0000ff, transparent: order > 0, depthWrite: order === 0,
      }))
      plane.rotation.x = -Math.PI / 2
      plane.position.set(0, order + 1, 5)
      plane.renderOrder = order
      scene.add(plane)
      return plane
    })
    renderer.setRenderTarget(target)
    const read = () => {
      renderer.render(scene, camera)
      const pixel = new Uint8Array(4)
      renderer.readRenderTargetPixels(target, 32, 32, 1, 1, pixel)
      return Array.from(pixel)
    }
    const visible = read()
    rainbow.mesh.visible = false
    const background = read()
    rainbow.mesh.geometry.dispose()
    rainbow.mesh.material.dispose()
    geometry.dispose()
    layers.forEach(layer => layer.material.dispose())
    target.dispose()
    renderer.dispose()
    return { visible, background }
  })
  expect(pixels.background[1]).toBe(0)
  expect(pixels.visible[1]).toBeGreaterThan(100)
})
