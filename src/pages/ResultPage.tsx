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
    if (isDraw) return '平局！'
    return isWinner ? '胜利！' : '失败...'
  }

  const getResultEmoji = () => {
    if (isDraw) return '&#129309;'
    return isWinner ? '&#127942;' : '&#128557;'
  }

  const getReasonText = () => {
    switch (gameState?.winReason) {
      case 'BULLET': return isWinner ? '子弹命中敌人' : '被子弹击中'
      case 'BOMB': return isWinner ? '敌人踩到炸弹' : '踩到了炸弹'
      case 'DISCONNECT': return isWinner ? '对手断线' : '连接断开'
      case 'DRAW': return '同归于尽'
      default: return ''
    }
  }

  const handlePlayAgain = () => {
    navigate('/matching')
  }

  return (
    <div className={`page result-page ${isWinner ? 'win' : isDraw ? 'draw' : 'lose'}`}>
      {isWinner && (
        <div className="confetti-container">
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="confetti-piece"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 3}s`,
                backgroundColor: ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A29BFE', '#FF8A5C'][i % 5],
              }}
            />
          ))}
        </div>
      )}

      <div className="result-content">
        <div
          className="result-emoji"
          dangerouslySetInnerHTML={{ __html: getResultEmoji() }}
        />
        <h1 className="result-text">{getResultText()}</h1>
        <p className="result-reason">{getReasonText()}</p>

        <div className="result-buttons">
          <button className="btn btn-primary btn-large" onClick={handlePlayAgain}>
            再来一局
          </button>
          <button className="btn btn-outline" onClick={onBackHome}>
            返回首页
          </button>
        </div>
      </div>
    </div>
  )
}
