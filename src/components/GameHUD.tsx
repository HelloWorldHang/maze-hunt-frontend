import type { GameState } from '../types/game'
import './GameHUD.css'

interface Props {
  gameState: GameState
}

export default function GameHUD({ gameState }: Props) {
  const { myPlayer, tips } = gameState

  if (!myPlayer) return null

  return (
    <div className="game-hud">
      <div className="hud-left">
        <div className="hud-item bombs">
          <span className="hud-icon">&#128163;</span>
          <span className="hud-value">{myPlayer.bombsLeft}</span>
        </div>
        <div className="hud-item invisibility">
          <span className="hud-icon">&#128123;</span>
          <span className="hud-value">{myPlayer.invisibilityLeft}</span>
        </div>
      </div>

      <div className="hud-center">
        {tips?.enemyNear && (
          <div className="hud-warning enemy-near">
            &#9888; 敌人接近!
          </div>
        )}
        {tips?.enemyBombNear && (
          <div className="hud-warning bomb-near">
            &#9888; 附近有危险!
          </div>
        )}
        {tips?.enemyDirection && (
          <div className="hud-direction">
            &#10132; 敌人在 {getDirectionText(tips.enemyDirection)}
          </div>
        )}
      </div>

      <div className="hud-right">
        <div className="hud-item direction-indicator">
          <span className="hud-direction-arrow">
            {getArrow(myPlayer.direction)}
          </span>
        </div>
      </div>
    </div>
  )
}

function getDirectionText(dir: string): string {
  switch (dir) {
    case 'UP': return '上方'
    case 'DOWN': return '下方'
    case 'LEFT': return '左方'
    case 'RIGHT': return '右方'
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
