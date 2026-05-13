import { useState, useCallback } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import type { PlayerIdentity, GameState } from './types/game'
import { getOrCreateIdentity } from './utils/identity'
import HomePage from './pages/HomePage'
import MatchingPage from './pages/MatchingPage'
import GamePage from './pages/GamePage'
import ResultPage from './pages/ResultPage'

function App() {
  const [identity] = useState<PlayerIdentity>(() => getOrCreateIdentity())
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [roomId, setRoomId] = useState<string | null>(null)
  const navigate = useNavigate()

  const handleMatchFound = useCallback((newRoomId: string) => {
    setRoomId(newRoomId)
    navigate('/game')
  }, [navigate])

  const handleGameOver = useCallback((state: GameState) => {
    setGameState(state)
    navigate('/result')
  }, [navigate])

  const handleBackHome = useCallback(() => {
    setRoomId(null)
    setGameState(null)
    navigate('/')
  }, [navigate])

  return (
    <Routes>
      <Route path="/" element={<HomePage identity={identity} />} />
      <Route path="/matching" element={
        <MatchingPage identity={identity} onMatchFound={handleMatchFound} />
      } />
      <Route path="/game" element={
        <GamePage identity={identity} roomId={roomId} onGameOver={handleGameOver} />
      } />
      <Route path="/result" element={
        <ResultPage identity={identity} gameState={gameState} onBackHome={handleBackHome} />
      } />
    </Routes>
  )
}

export default App
