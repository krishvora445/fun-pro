import { useState, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Preload, PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'

// Scenes
import { HeroScene } from './components/scenes/HeroScene'
import { LightPlayground } from './components/scenes/LightPlayground'
import { GlassExperiment } from './components/scenes/GlassExperiment'
import { FirstPersonRoom } from './components/scenes/FirstPersonRoom'
import { TimeScene } from './components/scenes/TimeScene'
import { HandSliceNinja } from './components/scenes/HandSliceNinja'

// UI
import { Navigation } from './components/ui/Navigation'
import { MaterialToggle } from './components/ui/MaterialToggle'
import { LightingPresetToggle } from './components/ui/LightingPresetToggle'
import { TimeSlider } from './components/ui/TimeSlider'
import { AntigravityToggle } from './components/ui/AntigravityToggle'

import { useStore } from './store/store'
import './index.css'

/**
 * Main App Component
 * 
 * Architecture:
 * - Single Canvas instance for all scenes (avoids WebGL context limits)
 * - Scenes conditionally rendered based on activeScene
 * - PerformanceMonitor adjusts quality dynamically
 * - Bloom effect applied sparingly
 */

// Loading fallback
function Loader() {
  return (
    <mesh>
      <sphereGeometry args={[0.5, 16, 16]} />
      <meshBasicMaterial color="#333" wireframe />
    </mesh>
  )
}

export default function App() {
  const [activeScene, setActiveScene] = useState(0)
  const [dpr, setDpr] = useState(1.5)
  const [isPointerLocked, setIsPointerLocked] = useState(false)
  const setIsMobile = useStore((s) => s.setIsMobile)

  // Detect mobile on mount
  useEffect(() => {
    const checkMobile = () => {
      const isMobile = window.innerWidth < 768 || 'ontouchstart' in window
      setIsMobile(isMobile)
      // Lower DPR on mobile for performance
      setDpr(isMobile ? 1 : 1.5)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [setIsMobile])

  // Track pointer lock state for room scene
  useEffect(() => {
    const onPointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement !== null)
    }

    document.addEventListener('pointerlockchange', onPointerLockChange)
    return () => document.removeEventListener('pointerlockchange', onPointerLockChange)
  }, [])

  const isMobile = useStore((s) => s.isMobile)

  // Scene-specific UI
  const renderSceneUI = () => {
    switch (activeScene) {
      case 1:
        return <MaterialToggle />
      case 2:
        return <LightingPresetToggle />
      case 4:
        return <TimeSlider />
      default:
        return null
    }
  }

  // Scene-specific camera config
  const getCameraConfig = () => {
    switch (activeScene) {
      case 0: // Hero
        return { position: [0, 0, 6] as [number, number, number], fov: 50 }
      case 1: // Light Playground
        return { position: [0, 4, 8] as [number, number, number], fov: 55 }
      case 2: // Glass
        return { position: [0, 0, 5] as [number, number, number], fov: 45 }
      case 3: // Room
        return { position: [0, 2, 0] as [number, number, number], fov: 75 }
      case 4: // Time
        return { position: [0, 5, 15] as [number, number, number], fov: 60 }
      default:
        return { position: [0, 0, 5] as [number, number, number], fov: 50 }
    }
  }

  const cameraConfig = getCameraConfig()

  // Hand Slice Ninja is a special scene with its own canvas
  if (activeScene === 5) {
    return (
      <>
        <Navigation activeScene={activeScene} onSceneChange={setActiveScene} />
        <HandSliceNinja />
      </>
    )
  }

  return (
    <>
      {/* Navigation */}
      <Navigation activeScene={activeScene} onSceneChange={setActiveScene} />

      {/* Scene-specific UI */}
      <div className="scene-ui">
        {renderSceneUI()}
      </div>

      {/* Global antigravity toggle */}
      <AntigravityToggle />

      {/* Crosshair for first-person mode */}
      {activeScene === 3 && <div className="crosshair" />}

      {/* Room instructions overlay - only show when not in pointer lock */}
      {activeScene === 3 && !isPointerLocked && (
        <div className="room-instructions">
          <h3>🏠 First-Person Room</h3>
          <p>Click anywhere to enter look mode</p>
          <p>Use <strong>WASD</strong> keys to move around</p>
          <p>Move your mouse to look around</p>
          <p>Click on objects (lamp, screen, cube) to interact</p>
          <p>Press <strong>ESC</strong> to exit look mode</p>
          <div className="click-hint">Click to Start</div>
        </div>
      )}

      {/* Main Canvas */}
      <Canvas
        dpr={dpr}
        camera={cameraConfig}
        gl={{
          antialias: !isMobile, // Disable AA on mobile
          powerPreference: 'high-performance',
          stencil: false, // Not needed, saves memory
        }}
        shadows={!isMobile} // Disable shadows on mobile
        style={{ background: '#0a0a0f' }}
      >
        {/* Performance monitoring - adjusts DPR dynamically */}
        <PerformanceMonitor
          onIncline={() => setDpr(Math.min(2, dpr + 0.1))}
          onDecline={() => setDpr(Math.max(0.75, dpr - 0.1))}
        >
          <Suspense fallback={<Loader />}>
            {/* Render active scene only */}
            {activeScene === 0 && <HeroScene />}
            {activeScene === 1 && <LightPlayground />}
            {activeScene === 2 && <GlassExperiment />}
            {activeScene === 3 && <FirstPersonRoom />}
            {activeScene === 4 && <TimeScene />}

            {/* OrbitControls for non-room scenes */}
            {activeScene !== 3 && (
              <OrbitControls
                enablePan={false}
                enableZoom={true}
                minDistance={2}
                maxDistance={20}
                maxPolarAngle={Math.PI / 1.8}
              />
            )}

            {/* Postprocessing - only on desktop */}
            {!isMobile && (
              <EffectComposer>
                <Bloom
                  intensity={0.3}
                  luminanceThreshold={0.9}
                  luminanceSmoothing={0.9}
                  mipmapBlur
                />
              </EffectComposer>
            )}

            {/* Preload assets */}
            <Preload all />
          </Suspense>
        </PerformanceMonitor>
      </Canvas>
    </>
  )
}
