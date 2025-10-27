import fp from "fastify-plugin";
import Openpay from "openpay";
import { createPaymentLink } from "./controller.js";
import initRoutes from "./routes.js";

export default fp((fastify, opts, done) => {
  const { merchantId, privateKey, isProduction, frontendUrl } = opts;

  // Init Openpay client
  const openpay = new Openpay(merchantId, privateKey, isProduction);

  fastify.register(initRoutes);

  // Expose Openpay instance to the rest of your app
  fastify.decorate("Openpay", openpay);

  fastify.decorate("createPaymentLink", (checkoutData) =>
    createPaymentLink(fastify, {
      ...checkoutData,
      merchantId,
      isProduction,
      frontendUrl,
      privateKey,
    })
  );

  done();
});
