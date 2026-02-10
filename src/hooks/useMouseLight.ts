import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Mouse-following light hook
 * 
 * Converts 2D mouse position to 3D world coordinates on a virtual plane,
 * then smoothly interpolates the light position.
 * 
 * Performance: Uses pointer events (not mousemove) and lerp for 60fps smoothness
 */

interface MouseLightConfig {
    /** Z-depth of the virtual plane the light moves on. Default: 5 */
    planeZ?: number
    /** Y offset from the calculated position. Default: 2 */
    heightOffset?: number
    /** Lerp factor (0-1). Higher = faster. Default: 0.1 */
    smoothing?: number
    /** Clamp X range. Default: [-10, 10] */
    xRange?: [number, number]
    /** Clamp Y range. Default: [0, 10] */
    yRange?: [number, number]
}

export function useMouseLight(config: MouseLightConfig = {}) {
    const {
        planeZ = 5,
        heightOffset = 2,
        smoothing = 0.1,
        xRange = [-10, 10],
        yRange = [0, 10],
    } = config

    const lightRef = useRef<THREE.PointLight>(null)
    const { camera, size } = useThree()

    // Store mouse position and target in refs to avoid re-renders
    const mouse = useRef(new THREE.Vector2())
    const targetPosition = useRef(new THREE.Vector3(0, heightOffset, planeZ))
    const raycaster = useRef(new THREE.Raycaster())
    const plane = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), -planeZ))

    useEffect(() => {
        const handlePointerMove = (event: PointerEvent) => {
            // Normalize to -1 to 1
            mouse.current.x = (event.clientX / size.width) * 2 - 1
            mouse.current.y = -(event.clientY / size.height) * 2 + 1
        }

        window.addEventListener('pointermove', handlePointerMove)
        return () => window.removeEventListener('pointermove', handlePointerMove)
    }, [size])

    useFrame(() => {
        if (!lightRef.current) return

        // Cast ray from camera through mouse position
        raycaster.current.setFromCamera(mouse.current, camera)

        // Find intersection with virtual plane
        const intersection = new THREE.Vector3()
        raycaster.current.ray.intersectPlane(plane.current, intersection)

        if (intersection) {
            // Clamp to defined ranges
            targetPosition.current.x = THREE.MathUtils.clamp(intersection.x, xRange[0], xRange[1])
            targetPosition.current.y = THREE.MathUtils.clamp(intersection.y + heightOffset, yRange[0], yRange[1])
            targetPosition.current.z = planeZ
        }

        // Smooth interpolation
        lightRef.current.position.lerp(targetPosition.current, smoothing)
    })

    return lightRef
}
