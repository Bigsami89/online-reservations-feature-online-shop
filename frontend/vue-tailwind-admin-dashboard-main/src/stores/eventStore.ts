import { defineStore } from 'pinia'
import { reactive } from 'vue'
import Api from '../services/api'
import AlertService from '@/services/alert-service'
import { API_URL } from '@/services/api-constants'

interface TimeSlots {
  time: string
  capacity: number
  price: number
  remaining?: number
}

interface Event {
  id?: string | null
  title: string
  description: string
  images?: [string] | []
  timeSlots: [TimeSlots] | []
  active: boolean
}

interface Events {
  data: Event[]
}

export const useEventStore = defineStore('eventStore', {
  state: (): { events: Events; currentEvent: Event } => ({
    events: reactive({
      data: [],
    }),
    currentEvent: reactive({
      id: null,
      title: '',
      description: '',
      images: [],
      timeSlots: [],
      active: true,
    }),
  }),
  actions: {
    list() {
      Api.get(API_URL.EVENT.LIST)
        .then((res) => {
          this.events.data = res.data
        })
        .catch((err) => {
          console.error(err)
          AlertService.error('Obtener eventos', 'Ocurrió un error al intentar obtener los eventos')
        })
    },
    async add(eventPayload: Event) {
      try {
        await Api.post(API_URL.EVENT.CREATE, eventPayload)
        AlertService.success('Crear evento', 'Se creo el evento correctamente')
        return true
      } catch (error) {
        console.error(error)
        AlertService.error('Crear evento', 'Ocurrió un error al crear evento')
      }
      /*Api.post(API_URL.EVENT.CREATE, eventPayload)
        .then((res) => {
          AlertService.success('Crear evento', 'Se creo el evento correctamente')
        })
        .catch((err) => {
          console.error(err)
          AlertService.error('Crear evento', 'Ocurrió un error al crear evento')
        })*/
    },
    update(eventPayload: Event) {
      Api.put(API_URL.EVENT.UPDATE + '/' + eventPayload.id, eventPayload)
        .then((res) => {
          console.log(res.data)
          AlertService.success('Actualizar evento', 'Se actualizo el evento correctamente')
        })
        .catch((err) => {
          console.error(err)
          AlertService.error('Actualizar evento', 'Ocurrió un error al actualizar el evento')
        })
    },
    remove(id: string) {},
    set(event: Event) {
      this.currentEvent = event
    },
  },
  persist: true,
})
