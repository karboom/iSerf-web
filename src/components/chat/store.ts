import { defineStore, acceptHMRUpdate } from 'pinia'
import { read_file } from "@/utils/browser"
import { api, log } from "@/utils"
import { IOState } from "@/utils/http"
import { io, Socket } from "socket.io-client"

// 枚举定义
export enum MessageType {
  TEXT = "TEXT",
  IMAGE = "IMAGE",
  VIDEO = "VIDEO",
  AUDIO = "AUDIO",
  TOOL_CALLS = "TOOL_CALLS",
  MIXED = "MIXED",
  CUSTOM = "CUSTOM",
  TIP = "TIP",
  THINKING = "THINKING",
  ERROR = "ERROR"
}

export enum MessageRole {
  ASSISTANT = "ASSISTANT",
  USER = "USER",
  SYSTEM = "SYSTEM",
  TOOL = "TOOL"
}

export type RemoteState = {
  agentId?: string,
  messages: {
    id?: string
    agentId?: string
    userId?: string
    role?: MessageRole
    type?: MessageType
    text?: string
    images?: string[]
    video?: string
    audio?: string
    fps?: string
    toolCalls?: {
      id: string
      name: string
      arguments: Record<string, unknown>
      result?: {
        direct: Record<string, unknown>
        error?: string
        llm?: string
      }
    }[]
    mixed?: RemoteState['messages'][]
    custom?: Record<string, unknown>
    isSegment?: number
    formatted?: unknown
    usage?: {
      total?: number
      promptTotal?: number
      completionTotal?: number
      completionThinking?: number
    }
    importance?: string
    isForgotten?: number
  }[]
}

export type LocalState = {
  conn: {
    state?: "connected" | "disconnected" | "connecting"
    error?: Error
    socket?: Socket,
  },
  upload: {
    type: MessageType['IMAGE'] | MessageType["VIDEO"] | MessageType["AUDIO"],
    url: string
  }[]
}

export type ChatState = {
  remote: RemoteState,
  local: LocalState,
}

export const chatStore = defineStore('chat', {
  state: (): ChatState => ({
    remote: { messages: [] },
    local: {
      conn: {},
      upload: []
    }
  }),
  getters: {

  },
  actions: {
    /**
     * 开启socket连接
     */
    start() {
      this.local.conn.state = "connecting"
      this.local.conn.error = undefined

      const socket = io('http://127.0.0.1:9088/user', {
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
      })

      socket.on('connect', () => {
        this.local.conn.state = "connected"
        this.local.conn.socket = socket

      socket.emit('agent/create', JSON.stringify({prompt: "随便聊聊"}), (ack: string) => {
        const data = JSON.parse(ack)
          this.remote.agentId = data.agentId
          socket.emit('agent/active', JSON.stringify(data))
      })
      })

      socket.on('disconnect', () => {
        this.local.conn.state = "disconnected"
        this.local.conn.socket = undefined
      })

      socket.on('connect_error', (error: Error) => {
        this.local.conn.state = "disconnected"
        this.local.conn.error = error
      })



      socket.on('agent/message', (message: string) => {
        const data = JSON.parse(message)
        log.info("received message", data)
        this.receive(data.item)
      })
    },

    /**
     * 发送对话内容
     */
    send(message: RemoteState['messages'][number]) {
      if (this.local.conn.state !== "connected") {
        throw new Error("Socket未连接")
      }

      message.id = Math.random().toString(36).substr(2, 16)
      this.remote.messages.push(message)
      const data = {
        agentId: this.remote.agentId,
        event: message.text
      }
      this.local.conn.socket.emit('agent/send', JSON.stringify(data))
    },

    /**
     * 接收到响应后渲染
     */
    receive(message: RemoteState['messages'][number]) {
      log.info("receive message", message)

      const lastMessage = this.remote.messages[this.remote.messages.length - 1]
      if (lastMessage.role == message.role) {

        if (message.isSegment === 1) {
          lastMessage.text += message.text
        }
      } else {
        this.remote.messages.push(message)
      }
    }
  }
})