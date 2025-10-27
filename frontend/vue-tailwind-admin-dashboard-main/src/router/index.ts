import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { left: 0, top: 0 }
  },
  routes: [
    /*
     * EVENTS
     */
    {
      path: '/events',
      name: 'events',
      component: () => import('../views/Events/List.vue'),
      meta: {
        title: 'Eventos',
      },
    },
    /*{
      path: '/event/:id',
      name: 'event-details',
      component: () => import('../views/Events/Details.vue'),
      meta: {
        title: 'Detalles del Evento',
      },
    },*/
    {
      path: '/admin/new-event',
      name: 'admin-new-event',
      component: () => import('../views/Events/Admin/NewEvent.vue'),
      meta: {
        title: 'Administrar Nueva Evento',
        requiresAdminAuth: true,
      },
    },
    {
      path: '/admin/edit-event',
      name: 'admin-edit-event',
      component: () => import('../views/Events/Admin/EditEvent.vue'),
      meta: {
        title: 'Adminitrar Edición de Evento',
        requiresAdminAuth: true,
      },
    },
    {
      path: '/admin/events',
      name: 'admin-list-event',
      component: () => import('../views/Events/Admin/ListEvents.vue'),
      meta: {
        title: 'Adminitrar listado de Evento',
        requiresAdminAuth: true,
      },
    },
    {
      path: '/admin/users',
      name: 'admin-list-users',
      component: () => import('../views/Users/Admin/ListUsers.vue'),
      meta: {
        title: 'Adminitrar listado de Usuarios',
        requiresAdminAuth: true,
      },
    },
    {
      path: '/admin/new-user',
      name: 'admin-new-user',
      component: () => import('../views/Users/Admin/NewUser.vue'),
      meta: {
        title: 'Adminitrar Nuevo Usuario',
        requiresAdminAuth: true,
      },
    },
    {
      path: '/admin/reservations-redeem',
      name: 'admin-reservations-redeem',
      component: () => import('../views/Reservations/Admin/Redeem.vue'),
      meta: {
        title: 'Validar Reservación',
        requiresAdminAuth: true,
      },
    },
    /*{
      path: '/admin/edit-user',
      name: 'admin-edit-user',
      component: () => import('../views/Users/Admin/EditUser.vue'),
      meta: {
        title: 'Adminitrar Editar Usuario',
        requiresAdminAuth: true,
      },
    },*/
    {
      path: '/checkout/return',
      name: 'openpay-checkout-return',
      component: () => import('../views/Checkout/OpenPayReturn.vue'),
      meta: {
        title: 'OpenPay Checkout Return',
      },
    },
    {
      path: '/',
      name: 'Ecommerce',
      component: () => import('../views/Ecommerce.vue'),
      meta: {
        title: 'eCommerce Dashboard',
      },
    },
    {
      path: '/calendar',
      name: 'Calendar',
      component: () => import('../views/Others/Calendar.vue'),
      meta: {
        title: 'Calendar',
      },
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('../views/Others/UserProfile.vue'),
      meta: {
        title: 'Profile',
      },
    },
    {
      path: '/form-elements',
      name: 'Form Elements',
      component: () => import('../views/Forms/FormElements.vue'),
      meta: {
        title: 'Form Elements',
      },
    },
    {
      path: '/basic-tables',
      name: 'Basic Tables',
      component: () => import('../views/Tables/BasicTables.vue'),
      meta: {
        title: 'Basic Tables',
      },
    },
    {
      path: '/line-chart',
      name: 'Line Chart',
      component: () => import('../views/Chart/LineChart/LineChart.vue'),
    },
    {
      path: '/bar-chart',
      name: 'Bar Chart',
      component: () => import('../views/Chart/BarChart/BarChart.vue'),
    },
    {
      path: '/alerts',
      name: 'Alerts',
      component: () => import('../views/UiElements/Alerts.vue'),
      meta: {
        title: 'Alerts',
      },
    },
    {
      path: '/avatars',
      name: 'Avatars',
      component: () => import('../views/UiElements/Avatars.vue'),
      meta: {
        title: 'Avatars',
      },
    },
    {
      path: '/badge',
      name: 'Badge',
      component: () => import('../views/UiElements/Badges.vue'),
      meta: {
        title: 'Badge',
      },
    },

    {
      path: '/buttons',
      name: 'Buttons',
      component: () => import('../views/UiElements/Buttons.vue'),
      meta: {
        title: 'Buttons',
      },
    },

    {
      path: '/images',
      name: 'Images',
      component: () => import('../views/UiElements/Images.vue'),
      meta: {
        title: 'Images',
      },
    },
    {
      path: '/videos',
      name: 'Videos',
      component: () => import('../views/UiElements/Videos.vue'),
      meta: {
        title: 'Videos',
      },
    },
    {
      path: '/blank',
      name: 'Blank',
      component: () => import('../views/Pages/BlankPage.vue'),
      meta: {
        title: 'Blank',
      },
    },

    {
      path: '/error-404',
      name: '404 Error',
      component: () => import('../views/Errors/FourZeroFour.vue'),
      meta: {
        title: '404 Error',
      },
    },

    {
      path: '/admin/signin',
      name: 'AdminSignin',
      component: () => import('../views/Auth/Signin.vue'),
      meta: {
        title: 'Signin',
      },
    },
    {
      path: '/signup',
      name: 'Signup',
      component: () => import('../views/Auth/Signup.vue'),
      meta: {
        title: 'Signup',
      },
    },
  ],
})

export default router

router.beforeEach((to, from, next) => {
  document.title = `Sistema de reservas en línea Lapa Lapa`

  const { user } = useAuthStore()
  const requiresAdminAuth = to.matched.some((record) => record.meta.requiresAdminAuth)

  if (requiresAdminAuth && !user.token) {
    // If not logged in, redirect to login
    next({ name: 'AdminSignin' })
  } else {
    // Otherwise, proceed as normal
    next()
  }
})
