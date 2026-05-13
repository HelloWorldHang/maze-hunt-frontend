import { useRef, useEffect, useCallback } from 'react'
import type { GameState, Direction } from '../types/game'
import { MAZE_DATA, MAZE_WIDTH, MAZE_HEIGHT } from '../utils/maze'
import './MazeCanvas.css'

interface Props {
  gameState: GameState
  myUserId: string
}

const PLAYER_COLORS = {
  self: '#4ECDC4',
  enemy: '#FF6B6B',
}

export default function MazeCanvas({ gameState, myUserId }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Calculate cell size to fit container
    const containerRect = container.getBoundingClientRect()
    const maxWidth = containerRect.width
    const maxHeight = containerRect.height
    const cellSize = Math.floor(Math.min(maxWidth / MAZE_WIDTH, maxHeight / MAZE_HEIGHT))
    const canvasWidth = cellSize * MAZE_WIDTH
    const canvasHeight = cellSize * MAZE_HEIGHT

    canvas.width = canvasWidth
    canvas.height = canvasHeight
    canvas.style.width = `${canvasWidth}px`
    canvas.style.height = `${canvasHeight}px`

    // Use server map data if available, otherwise use local
    const mapData = gameState.mapData || MAZE_DATA

    // Draw background
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // Draw maze cells
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        const px = x * cellSize
        const py = y * cellSize

        if (mapData[y][x] === 1) {
          // Wall
          ctx.fillStyle = '#3D3251'
          ctx.fillRect(px, py, cellSize, cellSize)
          // Top highlight
          ctx.fillStyle = '#4A3F61'
          ctx.fillRect(px, py, cellSize, cellSize * 0.3)
          // Border
          ctx.strokeStyle = '#2A2040'
          ctx.lineWidth = 0.5
          ctx.strokeRect(px, py, cellSize, cellSize)
        } else {
          // Path
          ctx.fillStyle = '#0F0F23'
          ctx.fillRect(px, py, cellSize, cellSize)
          // Subtle grid
          ctx.strokeStyle = 'rgba(255,255,255,0.03)'
          ctx.lineWidth = 0.5
          ctx.strokeRect(px, py, cellSize, cellSize)
        }
      }
    }

    // Draw bombs (only own bombs are visible)
    for (const bomb of gameState.visibleBombs) {
      const px = bomb.x * cellSize + cellSize / 2
      const py = bomb.y * cellSize + cellSize / 2
      const isOwn = bomb.ownerId === myUserId

      // Bomb body
      ctx.beginPath()
      ctx.arc(px, py, cellSize * 0.32, 0, Math.PI * 2)
      ctx.fillStyle = isOwn ? '#2D3436' : '#FF4757'
      ctx.fill()
      ctx.strokeStyle = isOwn ? '#636E72' : '#FF6B6B'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Fuse
      ctx.beginPath()
      ctx.moveTo(px, py - cellSize * 0.3)
      ctx.quadraticCurveTo(px + cellSize * 0.15, py - cellSize * 0.45, px + cellSize * 0.1, py - cellSize * 0.4)
      ctx.strokeStyle = '#FDCB6E'
      ctx.lineWidth = 2
      ctx.stroke()

      // Spark
      ctx.beginPath()
      ctx.arc(px + cellSize * 0.1, py - cellSize * 0.42, 3, 0, Math.PI * 2)
      ctx.fillStyle = '#FFE66D'
      ctx.fill()
    }

    // Draw bullets
    for (const bullet of gameState.bullets) {
      const px = bullet.x * cellSize + cellSize / 2
      const py = bullet.y * cellSize + cellSize / 2
      const isOwn = bullet.ownerId === myUserId

      // Bullet glow
      const gradient = ctx.createRadialGradient(px, py, 0, px, py, cellSize * 0.3)
      gradient.addColorStop(0, isOwn ? 'rgba(78, 205, 196, 0.8)' : 'rgba(255, 107, 107, 0.8)')
      gradient.addColorStop(1, 'transparent')
      ctx.fillStyle = gradient
      ctx.fillRect(px - cellSize * 0.3, py - cellSize * 0.3, cellSize * 0.6, cellSize * 0.6)

      // Bullet core
      ctx.beginPath()
      ctx.arc(px, py, cellSize * 0.12, 0, Math.PI * 2)
      ctx.fillStyle = isOwn ? '#4ECDC4' : '#FF6B6B'
      ctx.fill()
    }

    // Draw enemy (if visible)
    if (gameState.enemyVisible && gameState.enemyPlayer) {
      drawPlayer(ctx, gameState.enemyPlayer.x, gameState.enemyPlayer.y,
        gameState.enemyPlayer.direction, cellSize, PLAYER_COLORS.enemy, false)
    }

    // Draw self
    if (gameState.myPlayer) {
      drawPlayer(ctx, gameState.myPlayer.x, gameState.myPlayer.y,
        gameState.myPlayer.direction, cellSize, PLAYER_COLORS.self, true)
    }
  }, [gameState, myUserId])

  function drawPlayer(
    ctx: CanvasRenderingContext2D,
    x: number, y: number,
    direction: Direction,
    cellSize: number,
    color: string,
    isSelf: boolean,
  ) {
    const px = x * cellSize + cellSize / 2
    const py = y * cellSize + cellSize / 2
    const radius = cellSize * 0.36

    // Shadow
    ctx.beginPath()
    ctx.ellipse(px, py + radius * 0.8, radius * 0.7, radius * 0.25, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0,0,0,0.3)'
    ctx.fill()

    // Body
    ctx.beginPath()
    ctx.arc(px, py, radius, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.strokeStyle = isSelf ? '#3BB8B0' : '#E85555'
    ctx.lineWidth = 2
    ctx.stroke()

    // Face - eyes
    const eyeOffsetX = radius * 0.25
    const eyeOffsetY = -radius * 0.15
    const eyeRadius = radius * 0.15

    ctx.beginPath()
    ctx.arc(px - eyeOffsetX, py + eyeOffsetY, eyeRadius, 0, Math.PI * 2)
    ctx.fillStyle = 'white'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(px + eyeOffsetX, py + eyeOffsetY, eyeRadius, 0, Math.PI * 2)
    ctx.fillStyle = 'white'
    ctx.fill()

    // Pupils
    const pupilRadius = eyeRadius * 0.55
    ctx.beginPath()
    ctx.arc(px - eyeOffsetX, py + eyeOffsetY, pupilRadius, 0, Math.PI * 2)
    ctx.fillStyle = '#2D3436'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(px + eyeOffsetX, py + eyeOffsetY, pupilRadius, 0, Math.PI * 2)
    ctx.fillStyle = '#2D3436'
    ctx.fill()

    // Direction indicator (small triangle)
    const arrowSize = radius * 0.3
    let arrowX = px
    let arrowY = py
    let angle = 0

    switch (direction) {
      case 'UP': arrowY -= radius + arrowSize; angle = -Math.PI / 2; break
      case 'DOWN': arrowY += radius + arrowSize; angle = Math.PI / 2; break
      case 'LEFT': arrowX -= radius + arrowSize; angle = Math.PI; break
      case 'RIGHT': arrowX += radius + arrowSize; angle = 0; break
    }

    ctx.save()
    ctx.translate(arrowX, arrowY)
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.moveTo(arrowSize, 0)
    ctx.lineTo(-arrowSize * 0.5, -arrowSize * 0.6)
    ctx.lineTo(-arrowSize * 0.5, arrowSize * 0.6)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.globalAlpha = 0.7
    ctx.fill()
    ctx.restore()
    ctx.globalAlpha = 1
  }

  // Auto-resize and redraw
  useEffect(() => {
    draw()
  }, [draw])

  useEffect(() => {
    const handleResize = () => draw()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [draw])

  return (
    <div className="maze-canvas-container" ref={containerRef}>
      <canvas ref={canvasRef} className="maze-canvas" />
    </div>
  )
}
