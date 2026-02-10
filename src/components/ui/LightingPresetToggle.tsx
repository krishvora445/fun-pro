import { useStore } from '../../store/store'
import './ui.css'

/**
 * Lighting Preset Toggle UI
 * Used in Glass Experiment scene
 */

export function LightingPresetToggle() {
    // IMPORTANT: Use individual selectors to avoid infinite re-render loops
    // in React 19 + Zustand 5 (object selectors create new refs every render)
    const preset = useStore((s) => s.lightingPreset)
    const setPreset = useStore((s) => s.setLightingPreset)

    return (
        <div className="ui-panel lighting-toggle">
            <span className="ui-label">Lighting</span>
            <div className="toggle-group">
                <button
                    className={`toggle-btn ${preset === 'warm' ? 'active' : ''}`}
                    onClick={() => setPreset('warm')}
                >
                    ☀️ Warm
                </button>
                <button
                    className={`toggle-btn ${preset === 'cool' ? 'active' : ''}`}
                    onClick={() => setPreset('cool')}
                >
                    ❄️ Cool
                </button>
                <button
                    className={`toggle-btn ${preset === 'dramatic' ? 'active' : ''}`}
                    onClick={() => setPreset('dramatic')}
                >
                    🌙 Dramatic
                </button>
            </div>
        </div>
    )
}
