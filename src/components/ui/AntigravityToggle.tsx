import { useStore } from '../../store/store'
import './ui.css'

/**
 * Antigravity Toggle UI
 * Global toggle that affects all scenes
 */

export function AntigravityToggle() {
    // Use separate selectors to avoid creating new objects (which causes infinite loops)
    const enabled = useStore((s) => s.antigravityEnabled)
    const toggle = useStore((s) => s.toggleAntigravity)

    return (
        <button
            className={`antigravity-toggle ${enabled ? 'active' : ''}`}
            onClick={toggle}
            title={enabled ? 'Disable Antigravity' : 'Enable Antigravity'}
        >
            <span className="toggle-icon">{enabled ? '🪐' : '🌍'}</span>
            <span className="toggle-text">
                {enabled ? 'Antigravity ON' : 'Antigravity OFF'}
            </span>
        </button>
    )
}
