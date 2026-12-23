import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { registerAuth } from './domains/auth'
import { watchInstall } from './shared/utils/install'
import { hideSplash } from './shared/utils/splash'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './shared/styles/tokens.css'
import './shared/styles/global.css'

if (import.meta.env.DEV) void import('./shared/styles/dev.css')

// 아이폰 Safari는 터치 이벤트를 듣는 곳이 있어야 누름 효과(:active)를 보여 준다
document.addEventListener('touchstart', () => {}, { passive: true })

watchInstall()

const app = createApp(App)

const pinia = createPinia()

app.use(pinia)
const restoreLogin = registerAuth(pinia)
app.use(router)

// FUNC-AUTH-004 새로고침으로 비워진 로그인 상태를 되살린 뒤 화면을 띄운다
void restoreLogin(window.location.pathname).finally(() => {
  app.mount('#app')
  void hideSplash()
})
