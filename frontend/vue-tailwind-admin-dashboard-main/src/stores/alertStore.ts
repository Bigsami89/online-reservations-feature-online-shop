import { reactive } from 'vue'

export type AlertType = 'success' | 'warning' | 'error' | 'info'

export interface AlertItem {
  id: number
  type: AlertType
  title: string
  message: string
  visible: boolean
}

interface AddAlertOptions {
  type: AlertType
  title: string
  message: string
  duration?: number | null // ms; null = no auto-close
}

export const alertStore = reactive({
  alerts: [] as AlertItem[],
})

let id = 0

export function addAlert({ type, title, message, duration = 5000 }: AddAlertOptions) {
  const alert: AlertItem = {
    id: ++id,
    type,
    title,
    message,
    visible: true,
  }
  alertStore.alerts.push(alert)
  if (duration !== null) {
    setTimeout(() => removeAlert(alert.id), duration)
  }
}

export function removeAlert(alertId: number) {
  const idx = alertStore.alerts.findIndex((a) => a.id === alertId)
  if (idx !== -1) alertStore.alerts.splice(idx, 1)
}
