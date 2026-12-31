import {defineConfig} from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  timeout: 30000,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL:'http://127.0.0.1:4192/doorman-site/', viewport:{width:1280,height:720}, timezoneId:'UTC' },
  webServer:{
    command:'npm run preview -- --host 127.0.0.1 --port 4192 --strictPort',
    url:'http://127.0.0.1:4192/doorman-site/',
    reuseExistingServer:false,
  },
})
