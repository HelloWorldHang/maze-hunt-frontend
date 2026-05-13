import { useRef, useEffect, useCallback } from 'react'
import type { GameState, Direction } from '../types/game'
import { MAZE_DATA, MAZE_WIDTH, MAZE_HEIGHT } from '../utils/maze'
import './MazeCanvas.css'

interface Props {
  gameState: GameState
  myUserId: string
}

// Dark Stealth Color Palette
const COLORS = {
  wallBase: '#1e2a42',
  wallGlow: '#2a3a5c',
  wallEdge: '#3d5a8a',
  pathBase: '#080c14',
  pathGrid: 'rgba(0, 245, 255, 0.03)',
  selfGlow: '#00F5FF',
  selfCore: '#00D4E0',
  enemyGlow: '#FF3366',
  enemyCore: '#FF5577',
  bombOwn: '#00F5A0',
  bombEnemy: '#FF3366',
  bulletSelf: '#00F5FF',
  bulletEnemy: '#FF3366',
  fogAlpha: 0.6,
}

export default function MazeCanvas({ gameState, myUserId }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<{ x: number; y: number; opacity: number }[]>([])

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

    // Use server map data if available
    const mapData = gameState.mapData || MAZE_DATA

    // ========== 1. 背景 ==========
    ctx.fillStyle = COLORS.pathBase
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // ========== 2. 迷宫墙体 ==========
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        const px = x * cellSize
        const py = y * cellSize

        if (mapData[y][x] === 1) {
          // 墙体主体
          ctx.fillStyle = COLORS.wallBase
          ctx.fillRect(px, py, cellSize, cellSize)

          // 发光边缘
          ctx.strokeStyle = COLORS.wallEdge
          ctx.lineWidth = 1.5
          ctx.strokeRect(px + 0.5, py + 0.5, cellSize - 1, cellSize - 1)

          // 顶部高光
          const gradient = ctx.createLinearGradient(px, py, px, py + cellSize * 0.4)
          gradient.addColorStop(0, 'rgba(61, 90, 138, 0.4)')
          gradient.addColorStop(1, 'transparent')
          ctx.fillStyle = gradient
          ctx.fillRect(px, py, cellSize, cellSize * 0.4)

          // 角落发光点
          const cornerSize = 2
          ctx.fillStyle = COLORS.wallEdge
          ctx.globalAlpha = 0.5
          ctx.fillRect(px + 2, py + 2, cornerSize, cornerSize)
          ctx.fillRect(px + cellSize - cornerSize - 2, py + 2, cornerSize, cornerSize)
          ctx.fillRect(px + 2, py + cellSize - cornerSize - 2, cornerSize, cornerSize)
          ctx.fillRect(px + cellSize - cornerSize - 2, py + cellSize - cornerSize - 2, cornerSize, cornerSize)
          ctx.globalAlpha = 1
        } else {
          // 路径网格线
          ctx.strokeStyle = COLORS.pathGrid
          ctx.lineWidth = 0.5
          ctx.strokeRect(px, py, cellSize, cellSize)
        }
      }
    }

    // ========== 3. 雾化效果 ==========
    // 基于玩家位置的雾化
    if (gameState.myPlayer) {
      const playerX = gameState.myPlayer.x * cellSize + cellSize / 2
      const playerY = gameState.myPlayer.y * cellSize + cellSize / 2
      const fogRadius = cellSize * 5

      const fogGradient = ctx.createRadialGradient(
        playerX, playerY, fogRadius * 0.3,
        playerX, playerY, fogRadius
      )
      fogGradient.addColorStop(0, 'transparent')
      fogGradient.addColorStop(0.7, 'rgba(8, 12, 20, 0.4)')
      fogGradient.addColorStop(1, 'rgba(8, 12, 20, 0.85)')
      ctx.fillStyle = fogGradient
      ctx.fillRect(0, 0, canvasWidth, canvasHeight)
    }

    // ========== 4. 炸弹 ==========
    for (const bomb of gameState.visibleBombs) {
      const px = bomb.x * cellSize + cellSize / 2
      const py = bomb.y * cellSize + cellSize / 2
      const isOwn = bomb.ownerId === myUserId

      const bombColor = isOwn ? COLORS.bombOwn : COLORS.bombEnemy

      // 脉冲光环
      const pulseSize = cellSize * 0.45 + Math.sin(Date.now() / 200) * cellSize * 0.05
      const pulseGradient = ctx.createRadialGradient(px, py, 0, px, py, pulseSize)
      pulseGradient.addColorStop(0, bombColor)
      pulseGradient.addColorStop(0.6, isOwn ? 'rgba(0, 245, 160, 0.4)' : 'rgba(255, 51, 102, 0.4)')
      pulseGradient.addColorStop(1, 'transparent')
      ctx.fillStyle = pulseGradient
      ctx.fillRect(px - pulseSize, py - pulseSize, pulseSize * 2, pulseSize * 2)

      // 炸弹核心
      ctx.beginPath()
      ctx.arc(px, py, cellSize * 0.28, 0, Math.PI * 2)
      ctx.fillStyle = bombColor
      ctx.globalAlpha = 0.9
      ctx.fill()
      ctx.globalAlpha = 1

      // 发光边缘
      ctx.strokeStyle = bombColor
      ctx.lineWidth = 2
      ctx.shadowColor = bombColor
      ctx.shadowBlur = 15
      ctx.stroke()
      ctx.shadowBlur = 0

      // 定时器指示器
      const timerAngle = (Date.now() / 500) % (Math.PI * 2)
      ctx.beginPath()
      ctx.arc(px, py, cellSize * 0.32, -Math.PI / 2, -Math.PI / 2 + timerAngle)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
      ctx.lineWidth = 2
      ctx.stroke()
    }

    // ========== 5. 子弹 ==========
    for (const bullet of gameState.bullets) {
      const px = bullet.x * cellSize + cellSize / 2
      const py = bullet.y * cellSize + cellSize / 2
      const isOwn = bullet.ownerId === myUserId
      const bulletColor = isOwn ? COLORS.bulletSelf : COLORS.bulletEnemy

      // 子弹光线轨迹
      const direction = bullet.direction || 'RIGHT'
      let trailLength = cellSize * 0.8

      ctx.save()
      ctx.globalAlpha = 0.6
      ctx.beginPath()
      ctx.moveTo(px, py)
      switch (direction) {
        case 'UP':
          ctx.lineTo(px, py + trailLength)
          break
        case 'DOWN':
          ctx.lineTo(px, py - trailLength)
          break
        case 'LEFT':
          ctx.lineTo(px + trailLength, py)
          break
        case 'RIGHT':
          ctx.lineTo(px - trailLength, py)
          break
      }
      const trailGradient = ctx.createLinearGradient(
        direction === 'LEFT' ? px + trailLength : direction === 'RIGHT' ? px - trailLength : px,
        direction === 'UP' ? py + trailLength : direction === 'DOWN' ? py - trailLength : py,
        px, py
      )
      trailGradient.addColorStop(0, 'transparent')
      trailGradient.addColorStop(1, bulletColor)
      ctx.strokeStyle = trailGradient
      ctx.lineWidth = 4
      ctx.lineCap = 'round'
      ctx.stroke()
      ctx.restore()

      // 子弹核心发光
      ctx.beginPath()
      ctx.arc(px, py, cellSize * 0.15, 0, Math.PI * 2)
      ctx.fillStyle = bulletColor
      ctx.shadowColor = bulletColor
      ctx.shadowBlur = 20
      ctx.fill()
      ctx.shadowBlur = 0
    }

    // ========== 6. 敌人（如果可见） ==========
    if (gameState.enemyVisible && gameState.enemyPlayer) {
      drawPlayer(ctx, gameState.enemyPlayer.x, gameState.enemyPlayer.y,
        gameState.enemyPlayer.direction, cellSize, COLORS.enemyGlow, COLORS.enemyCore, false)
    }

    // ========== 7. 玩家残影 ==========
    if (gameState.myPlayer) {
      const currentX = gameState.myPlayer.x
      const currentY = gameState.myPlayer.y

      // 添加新的残影
      trailRef.current.push({ x: currentX, y: currentY, opacity: 0.4 })

      // 保持最多5个残影
      if (trailRef.current.length > 5) {
        trailRef.current.shift()
      }

      // 绘制残影
      trailRef.current.forEach((trail, index) => {
        const alpha = trail.opacity * (index / trailRef.current.length)
        if (alpha > 0.05) {
          ctx.globalAlpha = alpha
          ctx.beginPath()
          ctx.arc(
            trail.x * cellSize + cellSize / 2,
            trail.y * cellSize + cellSize / 2,
            cellSize * 0.32,
            0, Math.PI * 2
          )
          ctx.fillStyle = COLORS.selfGlow
          ctx.fill()
          ctx.globalAlpha = 1
        }
      })

      // 更新残影透明度
      trailRef.current = trailRef.current.map(t => ({ ...t, opacity: t.opacity * 0.7 }))
    }

    // ========== 8. 玩家本体 ==========
    if (gameState.myPlayer) {
      drawPlayer(ctx, gameState.myPlayer.x, gameState.myPlayer.y,
        gameState.myPlayer.direction, cellSize, COLORS.selfGlow, COLORS.selfCore, true)
    }
  }, [gameState, myUserId])

  function drawPlayer(
    ctx: CanvasRenderingContext2D,
    x: number, y: number,
    direction: Direction,
    cellSize: number,
    glowColor: string,
    coreColor: string,
    isSelf: boolean,
  ) {
    const px = x * cellSize + cellSize / 2
    const py = y * cellSize + cellSize / 2
    const radius = cellSize * 0.34

    // ========== 外发光效果 ==========
    const glowSize = radius * 2
    const glowGradient = ctx.createRadialGradient(px, py, radius * 0.5, px, py, glowSize)
    glowGradient.addColorStop(0, glowColor + '40')
    glowGradient.addColorStop(0.5, glowColor + '20')
    glowGradient.addColorStop(1, 'transparent')
    ctx.fillStyle = glowGradient
    ctx.beginPath()
    ctx.arc(px, py, glowSize, 0, Math.PI * 2)
    ctx.fill()

    // ========== 玩家主体（抽象剪影风格） ==========
    // 外圈
    ctx.beginPath()
    ctx.arc(px, py, radius, 0, Math.PI * 2)
    ctx.fillStyle = coreColor
    ctx.shadowColor = glowColor
    ctx.shadowBlur = 20
    ctx.fill()
    ctx.shadowBlur = 0

    // 内圈
    ctx.beginPath()
    ctx.arc(px, py, radius * 0.75, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.fill()

    // 中心点
    ctx.beginPath()
    ctx.arc(px, py, radius * 0.25, 0, Math.PI * 2)
    ctx.fillStyle = glowColor
    ctx.fill()

    // ========== 方向光芒指示器 ==========
    const arrowDist = radius + cellSize * 0.2
    let arrowX = px
    let arrowY = py

    switch (direction) {
      case 'UP': arrowY -= arrowDist; break
      case 'DOWN': arrowY += arrowDist; break
      case 'LEFT': arrowX -= arrowDist; break
      case 'RIGHT': arrowX += arrowDist; break
    }

    // 方向光芒
    ctx.beginPath()
    ctx.arc(arrowX, arrowY, cellSize * 0.12, 0, Math.PI * 2)
    ctx.fillStyle = glowColor
    ctx.shadowColor = glowColor
    ctx.shadowBlur = 15
    ctx.fill()
    ctx.shadowBlur = 0

    // 光芒拖尾
    ctx.save()
    ctx.globalAlpha = 0.5
    const trailLength = cellSize * 0.4
    let trailEndX = arrowX, trailEndY = arrowY

    switch (direction) {
      case 'UP': trailEndY = arrowY + trailLength; break
      case 'DOWN': trailEndY = arrowY - trailLength; break
      case 'LEFT': trailEndX = arrowX + trailLength; break
      case 'RIGHT': trailEndX = arrowX - trailLength; break
    }

    const trailGrad = ctx.createLinearGradient(arrowX, arrowY, trailEndX, trailEndY)
    trailGrad.addColorStop(0, glowColor)
    trailGrad.addColorStop(1, 'transparent')
    ctx.strokeStyle = trailGrad
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(arrowX, arrowY)
    ctx.lineTo(trailEndX, trailEndY)
    ctx.stroke()
    ctx.restore()

    // ========== 隐身状态效果 ==========
    if (isSelf && gameState.myPlayer?.invisibilityLeft !== undefined && gameState.myPlayer.invisibilityLeft > 0) {
      // 隐身时：虚影效果
      ctx.globalAlpha = 0.3
      ctx.beginPath()
      ctx.arc(px, py, radius * 1.2, 0, Math.PI * 2)
      ctx.strokeStyle = glowColor
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1
    }
  }

  // Auto-resize and redraw
  useEffect(() => {
    draw()
    // 60fps animation loop
    const intervalId = setInterval(draw, 16)
    return () => clearInterval(intervalId)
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