import { useRef, useState, useCallback, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { useAntigravityUpdate } from '../../hooks/useAntigravity'

/**
 * First-Person Room - Interactive enclosed space
 * 
 * Pointer lock controls for first-person navigation
 * WASD keyboard controls for movement
 * Raycasting for clickable objects
 * Simple animations on interaction
 */

/**
 * First-person movement state
 */
interface MoveState {
    forward: boolean
    backward: boolean
    left: boolean
    right: boolean
}

export function FirstPersonRoom() {
    const { camera, gl } = useThree()
    const controlsRef = useRef<any>(null)
    const [isLocked, setIsLocked] = useState(false)

    // Movement state for WASD controls
    const moveState = useRef<MoveState>({ forward: false, backward: false, left: false, right: false })
    const velocity = useRef(new THREE.Vector3())
    const direction = useRef(new THREE.Vector3())

    // Light states
    const [lampOn, setLampOn] = useState(true)
    const [screenGlow, setScreenGlow] = useState(0.5)
    const [cubeColor, setCubeColor] = useState('#4a5568')

    // Refs for interactive objects
    const lampRef = useRef<THREE.Mesh>(null)
    const lampGroupRef = useRef<THREE.Group>(null)
    const screenRef = useRef<THREE.Mesh>(null)
    const cubeRef = useRef<THREE.Mesh>(null)
    const lampLightRef = useRef<THREE.PointLight>(null)

    // Antigravity for loose objects
    const { update: applyAntigravity } = useAntigravityUpdate()
    const floatingRefs = useRef<THREE.Mesh[]>([])

    // Raycaster for interactions
    const raycaster = useRef(new THREE.Raycaster())
    const pointer = useRef(new THREE.Vector2(0, 0)) // Center of screen in pointer lock

    // Store current states in refs for the click handler
    const lampOnRef = useRef(lampOn)
    const screenGlowRef = useRef(screenGlow)
    const cubeColorRef = useRef(cubeColor)

    useEffect(() => { lampOnRef.current = lampOn }, [lampOn])
    useEffect(() => { screenGlowRef.current = screenGlow }, [screenGlow])
    useEffect(() => { cubeColorRef.current = cubeColor }, [cubeColor])

    // Helper to check if an object is or contains a target mesh
    const isOrContains = (object: THREE.Object3D, target: THREE.Object3D | null): boolean => {
        if (!target) return false
        if (object === target) return true
        let parent = object.parent
        while (parent) {
            if (parent === target) return true
            parent = parent.parent
        }
        return false
    }

    // Handle object clicks
    const handleClick = useCallback(() => {
        if (!isLocked) return // Only handle clicks when pointer is locked

        raycaster.current.setFromCamera(pointer.current, camera)

        // Get all meshes in the scene for raycasting
        const scene = camera.parent
        if (!scene) return

        const intersects = raycaster.current.intersectObjects(scene.children, true)

        console.log('Click detected, intersects:', intersects.length)

        if (intersects.length > 0) {
            // Find the first interactive object hit
            for (const intersect of intersects) {
                const hitObject = intersect.object
                console.log('Hit object:', hitObject.name || hitObject.type, hitObject)

                // Check lamp (any part of lamp group)
                if (lampGroupRef.current && (hitObject === lampRef.current || isOrContains(hitObject, lampGroupRef.current))) {
                    console.log('Lamp clicked!')
                    const newLampOn = !lampOnRef.current
                    setLampOn(newLampOn)
                    if (lampLightRef.current) {
                        gsap.to(lampLightRef.current, {
                            intensity: newLampOn ? 15 : 0,
                            duration: 0.3,
                        })
                    }
                    return
                }

                // Check screen
                if (screenRef.current && (hitObject === screenRef.current || isOrContains(hitObject, screenRef.current))) {
                    console.log('Screen clicked!')
                    const currentGlow = screenGlowRef.current
                    const newGlow = currentGlow >= 1 ? 0.2 : currentGlow + 0.2
                    setScreenGlow(newGlow)
                    if (screenRef.current?.material) {
                        gsap.to((screenRef.current.material as THREE.MeshStandardMaterial), {
                            emissiveIntensity: newGlow,
                            duration: 0.3,
                        })
                    }
                    return
                }

                // Check cube
                if (cubeRef.current && (hitObject === cubeRef.current || isOrContains(hitObject, cubeRef.current))) {
                    console.log('Cube clicked!')
                    const colors = ['#4a5568', '#e53e3e', '#38a169', '#3182ce', '#d69e2e']
                    const currentIndex = colors.indexOf(cubeColorRef.current)
                    const newColor = colors[(currentIndex + 1) % colors.length]
                    setCubeColor(newColor)

                    // Bounce animation
                    gsap.to(cubeRef.current.scale, {
                        x: 1.2, y: 1.2, z: 1.2,
                        duration: 0.15,
                        yoyo: true,
                        repeat: 1,
                    })
                    gsap.to(cubeRef.current.rotation, {
                        y: cubeRef.current.rotation.y + Math.PI * 0.5,
                        duration: 0.3,
                    })
                    return
                }
            }
        }
    }, [camera, isLocked])

    // Setup DOM event listeners for click handling
    useEffect(() => {
        const canvas = gl.domElement

        const onClick = () => {
            if (isLocked) {
                handleClick()
            }
        }

        canvas.addEventListener('click', onClick)
        return () => canvas.removeEventListener('click', onClick)
    }, [gl.domElement, handleClick, isLocked])

    // Listen to pointer lock state changes
    useEffect(() => {
        const controls = controlsRef.current
        if (!controls) return

        const onLock = () => setIsLocked(true)
        const onUnlock = () => setIsLocked(false)

        controls.addEventListener('lock', onLock)
        controls.addEventListener('unlock', onUnlock)

        return () => {
            controls.removeEventListener('lock', onLock)
            controls.removeEventListener('unlock', onUnlock)
        }
    }, [])

    // WASD keyboard controls
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.code) {
                case 'KeyW': moveState.current.forward = true; break
                case 'KeyS': moveState.current.backward = true; break
                case 'KeyA': moveState.current.left = true; break
                case 'KeyD': moveState.current.right = true; break
            }
        }

        const handleKeyUp = (e: KeyboardEvent) => {
            switch (e.code) {
                case 'KeyW': moveState.current.forward = false; break
                case 'KeyS': moveState.current.backward = false; break
                case 'KeyA': moveState.current.left = false; break
                case 'KeyD': moveState.current.right = false; break
            }
        }

        document.addEventListener('keydown', handleKeyDown)
        document.addEventListener('keyup', handleKeyUp)

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            document.removeEventListener('keyup', handleKeyUp)
        }
    }, [])

    // Room dimensions for collision detection
    const roomSize = { width: 10, height: 6, depth: 10 }
    const playerRadius = 0.5 // Collision margin from walls

    // Apply antigravity to floating objects and handle player movement
    useFrame((_, delta) => {
        // Apply antigravity to floating objects
        floatingRefs.current.forEach((mesh) => {
            if (mesh) {
                applyAntigravity(mesh, delta, { velocity: 0.05, maxDisplacement: 0.3 })
            }
        })

        // Handle WASD movement (only when pointer is locked)
        if (isLocked) {
            const movementSpeed = 5
            const dampingFactor = 10

            // Apply damping to velocity
            velocity.current.x -= velocity.current.x * dampingFactor * delta
            velocity.current.z -= velocity.current.z * dampingFactor * delta

            // Calculate movement direction
            direction.current.z = Number(moveState.current.forward) - Number(moveState.current.backward)
            direction.current.x = Number(moveState.current.right) - Number(moveState.current.left)
            direction.current.normalize()

            // Apply movement forces
            if (moveState.current.forward || moveState.current.backward) {
                velocity.current.z -= direction.current.z * movementSpeed * delta
            }
            if (moveState.current.left || moveState.current.right) {
                velocity.current.x -= direction.current.x * movementSpeed * delta
            }

            // Get camera's forward and right vectors (ignoring Y component for horizontal movement)
            const cameraDirection = new THREE.Vector3()
            camera.getWorldDirection(cameraDirection)
            cameraDirection.y = 0
            cameraDirection.normalize()

            const cameraRight = new THREE.Vector3()
            cameraRight.crossVectors(camera.up, cameraDirection).normalize()

            // Calculate final movement vector
            const moveVector = new THREE.Vector3()
            moveVector.addScaledVector(cameraDirection, -velocity.current.z)
            moveVector.addScaledVector(cameraRight, velocity.current.x)

            // Calculate new position
            const newX = camera.position.x + moveVector.x
            const newZ = camera.position.z + moveVector.z

            // Apply room boundary collision detection
            const halfWidth = roomSize.width / 2 - playerRadius
            const halfDepth = roomSize.depth / 2 - playerRadius

            // Clamp position within room bounds
            camera.position.x = Math.max(-halfWidth, Math.min(halfWidth, newX))
            camera.position.z = Math.max(-halfDepth, Math.min(halfDepth, newZ))

            // Keep camera at eye level (1.7m typical eye height)
            camera.position.y = 1.7
        }
    })

    const addFloatingRef = (mesh: THREE.Mesh | null, index: number) => {
        if (mesh) floatingRefs.current[index] = mesh
    }

    return (
        <>
            {/* First-person controls */}
            <PointerLockControls ref={controlsRef} />

            {/* Ambient light - dim */}
            <ambientLight intensity={0.1} color="#404060" />

            {/* Ceiling light */}
            <pointLight
                position={[0, roomSize.height / 2 - 0.5, 0]}
                intensity={5}
                color="#fffaf0"
                distance={15}
                decay={2}
            />

            {/* Lamp light (toggleable) */}
            <pointLight
                ref={lampLightRef}
                position={[-3, 1.5, -3]}
                intensity={lampOn ? 15 : 0}
                color="#ffcc77"
                distance={8}
                decay={2}
                castShadow
            />

            {/* ============ ROOM GEOMETRY ============ */}

            {/* Floor */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
                <planeGeometry args={[roomSize.width, roomSize.depth]} />
                <meshStandardMaterial color="#2a2a35" roughness={0.8} />
            </mesh>

            {/* Ceiling */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, roomSize.height, 0]}>
                <planeGeometry args={[roomSize.width, roomSize.depth]} />
                <meshStandardMaterial color="#1a1a25" roughness={0.9} />
            </mesh>

            {/* Back wall */}
            <mesh position={[0, roomSize.height / 2, -roomSize.depth / 2]}>
                <planeGeometry args={[roomSize.width, roomSize.height]} />
                <meshStandardMaterial color="#252530" roughness={0.85} />
            </mesh>

            {/* Front wall */}
            <mesh position={[0, roomSize.height / 2, roomSize.depth / 2]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[roomSize.width, roomSize.height]} />
                <meshStandardMaterial color="#252530" roughness={0.85} />
            </mesh>

            {/* Left wall */}
            <mesh position={[-roomSize.width / 2, roomSize.height / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[roomSize.depth, roomSize.height]} />
                <meshStandardMaterial color="#202028" roughness={0.85} />
            </mesh>

            {/* Right wall */}
            <mesh position={[roomSize.width / 2, roomSize.height / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[roomSize.depth, roomSize.height]} />
                <meshStandardMaterial color="#202028" roughness={0.85} />
            </mesh>

            {/* ============ INTERACTIVE OBJECTS ============ */}

            {/* Lamp (clickable - toggles light) */}
            <group ref={lampGroupRef} position={[-3, 0, -3]}>
                {/* Base */}
                <mesh name="lamp-base" position={[0, 0.2, 0]} castShadow>
                    <cylinderGeometry args={[0.3, 0.35, 0.4, 16]} />
                    <meshStandardMaterial color="#333" metalness={0.8} roughness={0.3} />
                </mesh>
                {/* Pole */}
                <mesh name="lamp-pole" position={[0, 0.8, 0]} castShadow>
                    <cylinderGeometry args={[0.05, 0.05, 1.2, 8]} />
                    <meshStandardMaterial color="#444" metalness={0.7} roughness={0.4} />
                </mesh>
                {/* Shade (clickable) */}
                <mesh ref={lampRef} name="lamp-shade" position={[0, 1.5, 0]} castShadow>
                    <coneGeometry args={[0.4, 0.5, 16, 1, true]} />
                    <meshStandardMaterial
                        color={lampOn ? '#ffeecc' : '#554422'}
                        emissive={lampOn ? '#ffcc88' : '#000000'}
                        emissiveIntensity={lampOn ? 0.5 : 0}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            </group>

            {/* Screen/Monitor (clickable - changes glow) */}
            <group position={[3, 1.5, -4]}>
                {/* Frame */}
                <mesh castShadow>
                    <boxGeometry args={[2, 1.2, 0.1]} />
                    <meshStandardMaterial color="#1a1a20" metalness={0.9} roughness={0.2} />
                </mesh>
                {/* Screen (clickable) */}
                <mesh ref={screenRef} name="screen" position={[0, 0, 0.06]}>
                    <planeGeometry args={[1.8, 1]} />
                    <meshStandardMaterial
                        color="#001122"
                        emissive="#00aaff"
                        emissiveIntensity={screenGlow}
                    />
                </mesh>
            </group>

            {/* Interactive cube (clickable - changes color and bounces) */}
            <mesh
                ref={cubeRef}
                name="interactive-cube"
                position={[0, 0.5, -2]}
                castShadow
            >
                <boxGeometry args={[0.8, 0.8, 0.8]} />
                <meshStandardMaterial color={cubeColor} roughness={0.4} metalness={0.2} />
            </mesh>

            {/* ============ FLOATING DECORATIVE OBJECTS ============ */}

            {/* Small floating sphere */}
            <mesh ref={(m) => addFloatingRef(m, 0)} position={[2, 2, 1]} castShadow>
                <sphereGeometry args={[0.2, 16, 16]} />
                <meshStandardMaterial color="#6b46c1" roughness={0.3} />
            </mesh>

            {/* Floating torus */}
            <mesh ref={(m) => addFloatingRef(m, 1)} position={[-2, 2.5, 2]} castShadow>
                <torusGeometry args={[0.25, 0.1, 16, 32]} />
                <meshStandardMaterial color="#d69e2e" metalness={0.6} roughness={0.3} />
            </mesh>

            {/* Floating icosahedron */}
            <mesh ref={(m) => addFloatingRef(m, 2)} position={[1, 3, -1]} castShadow>
                <icosahedronGeometry args={[0.15, 0]} />
                <meshStandardMaterial color="#e53e3e" roughness={0.5} />
            </mesh>

            {/* ============ UI HINT ============ */}
            {/* Crosshair would be rendered in HTML overlay */}
        </>
    )
}
