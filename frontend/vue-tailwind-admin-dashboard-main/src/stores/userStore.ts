import AlertService from '@/services/alert-service'
import Api from '@/services/api'
import { API_URL } from '@/services/api-constants'
import { defineStore } from 'pinia'

interface User {
  _id?: string
  fullname: string
  email: string
}

interface NewAdminUser {
  fullname: string
  email: string
  password: string
}

export const useUserStore = defineStore('userStore', {
  state: (): { users: User[]; adminUsers: User[] } => ({
    users: [],
    adminUsers: [],
  }),
  actions: {
    async adminList() {
      const res = await Api.get(API_URL.USERS.ADMIN.LIST)
      this.adminUsers = res.data
    },
    async remove(id: string) {
      try {
        await Api.delete(API_URL.USERS.ADMIN.DELETE + '/' + id)
        const idx = this.adminUsers.findIndex((user) => user._id === id)
        if (idx !== -1) {
          this.adminUsers.splice(idx, 1)
        }
        return true
      } catch (error) {
        AlertService.error(
          'Eliminar Usuario Administrador',
          'Ocurrió un error al intentar eliminar un usuario administrador, por favor intente de nuevo',
        )
      }
    },
    async newAdminUser(payload: NewAdminUser) {
      try {
        const newAdmin = await Api.post(API_URL.USERS.ADMIN.NEW_USER, payload)
        this.adminUsers.push(newAdmin.data)
        AlertService.success('Creación Usuario Administrador', 'Se creó el usuario exitosamente')
        return true
      } catch (error) {
        AlertService.error(
          'Crear Usuario Administrador',
          'Ocurrió un error al intentar crear un usuario administrador',
        )
      }
    },
  },
  persist: true,
})
