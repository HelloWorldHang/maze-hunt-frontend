import type { ClientMessage } from '../types/game'

export type MessageHandler = (data: unknown) => void

export class GameWebSocket {
  private ws: WebSocket | null = null
  private userId: string
  private roomId: string | null = null
  private onMessageHandler: MessageHandler | null = null
  private onOpenHandler: (() => void) | null = null
  private onCloseHandler: (() => void) | null = null
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private seq = 0

  constructor(userId: string) {
    this.userId = userId
  }

  connect() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    const url = `${protocol}//${host}/ws?userId=${this.userId}`

    this.ws = new WebSocket(url)

    this.ws.onopen = () => {
      console.log('WebSocket connected')
      this.onOpenHandler?.()
    }

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        this.onMessageHandler?.(data)
      } catch (e) {
        console.error('Failed to parse message:', e)
      }
    }

    this.ws.onclose = () => {
      console.log('WebSocket disconnected')
      this.onCloseHandler?.()
      this.scheduleReconnect()
    }

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error)
    }
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.ws) {
      this.ws.onclose = null
      this.ws.close()
      this.ws = null
    }
  }

  setRoomId(roomId: string) {
    this.roomId = roomId
  }

  send(type: string, direction?: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return

    const message: ClientMessage = {
      type,
      roomId: this.roomId || undefined,
      seq: ++this.seq,
      direction: direction as ClientMessage['direction'],
    }

    this.ws.send(JSON.stringify(message))
  }

  onMessage(handler: MessageHandler) {
    this.onMessageHandler = handler
  }

  onOpen(handler: () => void) {
    this.onOpenHandler = handler
  }

  onClose(handler: () => void) {
    this.onCloseHandler = handler
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      console.log('Attempting reconnect...')
      this.connect()
    }, 2000)
  }
}
