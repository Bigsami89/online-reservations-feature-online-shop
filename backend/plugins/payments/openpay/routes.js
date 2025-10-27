import { paymentWebhook } from "./controller.js";

export default function (fastify, opts, done) {
  fastify.post("/webhook/openpay/completed", paymentWebhook);

  fastify.post("/webhook/openpay/completed/v2", paymentWebhook);

  done();
}
