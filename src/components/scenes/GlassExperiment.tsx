import { useFrame } from '@react-three/fiber'
import { Environment, MeshTransmissionMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../../store/store'
import { useAntigravity } from '../../hooks/useAntigravity'

/**
 * Glass/Liquid Experiment - PBR glass material with refraction
 * 
 * Uses MeshTransmissionMaterial from drei for high-quality glass
 * Lighting presets change the environment and mood
 */

// Lighting preset configurations
const LIGHTING_PRESETS = {
    warm: {
        envPreset: 'sunset' as const,
        ambientIntensity: 0.3,
        ambientColor: '#ffcc88',
        keyLightColor: '#ffaa66',
        keyLightIntensity: 1.2,
        rimLightColor: '#ff8844',
    },
    cool: {
        envPreset: 'dawn' as const,
        ambientIntensity: 0.4,
        ambientColor: '#88ccff',
        keyLightColor: '#aaddff',
        keyLightIntensity: 1.0,
        rimLightColor: '#66bbff',
    },
    dramatic: {
        envPreset: 'night' as const,
        ambientIntensity: 0.15,
        ambientColor: '#332244',
        keyLightColor: '#ffffff',
        keyLightIntensity: 2.0,
        rimLightColor: '#ff44aa',
    },
}

export function GlassExperiment() {
    const mainMeshRef = useAntigravity<THREE.Mesh>({
        velocity: 0.1,
        maxDisplacement: 0.8,
        oscillationAmplitude: 0.15,
    })

    const secondaryMeshRef = useAntigravity<THREE.Mesh>({
        velocity: 0.08,
        maxDisplacement: 0.6,
        oscillationAmplitude: 0.1,
    })

    const lightingPreset = useStore((s) => s.lightingPreset)
    const preset = LIGHTING_PRESETS[lightingPreset]

    // Slow auto-rotation
    useFrame((_, delta) => {
        if (mainMeshRef.current) {
            mainMeshRef.current.rotation.y += delta * 0.15
            mainMeshRef.current.rotation.x += delta * 0.08
        }
        if (secondaryMeshRef.current) {
            secondaryMeshRef.current.rotation.y -= delta * 0.1
            secondaryMeshRef.current.rotation.z += delta * 0.12
        }
    })

    return (
        <>
            {/* Environment provides reflections and background */}
            <Environment preset={preset.envPreset} background blur={0.6} />

            {/* Ambient fill */}
            <ambientLight intensity={preset.ambientIntensity} color={preset.ambientColor} />

            {/* Key light */}
            <directionalLight
                position={[5, 8, 5]}
                intensity={preset.keyLightIntensity}
                color={preset.keyLightColor}
            />

            {/* Rim light for edge definition */}
            <directionalLight
                position={[-5, 3, -5]}
                intensity={0.5}
                color={preset.rimLightColor}
            />

            {/* Main glass object - torus knot */}
            <mesh ref={mainMeshRef} position={[0, 0, 0]}>
                <torusKnotGeometry args={[1, 0.35, 256, 64]} />
                <MeshTransmissionMaterial
                    // Core glass properties
                    transmission={1}
                    thickness={0.5}
                    roughness={0.02}

                    // IOR: 1.5 for glass, 1.33 for water
                    ior={1.5}

                    // Chromatic aberration for realism
                    chromaticAberration={0.03}

                    // Anisotropy for stretched reflections
                    anisotropicBlur={0.1}

                    // Distortion
                    distortion={0.2}
                    distortionScale={0.3}
                    temporalDistortion={0.1}

                    // Color tint
                    color="#ffffff"

                    // Performance: lower samples on mobile
                    samples={10}
                    resolution={1024}
                />
            </mesh>

            {/* Secondary object - sphere with liquid/water IOR */}
            <mesh ref={secondaryMeshRef} position={[2.5, 0.5, -1]}>
                <sphereGeometry args={[0.6, 64, 64]} />
                <MeshTransmissionMaterial
                    transmission={1}
                    thickness={0.4}
                    roughness={0.0}
                    ior={1.33} // Water
                    chromaticAberration={0.02}
                    distortion={0.1}
                    distortionScale={0.2}
                    color="#ccffff"
                    samples={8}
                    resolution={512}
                />
            </mesh>

            {/* Small accent sphere */}
            <mesh position={[-2, -0.5, 0.5]}>
                <icosahedronGeometry args={[0.4, 4]} />
                <MeshTransmissionMaterial
                    transmission={1}
                    thickness={0.6}
                    roughness={0.05}
                    ior={1.8} // Crystal
                    chromaticAberration={0.05}
                    color="#ffccff"
                    samples={6}
                    resolution={256}
                />
            </mesh>
        </>
    )
}
