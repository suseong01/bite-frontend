// FUNC-AUTH-004 Access Token은 메모리에만 둔다. localStorage·sessionStorage에 저장하지 않는다.
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null)

  function setToken(token: string) {
    accessToken.value = token
  }

  function clear() {
    accessToken.value = null
  }

  return { accessToken, setToken, clear }
})
