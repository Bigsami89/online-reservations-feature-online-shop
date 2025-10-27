import { defineStore } from 'pinia'
import { reactive } from 'vue'
import { API_URL } from '@/services/api-constants'
import Api from '@/services/api'
import AlertService from '@/services/alert-service'

interface SendSessionCode {
  email: string
}

interface VerifySessionCode {
  code: string
  email: string
}

interface User {
  fullname: string | null
  email: string | null
  token?: string | null
  role: string | null
}

interface AdminLogin {
  email: string
  password: string
}

const defaultUserState: User = {
  fullname: null,
  email: null,
  token: null,
  role: 'user',
}

export const useAuthStore = defineStore('authStore', {
  state: (): { user: User } => ({
    user: reactive({ ...defaultUserState }),
  }),
  actions: {
    async adminLogin(user: AdminLogin) {
      try {
        const res: any = await Api.post(API_URL.AUTH.ADMIN.LOGIN, user)
        this.user = res.data
        return true
      } catch (error) {
        AlertService.error(
          'Iniciar Sesión',
          'Ocurrió un error al intentar iniciar sesión como administrador',
        )
      }
    },    
    logout() {
      this.user = defaultUserState
    },
    sendCodeSession(payload: SendSessionCode) {
      Api.post(API_URL.AUTH.USER.SEND_CODE_SESSION, payload)
        .then((res) => {
          AlertService.error(
            'Verificar Email',
            'Se envió correctamente el código de verificación. Por favor, revise su correo!',
          )
        })
        .catch((err) => {
          console.error(err)
          AlertService.error(
            'Verificar Email',
            'Ocurrió un error al intentar enviar el código de verificación, por favor, intente de nuevo',
          )
        })
    },
    verifyCodeSession(payload: VerifySessionCode) {
      Api.post(API_URL.AUTH.USER.VERIFY_CODE_SESSION, payload)
        .then((res) => {
          this.user = res.data
        })
        .catch((err) => {
          console.error(err)
          AlertService.error(
            'Verificar Email',
            'Ocurrió un error al intentar verificar el código, por favor, intente de nuevo',
          )
        })
    },
  },
  persist: true,
})
