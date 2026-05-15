import type { GameState } from '../types/game'
import './GameHUD.css'

interface Props {
  gameState: GameState
}

export default function GameHUD({ gameState }: Props) {
  const { myPlayer, tips } = gameState

  if (!myPlayer) return null

  const hasDanger = tips?.enemyNear || tips?.enemyBombNear
  const dangerType = tips?.enemyBombNear ? 'bomb-near' : tips?.enemyNear ? 'enemy-near' : ''
  const threatText = tips?.enemyBombNear ? '危险区域' : tips?.enemyNear ? '敌人接近' : '信号稳定'

  return (
    <>
      {hasDanger && <div className={`screen-danger-overlay ${dangerType}`} />}

      <div className="game-hud">
        <div className="hud-left hud-cluster">
          <div className={`hud-item bombs ${myPlayer.bombsLeft <= 1 ? 'low' : ''}`}>
            <span className="hud-label">BOMB</span>
            <span className="hud-icon">●</span>
            <span className="hud-value">{myPlayer.bombsLeft}</span>
          </div>
          <div className={`hud-item invisibility ${myPlayer.invisibilityLeft > 0 ? 'invisible' : ''} ${myPlayer.invisibilityLeft === 0 ? 'low' : ''}`}>
            <span className="hud-label">STEALTH</span>
            <span className="hud-icon">◆</span>
            <span className="hud-value">{myPlayer.invisibilityLeft}</span>
          </div>
        </div>

        <div className="hud-center">
          <div className={`threat-panel ${dangerType || 'stable'}`}>
            <span className="threat-label">THREAT</span>
            <strong>{threatText}</strong>
          </div>
          {tips?.enemyDirection && (
            <div className="hud-direction">
              <span>TRACE</span>
              {getDirectionText(tips.enemyDirection)}
            </div>
          )}
        </div>

        <div className="hud-right hud-cluster">
          <div className="hud-item direction-indicator">
            <span className="hud-label">FACING</span>
            <span className="hud-direction-arrow">{getArrow(myPlayer.direction)}</span>
          </div>
        </div>
      </div>
    </>
  )
}

function getDirectionText(dir: string): string {
  switch (dir) {
    case 'UP': return '上方'
    case 'DOWN': return '下方'
    case 'LEFT': return '左侧'
    case 'RIGHT': return '右侧'
    default: return dir
  }
}

function getArrow(dir: string): string {
  switch (dir) {
    case 'UP': return '↑'
    case 'DOWN': return '↓'
    case 'LEFT': return '←'
    case 'RIGHT': return '→'
    default: return '?'
  }
}
