import './ui.css'

interface NavigationProps {
    activeScene: number
    onSceneChange: (scene: number) => void
}

const SCENES = [
    { id: 0, name: 'Hero', icon: '🏠' },
    { id: 1, name: 'Light Play', icon: '💡' },
    { id: 2, name: 'Glass', icon: '💎' },
    { id: 3, name: 'Room', icon: '🚪' },
    { id: 4, name: 'Time', icon: '⏰' },
    { id: 5, name: 'Slice Ninja', icon: '🥷' },
]

/**
 * Navigation component
 * Allows switching between scenes
 */

export function Navigation({ activeScene, onSceneChange }: NavigationProps) {
    return (
        <nav className="navigation">
            {SCENES.map((scene) => (
                <button
                    key={scene.id}
                    className={`nav-btn ${activeScene === scene.id ? 'active' : ''}`}
                    onClick={() => onSceneChange(scene.id)}
                >
                    <span className="nav-icon">{scene.icon}</span>
                    <span className="nav-text">{scene.name}</span>
                </button>
            ))}
        </nav>
    )
}
