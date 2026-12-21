<template>
  <div class="hotkey-row">
    <span>{{ label }}</span>
    <input
      class="hotkey-input"
      readonly
      :aria-label="label"
      :value="binding.key.replace('CommandOrControl', 'Ctrl')"
      :placeholder="$t('app.hotkey.disabled')"
      :title="$t('app.hotkey.hint')"
      @focus="binding.startRecording()"
      @blur="binding.stopRecording()"
      @keydown.stop="capture"
    />
    <button
      v-if="binding.key"
      type="button"
      class="hotkey-clear"
      :aria-label="$t('app.hotkey.clear', { label: action || label })"
      :title="$t('app.hotkey.clear', { label: action || label })"
      @click.stop="binding.update('')"
    >×</button>
  </div>
  <div v-if="binding.error" class="hotkey-error" role="alert">{{ $t('app.hotkey.' + binding.error) }}</div>
</template>

<script setup>
import { onBeforeUnmount } from 'vue'

const props = defineProps({ binding: Object, label: String, action: String })
onBeforeUnmount(() => props.binding.stopRecording())

async function capture(event) {
  if (event.key === 'Tab') return
  event.preventDefault()
  if (event.repeat || event.isComposing) return
  const input = event.currentTarget
  if (event.key === 'Escape') return input.blur()
  if (['Control', 'Alt', 'Shift', 'Meta'].includes(event.key)) return

  const parts = []
  if (event.ctrlKey || event.metaKey) parts.push('CommandOrControl')
  if (event.shiftKey) parts.push('Shift')
  if (event.altKey) parts.push('Alt')
  if (parts.length) {
    // 数字和字母按物理键识别，避免 Shift 或输入法改变键名。
    parts.push(event.code.replace(/^(Key|Digit)/, ''))
  } else if (!['Backspace', 'Delete'].includes(event.key)) {
    props.binding.error = 'modifier'
    return
  }
  await props.binding.update(parts.join('+'))
  if (!props.binding.error) input.blur()
}
</script>

<style scoped>
.hotkey-row {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 4px 2px;
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.hotkey-input {
  width: 106px;
  margin-left: auto;
  min-width: 0;
  padding: 4px 6px;
  border: 1px solid var(--border);
  border-radius: 5px;
  font: 11px var(--font);
  text-align: center;
  color: var(--text-primary);
  background: var(--bg-input);
  cursor: pointer;
}

.hotkey-input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-light);
}

.hotkey-clear {
  flex: 0 0 20px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary);
  font: 16px/20px var(--font);
  cursor: pointer;
}

.hotkey-clear:hover {
  background: var(--bg-hover);
  color: var(--danger);
}

.hotkey-error {
  padding: 4px;
  font-size: 11px;
  color: var(--danger);
}
</style>
