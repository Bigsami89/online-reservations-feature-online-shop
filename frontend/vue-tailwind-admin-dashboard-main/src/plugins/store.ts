import { useEventStore } from '@/stores/eventStore'
import { useReservationStore } from '@/stores/reservationStore'
import { useAuthStore } from '@/stores/authStore'
import { useUserStore } from '@/stores/userStore'
import type { App } from 'vue'

const storePlugin = {
  install(app: App, option: any) {
    const eventStore = useEventStore(option.pinia)
    const reservationStore = useReservationStore(option.pinia)
    const authStore = useAuthStore(option.pinia)
    const userStore = useUserStore(option.pinia)

    app.config.globalProperties.$eventStore = eventStore
    app.config.globalProperties.$reservationStore = reservationStore
    app.config.globalProperties.$authStore = authStore
    app.config.globalProperties.$userStore = userStore
  },
}

export default storePlugin
