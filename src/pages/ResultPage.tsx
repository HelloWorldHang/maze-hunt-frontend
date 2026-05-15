import { useNavigate } from 'react-router-dom'
import type { PlayerIdentity, GameState } from '../types/game'
import './ResultPage.css'

interface Props {
  identity: PlayerIdentity
  gameState: GameState | null
  onBackHome: () => void
}

export default function ResultPage({ identity, gameState, onBackHome }: Props) {
  const navigate = useNavigate()

  const isWinner = gameState?.winner === identity.userId
  const isDraw = gameState?.winReason === 'DRAW'

  const getResultText = () => {
    if (isDraw) return '平局'
    return isWinner ? '胜利' : '失败'
  }

  const getResultCode = () => {
    if (isDraw) return 'DRAW'
    return isWinner ? 'VICTORY' : 'DEFEAT'
  }

  const getReasonText = () => {
    switch (gameState?.winReason) {
      case 'BULLET': return isWinner ? '子弹命中敌人' : '被子弹击中'
      case 'BOMB': return isWinner ? '敌人踩到炸弹' : '踩到了炸弹'
      case 'DISCONNECT': return isWinner ? '对手断线' : '连接断开'
      case 'DRAW': return '同归于尽'
      default: return '战斗数据已归档'
    }
  }

  const handlePlayAgain = () => {
    navigate('/matching')
  }

  return (
    <div className={`page result-page ${isWinner ? 'win' : isDraw ? 'draw' : 'lose'}`}>
      <div className="result-content tactical-panel">
        <div className="result-header">
          <span className="tactical-label">COMBAT REPORT</span>
          <span className="result-code">{getResultCode()}</span>
        </div>

        <div className="result-emblem">{isDraw ? '◇' : isWinner ? '△' : '▽'}</div>
        <h1 className="result-text">{getResultText()}</h1>
        <p className="result-reason">{getReasonText()}</p>

        <div className="result-stats">
          <div>
            <span>OPERATOR</span>
            <strong>{identity.nickname}</strong>
          </div>
          <div>
            <span>ROOM</span>
            <strong>{gameState?.roomId?.slice(-6).toUpperCase() || '------'}</strong>
          </div>
          <div>
            <span>TICK</span>
            <strong>{gameState?.tick || 0}</strong>
          </div>
        </div>

        <div className="result-buttons">
          <button className="btn btn-primary btn-large" onClick={handlePlayAgain}>
            再来一局
          </button>
          <button className="btn btn-outline" onClick={onBackHome}>
            返回大厅
          </button>
        </div>
      </div>
    </div>
  )
}
