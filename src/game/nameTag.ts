import * as THREE from 'three'

const WIDTH = 256
const HEIGHT = 64

export const nameTag = (name: string): THREE.Sprite => {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')!
  context.font = 'bold 34px system-ui, sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.lineWidth = 7
  context.strokeStyle = '#000a'
  context.fillStyle = '#fff'
  context.strokeText(name, WIDTH / 2, HEIGHT / 2)
  context.fillText(name, WIDTH / 2, HEIGHT / 2)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthWrite: false }))
  sprite.scale.set(2.8, 0.7, 1)
  return sprite
}
