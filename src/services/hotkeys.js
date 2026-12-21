import { reactive } from 'vue'
import { register, unregister } from '@tauri-apps/plugin-global-shortcut'

// Windows 会先把已注册的组合键送给全局回调，录入时不要执行原操作。
let recording = null

function createHotkey(storageKey, defaultKey) {
  let handler
  let activeKey = ''
  let updating = false

  async function onShortcut({ state }) {
    if (state !== 'Pressed') return
    if (recording && document.hasFocus()) {
      recording.error = recording === binding ? '' : 'unavailable'
      return
    }
    try {
      await handler()
    } catch (error) {
      console.warn('快捷键操作失败', error)
    }
  }

  async function update(key) {
    if (updating) return
    binding.error = ''
    if (key === activeKey && key === binding.key) return
    updating = true
    try {
      // 先尝试新组合，成功后只注销自己持有的旧组合。
      if (key) await register(key, onShortcut)
      try {
        if (activeKey) await unregister(activeKey)
      } catch (error) {
        if (key) await unregister(key)
        throw error
      }
      activeKey = key
      // 空字符串表示用户主动停用，只有从未设置时才使用默认值。
      if (binding.key !== key) localStorage.setItem(storageKey, key)
      binding.key = key
    } catch (error) {
      binding.error = 'unavailable'
      console.warn('快捷键注册失败', error)
    } finally {
      updating = false
    }
  }

  const binding = reactive({
    key: localStorage.getItem(storageKey) ?? defaultKey,
    error: '',
    // 切换标签页时记事本会重新挂载，只替换回调，避免重复注册。
    bind(callback) {
      handler = callback
      return binding.reload()
    },
    reload() { return update(localStorage.getItem(storageKey) ?? defaultKey) },
    startRecording() { recording = binding },
    stopRecording() { if (recording === binding) recording = null },
    update,
  })
  return binding
}

export const screenshotHotkey = createHotkey('sn-screenshot-hotkey', 'CommandOrControl+Shift+A')
export const windowHotkey = createHotkey('sn-window-hotkey', 'Alt+C')
