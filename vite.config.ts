import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// base 由环境变量控制：GitHub Pages 下为 /design-museum/，本地与 Vercel 为 /
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss()],
  // 预渲染脚本靠它查每个页面对应的 chunk 与字体文件名，写进预加载标签
  build: { manifest: true },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'node',
  },
})
