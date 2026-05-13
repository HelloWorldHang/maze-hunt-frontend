import { useNavigate } from 'react-router-dom'
import type { PlayerIdentity } from '../types/game'
import { startAIMatch } from '../services/api'
import './HomePage.css'

interface Props {
  identity: PlayerIdentity
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #00F5FF, #00C4CC)',
  'linear-gradient(135deg, #FF3366, #CC2952)',
  'linear-gradient(135deg, #A29BFE, #7B74E8)',
  'linear-gradient(135deg, #FFE66D, #F5D442)',
  'linear-gradient(135deg, #FF8A5C, #E87050)',
  'linear-gradient(135deg, #00F5A0, #00CC80)',
]

export default function HomePage({ identity }: Props) {
  const navigate = useNavigate()

  const handleStartMatch = () => {
    navigate('/matching')
  }

  const handleAIMatch = async () => {
    try {
      const result = await startAIMatch(identity.userId, identity.nickname, identity.avatarId)
      if (result.status === 'MATCHED' && result.roomId) {
        navigate('/game', { state: { roomId: result.roomId } })
      }
    } catch (e) {
      console.error('Failed to start AI match:', e)
    }
  }

  const avatarGradient = AVATAR_GRADIENTS[(identity.avatarId - 1) % AVATAR_GRADIENTS.length]

  return (
    <div className="page home-page">
      <div className="home-bg-decor">
        <div className="scan-line"></div>
        <div className="bg-line line-1"></div>
        <div className="bg-line line-2"></div>
        <div className="bg-dot dot-1"></div>
        <div className="bg-dot dot-2"></div>
        <div className="bg-dot dot-3"></div>
        <div className="bg-dot dot-4"></div>
      </div>

      <div className="home-content">
        <div className="logo-section">
          <div className="game-logo">
            <span className="logo-maze">&#9670;</span>
            <h1 className="game-title">迷宫猎杀</h1>
            <p className="game-subtitle">MAZEHUNT</p>
          </div>
        </div>

        <div className="player-card">
          <div className="avatar" style={{ background: avatarGradient }}>
            <span className="avatar-face">
              {identity.nickname.charAt(0)}
            </span>
          </div>
          <span className="player-name">{identity.nickname}</span>
        </div>

        <div className="button-group">
          <button className="btn btn-primary btn-large" onClick={handleStartMatch}>
            <span className="btn-icon">&#9654;</span>
            开始匹配
          </button>
          <button className="btn btn-secondary btn-large" onClick={handleAIMatch}>
            <span className="btn-icon">&#9651;</span>
            单人模式
          </button>
        </div>

        <div className="game-tips">
          在迷宫中猎杀对手 · 使用炸弹 · 射击 · 隐身来获取胜利
        </div>
      </div>

      <div className="home-decoration">
        <div className="deco-item"></div>
        <div className="deco-item"></div>
        <div className="deco-item"></div>
      </div>
    </div>
  )
}