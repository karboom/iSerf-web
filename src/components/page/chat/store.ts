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

export const chatStore = (id: string) => defineStore('chat-' + id, {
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


      // this.testReceive()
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
          return
        }
      }
      this.remote.messages.push(message)
    },

    /**
     * 测试消息接收，模拟所有类型的 message.type，每 1 秒推送一条
     */
    testReceive() {
      this.remote.messages.push({role: MessageRole.USER})
      log.info('testReceive 开始测试消息接收')
      
      const testMessages: RemoteState['messages'] = [
        // TEXT 类型
        {
          id: 'test-1',
          role: MessageRole.ASSISTANT,
          type: MessageType.TEXT,
          text: '这是一条文本消息测试',
          usage: {
            total: 100,
            promptTotal: 50,
            completionTotal: 50
          }
        },
        // IMAGE 类型
        {
          id: 'test-2',
          role: MessageRole.ASSISTANT,
          type: MessageType.IMAGE,
          images: ['https://via.placeholder.com/300x200', 'https://via.placeholder.com/400x300']
        },
        // VIDEO 类型
        {
          id: 'test-3',
          role: MessageRole.ASSISTANT,
          type: MessageType.VIDEO,
          video: 'https://www.w3schools.com/html/mov_bbb.mp4'
        },
        // AUDIO 类型
        {
          id: 'test-4',
          role: MessageRole.ASSISTANT,
          type: MessageType.AUDIO,
          audio: 'https://www.w3schools.com/html/horse.mp3'
        },
        // MIXED 类型
        {
          id: 'test-5',
          role: MessageRole.ASSISTANT,
          type: MessageType.MIXED,
          mixed: [

          ]
        },
        // CUSTOM 类型
        {
          id: 'test-6',
          role: MessageRole.ASSISTANT,
          type: MessageType.CUSTOM,
          custom: {
            component: 'echart',
            props: {
              title: '自定义组件测试',
              shadow: 'hover'
            }
          }
        } as RemoteState['messages'][number],
        // TIP 类型
        {
          id: 'test-7',
          role: MessageRole.SYSTEM,
          type: MessageType.TIP,
          text: '这是一条提示信息'
        } as RemoteState['messages'][number],
        // THINKING 类型
        {
          id: 'test-8',
          role: MessageRole.ASSISTANT,
          type: MessageType.THINKING,
          text: '思考中...'
        } as RemoteState['messages'][number],
        // ERROR 类型
        {
          id: 'test-9',
          role: MessageRole.SYSTEM,
          type: MessageType.ERROR,
          text: '发生了一个错误'
        } as RemoteState['messages'][number]
      ]

      let index = 0
      const interval = setInterval(() => {
        if (index >= testMessages.length) {
          clearInterval(interval)
          log.info('testReceive 测试消息推送完成')
          return
        }

        const message = testMessages[index]
        log.info(`testReceive 推送第 ${index + 1} 条测试消息:`, message)
        this.receive(message)
        index++
      }, 1000)

      log.info('testReceive 测试消息推送已开始，共', testMessages.length, '条消息')
    }
  }
})