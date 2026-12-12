/**
 * Builds public/models/cake.glb: the 3D cake in the home page hero.
 *
 * The model is drawn in code, after the bakery's own red rose two-tier cake:
 * two fresh cream tiers on a board, a pearl border, a diagonal seam of gold
 * leaf, three red roses and sprigs of baby's breath. Nothing is downloaded and
 * no texture images are used, so the file stays small.
 *
 *   npm run build:model
 *
 * To use a different model (a scan, or one made in Blender), just replace
 * public/models/cake.glb. The site centres and scales whatever is there.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/models/cake.glb')

// The exporter was written for browsers. Node has Blob but not FileReader.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }
}

// A fixed seed, so the same script always produces the same cake.
let seed = 20261212
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}
const between = (a, b) => a + (b - a) * rand()

// ── Measurements (arbitrary units; the site rescales) ───────────────────────

const BOARD = { r: 1.3, h: 0.05 }
const LOWER = { r: 1.0, h: 0.95, y: 0 }
const UPPER = { r: 0.72, h: 0.85, y: LOWER.h }
const TOP = UPPER.y + UPPER.h

// ── Materials ───────────────────────────────────────────────────────────────

const mat = {
  cream: new THREE.MeshStandardMaterial({ name: 'Fresh cream', color: 0xfffaf2, roughness: 0.78, metalness: 0 }),
  board: new THREE.MeshStandardMaterial({ name: 'Cake board', color: 0xe9e4e6, roughness: 0.55, metalness: 0 }),
  gold: new THREE.MeshStandardMaterial({
    name: 'Gold leaf',
    color: 0xe6b445,
    roughness: 0.3,
    metalness: 0.35,
    emissive: 0x5c400c,
    side: THREE.DoubleSide,
  }),
  rose: new THREE.MeshStandardMaterial({ name: 'Rose', color: 0xc4162f, roughness: 0.55, metalness: 0, side: THREE.DoubleSide }),
  leaf: new THREE.MeshStandardMaterial({ name: 'Leaf', color: 0x3d6a38, roughness: 0.7, metalness: 0, side: THREE.DoubleSide }),
  blossom: new THREE.MeshStandardMaterial({ name: "Baby's breath", color: 0xffffff, roughness: 0.75, metalness: 0 }),
}

// ── A tier of cake ──────────────────────────────────────────────────────────

/**
 * A cylinder with a softly rounded top edge and the faint horizontal ridges a
 * palette knife leaves in fresh cream.
 */
function tier({ r, h, y }) {
  const bevel = 0.045
  const points = [new THREE.Vector2(0, 0), new THREE.Vector2(r, 0)]
  const sideSteps = 48
  for (let i = 1; i <= sideSteps; i++) {
    const t = i / sideSteps
    const py = t * (h - bevel)
    points.push(new THREE.Vector2(r + 0.0016 * Math.sin(py * 46) + 0.0012 * Math.sin(py * 17 + 1), py))
  }
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2)
    points.push(new THREE.Vector2(r - bevel + bevel * Math.cos(a), h - bevel + bevel * Math.sin(a)))
  }
  points.push(new THREE.Vector2(0, h))
  const geometry = new THREE.LatheGeometry(points, 80)
  geometry.translate(0, y, 0)
  return geometry
}

/** A ring of piped pearls where a tier meets what it sits on. */
function pearls({ r, y }) {
  const size = 0.052
  const count = Math.round((2 * Math.PI * r) / (size * 1.75))
  const parts = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const pearl = new THREE.SphereGeometry(size, 12, 8)
    pearl.scale(1, 0.86, 1)
    pearl.translate(Math.cos(a) * (r + size * 0.35), y + size * 0.7, Math.sin(a) * (r + size * 0.35))
    parts.push(pearl)
  }
  return mergeGeometries(parts)
}

// ── Gold leaf ───────────────────────────────────────────────────────────────

/** One torn flake: an irregular flat polygon. */
function flake(size) {
  const shape = new THREE.Shape()
  const corners = 5 + Math.floor(rand() * 4)
  for (let i = 0; i < corners; i++) {
    const a = (i / corners) * Math.PI * 2
    const d = size * between(0.45, 1)
    if (i === 0) shape.moveTo(Math.cos(a) * d, Math.sin(a) * d)
    else shape.lineTo(Math.cos(a) * d, Math.sin(a) * d)
  }
  return new THREE.ShapeGeometry(shape)
}

/**
 * A seam of flakes that climbs diagonally up the side of a tier, thick in the
 * middle and scattered at the edges, like leaf pressed on by hand.
 */
function goldSeam({ r, h, y }, startAngle, sweep, count) {
  const parts = []
  for (let i = 0; i < count; i++) {
    const t = rand()
    // Sum of two randoms: more flakes near the middle of the band.
    const spread = (rand() + rand() - 1) * 0.3
    const angle = startAngle + t * sweep + spread
    const py = y + 0.08 + t * (h - 0.2) + (rand() - 0.5) * 0.08
    const size = between(0.018, 0.062) * (1 - Math.abs(spread) * 1.6)
    if (size < 0.008) continue
    const g = flake(size)
    g.rotateZ(rand() * Math.PI)
    g.rotateY(Math.PI / 2 - angle)
    const out = r + 0.007
    g.translate(Math.cos(angle) * out, py, Math.sin(angle) * out)
    parts.push(g)
  }
  return mergeGeometries(parts)
}

// ── Roses ───────────────────────────────────────────────────────────────────

/**
 * A rose as one continuous spiral of petals (after Paul Nylander's rose
 * surface). It opens upward along +Y and is about two units across before
 * scaling.
 */
function roseGeometry() {
  const petalSteps = 12
  const turnSteps = 600
  const positions = []
  const indices = []
  const mod = (a, n) => ((a % n) + n) % n
  for (let i = 0; i <= petalSteps; i++) {
    const x1 = i / petalSteps
    for (let j = 0; j <= turnSteps; j++) {
      const theta = -2 * Math.PI + (j / turnSteps) * 17 * Math.PI
      const phi = (Math.PI / 2) * Math.exp(-theta / (8 * Math.PI))
      const X = 1 - 0.5 * Math.pow(1.25 * Math.pow(1 - mod(3.6 * theta, 2 * Math.PI) / Math.PI, 2) - 0.25, 2)
      const curl = 1.95653 * x1 * x1 * Math.pow(1.27689 * x1 - 1, 2) * Math.sin(phi)
      const radius = X * (x1 * Math.sin(phi) + curl * Math.cos(phi))
      positions.push(
        radius * Math.sin(theta),
        X * (x1 * Math.cos(phi) - curl * Math.sin(phi)),
        radius * Math.cos(theta)
      )
    }
  }
  const row = turnSteps + 1
  for (let i = 0; i < petalSteps; i++) {
    for (let j = 0; j < turnSteps; j++) {
      const a = i * row + j
      indices.push(a, a + row, a + 1, a + 1, a + row, a + row + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

/** A pointed leaf, lying flat and reaching along +X, gently cupped. */
function leafGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(0.25, 0.22, 0.7, 0.2, 1, 0)
  shape.bezierCurveTo(0.7, -0.2, 0.25, -0.22, 0, 0)
  const geometry = new THREE.ShapeGeometry(shape, 10)
  geometry.rotateX(-Math.PI / 2)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    p.setY(i, 0.12 * Math.sin(x * Math.PI) - 0.9 * z * z)
  }
  geometry.computeVertexNormals()
  return geometry
}

const ROSE = roseGeometry()
const LEAF = leafGeometry()

/**
 * A rose with two leaves.
 * `angle` is where it sits around the cake, `lean` tips it outward so it
 * faces the viewer instead of the ceiling.
 */
function rose({ angle, radius, y, scale, lean, turn = 0 }) {
  const group = new THREE.Group()
  group.name = 'Rose'

  const flower = new THREE.Mesh(ROSE, mat.rose)
  flower.scale.setScalar(scale)
  flower.rotation.y = turn
  group.add(flower)

  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(LEAF, mat.leaf)
    leaf.scale.setScalar(scale * 1.25)
    leaf.rotation.y = side * between(0.9, 1.5) + Math.PI / 2
    leaf.position.y = scale * 0.1
    group.add(leaf)
  }

  // Lean outward: rotate about the axis that runs along the cake's edge.
  const holder = new THREE.Group()
  holder.add(group)
  group.rotation.z = -lean
  holder.rotation.y = -angle
  holder.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
  return holder
}

// ── Baby's breath ───────────────────────────────────────────────────────────

/** A sprig: thin stems fanning out from one point, a tiny blossom on each. */
function sprig({ angle, radius, y, size, lean }) {
  const stems = []
  const blossoms = []
  const up = new THREE.Vector3(0, 1, 0)
  for (let i = 0; i < 16; i++) {
    const length = size * between(0.55, 1)
    const direction = new THREE.Vector3(between(-0.75, 0.75), 1, between(-0.75, 0.75)).normalize()
    const stem = new THREE.CylinderGeometry(0.0035, 0.0035, length, 5, 1, true)
    stem.translate(0, length / 2, 0)
    stem.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, direction))
    stems.push(stem)

    const tip = direction.clone().multiplyScalar(length)
    for (let k = 0; k < 3; k++) {
      const blossom = new THREE.SphereGeometry(size * between(0.045, 0.075), 7, 5)
      blossom.translate(
        tip.x + between(-0.025, 0.025),
        tip.y + between(-0.02, 0.02),
        tip.z + between(-0.025, 0.025)
      )
      blossoms.push(blossom)
    }
  }
  const group = new THREE.Group()
  group.name = "Baby's breath"
  group.add(new THREE.Mesh(mergeGeometries(stems), mat.leaf))
  group.add(new THREE.Mesh(mergeGeometries(blossoms), mat.blossom))

  const holder = new THREE.Group()
  holder.add(group)
  group.rotation.z = -lean
  holder.rotation.y = -angle
  holder.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
  return holder
}

// ── Assemble ────────────────────────────────────────────────────────────────

const cake = new THREE.Group()
cake.name = 'Red rose two-tier cake'

const board = new THREE.Mesh(new THREE.CylinderGeometry(BOARD.r, BOARD.r, BOARD.h, 96), mat.board)
board.name = 'Board'
board.position.y = -BOARD.h / 2
cake.add(board)

const cream = new THREE.Mesh(
  mergeGeometries([tier(LOWER), tier(UPPER), pearls(LOWER), pearls(UPPER)]),
  mat.cream
)
cream.name = 'Tiers'
cake.add(cream)

// The seam runs up the front of the cake, lower left to upper right, and
// carries on from one tier to the next. +Z faces the viewer at rest.
const FRONT = Math.PI / 2
const gold = new THREE.Mesh(
  mergeGeometries([
    goldSeam(LOWER, FRONT + 0.75, -0.8, 170),
    goldSeam(UPPER, FRONT + 0.05, -0.85, 135),
    // A lighter second seam on the far side, so the cake is not bare when
    // it turns.
    goldSeam(LOWER, FRONT + Math.PI + 0.7, -0.75, 90),
    goldSeam(UPPER, FRONT + Math.PI + 0.05, -0.8, 70),
  ]),
  mat.gold
)
gold.name = 'Gold leaf'
cake.add(gold)

// Three roses, placed as on the real cake: one on top, one on the ledge
// between the tiers, one at the foot.
cake.add(rose({ angle: FRONT + 0.55, radius: 0.28, y: TOP - 0.03, scale: 0.42, lean: 0.4, turn: 0.4 }))
cake.add(rose({ angle: FRONT - 0.95, radius: 0.9, y: LOWER.h - 0.04, scale: 0.38, lean: 0.95, turn: 1.3 }))
cake.add(rose({ angle: FRONT + 1.05, radius: 1.1, y: 0.0, scale: 0.42, lean: 1.0, turn: 2.2 }))

cake.add(sprig({ angle: FRONT - 0.2, radius: 0.3, y: TOP, size: 0.46, lean: 0.2 }))
cake.add(sprig({ angle: FRONT - 0.45, radius: 0.92, y: LOWER.h, size: 0.36, lean: 0.75 }))
cake.add(sprig({ angle: FRONT + 0.6, radius: 1.12, y: 0.02, size: 0.42, lean: 0.65 }))
// One more rose at the back, for the turn.
cake.add(rose({ angle: FRONT + Math.PI - 0.5, radius: 0.9, y: LOWER.h - 0.04, scale: 0.36, lean: 0.95, turn: 0.7 }))
cake.add(sprig({ angle: FRONT + Math.PI - 0.1, radius: 0.92, y: LOWER.h, size: 0.34, lean: 0.75 }))

const scene = new THREE.Scene()
scene.add(cake)

// ── Export ──────────────────────────────────────────────────────────────────

const glb = await new Promise((done, fail) => {
  new GLTFExporter().parse(scene, done, fail, { binary: true })
})

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, Buffer.from(glb))

let triangles = 0
scene.traverse((node) => {
  if (!node.isMesh) return
  const g = node.geometry
  triangles += (g.index ? g.index.count : g.attributes.position.count) / 3
})
console.log(`cake.glb written: ${(glb.byteLength / 1024).toFixed(0)} KB, ${Math.round(triangles).toLocaleString()} triangles`)
