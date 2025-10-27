import eventRoutes from "./events/routes.js";
import EventSchema from "./models/Event.js";
import reservationRoutes from "./reservations/routes.js";
import ReservationSchema from "./models/Reservations.js";
import fp from "fastify-plugin";

export default fp((fastify, opts, done) => {
  //Include models
  const mongoose = fastify.mongoose;
  mongoose.model("Event", EventSchema);
  mongoose.model("Reservation", ReservationSchema);
  //Include routes
  fastify.register(eventRoutes);
  fastify.register(reservationRoutes);

  done();
});
