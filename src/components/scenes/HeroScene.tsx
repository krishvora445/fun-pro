import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Html } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useAntigravity } from '../../hooks/useAntigravity'

gsap.registerPlugin(ScrollTrigger)

/**
 * Hero Scene - Landing page with scroll-reactive objects
 * 
 * Design: Minimal scene with 2-3 floating geometric primitives
 * Scroll triggers rotation and parallax effects
 * HTML overlay for title text
 */

export function HeroScene() {
    const groupRef = useRef<THREE.Group>(null)
    const sphereRef = useAntigravity<THREE.Mesh>({ velocity: 0.2, maxDisplacement: 1.5 })
    const torusRef = useAntigravity<THREE.Mesh>({ velocity: 0.15, maxDisplacement: 1.2 })
    const boxRef = useAntigravity<THREE.Mesh>({ velocity: 0.25, maxDisplacement: 1.8 })

    const { size } = useThree()
    const isMobile = size.width < 768

    // Scroll-based animation using GSAP ScrollTrigger
    useEffect(() => {
        if (!groupRef.current) return

        const ctx = gsap.context(() => {
            // Main group rotation on scroll
            gsap.to(groupRef.current!.rotation, {
                y: Math.PI * 0.5,
                scrollTrigger: {
                    trigger: document.body,
                    start: 'top top',
                    end: '+=1000',
                    scrub: 1.5, // Smooth scrubbing
                },
            })

            // Parallax zoom effect
            gsap.to(groupRef.current!.position, {
                z: 2,
                scrollTrigger: {
                    trigger: document.body,
                    start: 'top top',
                    end: '+=800',
                    scrub: 1,
                },
            })
        })

        return () => ctx.revert()
    }, [])

    // Subtle idle rotation
    useFrame((_, delta) => {
        if (sphereRef.current) {
            sphereRef.current.rotation.y += delta * 0.1
            sphereRef.current.rotation.x += delta * 0.05
        }
        if (torusRef.current) {
            torusRef.current.rotation.x += delta * 0.15
            torusRef.current.rotation.z += delta * 0.08
        }
        if (boxRef.current) {
            boxRef.current.rotation.y += delta * 0.12
            boxRef.current.rotation.z += delta * 0.06
        }
    })

    return (
        <group ref={groupRef}>
            {/* Soft ambient lighting */}
            <ambientLight intensity={0.4} color="#e8e4e0" />

            {/* Key light - soft directional */}
            <directionalLight
                position={[10, 10, 5]}
                intensity={0.8}
                color="#fff5eb"
                castShadow
                shadow-mapSize={[1024, 1024]}
            />

            {/* Fill light */}
            <directionalLight
                position={[-5, 5, -5]}
                intensity={0.3}
                color="#b8d4e8"
            />

            {/* Main sphere - center */}
            <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.3}>
                <mesh ref={sphereRef} position={[0, 0, 0]} castShadow>
                    <sphereGeometry args={[1, 64, 64]} />
                    <meshStandardMaterial
                        color="#8b7355"
                        roughness={0.3}
                        metalness={0.1}
                    />
                </mesh>
            </Float>

            {/* Torus - left */}
            <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.4}>
                <mesh ref={torusRef} position={[-2.5, 0.5, -1]} castShadow>
                    <torusGeometry args={[0.6, 0.25, 32, 64]} />
                    <meshStandardMaterial
                        color="#4a5568"
                        roughness={0.4}
                        metalness={0.2}
                    />
                </mesh>
            </Float>

            {/* Rounded box - right */}
            <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.35}>
                <mesh ref={boxRef} position={[2.2, -0.3, 0.5]} castShadow>
                    <boxGeometry args={[0.8, 0.8, 0.8]} />
                    <meshStandardMaterial
                        color="#2d3748"
                        roughness={0.5}
                        metalness={0.15}
                    />
                </mesh>
            </Float>

            {/* Environment for reflections */}
            <Environment preset="city" />

            {/* HTML overlay for title - only on desktop for performance */}
            {!isMobile && (
                <Html
                    center
                    position={[0, 2.5, 0]}
                    style={{
                        width: '100vw',
                        textAlign: 'center',
                        pointerEvents: 'none',
                    }}
                >
                    <div className="hero-text">
                        <h1>Antigravity</h1>
                        <p>Experimental Three.js</p>
                    </div>
                </Html>
            )}
        </group>
    )
}
