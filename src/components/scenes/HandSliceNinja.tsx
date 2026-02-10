import { useEffect, useRef, useState, useCallback } from 'react'

/**
 * Hand Slice Ninja - Webcam Game
 * 
 * Uses MediaPipe Hands to track hand movements.
 * Player slices fruits with their finger and avoids bombs.
 */

// Type declarations for MediaPipe
declare global {
    interface Window {
        Hands: any
        Camera: any
    }
}

// Game configuration
const FRUIT_TYPES = [
    { emoji: '🍎', color: '#ff4444', size: 40 },
    { emoji: '🍌', color: '#ffeb3b', size: 40 },
    { emoji: '🍉', color: '#4caf50', size: 45 },
    { emoji: '🍊', color: '#ff9800', size: 35 },
    { emoji: '🍍', color: '#cddc39', size: 45 },
    { emoji: '🥥', color: '#eee', size: 35 }
]
const BOMB_TYPE = { emoji: '💣', color: '#333', size: 45 }

interface Fruit {
    x: number
    y: number
    vx: number
    vy: number
    gravity: number
    rotation: number
    rotationSpeed: number
    emoji: string
    color: string
    size: number
    isBomb: boolean
    sliced: boolean
}

interface Particle {
    x: number
    y: number
    vx: number
    vy: number
    size: number
    color: string
    life: number
    decay: number
}

interface TrailPoint {
    x: number
    y: number
}

export function HandSliceNinja() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const videoRef = useRef<HTMLVideoElement>(null)
    const animationRef = useRef<number | null>(null)
    const handsRef = useRef<any>(null)
    const cameraRef = useRef<any>(null)

    const [gameState, setGameState] = useState<'loading' | 'menu' | 'playing' | 'gameover'>('loading')
    const [score, setScore] = useState(0)
    const [lives, setLives] = useState(3)
    const [statusMessage, setStatusMessage] = useState('Initializing Camera...')
    const [scriptsLoaded, setScriptsLoaded] = useState(false)

    // Game entities (using refs to avoid re-renders)
    const fruitsRef = useRef<Fruit[]>([])
    const particlesRef = useRef<Particle[]>([])
    const trailRef = useRef<TrailPoint[]>([])
    const handPosRef = useRef<{ x: number | null; y: number | null; detected: boolean }>({
        x: null,
        y: null,
        detected: false
    })
    const scoreRef = useRef(0)
    const livesRef = useRef(3)
    const gameStateRef = useRef<'loading' | 'menu' | 'playing' | 'gameover'>('loading')

    // Load MediaPipe scripts
    useEffect(() => {
        const loadScript = (src: string): Promise<void> => {
            return new Promise((resolve, reject) => {
                // Check if already loaded
                if (document.querySelector(`script[src="${src}"]`)) {
                    resolve()
                    return
                }
                const script = document.createElement('script')
                script.src = src
                script.crossOrigin = 'anonymous'
                script.onload = () => resolve()
                script.onerror = () => reject(new Error(`Failed to load ${src}`))
                document.head.appendChild(script)
            })
        }

        const loadAllScripts = async () => {
            try {
                await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js')
                await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js')
                await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js')
                setScriptsLoaded(true)
            } catch (err) {
                console.error('Failed to load MediaPipe scripts:', err)
                setStatusMessage('Failed to load required libraries')
            }
        }

        loadAllScripts()
    }, [])

    // Initialize MediaPipe when scripts are loaded
    useEffect(() => {
        if (!scriptsLoaded || !videoRef.current) return

        const initMediaPipe = async () => {
            try {
                // Create Hands instance
                const hands = new window.Hands({
                    locateFile: (file: string) => {
                        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
                    }
                })

                hands.setOptions({
                    maxNumHands: 1,
                    modelComplexity: 1,
                    minDetectionConfidence: 0.5,
                    minTrackingConfidence: 0.5
                })

                hands.onResults((results: any) => {
                    // Update loading state on first result
                    if (gameStateRef.current === 'loading') {
                        setGameState('menu')
                        gameStateRef.current = 'menu'
                        setStatusMessage('Camera Active - Ready to Play')
                    }

                    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
                        handPosRef.current.detected = true
                        const landmarks = results.multiHandLandmarks[0]
                        const canvas = canvasRef.current
                        if (canvas) {
                            // Landmark 8 is the Index Finger Tip
                            // Video is mirrored, so invert X
                            const rawX = (1 - landmarks[8].x) * canvas.width
                            const rawY = landmarks[8].y * canvas.height
                            handPosRef.current.x = rawX
                            handPosRef.current.y = rawY

                            // Add to trail
                            trailRef.current.push({ x: rawX, y: rawY })
                            if (trailRef.current.length > 10) trailRef.current.shift()
                        }
                    } else {
                        handPosRef.current.detected = false
                        handPosRef.current.x = null
                        handPosRef.current.y = null
                        trailRef.current = []
                    }
                })

                handsRef.current = hands
                setStatusMessage('AI Model Loaded. Starting camera...')

                // Create Camera
                const camera = new window.Camera(videoRef.current, {
                    onFrame: async () => {
                        if (handsRef.current && videoRef.current) {
                            await handsRef.current.send({ image: videoRef.current })
                        }
                    },
                    width: 640,
                    height: 480
                })

                cameraRef.current = camera
                await camera.start()
                setStatusMessage('AI Model Loaded. Waiting for hand...')
            } catch (err: any) {
                console.error('MediaPipe init error:', err)
                setStatusMessage('Error accessing webcam: ' + err.message)
            }
        }

        initMediaPipe()

        return () => {
            if (cameraRef.current) {
                cameraRef.current.stop()
            }
        }
    }, [scriptsLoaded])

    // Resize canvas
    useEffect(() => {
        const handleResize = () => {
            const canvas = canvasRef.current
            if (canvas) {
                canvas.width = window.innerWidth
                canvas.height = window.innerHeight
            }
        }

        handleResize()
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    // Create fruit
    const createFruit = useCallback((isBomb: boolean): Fruit => {
        const canvas = canvasRef.current!
        const type = isBomb ? BOMB_TYPE : FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)]
        const x = Math.random() * (canvas.width - 100) + 50
        const direction = x > canvas.width / 2 ? -1 : 1

        return {
            x,
            y: canvas.height + type.size,
            vx: (Math.random() * 2 + 2) * direction,
            vy: -(Math.random() * 5 + 12),
            gravity: 0.2,
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * 0.2,
            emoji: type.emoji,
            color: type.color,
            size: type.size,
            isBomb,
            sliced: false
        }
    }, [])

    // Create explosion particles
    const createExplosion = useCallback((x: number, y: number, color: string) => {
        for (let i = 0; i < 15; i++) {
            particlesRef.current.push({
                x,
                y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                size: Math.random() * 5 + 2,
                color,
                life: 1.0,
                decay: Math.random() * 0.02 + 0.02
            })
        }
    }, [])

    // Game loop
    useEffect(() => {
        if (gameState !== 'playing' || !canvasRef.current) return

        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')!

        const gameLoop = () => {
            if (gameStateRef.current !== 'playing') return

            ctx.clearRect(0, 0, canvas.width, canvas.height)

            // Spawn fruits
            const spawnChance = Math.min(0.05, 0.02 + scoreRef.current * 0.0005)
            if (Math.random() < spawnChance) {
                const isBomb = Math.random() < 0.15
                fruitsRef.current.push(createFruit(isBomb))
            }

            // Update & draw fruits
            for (let i = fruitsRef.current.length - 1; i >= 0; i--) {
                const f = fruitsRef.current[i]

                // Update
                f.x += f.vx
                f.y += f.vy
                f.vy += f.gravity
                f.rotation += f.rotationSpeed

                // Draw
                ctx.save()
                ctx.translate(f.x, f.y)
                ctx.rotate(f.rotation)
                ctx.font = `${f.size * 2}px Arial`
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                ctx.fillText(f.emoji, 0, 10)
                ctx.restore()

                // Check bounds
                if (f.y > canvas.height + 100) {
                    if (!f.isBomb && !f.sliced) {
                        livesRef.current--
                        setLives(livesRef.current)
                        if (livesRef.current <= 0) {
                            gameStateRef.current = 'gameover'
                            setGameState('gameover')
                        }
                    }
                    fruitsRef.current.splice(i, 1)
                } else if (f.sliced) {
                    fruitsRef.current.splice(i, 1)
                }
            }

            // Update & draw particles
            for (let i = particlesRef.current.length - 1; i >= 0; i--) {
                const p = particlesRef.current[i]

                // Update
                p.x += p.vx
                p.y += p.vy
                p.vy += 0.2
                p.life -= p.decay

                // Draw
                ctx.save()
                ctx.globalAlpha = p.life
                ctx.fillStyle = p.color
                ctx.beginPath()
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
                ctx.fill()
                ctx.restore()

                if (p.life <= 0) particlesRef.current.splice(i, 1)
            }

            // Draw trail
            const trail = trailRef.current
            if (trail.length >= 2) {
                ctx.save()
                ctx.lineCap = 'round'
                ctx.lineJoin = 'round'
                ctx.shadowBlur = 10
                ctx.shadowColor = 'white'
                ctx.strokeStyle = 'white'
                ctx.lineWidth = 8

                ctx.beginPath()
                ctx.moveTo(trail[0].x, trail[0].y)
                for (let i = 1; i < trail.length; i++) {
                    const p0 = trail[i - 1]
                    const p1 = trail[i]
                    const midX = (p0.x + p1.x) / 2
                    const midY = (p0.y + p1.y) / 2
                    ctx.quadraticCurveTo(p0.x, p0.y, midX, midY)
                }
                ctx.stroke()
                ctx.restore()
            }

            // Check collisions
            if (handPosRef.current.detected && handPosRef.current.x !== null) {
                const hx = handPosRef.current.x
                const hy = handPosRef.current.y!

                for (const fruit of fruitsRef.current) {
                    if (fruit.sliced) continue

                    const dist = Math.hypot(hx - fruit.x, hy - fruit.y)
                    if (dist < fruit.size + 20) {
                        fruit.sliced = true

                        if (fruit.isBomb) {
                            createExplosion(fruit.x, fruit.y, '#ffffff')
                            gameStateRef.current = 'gameover'
                            setGameState('gameover')
                        } else {
                            scoreRef.current++
                            setScore(scoreRef.current)
                            createExplosion(fruit.x, fruit.y, fruit.color)
                        }
                    }
                }
            }

            animationRef.current = requestAnimationFrame(gameLoop)
        }

        gameLoop()

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
            }
        }
    }, [gameState, createFruit, createExplosion])

    // Start game
    const startGame = useCallback(() => {
        setScore(0)
        scoreRef.current = 0
        setLives(3)
        livesRef.current = 3
        fruitsRef.current = []
        particlesRef.current = []
        trailRef.current = []

        setGameState('playing')
        gameStateRef.current = 'playing'
    }, [])

    // Generate hearts for lives display
    const renderHearts = () => {
        return '❤️'.repeat(lives)
    }

    return (
        <div className="hand-slice-ninja">
            {/* Hidden video for webcam */}
            <video
                ref={videoRef}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    opacity: 0,
                    pointerEvents: 'none',
                    width: 0,
                    height: 0
                }}
            />

            {/* Game canvas */}
            <canvas
                ref={canvasRef}
                style={{
                    display: 'block',
                    width: '100vw',
                    height: '100vh',
                    cursor: 'none',
                    background: '#1a1a1a'
                }}
            />

            {/* HUD */}
            {gameState === 'playing' && (
                <div className="hsn-hud">
                    <div className="hsn-score">
                        Score: <span>{score}</span>
                    </div>
                    <div className="hsn-lives">
                        Lives: <span>{renderHearts()}</span>
                    </div>
                </div>
            )}

            {/* Start Screen */}
            {(gameState === 'loading' || gameState === 'menu') && (
                <div className="hsn-menu">
                    <h1 className="hsn-title">Hand Slice Ninja</h1>

                    {gameState === 'loading' && (
                        <>
                            <div className="hsn-loader" />
                            <p className="hsn-loading-text">Loading AI Model... Please wait.</p>
                        </>
                    )}

                    {gameState === 'menu' && (
                        <>
                            <p className="hsn-instructions">
                                Raise your hand in front of the camera.
                                <br />
                                Use your index finger to slice fruits.
                                <br />
                                Avoid the Bombs 💣!
                            </p>
                            <button className="hsn-btn" onClick={startGame}>
                                Start Game
                            </button>
                        </>
                    )}

                    <div className="hsn-status">{statusMessage}</div>
                </div>
            )}

            {/* Game Over Screen */}
            {gameState === 'gameover' && (
                <div className="hsn-menu">
                    <h1 className="hsn-title">Game Over</h1>
                    <p className="hsn-final-score">
                        Your Score: <span>{score}</span>
                    </p>
                    <button className="hsn-btn" onClick={startGame}>
                        Play Again
                    </button>
                </div>
            )}

            <style>{`
        .hand-slice-ninja {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: white;
          user-select: none;
        }

        .hsn-hud {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          display: flex;
          justify-content: space-between;
          padding: 20px;
          font-size: 2rem;
          font-weight: bold;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
          pointer-events: none;
          box-sizing: border-box;
        }

        .hsn-score span {
          color: #ffcc00;
        }

        .hsn-lives span {
          color: #ff4444;
        }

        .hsn-menu {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(5px);
          z-index: 10;
        }

        .hsn-title {
          font-size: 4rem;
          margin-bottom: 20px;
          background: linear-gradient(45deg, #ff9900, #ff0000);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-transform: uppercase;
          letter-spacing: 5px;
        }

        .hsn-instructions {
          font-size: 1.2rem;
          margin-bottom: 30px;
          color: #ddd;
          max-width: 600px;
          text-align: center;
          line-height: 1.8;
        }

        .hsn-btn {
          background: linear-gradient(to bottom, #ffcc00, #ff9900);
          border: none;
          padding: 15px 40px;
          font-size: 1.5rem;
          font-weight: bold;
          color: #1a1a1a;
          border-radius: 50px;
          cursor: pointer;
          box-shadow: 0 5px 15px rgba(255, 165, 0, 0.4);
          transition: transform 0.1s, box-shadow 0.1s;
          text-transform: uppercase;
        }

        .hsn-btn:hover {
          transform: scale(1.05);
          box-shadow: 0 8px 20px rgba(255, 165, 0, 0.6);
        }

        .hsn-btn:active {
          transform: scale(0.95);
        }

        .hsn-loader {
          border: 8px solid rgba(255, 255, 255, 0.1);
          border-top: 8px solid #ffcc00;
          border-radius: 50%;
          width: 60px;
          height: 60px;
          animation: hsn-spin 1s linear infinite;
          margin-bottom: 20px;
        }

        @keyframes hsn-spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        .hsn-loading-text {
          font-size: 1.2rem;
          color: #ddd;
          margin-bottom: 20px;
        }

        .hsn-status {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(255, 255, 255, 0.1);
          padding: 10px 20px;
          border-radius: 20px;
          font-size: 0.9rem;
        }

        .hsn-final-score {
          font-size: 1.5rem;
          margin-bottom: 30px;
        }

        .hsn-final-score span {
          color: #ffcc00;
          font-weight: bold;
        }
      `}</style>
        </div>
    )
}
