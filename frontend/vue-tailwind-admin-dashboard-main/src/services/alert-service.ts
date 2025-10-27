import { addAlert } from '../stores/alertStore'

const AlertService = {
  success(title: string, message: string, duration?: number) {
    addAlert({ type: 'success', title, message, duration })
  },
  warning(title: string, message: string, duration?: number) {
    addAlert({ type: 'warning', title, message, duration })
  },
  error(title: string, message: string, duration?: number) {
    addAlert({ type: 'error', title, message, duration })
  },
  info(title: string, message: string, duration?: number) {
    addAlert({ type: 'info', title, message, duration })
  },
}

export default AlertService
