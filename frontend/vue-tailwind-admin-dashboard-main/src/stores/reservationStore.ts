import { defineStore } from 'pinia'
import Api from '../services/api'
import AlertService from '@/services/alert-service'
import { API_URL } from '@/services/api-constants'

interface Reservation {
  email: string
  quantity: number
  timeslotId: string
  fullname?: string
  eventId: string
}

interface CheckReservation {
  email: string
  code: string
  reservationId?: string
}

export const useReservationStore = defineStore('reservationStore', {
  state: (): { reservations: Reservation[]; currentReservation: any; checkReservation: any } => ({
    reservations: [],
    currentReservation: null,
    checkReservation: null,
  }),
  actions: {
    async create(reservationPayload: Reservation) {
      try {
        const res = await Api.post(API_URL.RESERVATION.CREATE, reservationPayload)
        this.reservations.push(res.data)
        //AlertService.success('Crear reservación', 'Se creó exitosamente la reservación')
        const link = res.data.payment.checkout_link
        window.location.href = link // This will redirect immediately!
      } catch (error) {
        console.error(error)
        AlertService.error(
          'Crear reservación',
          'Ocurrió un error al crear la reservación, intente de nuevo por favor',
        )
      }
    },
    async getReservationStatus(reservationId: string) {
      try {
        const res = await Api.get(API_URL.RESERVATION.STATUS + '/' + reservationId)
        this.currentReservation = res.data
      } catch (error) {
        console.error(error)
        AlertService.error(
          'Estatus de reservación',
          'Ocurrió un error al obtener el estatus de la reservación, intente de nuevo por favor',
        )
      }
    },
    async checkReservation(reservation: CheckReservation) {
      try {
        const res = await Api.post(API_URL.RESERVATION.CHECK, reservation)
        this.checkReservation = res.data
        return true
      } catch (error) {
        console.error(error)
        AlertService.error(
          'Estatus de reservación',
          'Ocurrió un error al obtener el estatus de la reservación, intente de nuevo por favor',
        )
      }
    },
    async reservationRedeem(reservation: CheckReservation) {
      try {
        const res = await Api.put(API_URL.RESERVATION.REDEEM, reservation)
        this.checkReservation = res.data
        return true
      } catch (error) {
        console.error(error)
        AlertService.error(
          'Estatus de reservación',
          'Ocurrió un error al validar la reservación, intente de nuevo por favor',
        )
      }
    },
  },
  persist: true,
})
