import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  EdgesGeometry,
  LineBasicMaterial,
  MathUtils,
  MeshBasicMaterial,
  MeshLambertMaterial,
} from 'three'

const { clamp, lerp, smoothstep } = MathUtils

// [material, edge, size, position]
const ground = [
  ['sand', 'ink', [8.6, 0.1, 7.4], [0, -0.14, 0.9]],
  ['ivory', 'brass', [6, 0.16, 4], [0, 0, 0]],
  ['ivory', 'ink', [6, 1.4, 0.08], [0, 0.78, -1.96]],
  ['ivory', 'ink', [0.08, 1.4, 4], [-2.96, 0.78, 0]],
  ['sand', 'ink', [0.08, 1.4, 2.2], [0.1, 0.78, -0.86]],
  ['sand', 'ink', [1.5, 1.4, 0.08], [2.2, 0.78, 0.3]],
  ['glass', 'ink', [2.9, 1.4, 0.03], [-1.45, 0.78, 1.94]],
  ['glass', 'ink', [2.9, 1.4, 0.03], [1.5, 0.78, 1.94]],
  ['glass', 'ink', [0.03, 1.4, 4], [2.96, 0.78, 0]],
  ['ember', null, [2.3, 1, 0.04], [-1.5, 0.74, -1.88]],
  ['sand', 'ink', [1.5, 0.3, 0.6], [-1.7, 0.24, 0.5]],
]
const first = [
  ['ivory', 'brass', [5.2, 0.16, 3.8], [0.7, 1.58, 0.1]],
  ['ivory', 'ink', [5.2, 1.25, 0.08], [0.7, 2.28, -1.76]],
  ['ivory', 'ink', [0.08, 1.25, 3.8], [3.26, 2.28, 0.1]],
  ['sand', 'ink', [0.08, 1.25, 3.6], [1, 2.28, 0]],
  ['glass', 'ink', [2.5, 1.25, 0.03], [-0.6, 2.28, 1.96]],
  ['glass', 'ink', [2.4, 1.25, 0.03], [2, 2.28, 1.96]],
  ['glass', 'ink', [0.03, 1.25, 3.8], [-1.86, 2.28, 0.1]],
  ['ember', null, [1.8, 0.85, 0.04], [2.1, 2.24, -1.68]],
  ['ember', null, [1.8, 0.85, 0.04], [-0.5, 2.24, -1.68]],
]
const roof = [
  ['ivory', 'brass', [6.3, 0.16, 4.9], [0.6, 3, 0.2]],
  ['sand', 'ink', [1.1, 0.3, 1], [1.8, 3.22, -0.6]],
]
const stairs = Array.from({ length: 8 }, (_, i) => ['living', 'brass', [0.9, 0.1, 0.26], [0.75, 0.16 + i * 0.18, 1.1 - i * 0.27]])
const pool = [['water', 'brass', [3.4, 0.08, 1.3], [-1.6, -0.06, 3.4]]]

function useMaterials() {
  const materials = useMemo(() => {
    const solid = (color) =>
      new MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
    return {
      ivory: solid('#f6f0e3'),
      sand: solid('#dfd5c1'),
      living: solid('#f6f0e3'),
      water: solid('#8fb0ac'),
      leaf: solid('#8b9a80'),
      glass: new MeshBasicMaterial({ color: '#a9c0b8', transparent: true, opacity: 0.25, depthWrite: false }),
      ember: new MeshBasicMaterial({ color: '#e59a63' }),
      ink: new LineBasicMaterial({ color: '#0a0f0d' }),
      brass: new LineBasicMaterial({ color: '#a07c36' }),
    }
  }, [])
  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials])
  return materials
}

function Solid({ geometry, material, edge, position }) {
  const edges = useMemo(() => (edge ? new EdgesGeometry(geometry) : null), [geometry, edge])
  useEffect(
    () => () => {
      geometry.dispose()
      edges?.dispose()
    },
    [geometry, edges],
  )
  return (
    <group position={position}>
      <mesh geometry={geometry} material={material} />
      {edges && <lineSegments geometry={edges} material={edge} />}
    </group>
  )
}

function Box({ part: [kind, edge, size, position], materials }) {
  const geometry = useMemo(() => new BoxGeometry(...size), [size])
  return <Solid geometry={geometry} material={materials[kind]} edge={edge && materials[edge]} position={position} />
}

function Tree({ position, materials, scale = 1 }) {
  const cone = useMemo(() => new ConeGeometry(0.62 * scale, 2.1 * scale, 7), [scale])
  const trunk = useMemo(() => new CylinderGeometry(0.06, 0.08, 0.6, 6), [])
  return (
    <group position={position}>
      <Solid geometry={trunk} material={materials.sand} edge={materials.ink} position={[0, 0.2, 0]} />
      <Solid geometry={cone} material={materials.leaf} edge={materials.ink} position={[0, 0.5 + 1.05 * scale, 0]} />
    </group>
  )
}

const ivory = new Color('#f6f0e3')
const water = new Color('#8fb0ac')
const brass = new Color('#d8b368')

function Villa({ progress, active }) {
  const model = useRef(null)
  const firstFloor = useRef(null)
  const roofGroup = useRef(null)
  const eased = useRef(0)
  const materials = useMaterials()
  const invalidate = useThree((s) => s.invalidate)

  useEffect(() => progress.on('change', () => invalidate()), [progress, invalidate])
  useEffect(() => {
    const wake = () => {
      if (active && !document.hidden) invalidate()
    }
    wake()
    document.addEventListener('visibilitychange', wake)
    return () => document.removeEventListener('visibilitychange', wake)
  }, [active, invalidate])

  useFrame((state, delta) => {
    eased.current = lerp(eased.current, progress.get(), 1 - Math.exp(-7 * Math.min(delta, 0.05)))
    const p = eased.current
    const open = smoothstep(p, 0.2, 0.6)
    const turn = smoothstep(p, 0.6, 1)
    const idle = Math.sin(state.clock.elapsedTime * 0.35) * 0.05

    firstFloor.current.position.y = open * 1.2
    roofGroup.current.position.y = open * 2.6
    model.current.rotation.y = -0.62 + clamp(p / 0.6, 0, 1) * 0.35 + turn * 1.15 + idle
    model.current.position.y = -1.2 - open * 1
    materials.living.color.lerpColors(ivory, brass, turn)
    materials.water.color.lerpColors(water, brass, turn * 0.85)

    // Step back on narrow frames, and a little further as the floors part.
    // On wide frames the view is shifted so the house sits left of the captions.
    const { width, height } = state.size
    const wide = width >= 960 // the canvas is a scrollbar narrower than the 1024 breakpoint
    const distance = (1 + open * 0.14) * Math.max(wide ? 1.2 : 1, (wide ? 2 : 1.12) / (width / height))
    state.camera.position.set(0, 4.9 * distance, 13.4 * distance)
    state.camera.lookAt(0, 0.5, 0)
    if (wide) state.camera.setViewOffset(width, height, width * 0.185, 0, width, height)
    else state.camera.clearViewOffset()

    if (active && !document.hidden) state.invalidate()
  })

  return (
    <group ref={model}>
      {ground.map((part, i) => <Box key={i} part={part} materials={materials} />)}
      {stairs.map((part, i) => <Box key={i} part={part} materials={materials} />)}
      {pool.map((part, i) => <Box key={i} part={part} materials={materials} />)}
      <Tree position={[3.7, 0, 3]} materials={materials} />
      <Tree position={[-3.75, 0, 2.2]} materials={materials} scale={0.75} />
      <group ref={firstFloor}>
        {first.map((part, i) => <Box key={i} part={part} materials={materials} />)}
      </group>
      <group ref={roofGroup}>
        {roof.map((part, i) => <Box key={i} part={part} materials={materials} />)}
      </group>
    </group>
  )
}

export default function VillaModel({ progress, active }) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 34, position: [0, 4.9, 13.4], near: 0.1, far: 60 }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={1.9} />
      <directionalLight position={[5, 9, 6]} intensity={2} color="#ffe2b8" />
      <Villa progress={progress} active={active} />
    </Canvas>
  )
}
