import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sky, Cloud, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { useTimeOfDay } from '../../hooks/useTimeOfDay'
import { useAntigravityUpdate } from '../../hooks/useAntigravity'

/**
 * Time-Based Scene - Sun position and lighting based on virtual 24-hour cycle
 * 
 * Features:
 * - Sun position calculated from time
 * - Color temperature shifts (warm dawn/dusk, neutral noon)
 * - Shadow strength varies with sun angle
 * - Sky color changes throughout the day
 */

export function TimeScene() {
    const sunLightRef = useRef<THREE.DirectionalLight>(null)
    const timeOfDay = useTimeOfDay()
    const { update: applyAntigravity } = useAntigravityUpdate()

    // Refs for floating objects
    const floatingRefs = useRef<THREE.Mesh[]>([])

    // Update lighting based on time
    useFrame((_, delta) => {
        if (sunLightRef.current) {
            // Update sun position
            sunLightRef.current.position.copy(timeOfDay.sunPosition)
            sunLightRef.current.intensity = timeOfDay.sunIntensity * 2
            sunLightRef.current.color.copy(timeOfDay.sunColor)

            // Update shadow
            sunLightRef.current.shadow.camera.updateProjectionMatrix()
        }

        // Apply antigravity to floating objects
        floatingRefs.current.forEach((mesh) => {
            if (mesh) {
                applyAntigravity(mesh, delta, { velocity: 0.1, maxDisplacement: 0.5 })
            }
        })
    })

    const addFloatingRef = (mesh: THREE.Mesh | null, index: number) => {
        if (mesh) floatingRefs.current[index] = mesh
    }

    return (
        <>
            {/* Dynamic sky based on time */}
            <Sky
                distance={450000}
                sunPosition={[timeOfDay.sunPosition.x, timeOfDay.sunPosition.y, timeOfDay.sunPosition.z]}
                inclination={0.5}
                azimuth={0.25}
                rayleigh={timeOfDay.isNight ? 0.1 : 2}
                turbidity={timeOfDay.isNight ? 0 : 10}
            />

            {/* Clouds (only during day) */}
            {!timeOfDay.isNight && (
                <>
                    <Cloud position={[-10, 15, -20]} speed={0.2} opacity={0.5} />
                    <Cloud position={[10, 12, -15]} speed={0.1} opacity={0.3} />
                    <Cloud position={[0, 18, -25]} speed={0.15} opacity={0.4} />
                </>
            )}

            {/* Main sun/moon light */}
            <directionalLight
                ref={sunLightRef}
                position={timeOfDay.sunPosition}
                intensity={timeOfDay.sunIntensity * 2}
                color={timeOfDay.sunColor}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-camera-far={200}
                shadow-camera-left={-50}
                shadow-camera-right={50}
                shadow-camera-top={50}
                shadow-camera-bottom={-50}
                shadow-bias={-0.0001}
            />

            {/* Ambient light - color changes with time */}
            <ambientLight intensity={timeOfDay.isNight ? 0.1 : 0.4} color={timeOfDay.ambientColor} />

            {/* Ground plane */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
                <planeGeometry args={[100, 100]} />
                <meshStandardMaterial
                    color={timeOfDay.isNight ? '#1a1a2e' : '#3d5a3d'}
                    roughness={0.9}
                />
            </mesh>

            {/* Simple landscape elements */}

            {/* Hill 1 */}
            <mesh position={[-15, 0, -20]} castShadow receiveShadow>
                <sphereGeometry args={[8, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color={timeOfDay.isNight ? '#2a3a2a' : '#4a6a4a'} roughness={0.95} />
            </mesh>

            {/* Hill 2 */}
            <mesh position={[20, 0, -25]} castShadow receiveShadow>
                <sphereGeometry args={[12, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color={timeOfDay.isNight ? '#253525' : '#4a7a4a'} roughness={0.95} />
            </mesh>

            {/* Trees (simple cones) */}
            {[
                { pos: [-5, 0, -8], scale: 1 },
                { pos: [-7, 0, -10], scale: 1.2 },
                { pos: [-3, 0, -12], scale: 0.8 },
                { pos: [8, 0, -15], scale: 1.5 },
                { pos: [12, 0, -12], scale: 1.1 },
            ].map((tree, i) => (
                <group key={i} position={tree.pos as [number, number, number]} scale={tree.scale}>
                    {/* Trunk */}
                    <mesh position={[0, 0.5, 0]} castShadow>
                        <cylinderGeometry args={[0.2, 0.3, 1, 8]} />
                        <meshStandardMaterial color="#4a3728" roughness={0.9} />
                    </mesh>
                    {/* Foliage */}
                    <mesh position={[0, 2, 0]} castShadow>
                        <coneGeometry args={[1, 2.5, 8]} />
                        <meshStandardMaterial
                            color={timeOfDay.isNight ? '#1a3a1a' : '#2e5a2e'}
                            roughness={0.85}
                        />
                    </mesh>
                </group>
            ))}

            {/* Floating objects affected by antigravity */}
            <mesh ref={(m) => addFloatingRef(m, 0)} position={[0, 1, -3]} castShadow>
                <sphereGeometry args={[0.5, 32, 32]} />
                <meshStandardMaterial
                    color="#666"
                    metalness={0.8}
                    roughness={0.2}
                />
            </mesh>

            <mesh ref={(m) => addFloatingRef(m, 1)} position={[3, 0.8, -5]} castShadow>
                <boxGeometry args={[0.8, 0.8, 0.8]} />
                <meshStandardMaterial
                    color="#555"
                    metalness={0.6}
                    roughness={0.3}
                />
            </mesh>

            <mesh ref={(m) => addFloatingRef(m, 2)} position={[-4, 1.2, -6]} castShadow>
                <torusGeometry args={[0.4, 0.15, 16, 32]} />
                <meshStandardMaterial
                    color="#777"
                    metalness={0.7}
                    roughness={0.25}
                />
            </mesh>

            {/* Contact shadows for grounding */}
            <ContactShadows
                position={[0, 0.01, 0]}
                opacity={timeOfDay.shadowStrength}
                scale={50}
                blur={2}
                far={10}
                color={timeOfDay.isNight ? '#000022' : '#002200'}
            />
        </>
    )
}
