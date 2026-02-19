<template>
  <div class="action-detail">
    <el-drawer
      v-model="visible"
      direction="rtl"
      size="50%"
      :before-close="handleClose"
      custom-class="detail-drawer"
    >
      <template #default>
        <slot />
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {log} from "@/utils";

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = ref(props.modelValue)

watch(() => props.modelValue, (val) => {
  visible.value = val
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

// region 生命周期
onMounted(() => {
  log.info('Detail 组件已挂载')
})

onBeforeUnmount(() => {
  log.info('Detail 组件即将卸载')
})
// endregion

/**
 * 关闭抽屉前的处理
 */
const handleClose = (done: () => void) => {
  log.info('关闭 Detail 抽屉')
  visible.value = false
  done()
}
</script>

<style scoped>
.action-detail {
  display: inline-block;
}

:deep(.detail-drawer) {
  animation: slideInRight 0.3s ease-out;
}

:deep(.el-drawer.rtl) {
  animation: drawerSlideIn 0.3s ease-out;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes drawerSlideIn {
  from {
    transform: translateX(100%) scale(0.9);
    opacity: 0;
  }
  to {
    transform: translateX(0) scale(1);
    opacity: 1;
  }
}
</style>