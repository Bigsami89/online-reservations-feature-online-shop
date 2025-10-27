import {
  generateReservation,
  getReservationStatus,
  reservationCheck,
  redeemReservation,
} from "./controller.js";

export default function (fastify, opts, done) {
  fastify.post("/reservation", generateReservation);

  fastify.get("/reservation/status/:id", getReservationStatus);

  fastify.post(
    "/reservation/check",
    { preValidation: [fastify.AdminSession] },
    reservationCheck
  );

  fastify.put(
    "/reservation/redeem",
    { preValidation: [fastify.AdminSession] },
    redeemReservation
  );

  done();
}
