export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
export type GameStatus = 'WAITING' | 'COUNTDOWN' | 'PLAYING' | 'FINISHED'

export interface PlayerIdentity {
  userId: string
  nickname: string
  avatarId: number
}

export interface PlayerView {
  userId: string
  nickname: string
  avatarId: number
  x: number
  y: number
  direction: Direction
  bombsLeft: number
  invisibilityLeft: number
}

export interface TipsView {
  enemyNear: boolean
  enemyBombNear: boolean
  enemyDirection: string | null
}

export interface BombView {
  x: number
  y: number
  ownerId: string
}

export interface BulletView {
  x: number
  y: number
  direction: Direction
  ownerId: string
}

export interface GameStateMessage {
  type: 'GAME_STATE'
  roomId: string
  tick: number
  myPlayer: PlayerView
  enemyVisible: boolean
  enemyPlayer: PlayerView | null
  visibleBombs: BombView[]
  bullets: BulletView[]
  tips: TipsView
  status: GameStatus
  winner: string | null
  winReason: string | null
  mapData: number[][]
}

export interface MatchResult {
  status: 'MATCHED' | 'WAITING' | 'CANCELLED'
  roomId?: string
  opponent?: PlayerIdentity
  queueSize?: number
}

export interface ClientMessage {
  type: string
  roomId?: string
  seq: number
  direction?: Direction
}

export interface GameState {
  roomId: string | null
  status: GameStatus
  myPlayer: PlayerView | null
  enemyVisible: boolean
  enemyPlayer: PlayerView | null
  visibleBombs: BombView[]
  bullets: BulletView[]
  tips: TipsView | null
  tick: number
  winner: string | null
  winReason: string | null
  mapData: number[][] | null
}
