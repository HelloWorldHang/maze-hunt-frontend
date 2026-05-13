import { useCallback, useRef } from 'react'
import './VirtualControls.css'

interface Props {
  onAction: (action: string, direction?: string) => void
  disabled: boolean
}

export default function VirtualControls({ onAction, disabled }: Props) {
  const moveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const startMoveRepeat = useCallback((direction: string) => {
    if (disabled) return
    onAction('MOVE', direction)
    moveIntervalRef.current = setInterval(() => {
      onAction('MOVE', direction)
    }, 180) // Match server move cooldown
  }, [onAction, disabled])

  const stopMoveRepeat = useCallback(() => {
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current)
      moveIntervalRef.current = null
    }
  }, [])

  const handleDirDown = (direction: string) => (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault()
    startMoveRepeat(direction)
  }

  const handleDirUp = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault()
    stopMoveRepeat()
  }

  return (
    <div className="virtual-controls">
      <div className="dpad-area">
        <div className="dpad">
          <button
            className="dpad-btn dpad-up"
            onTouchStart={handleDirDown('UP')}
            onTouchEnd={handleDirUp}
            onMouseDown={handleDirDown('UP')}
            onMouseUp={handleDirUp}
            onMouseLeave={handleDirUp}
            disabled={disabled}
          >
            <span className="dpad-arrow">&#9650;</span>
          </button>
          <button
            className="dpad-btn dpad-left"
            onTouchStart={handleDirDown('LEFT')}
            onTouchEnd={handleDirUp}
            onMouseDown={handleDirDown('LEFT')}
            onMouseUp={handleDirUp}
            onMouseLeave={handleDirUp}
            disabled={disabled}
          >
            <span className="dpad-arrow">&#9664;</span>
          </button>
          <div className="dpad-center"></div>
          <button
            className="dpad-btn dpad-right"
            onTouchStart={handleDirDown('RIGHT')}
            onTouchEnd={handleDirUp}
            onMouseDown={handleDirDown('RIGHT')}
            onMouseUp={handleDirUp}
            onMouseLeave={handleDirUp}
            disabled={disabled}
          >
            <span className="dpad-arrow">&#9654;</span>
          </button>
          <button
            className="dpad-btn dpad-down"
            onTouchStart={handleDirDown('DOWN')}
            onTouchEnd={handleDirUp}
            onMouseDown={handleDirDown('DOWN')}
            onMouseUp={handleDirUp}
            onMouseLeave={handleDirUp}
            disabled={disabled}
          >
            <span className="dpad-arrow">&#9660;</span>
          </button>
        </div>
      </div>

      <div className="action-area">
        <button
          className="action-btn shoot-btn"
          onTouchStart={(e) => { e.preventDefault(); onAction('SHOOT') }}
          onClick={() => onAction('SHOOT')}
          disabled={disabled}
        >
          <span className="action-icon">&#128167;</span>
          <span className="action-label">射击</span>
        </button>
        <button
          className="action-btn bomb-btn"
          onTouchStart={(e) => { e.preventDefault(); onAction('PLACE_BOMB') }}
          onClick={() => onAction('PLACE_BOMB')}
          disabled={disabled}
        >
          <span className="action-icon">&#128163;</span>
          <span className="action-label">炸弹</span>
        </button>
        <button
          className="action-btn invis-btn"
          onTouchStart={(e) => { e.preventDefault(); onAction('USE_INVISIBILITY') }}
          onClick={() => onAction('USE_INVISIBILITY')}
          disabled={disabled}
        >
          <span className="action-icon">&#128123;</span>
          <span className="action-label">隐身</span>
        </button>
        <button
          className="action-btn reveal-btn"
          onTouchStart={(e) => { e.preventDefault(); onAction('SELF_REVEAL') }}
          onClick={() => onAction('SELF_REVEAL')}
          disabled={disabled}
        >
          <span className="action-icon">&#128065;</span>
          <span className="action-label">暴露</span>
        </button>
      </div>
    </div>
  )
}
