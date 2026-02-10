import { useMemo } from 'react'
import * as THREE from 'three'
import { useStore } from '../store/store'

/**
 * Time-of-day hook
 * 
 * Calculates sun position, color temperature, and shadow intensity
 * based on a 0-24 hour virtual time.
 * 
 * Sun path: Simplified arc from East (6am) to West (18pm)
 * Below horizon before 6am and after 18pm
 */

interface TimeOfDayValues {
    /** Sun position in world space */
    sunPosition: THREE.Vector3
    /** Sun light color (warm at dawn/dusk, neutral at noon) */
    sunColor: THREE.Color
    /** Ambient color */
    ambientColor: THREE.Color
    /** Sun intensity (0 at night, 1 at noon) */
    sunIntensity: number
    /** Shadow opacity (0-1) */
    shadowStrength: number
    /** Sky color for background */
    skyColor: THREE.Color
    /** Is it currently night (sun below horizon) */
    isNight: boolean
    /** Current hour (0-24) */
    hour: number
}

// Color presets
const COLORS = {
    dawn: new THREE.Color('#ff7f50'),      // Coral
    noon: new THREE.Color('#fffaf0'),      // Warm white
    dusk: new THREE.Color('#ff6347'),      // Tomato
    night: new THREE.Color('#191970'),     // Midnight blue
    ambientDay: new THREE.Color('#87ceeb'), // Sky blue
    ambientNight: new THREE.Color('#1a1a2e'), // Dark blue
    skyDay: new THREE.Color('#87ceeb'),
    skyDawn: new THREE.Color('#ffa07a'),
    skyNight: new THREE.Color('#0a0a1a'),
}

export function useTimeOfDay(): TimeOfDayValues {
    const time = useStore((s) => s.currentTime)

    return useMemo(() => {
        // Sunrise at 6, sunset at 18
        const sunriseHour = 6
        const sunsetHour = 18

        const isNight = time < sunriseHour || time > sunsetHour

        // Sun arc calculation
        // Normalize time to 0-1 for the daylight period
        let sunProgress = 0
        if (!isNight) {
            sunProgress = (time - sunriseHour) / (sunsetHour - sunriseHour)
        }

        // Sun position: arc from East to West
        // X: -50 (East) to 50 (West)
        // Y: 0 (horizon) to 100 (noon) and back
        const sunX = THREE.MathUtils.lerp(-50, 50, sunProgress)
        const sunY = isNight ? -20 : Math.sin(sunProgress * Math.PI) * 100
        const sunZ = -30 // Behind the scene

        const sunPosition = new THREE.Vector3(sunX, sunY, sunZ)

        // Color temperature
        let sunColor: THREE.Color
        let skyColor: THREE.Color

        if (isNight) {
            sunColor = COLORS.night.clone()
            skyColor = COLORS.skyNight.clone()
        } else if (time < 8) {
            // Dawn transition (6-8)
            const t = (time - 6) / 2
            sunColor = COLORS.dawn.clone().lerp(COLORS.noon, t)
            skyColor = COLORS.skyDawn.clone().lerp(COLORS.skyDay, t)
        } else if (time > 16) {
            // Dusk transition (16-18)
            const t = (time - 16) / 2
            sunColor = COLORS.noon.clone().lerp(COLORS.dusk, t)
            skyColor = COLORS.skyDay.clone().lerp(COLORS.skyDawn, t)
        } else {
            // Midday (8-16)
            sunColor = COLORS.noon.clone()
            skyColor = COLORS.skyDay.clone()
        }

        // Ambient color
        const ambientColor = isNight
            ? COLORS.ambientNight.clone()
            : COLORS.ambientDay.clone().lerp(COLORS.ambientNight, isNight ? 1 : 0)

        // Sun intensity: peak at noon, 0 at night
        let sunIntensity = 0
        if (!isNight) {
            // Sine curve for smooth intensity
            sunIntensity = Math.sin(sunProgress * Math.PI)
        }

        // Shadow strength: strongest at noon, weak at dawn/dusk
        const shadowStrength = isNight ? 0 : Math.sin(sunProgress * Math.PI) * 0.8 + 0.2

        return {
            sunPosition,
            sunColor,
            ambientColor,
            sunIntensity,
            shadowStrength,
            skyColor,
            isNight,
            hour: time,
        }
    }, [time])
}

/**
 * Format time as HH:MM string
 */
export function formatTime(hour: number): string {
    const h = Math.floor(hour)
    const m = Math.floor((hour - h) * 60)
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}
