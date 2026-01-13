import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // 生产环境基础路径
  base: './',
  define: {
    // 注入 API_KEY，防止代码中引用 process 时报错
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY || '')
  },
  build: {
    // 确保输出到 dist 文件夹，这是 Vercel 的默认识别目录
    outDir: 'dist',
    sourcemap: false
  }
});