import { useEffect, useRef, useState, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import type { PlayerIdentity, GameState, GameStateMessage } from '../types/game'
import { GameWebSocket } from '../services/websocket'
import MazeCanvas from '../components/MazeCanvas'
import VirtualControls from '../components/VirtualControls'
import GameHUD from '../components/GameHUD'
import CountdownOverlay from '../components/CountdownOverlay'
import './GamePage.css'

interface Props {
  identity: PlayerIdentity
  roomId: string | null
  onGameOver: (state: GameState) => void
}

export default function GamePage({ identity, roomId: propRoomId, onGameOver }: Props) {
  const location = useLocation()
  const effectiveRoomId = propRoomId || (location.state as { roomId?: string })?.roomId || null

  const [gameState, setGameState] = useState<GameState>({
    roomId: effectiveRoomId,
    status: 'COUNTDOWN',
    myPlayer: null,
    enemyVisible: false,
    enemyPlayer: null,
    visibleBombs: [],
    bullets: [],
    tips: null,
    tick: 0,
    winner: null,
    winReason: null,
    mapData: null,
  })

  const [countdown, setCountdown] = useState(3)
  const [showCountdown, setShowCountdown] = useState(true)
  const wsRef = useRef<GameWebSocket | null>(null)
  const gameOverSent = useRef(false)

  // WebSocket connection
  useEffect(() => {
    if (!effectiveRoomId) return

    const ws = new GameWebSocket(identity.userId)
    ws.setRoomId(effectiveRoomId)
    wsRef.current = ws

    ws.onMessage((data: unknown) => {
      const msg = data as GameStateMessage
      if (msg.type === 'GAME_STATE') {
        const newState: GameState = {
          roomId: msg.roomId,
          status: msg.status,
          myPlayer: msg.myPlayer,
          enemyVisible: msg.enemyVisible,
          enemyPlayer: msg.enemyPlayer,
          visibleBombs: msg.visibleBombs,
          bullets: msg.bullets,
          tips: msg.tips,
          tick: msg.tick,
          winner: msg.winner,
          winReason: msg.winReason,
          mapData: msg.mapData,
        }
        setGameState(newState)

        if (msg.status === 'PLAYING' && showCountdown) {
          setShowCountdown(false)
        }

        if (msg.status === 'COUNTDOWN') {
          // Estimate countdown from tick (60 ticks = 3 seconds at 20tps)
          const remaining = Math.max(0, Math.ceil((60 - msg.tick) / 20))
          setCountdown(remaining)
        }

        if (msg.status === 'FINISHED' && !gameOverSent.current) {
          gameOverSent.current = true
          setTimeout(() => onGameOver(newState), 1500)
        }
      }
    })

    ws.connect()

    return () => {
      ws.disconnect()
    }
  }, [effectiveRoomId, identity.userId, onGameOver])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!wsRef.current || gameState.status !== 'PLAYING') return

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          wsRef.current.send('MOVE', 'UP')
          break
        case 'ArrowDown':
        case 's':
        case 'S':
          wsRef.current.send('MOVE', 'DOWN')
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          wsRef.current.send('MOVE', 'LEFT')
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          wsRef.current.send('MOVE', 'RIGHT')
          break
        case 'j':
        case 'J':
        case ' ':
          wsRef.current.send('SHOOT')
          break
        case 'k':
        case 'K':
          wsRef.current.send('PLACE_BOMB')
          break
        case 'l':
        case 'L':
          wsRef.current.send('USE_INVISIBILITY')
          break
        case 'i':
        case 'I':
          wsRef.current.send('SELF_REVEAL')
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [gameState.status])

  const handleAction = useCallback((action: string, direction?: string) => {
    if (!wsRef.current || gameState.status !== 'PLAYING') return
    wsRef.current.send(action, direction)
  }, [gameState.status])

  return (
    <div className="page game-page">
      {showCountdown && <CountdownOverlay count={countdown} />}

      <GameHUD gameState={gameState} />

      <div className="maze-area">
        <MazeCanvas gameState={gameState} myUserId={identity.userId} />
      </div>

      <VirtualControls onAction={handleAction} disabled={gameState.status !== 'PLAYING'} />
    </div>
  )
}
