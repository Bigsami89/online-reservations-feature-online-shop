import fp from "fastify-plugin";
import fastifyJwt from "fastify-jwt";
import dotenv from "dotenv";
import fastifyCors from "@fastify/cors";

dotenv.config();

async function app(fastify, opts) {
  // Plugins
  fastify.register(fastifyCors, {
    // Allow requests from your frontend
    origin: [process.env.FRONTEND_URL, "http://localhost:5173"],
    //credentials: true, // if you use cookies
  });
  fastify.register(fastifyJwt, { secret: process.env.JWT_SECRET });
  fastify.register(import("./plugins/mongo/index.js"), {
    uri: process.env.MONGO_URI,
  });
  fastify.register(import("./plugins/mailgun/index.js"), {
    apiKey: process.env.MAILGUN_API_KEY,
    domain: process.env.MAILGUN_DOMAIN,
    from: process.env.MAILGUN_FROM,
  });
  fastify.register(import("./plugins/S3/index.js"), {
    region: process.env.AWS_REGION,
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    bucket: process.env.BUCKET,
    signedUrlExpiresIn: 3000,
    publicReadLinks: true,
    folder: "images",
  });
  fastify.register(import("./plugins/payments/index.js"), {
    openpay: {
      merchantId: process.env.OPENPAY_MERCHANT_ID,
      privateKey: process.env.OPENPAY_PRIVATE_KEY,
      isProduction: process.env.OPENPAY_PRODUCTION === "true",
      frontendUrl: process.env.FRONTEND_URL,
    },
  });
  fastify.register(import("./plugins/admin-auth/index.js"), {
    saltRounts: 10,
    defaultAdminUser: {
      fullname: process.env.FULLNAME,
      email: process.env.EMAIL,
      password: process.env.PASSWORD,
    },
  });
  fastify.register(import("./plugins/email-auth/index.js"));
  fastify.register(import("./plugins/reservations/index.js"));

  fastify.register(import("./plugins/qr/index.js"));
}

export default fp(app);
