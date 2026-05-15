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

const BRIEFING_ITEMS = [
  { label: 'WEAPON', value: '定向射击', tone: 'cyan' },
  { label: 'TRAP', value: '近域炸弹', tone: 'gold' },
  { label: 'STEALTH', value: '短时隐身', tone: 'violet' },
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
  const shortId = identity.userId.slice(-6).toUpperCase()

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

      <main className="home-shell">
        <section className="hero-panel tactical-panel">
          <div className="hero-kicker">TACTICAL MAZE ARENA</div>
          <div className="game-logo">
            <span className="logo-mark">◇</span>
            <div>
              <h1 className="game-title">迷宫猎杀</h1>
              <p className="game-subtitle">MAZEHUNT</p>
            </div>
          </div>
          <p className="hero-copy">
            在黑域迷宫中锁定敌方信号，利用视野、陷阱和短时隐身完成一次干净猎杀。
          </p>

          <div className="briefing-grid">
            {BRIEFING_ITEMS.map(item => (
              <div className={`briefing-card ${item.tone}`} key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </section>

        <aside className="launch-panel tactical-panel">
          <div className="panel-header">
            <span className="tactical-label">OPERATOR</span>
            <span className="online-pill">ONLINE</span>
          </div>

          <div className="player-card">
            <div className="avatar" style={{ background: avatarGradient }}>
              <span className="avatar-face">{identity.nickname.charAt(0)}</span>
            </div>
            <div className="player-meta">
              <span className="player-name">{identity.nickname}</span>
              <span className="player-id">ID {shortId}</span>
            </div>
          </div>

          <div className="mission-card">
            <span className="mission-label">CURRENT DIRECTIVE</span>
            <p>进入战区，寻找对手，保持移动并控制关键通道。</p>
          </div>

          <div className="button-group">
            <button className="btn btn-primary btn-large" onClick={handleStartMatch}>
              <span className="btn-icon">▶</span>
              开始匹配
            </button>
            <button className="btn btn-secondary btn-large" onClick={handleAIMatch}>
              <span className="btn-icon">△</span>
              单人模式
            </button>
          </div>
        </aside>
      </main>
    </div>
  )
}
