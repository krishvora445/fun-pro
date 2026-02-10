import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { useMouseLight } from '../../hooks/useMouseLight'
import { useStore } from '../../store/store'
import { useAntigravityUpdate } from '../../hooks/useAntigravity'

/**
 * Light Playground - Mouse-following point light with material toggles
 * 
 * Static geometry that showcases different material types
 * Light position follows mouse but geometry stays static
 */

export function LightPlayground() {
    const groupRef = useRef<THREE.Group>(null)
    const lightRef = useMouseLight({
        planeZ: 3,
        heightOffset: 3,
        smoothing: 0.08,
        xRange: [-8, 8],
        yRange: [0.5, 8],
    })

    const activeMaterial = useStore((s) => s.activeMaterial)
    const { update: applyAntigravity } = useAntigravityUpdate()

    // Store refs to all meshes for antigravity
    const meshRefs = useRef<THREE.Mesh[]>([])

    // Material presets - memoized to avoid recreation
    const materials = useMemo(() => ({
        matte: new THREE.MeshStandardMaterial({
            color: '#a0a0a0',
            roughness: 0.9,
            metalness: 0.0,
        }),
        metal: new THREE.MeshStandardMaterial({
            color: '#d4d4d4',
            roughness: 0.1,
            metalness: 0.95,
        }),
        glass: new THREE.MeshPhysicalMaterial({
            color: '#ffffff',
            roughness: 0.05,
            metalness: 0.0,
            transmission: 0.9,
            thickness: 0.5,
            ior: 1.5,
        }),
    }), [])

    const currentMaterial = materials[activeMaterial]

    // Apply antigravity to all meshes
    useFrame((_, delta) => {
        meshRefs.current.forEach((mesh) => {
            if (mesh) {
                applyAntigravity(mesh, delta, { velocity: 0.15, maxDisplacement: 1 })
            }
        })
    })

    const addMeshRef = (mesh: THREE.Mesh | null, index: number) => {
        if (mesh) meshRefs.current[index] = mesh
    }

    return (
        <group ref={groupRef}>
            {/* Mouse-following point light */}
            <pointLight
                ref={lightRef}
                intensity={50}
                color="#ffffff"
                distance={20}
                decay={2}
                castShadow
                shadow-mapSize={[512, 512]}
            />

            {/* Dim ambient for fill */}
            <ambientLight intensity={0.15} color="#404050" />

            {/* Platform */}
            <mesh position={[0, -1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[20, 20]} />
                <meshStandardMaterial color="#1a1a2e" roughness={0.8} />
            </mesh>

            {/* Object arrangement - static positions */}
            {/* Center sphere */}
            <mesh
                ref={(m) => addMeshRef(m, 0)}
                position={[0, 0.8, 0]}
                castShadow
                material={currentMaterial}
            >
                <sphereGeometry args={[0.8, 64, 64]} />
            </mesh>

            {/* Left torus knot */}
            <mesh
                ref={(m) => addMeshRef(m, 1)}
                position={[-3, 1, 0]}
                castShadow
                material={currentMaterial}
            >
                <torusKnotGeometry args={[0.5, 0.2, 128, 32]} />
            </mesh>

            {/* Right cylinder */}
            <mesh
                ref={(m) => addMeshRef(m, 2)}
                position={[3, 0.6, 0]}
                castShadow
                material={currentMaterial}
            >
                <cylinderGeometry args={[0.5, 0.5, 1.2, 32]} />
            </mesh>

            {/* Back row - smaller objects */}
            <mesh
                ref={(m) => addMeshRef(m, 3)}
                position={[-1.5, 0.4, -2]}
                castShadow
                material={currentMaterial}
            >
                <boxGeometry args={[0.6, 0.6, 0.6]} />
            </mesh>

            <mesh
                ref={(m) => addMeshRef(m, 4)}
                position={[1.5, 0.5, -2]}
                castShadow
                material={currentMaterial}
            >
                <octahedronGeometry args={[0.5]} />
            </mesh>

            <mesh
                ref={(m) => addMeshRef(m, 5)}
                position={[0, 0.4, -3]}
                castShadow
                material={currentMaterial}
            >
                <dodecahedronGeometry args={[0.4]} />
            </mesh>

            {/* Contact shadows for grounding */}
            <ContactShadows
                position={[0, -0.99, 0]}
                opacity={0.6}
                scale={15}
                blur={2}
                far={4}
            />

            {/* Environment for reflections (especially for metal/glass) */}
            <Environment preset="warehouse" />
        </group>
    )
}
