<template>
  <ScreenshotOverlay
    v-if="screenshotData"
    :data-url="screenshotData.dataUrl"
    :img-width="screenshotData.imgWidth"
    :img-height="screenshotData.imgHeight"
    @ready="showWindow"
    @done="closeWindow"
    @cancel="closeWindow"
  />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { invoke } from '@tauri-apps/api/core'
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow'
import ScreenshotOverlay from './components/ScreenshotOverlay.vue'

const screenshotData = ref(null)
const win = getCurrentWebviewWindow()

onMounted(async () => {
  try {
    const data = await invoke('get_screenshot_data')
    screenshotData.value = data
  } catch (e) {
    console.error('获取截图数据失败:', e)
    await closeWindow()
  }
})

async function showWindow() {
  try {
    await win.show()
    await win.setFocus()
  } catch (e) {
    await closeWindow()
  }
}

async function closeWindow() {
  try {
    await win.close()
  } catch (e) {
    console.error('关闭截图窗口失败:', e)
  }
}
</script>
