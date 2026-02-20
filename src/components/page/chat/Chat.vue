<script setup lang="ts">
import {nextTick, onMounted, onUnmounted, ref, watch} from 'vue'
import { chatStore, MessageType, MessageRole, type RemoteState } from './store'
import { storeToRefs } from 'pinia'
import { ElScrollbar, ElTag, ElButton } from 'element-plus'
import { Loading, Position, DocumentCopy, RefreshRight, Star, Close, Share, Delete } from '@element-plus/icons-vue'
import { log } from '@/utils'
import Button from '@/components/action/Button.vue'
import Detail from '@/components/action/Detail.vue'
import Table from '@/components/page/intention/table/Table.vue'
import Echart from '@/components/page/intention/echart/Echart.vue'

const store = chatStore("")()
const { remote, local } = storeToRefs(store)
const { start, send } = store

const inputText = ref('')
const messageContainer = ref<InstanceType<typeof ElScrollbar>>()

const roleMap = new Map<MessageRole, string>([
  [MessageRole.ASSISTANT, '助手'],
  [MessageRole.USER, '用户'],
  [MessageRole.SYSTEM, '系统'],
  [MessageRole.TOOL, '工具']
])

const roleColorMap = new Map<MessageRole, string>([
  [MessageRole.ASSISTANT, 'primary'],
  [MessageRole.USER, 'success'],
  [MessageRole.SYSTEM, 'info'],
  [MessageRole.TOOL, 'warning']
])

const messageTypeMap = new Map<MessageType, string>([
  [MessageType.TEXT, '文本'],
  [MessageType.IMAGE, '图片'],
  [MessageType.VIDEO, '视频'],
  [MessageType.AUDIO, '音频'],
  [MessageType.TOOL_CALLS, '工具调用'],
  [MessageType.MIXED, '混合'],
  [MessageType.CUSTOM, '自定义'],
  [MessageType.TIP, '提示'],
  [MessageType.THINKING, '思考中'],
  [MessageType.ERROR, '错误']
])

const handleSend = async () => {
  const text = inputText.value.trim()
  log.info('handleSend 开始，输入文本:', text)
  
  if (!text) {
    log.info('handleSend 结束：输入为空')
    return
  }

  const message = {
    role: MessageRole.USER,
    type: MessageType.TEXT,
    text
  }
  log.info('构造消息对象:', message)

  inputText.value = ''
  log.info('清空输入框')

  await send(message)
  log.info('消息发送完成')
}

watch(
  () => remote.value.messages,
  (newMessages) => {
    const lastMessage = newMessages[newMessages.length - 1]
    log.info('监控到消息变化，最后一条消息:', lastMessage)
    if (lastMessage) {
      scrollToBottom()
    }
  },
  { deep: true }
)



const scrollToBottom = async () => {
  await nextTick()
  log.info('scrollToBottom 开始，容器引用:', messageContainer.value)
  const wrapEl = messageContainer.value?.wrapRef
  log.info('wrapRef:', wrapEl)
  if (wrapEl) {
    const scrollTop = wrapEl.scrollHeight
    log.info('滚动高度:', scrollTop)
    messageContainer.value.setScrollTop(scrollTop)
    log.info('scrollToBottom 完成，已滚动到:', scrollTop)
  }
}

// 消息操作处理
type MessageItem = RemoteState['messages'][number]

// 渲染 mixed 消息的子消息
const renderMixedMessage = (subMsg: MessageItem) => {
  if (subMsg.type === MessageType.TEXT && subMsg.text) {
    return subMsg.text
  }
  return ''
}

// 组件映射表
const componentMap = new Map<string, any>([
  ['echart', Echart],
  ['table', Table],
  ['button', Button]
])

// 渲染 CUSTOM 类型消息
const renderCustomMessage = (message: MessageItem) => {
  const custom = message.custom as { component?: string, props?: Record<string, unknown> } | undefined
  if (custom?.component) {
    const component = componentMap.get(custom.component)
    log.info("component", component)
    if (component) {
      return {
        component,
        props: custom.props || {}
      }
    }
  }
  return null
}

const handleCopy = (message: MessageItem) => {
  log.info('handleCopy 复制消息:', message.id)
  if (message.text) {
    navigator.clipboard.writeText(message.text)
  }
}

const handleRegenerate = (message: MessageItem) => {
  log.info('handleRegenerate 重新生成消息:', message.id)
  // TODO: 实现重新生成逻辑
}

const handleLike = (message: MessageItem) => {
  log.info('handleLike 点赞消息:', message.id)
  // TODO: 实现点赞逻辑
}

const handleDislike = (message: MessageItem) => {
  log.info('handleDislike 踩消息:', message.id)
  // TODO: 实现踩逻辑
}

const showDetail = ref(false)
const shareMessage = ref<MessageItem | null>(null)

const handleShare = (message: MessageItem) => {
  log.info('handleShare 分享消息:', message.id)
  shareMessage.value = message
  showDetail.value = true
}

const handleDelete = (message: MessageItem) => {
  log.info('handleDelete 删除消息:', message.id)
  // TODO: 实现删除逻辑
}

// region 生命周期
onMounted(() => {
  log.info('Chat 组件已挂载')
  store.start()
})

onUnmounted(() => {
  log.info('Chat 组件已卸载')
})
// endregion


</script>

<template>
  <div class="chat-container">
    <div class="chat-header">
      <h2>AI 对话</h2>
      <el-tag :type="local.conn.state === 'connected' ? 'success' : 'danger'">
        {{ local.conn.state === 'connected' ? '已连接' : '未连接' }}
      </el-tag>
    </div>

    <el-scrollbar ref="messageContainer" class="message-list">
      <div v-if="remote.messages.length === 0" class="empty-state">
        <p>开始新的对话吧</p>
      </div>

      <!-- TIP 和 ERROR 类型的独立小卡片 -->
      <div
        v-for="message in remote.messages"
        :key="message.id"
      >
        <!-- TIP 类型独立卡片 -->
        <div v-if="message.type === MessageType.TIP" :class="['tip-card']">
          <span class="tip-icon">💡</span>
          <span class="tip-text">{{ message.text }}</span>
        </div>

        <!-- ERROR 类型独立卡片 -->
        <div v-else-if="message.type === MessageType.ERROR" :class="['error-card']">
          <span class="error-card-icon">⚠️</span>
          <span class="error-card-text">{{ message.text }}</span>
        </div>

        <!-- 其他类型的普通消息对话框 -->
        <div v-else :class="['message-item', `message-${message.role.toLowerCase()}`]">
          <div class="message-header">
            <div class="avatar">
              {{ roleMap.get(message.role)?.[0] }}
            </div>
            <div class="message-info">
              <span class="message-role">{{ roleMap.get(message.role) }}</span>
              <el-tag size="small" type="info">
                {{ messageTypeMap.get(message.type) }}
              </el-tag>
            </div>
          </div>

          <div class="message-content">
            <div v-if="message.type === MessageType.TEXT" class="text-content">
              {{ message.text }}
            </div>

            <div v-else-if="message.type === MessageType.IMAGE" class="image-content">
              <img
                v-for="(img, index) in message.images"
                :key="index"
                :src="img"
                alt="image"
              />
            </div>

            <div v-else-if="message.type === MessageType.VIDEO" class="video-content">
              <video :src="message.video" controls />
            </div>

            <div v-else-if="message.type === MessageType.AUDIO" class="audio-content">
              <audio :src="message.audio" controls />
            </div>


            <div v-else-if="message.type === MessageType.MIXED" class="mixed-content">
              <div
                v-for="(subMsg, idx) in (message.mixed || [])"
                :key="subMsg.id || idx"
                class="mixed-message-item"
              >
                <div v-if="renderMixedMessage(subMsg)" class="text-content">
                  {{ renderMixedMessage(subMsg) }}
                </div>
              </div>
            </div>

            <div v-else-if="message.type === MessageType.THINKING" class="thinking-content">
              <el-icon class="is-loading"><Loading /></el-icon>
              <span>思考中...</span>
            </div>

            <div v-else-if="message.type === MessageType.CUSTOM" class="custom-content">
              <template v-if="renderCustomMessage(message)">
                <component
                  :is="renderCustomMessage(message)!.component"
                  v-bind="renderCustomMessage(message)!.props"
                />
              </template>
            </div>
          </div>

          <div v-if="message.usage" class="usage-info">
            <span class="usage-text">
              Token 使用：{{ message.usage.total }} (提示：{{ message.usage.promptTotal }}, 补全：{{ message.usage.completionTotal }})
            </span>
          </div>

          <!-- 助手消息操作按钮 -->
          <div v-if="message.role === MessageRole.ASSISTANT" class="message-actions">
            <Button @click="handleCopy(message)">
              <el-icon><DocumentCopy /></el-icon>
            </Button>
            <Button @click="handleRegenerate(message)">
              <el-icon><RefreshRight /></el-icon>
            </Button>
            <Button @click="handleLike(message)">
              <el-icon><Star /></el-icon>
            </Button>
            <Button @click="handleDislike(message)">
              <el-icon><Close /></el-icon>
            </Button>
            <Button @click="handleShare(message)">
              <el-icon><Share /></el-icon>
            </Button>
            <Button @click="handleDelete(message)">
              <el-icon><Delete /></el-icon>
            </Button>
          </div>
        </div>
      </div>
    </el-scrollbar>

    <!-- 分享详情抽屉 -->
    <Detail v-model="showDetail">
      <Table />
    </Detail>

    <div class="chat-input">
      <textarea
        v-model="inputText"
        class="input-textarea"
        placeholder="输入消息..."
        rows="3"
        @keydown.ctrl.enter="handleSend"
      />
      <el-button
        type="primary"
        @click="handleSend"
      >
        <el-icon><Position /></el-icon>
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 200px);
  background-color: #f5f5f5;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.chat-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: #303133;
}

.message-list {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #909399;
  font-size: 16px;
}

.message-item {
  margin-bottom: 20px;
  padding: 16px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.message-user {
  background-color: #e8f5e9;
  margin-left: 20%;
}

.message-assistant {
  background-color: #fff;
  margin-right: 20%;
}

.message-system {
  background-color: #f0f4f8;
}

.message-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #409eff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.message-info {
  margin-left: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.message-role {
  font-weight: 500;
  color: #303133;
}

.message-content {
  margin: 12px 0;
  padding-left: 44px;
}

.text-content {
  white-space: pre-wrap;
  word-break: break-word;
  color: #606266;
  line-height: 1.6;
}

.image-content img {
  max-width: 100%;
  max-height: 300px;
  border-radius: 4px;
  margin-top: 8px;
}

.video-content video {
  max-width: 100%;
  border-radius: 4px;
}

.audio-content audio {
  width: 100%;
}

.tool-calls-content {
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
}

.tool-call-item {
  margin-bottom: 12px;
  padding: 8px;
  background-color: #fff;
  border-radius: 4px;
}

.tool-call-item pre {
  margin: 8px 0;
  padding: 8px;
  background-color: #f5f7fa;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
}

.tool-result {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #e4e7ed;
}

.tool-result strong {
  display: block;
  margin-bottom: 4px;
  color: #606266;
}

.thinking-content {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #909399;
}

.error-content {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #f56c6c;
}

.error-icon {
  font-size: 18px;
}

.usage-info {
  padding-left: 44px;
  margin-top: 8px;
}

.usage-text {
  font-size: 12px;
  color: #909399;
}

.message-actions {
  display: flex;
  gap: 8px;
  padding: 8px 44px 0;
  margin-top: 8px;
  border-top: 1px solid #f0f0f0;
}

.message-actions .action-button {
  color: #909399;
  padding: 4px 8px;
}

.message-actions .action-button:hover {
  color: #409eff;
}

.chat-input {
  display: flex;
  gap: 12px;
  padding: 16px 24px;
  background-color: #fff;
  border-top: 1px solid #e4e7ed;
}

.input-textarea {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  resize: none;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  color: #606266;
  outline: none;
  transition: border-color 0.2s;
}

.input-textarea:focus {
  border-color: #409eff;
}

.input-textarea::placeholder {
  color: #c0c4cc;
}

/* TIP 类型独立卡片样式 */
.tip-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  margin-bottom: 12px;
  background-color: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 8px;
  color: #1890ff;
  font-size: 14px;
}

.tip-icon {
  font-size: 18px;
}

.tip-text {
  flex: 1;
  line-height: 1.5;
}

/* ERROR 类型独立卡片样式 */
.error-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  margin-bottom: 12px;
  background-color: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 8px;
  color: #f5222d;
  font-size: 14px;
}

.error-card-icon {
  font-size: 18px;
}

.error-card-text {
  flex: 1;
  line-height: 1.5;
}
</style>
