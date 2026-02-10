import { create } from 'zustand'

/**
 * Global state store for the Antigravity website
 * 
 * Performance note: Zustand uses shallow comparison and only re-renders
 * components that subscribe to specific state slices. This is critical
 * for R3F where we want minimal React re-renders.
 */

interface AppState {
  // Antigravity system
  antigravityEnabled: boolean
  setAntigravityEnabled: (enabled: boolean) => void
  toggleAntigravity: () => void

  // Time system (0-24 hours)
  currentTime: number
  setCurrentTime: (time: number) => void

  // Material mode for Light Playground
  activeMaterial: 'matte' | 'metal' | 'glass'
  setActiveMaterial: (material: 'matte' | 'metal' | 'glass') => void

  // Lighting preset for Glass Experiment
  lightingPreset: 'warm' | 'cool' | 'dramatic'
  setLightingPreset: (preset: 'warm' | 'cool' | 'dramatic') => void

  // Device detection - set once on mount
  isMobile: boolean
  setIsMobile: (mobile: boolean) => void

  // Current active scene for optimized rendering
  activeScene: number
  setActiveScene: (scene: number) => void
}

export const useStore = create<AppState>((set) => ({
  // Antigravity defaults to off
  antigravityEnabled: false,
  setAntigravityEnabled: (enabled) => set({ antigravityEnabled: enabled }),
  toggleAntigravity: () => set((state) => ({ antigravityEnabled: !state.antigravityEnabled })),

  // Default to noon
  currentTime: 12,
  setCurrentTime: (time) => set({ currentTime: Math.max(0, Math.min(24, time)) }),

  // Default material
  activeMaterial: 'matte',
  setActiveMaterial: (material) => set({ activeMaterial: material }),

  // Default lighting
  lightingPreset: 'warm',
  setLightingPreset: (preset) => set({ lightingPreset: preset }),

  // Assume desktop until detected
  isMobile: false,
  setIsMobile: (mobile) => set({ isMobile: mobile }),

  // Start at first scene
  activeScene: 0,
  setActiveScene: (scene) => set({ activeScene: scene }),
}))

// IMPORTANT: Selector hooks that return objects cause infinite loops in React 19 + Zustand 5
// Do NOT use patterns like: useStore(s => ({ a: s.a, b: s.b }))
// Instead, call useStore multiple times with individual selectors:
//   const a = useStore(s => s.a)
//   const b = useStore(s => s.b)
// This ensures referential stability and prevents re-render loops.
