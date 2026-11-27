import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { copyFileSync, mkdirSync, existsSync } from 'fs'

// 确保 icons 目录存在
const iconsDir = resolve(__dirname, 'icons')
if (!existsSync(iconsDir)) {
  mkdirSync(iconsDir, { recursive: true })
}

// 复制 manifest 到 dist
const manifestSrc = resolve(__dirname, 'manifest.json')
const manifestDst = resolve(__dirname, 'dist/manifest.json')
const iconsSrcDir = resolve(__dirname, 'icons')
const iconsDstDir = resolve(__dirname, 'dist/icons')

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'chrome-extension',
      closeBundle() {
        // 复制 manifest
        copyFileSync(manifestSrc, manifestDst)
        
        // 复制图标目录
        if (existsSync(iconsSrcDir)) {
          if (!existsSync(iconsDstDir)) {
            mkdirSync(iconsDstDir, { recursive: true })
          }
          const files = ['icon16.png', 'icon48.png', 'icon128.png']
          files.forEach(file => {
            const src = resolve(iconsSrcDir, file)
            const dst = resolve(iconsDstDir, file)
            if (existsSync(src)) {
              copyFileSync(src, dst)
            }
          })
        }
        
        // 复制 popup.html
        copyFileSync(resolve(__dirname, 'popup.html'), resolve(__dirname, 'dist/popup.html'))
      }
    }
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'popup.html'),
      },
    },
  },
})