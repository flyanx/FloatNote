import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,    // 移除所有 console.* 调用
        drop_debugger: true,   // 移除 debugger 语句
      },
      format: {
        comments: false,       // 移除注释
      },
    },
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        screenshot: resolve(__dirname, 'screenshot.html')
      },
      output: {
        manualChunks: {
          // 静态依赖拆分（docx/mammoth 已动态导入，Vite 自动拆分）
          'vendor-vue': ['vue', 'vue-i18n'],
          'vendor-marked': ['marked'],
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173,
    watch: {
      ignored: ['**/src-tauri/target/**']
    }
  }
})
