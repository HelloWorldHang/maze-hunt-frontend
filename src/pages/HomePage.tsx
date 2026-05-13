import { useNavigate } from 'react-router-dom'
import type { PlayerIdentity } from '../types/game'
import { startAIMatch } from '../services/api'
import './HomePage.css'

interface Props {
  identity: PlayerIdentity
}

const AVATAR_COLORS = [
  '#FF6B6B', '#4ECDC4', '#A29BFE', '#FDCB6E', '#FF8A5C',
  '#2ED573', '#5F27CD', '#54A0FF', '#FF6348', '#1DD1A1',
  '#F368E0', '#EE5A24', '#0984E3', '#00CEC9', '#6C5CE7',
  '#FDA7DF', '#55E6C1', '#FD79A8', '#E17055', '#00B894',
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

  const avatarColor = AVATAR_COLORS[(identity.avatarId - 1) % AVATAR_COLORS.length]

  return (
    <div className="page home-page">
      <div className="home-bg-decor">
        <div className="bg-blob blob-1"></div>
        <div className="bg-blob blob-2"></div>
        <div className="bg-blob blob-3"></div>
        <div className="bg-star star-1">&#9733;</div>
        <div className="bg-star star-2">&#9733;</div>
        <div className="bg-star star-3">&#9733;</div>
      </div>

      <div className="home-content">
        <div className="logo-section">
          <div className="game-logo">
            <span className="logo-maze">&#x2731;</span>
            <h1 className="game-title">迷宫猎杀</h1>
            <p className="game-subtitle">MazeHunt</p>
          </div>
        </div>

        <div className="player-card">
          <div className="avatar" style={{ background: avatarColor }}>
            <span className="avatar-face">
              {identity.nickname.charAt(0)}
            </span>
          </div>
          <span className="player-name">{identity.nickname}</span>
        </div>

        <div className="button-group">
          <button className="btn btn-primary btn-large" onClick={handleStartMatch}>
            <span className="btn-icon">&#9876;</span>
            开始匹配
          </button>
          <button className="btn btn-secondary btn-large" onClick={handleAIMatch}>
            <span className="btn-icon">&#129302;</span>
            单人模式
          </button>
        </div>

        <div className="game-tips">
          <p>在迷宫中猎杀对手！使用炸弹、射击、隐身来获取胜利</p>
        </div>
      </div>
    </div>
  )
}
