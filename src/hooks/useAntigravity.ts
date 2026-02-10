import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store/store'

/**
 * Antigravity hook - applies gentle upward drift to objects
 * 
 * Implementation: Simple Y-position update with sine oscillation
 * Why not physics engine: The requirement is "subtle, slow, calm" movement.
 * A full physics engine adds ~50KB and complexity for what is essentially
 * a damped Y-axis drift.
 * 
 * Performance: Uses a single useFrame callback per object.
 * For many objects, consider a centralized update system.
 */

interface AntigravityConfig {
    /** Base upward velocity in units/second. Default: 0.3 */
    velocity?: number
    /** Maximum Y displacement from base position. Default: 2 */
    maxDisplacement?: number
    /** Oscillation amplitude (sine wave). Default: 0.1 */
    oscillationAmplitude?: number
    /** Oscillation speed. Default: 1 */
    oscillationSpeed?: number
    /** How fast objects return when antigravity disabled. Default: 0.5 */
    returnSpeed?: number
}

interface AntigravityState {
    baseY: number
    currentOffset: number
    phase: number
    initialized: boolean
}

export function useAntigravity<T extends THREE.Object3D>(config: AntigravityConfig = {}) {
    const {
        velocity = 0.3,
        maxDisplacement = 2,
        oscillationAmplitude = 0.1,
        oscillationSpeed = 1,
        returnSpeed = 0.5,
    } = config

    const ref = useRef<T>(null)
    const state = useRef<AntigravityState>({
        baseY: 0,
        currentOffset: 0,
        phase: Math.random() * Math.PI * 2, // Random start phase for natural look
        initialized: false,
    })

    // Subscribe to just the enabled state to minimize re-renders
    const enabled = useStore((s) => s.antigravityEnabled)

    useFrame((_, delta) => {
        if (!ref.current) return

        const s = state.current

        // Initialize base position on first frame
        if (!s.initialized) {
            s.baseY = ref.current.position.y
            s.initialized = true
        }

        if (enabled) {
            // Increase offset up to max
            s.currentOffset = Math.min(s.currentOffset + velocity * delta, maxDisplacement)

            // Add sine oscillation for natural floating feel
            s.phase += delta * oscillationSpeed
            const oscillation = Math.sin(s.phase) * oscillationAmplitude

            ref.current.position.y = s.baseY + s.currentOffset + oscillation
        } else {
            // Smoothly return to base position
            if (s.currentOffset > 0) {
                s.currentOffset = Math.max(s.currentOffset - returnSpeed * delta, 0)
                ref.current.position.y = s.baseY + s.currentOffset
            }
        }
    })

    return ref
}

/**
 * Simplified antigravity for groups of objects
 * Returns a function to apply in useFrame rather than managing its own
 */
export function useAntigravityUpdate() {
    const enabled = useStore((s) => s.antigravityEnabled)

    // Use ref for the WeakMap so it persists across re-renders
    const statesRef = useRef(new WeakMap<THREE.Object3D, AntigravityState>())
    // Use ref for enabled to avoid stale closure
    const enabledRef = useRef(enabled)
    enabledRef.current = enabled

    const update = useMemo(() => {
        return (object: THREE.Object3D, delta: number, config: AntigravityConfig = {}) => {
            const {
                velocity = 0.3,
                maxDisplacement = 2,
                oscillationAmplitude = 0.1,
                oscillationSpeed = 1,
                returnSpeed = 0.5,
            } = config

            const states = statesRef.current
            let state = states.get(object)
            if (!state) {
                state = {
                    baseY: object.position.y,
                    currentOffset: 0,
                    phase: Math.random() * Math.PI * 2,
                    initialized: true,
                }
                states.set(object, state)
            }

            if (enabledRef.current) {
                state.currentOffset = Math.min(state.currentOffset + velocity * delta, maxDisplacement)
                state.phase += delta * oscillationSpeed
                const oscillation = Math.sin(state.phase) * oscillationAmplitude
                object.position.y = state.baseY + state.currentOffset + oscillation
            } else if (state.currentOffset > 0) {
                state.currentOffset = Math.max(state.currentOffset - returnSpeed * delta, 0)
                object.position.y = state.baseY + state.currentOffset
            }
        }
    }, []) // Empty deps - function is stable, uses refs for mutable values

    return { update, enabled }
}
