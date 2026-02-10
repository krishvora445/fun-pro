import { useStore } from '../../store/store'
import './ui.css'

/**
 * Material Toggle UI
 * Used in Light Playground scene
 */

export function MaterialToggle() {
    // IMPORTANT: Use individual selectors to avoid infinite re-render loops
    // in React 19 + Zustand 5 (object selectors create new refs every render)
    const material = useStore((s) => s.activeMaterial)
    const setMaterial = useStore((s) => s.setActiveMaterial)

    return (
        <div className="ui-panel material-toggle">
            <span className="ui-label">Material</span>
            <div className="toggle-group">
                <button
                    className={`toggle-btn ${material === 'matte' ? 'active' : ''}`}
                    onClick={() => setMaterial('matte')}
                >
                    Matte
                </button>
                <button
                    className={`toggle-btn ${material === 'metal' ? 'active' : ''}`}
                    onClick={() => setMaterial('metal')}
                >
                    Metal
                </button>
                <button
                    className={`toggle-btn ${material === 'glass' ? 'active' : ''}`}
                    onClick={() => setMaterial('glass')}
                >
                    Glass
                </button>
            </div>
        </div>
    )
}
