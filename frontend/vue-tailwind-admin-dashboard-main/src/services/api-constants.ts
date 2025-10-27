export const S3_DOMAIN =
  import.meta.env.VITE_S3_DOMAIN || 'https://lapa-online-reservations.s3.us-east-1.amazonaws.com/'

export const API_URL = {
  EVENT: {
    CREATE: '/event',
    UPDATE: '/event',
    DELETE: '/event',
    LIST: '/events',
  },
  FILE: {
    UPLOAD: '/upload/presigned/url',
  },
  RESERVATION: {
    LIST: '/reservations',
    CREATE: '/reservation',
    STATUS: '/reservation/status',
    CHECK: '/reservation/check',
    REDEEM: '/reservation/redeem',
  },
  USERS: {
    ADMIN: {
      NEW_USER: '/admin/user',
      UPDATE_USER: '/admin/user',
      LIST: '/admin/users',
      DELETE: '/admin/user',
    },
  },
  AUTH: {
    ADMIN: {
      LOGIN: '/auth/admin/login',
    },
    USER: {
      SEND_CODE_SESSION: '/auth/email/login/code',
      VERIFY_CODE_SESSION: '/auth/email/login/code/verify',
    },
  },
}
