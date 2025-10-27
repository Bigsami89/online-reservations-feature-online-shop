import validator from "validator";

// Helper for email format
const isValidEmail = (email) => {
  return typeof email === "string" && /^\S+@\S+\.\S+$/.test(email);
};

const validateReservation = (payload) => {
  const { eventId, timeslotId, email, fullname, quantity } = payload;

  return (
    !eventId ||
    typeof eventId !== "string" ||
    !timeslotId ||
    typeof timeslotId !== "string" ||
    !fullname ||
    typeof fullname !== "string" ||
    fullname.trim().length < 2 ||
    typeof quantity !== "number" ||
    !isValidEmail(email)
  );
};

const splitNameAndLastName = (fullName) => {
  if (typeof fullName !== "string" || !fullName.trim()) {
    return { firstName: "", lastName: "" };
  }

  // Remove extra spaces and split
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: "" };
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
};

const sanitizeReservationInput = (input) => ({
  eventId: validator.escape(String(input.eventId || "")),
  timeslotId: validator.escape(String(input.timeslotId || "")),
  email: validator.normalizeEmail(input.email || ""),
  fullname: validator.escape((input.fullname || "").trim()),
  quantity: Number(input.quantity) || 1,
});

export async function generateReservation(request, reply) {
  const fastify = request.server;

  // Sanitize FIRST
  const sanitized = sanitizeReservationInput(request.body);

  // Validate body
  if (validateReservation(sanitized)) {
    return reply.status(400).send({ error: "Invalid reservation payload" });
  }

  // Start Mongo transaction
  const mongoose = fastify.mongoose;
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { eventId, timeslotId, email, fullname, quantity } = sanitized;

    // Now get the reservation and timeslot
    const qty = Math.max(Number(quantity) || 1, 1);

    const { Event, Reservation } = mongoose.models;

    // Build the query for an event with enough remaining in the right timeslot
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        "timeSlots._id": timeslotId,
        "timeSlots.remaining": { $gte: qty }, // Only update if enough remaining
      },
      {
        $inc: { "timeSlots.$.remaining": -qty },
      },
      { new: true, session } // Return the updated document
    );

    if (!event) {
      return reply.status(400).send({
        error: "No hay más boletos para comprar",
      });
    }

    const updatedSlot = event.timeSlots.id(timeslotId);
    const totalAmount = updatedSlot.price * quantity;

    // Create reservation (with all requested slots)
    const reservation = new Reservation({
      email,
      fullname,
      event: eventId,
      timeslots: [updatedSlot],
      totalAmount,
      payment: {},
      quantity: qty,
    });

    await reservation.save({ session });

    const { firstName, lastName } = splitNameAndLastName(fullname);

    const payment = await fastify.createPaymentLink({
      totalAmount,
      title: event.title,
      reservationId: reservation._id,
      firstName,
      lastName,
      email,
    });

    await session.commitTransaction();

    // 9. Send back reservation + payment link
    //console.log(payment);
    return reply.send({
      payment,
    });
  } catch (err) {
    console.log(err);
    await session.abortTransaction();
    reply
      .status(500)
      .send({ error: "Something went wrong trying to create a reservation" });
  } finally {
    session.endSession();
  }
}

export async function getReservationStatus(request, reply) {
  const fastify = request.server;

  // Get the reservation ID from route params
  const reservationId = request.params.id;

  try {
    const { Reservation } = fastify.mongoose.models;

    // Find the reservation by ID
    const reservation = await Reservation.findById(reservationId);

    if (!reservation) {
      return reply.status(404).send({ error: "Reservation not found" });
    }

    // Check status
    reply.send(reservation);
  } catch (err) {
    fastify.log.error(err);
    return reply
      .status(500)
      .send({ error: "Failed to fetch reservation status" });
  }
}

export async function reservationCheck(request, reply) {
  const fastify = request.server;
  try {
    let { email, code, reservationId } = request.body;

    if (!email || !code) {
      return reply.status(400).send({ message: "Email and code are required" });
    }

    reservationId = validator.escape(String(reservationId || ""));
    code = validator.escape(String(code || ""));
    email = validator.normalizeEmail(email || "");

    let query = { email, code, status: "paid" };
    if (reservationId !== "") query["_id"] = reservationId;

    const { Reservation } = fastify.mongoose.models;
    const reservation = await Reservation.findOne(query);

    if (!reservation)
      return reply.status(404).send({ message: "Reservation not found" });

    // Optionally return reservation data:
    return reply.send({ success: true, reservation });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: "Failed to fetch reservation" });
  }
}

export async function redeemReservation(request, reply) {
  const fastify = request.server;
  try {
    let { email, code, reservationId } = request.body;

    if (!email || !code) {
      return reply.status(400).send({ message: "Email and code are required" });
    }

    reservationId = validator.escape(String(reservationId || ""));
    code = validator.escape(String(code || ""));
    email = validator.normalizeEmail(email || "");

    let query = { email, code, status: "paid" };
    if (reservationId !== "") query["_id"] = reservationId;

    const { Reservation } = fastify.mongoose.models;
    const reservation = await Reservation.findOne(query);

    if (!reservation)
      return reply.status(404).send({ message: "Reservation not found" });

    if (reservation.status === "redeemed") {
      return reply
        .status(400)
        .send({ message: "Reservation already redeemed" });
    }

    reservation.status = "redeemed";
    await reservation.save();

    return reply.send({ success: true });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: "Failed to validate reservation" });
  }
}
