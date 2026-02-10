import { useStore } from '../../store/store'
import { formatTime } from '../../hooks/useTimeOfDay'
import './ui.css'

/**
 * Time Slider UI
 * Used in Time Scene to scrub virtual 24-hour time
 */

export function TimeSlider() {
    // IMPORTANT: Use individual selectors to prevent infinite loops
    // Object selectors create new references on every render
    const time = useStore((s) => s.currentTime)
    const setTime = useStore((s) => s.setCurrentTime)

    return (
        <div className="ui-panel time-slider">
            <span className="ui-label">Time of Day</span>
            <div className="slider-container">
                <input
                    type="range"
                    min="0"
                    max="24"
                    step="0.1"
                    value={time}
                    onChange={(e) => setTime(parseFloat(e.target.value))}
                    className="slider"
                />
                <span className="time-display">{formatTime(time)}</span>
            </div>
            <div className="time-markers">
                <span>🌅 Dawn</span>
                <span>☀️ Noon</span>
                <span>🌇 Dusk</span>
                <span>🌙 Night</span>
            </div>
        </div>
    )
}
