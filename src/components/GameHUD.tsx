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

  return (
    <>
      {/* 屏幕边缘危险提示 */}
      {hasDanger && (
        <div className={`screen-danger-overlay ${dangerType}`} />
      )}

      <div className="game-hud">
        <div className="hud-left">
          <div className={`hud-item bombs ${myPlayer.bombsLeft <= 1 ? 'low' : ''}`}>
            <span className="hud-icon">&#9679;</span>
            <span className="hud-value">{myPlayer.bombsLeft}</span>
          </div>
          <div className={`hud-item invisibility ${myPlayer.invisibilityLeft > 0 ? 'invisible' : ''} ${myPlayer.invisibilityLeft === 0 ? 'low' : ''}`}>
            <span className="hud-icon">&#9670;</span>
            <span className="hud-value">{myPlayer.invisibilityLeft}</span>
          </div>
        </div>

        <div className="hud-center">
          {tips?.enemyNear && (
            <div className="hud-warning enemy-near">
              &#9654; 敌人接近
            </div>
          )}
          {tips?.enemyBombNear && (
            <div className="hud-warning bomb-near">
              &#9888; 危险区域
            </div>
          )}
          {tips?.enemyDirection && (
            <div className="hud-direction">
              &#8594; {getDirectionText(tips.enemyDirection)}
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
    case 'UP': return '&#8593;'
    case 'DOWN': return '&#8595;'
    case 'LEFT': return '&#8592;'
    case 'RIGHT': return '&#8594;'
    default: return '?'
  }
}