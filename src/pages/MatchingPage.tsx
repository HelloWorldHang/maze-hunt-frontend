import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { PlayerIdentity } from '../types/game'
import { startMatch, cancelMatch, pollMatch } from '../services/api'
import './MatchingPage.css'

interface Props {
  identity: PlayerIdentity
  onMatchFound: (roomId: string) => void
}

export default function MatchingPage({ identity, onMatchFound }: Props) {
  const [dots, setDots] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const navigate = useNavigate()
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    const doStart = async () => {
      try {
        const result = await startMatch(identity.userId, identity.nickname, identity.avatarId)
        if (result.status === 'MATCHED' && result.roomId) {
          onMatchFound(result.roomId)
          return
        }
      } catch (e) {
        console.error('Failed to start match:', e)
      }

      pollRef.current = setInterval(async () => {
        try {
          const result = await pollMatch(identity.userId)
          if (result.status === 'MATCHED' && result.roomId) {
            onMatchFound(result.roomId)
            if (pollRef.current) clearInterval(pollRef.current)
          }
        } catch (e) {
          console.error('Poll failed:', e)
        }
      }, 2000)
    }

    doStart()

    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [identity, onMatchFound])

  useEffect(() => {
    const dotInterval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.')
    }, 500)

    const timeInterval = setInterval(() => {
      setElapsed(prev => prev + 1)
    }, 1000)

    return () => {
      clearInterval(dotInterval)
      clearInterval(timeInterval)
    }
  }, [])

  const handleCancel = async () => {
    try {
      await cancelMatch(identity.userId)
    } catch (e) {
      console.error('Failed to cancel match:', e)
    }
    if (pollRef.current) clearInterval(pollRef.current)
    navigate('/')
  }

  return (
    <div className="page matching-page">
      <div className="matching-content tactical-panel">
        <div className="matching-header">
          <span className="tactical-label">MATCHMAKING ARRAY</span>
          <span className="matching-time">T+{elapsed}s</span>
        </div>

        <div className="matching-animation">
          <div className="maze-spinner">
            <div className="spinner-grid"></div>
            <div className="spinner-ring ring-1"></div>
            <div className="spinner-ring ring-2"></div>
            <div className="spinner-ring ring-3"></div>
            <div className="spinner-sweep"></div>
            <div className="spinner-center">⌖</div>
          </div>
        </div>

        <h2 className="matching-text">正在寻找对手{dots}</h2>

        <div className="matching-stages">
          <span>扫描信号</span>
          <span>同步房间</span>
          <span>等待接敌</span>
        </div>

        <button className="btn btn-outline" onClick={handleCancel}>
          取消匹配
        </button>
      </div>
    </div>
  )
}
