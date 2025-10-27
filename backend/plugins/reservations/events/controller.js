/**
 * GET /api/events
 */
export async function listEventsController(request, reply) {
  const { Event } = request.server.mongoose.models;
  const events = await Event.find({ deleted: false }).lean();
  return reply.send(events);
}

/**
 * GET /api/events/:id
 */
export async function getEventController(request, reply) {
  const { Event } = request.server.mongoose.models;
  const { id } = request.params;
  const event = await Event.findOne({ _id: id, deleted: false }).lean();
  if (!event) {
    return reply.status(404).send({ message: "Evento no encontrado" });
  }
  return reply.send(event);
}

/**
 * POST /api/events
 */
export async function createEventController(request, reply) {
  const fastify = request.server;
  const { Event } = fastify.mongoose.models;
  try {
    const payload = request.body;
    const event = new Event(payload);
    await event.save();
    return reply.status(201).send(event);
  } catch (err) {
    return reply.status(400).send({ message: err.message });
  }
}

/**
 * PUT /api/events/:id
 */
export async function updateEventController(request, reply) {
  const { Event } = request.server.mongoose.models;
  const { id } = request.params;
  const updates = request.body;
  try {
    const event = await Event.findOneAndUpdate(
      { _id: id, deleted: false },
      updates,
      { new: true, runValidators: true }
    ).lean();
    if (!event) {
      return reply
        .status(404)
        .send({ message: "Evento no encontrado o eliminado" });
    }
    return reply.send(event);
  } catch (err) {
    return reply.status(400).send({ message: err.message });
  }
}

/**
 * DELETE /api/events/:id
 */
export async function deleteEventController(request, reply) {
  const { Event } = request.server.mongoose.models;
  const { id } = request.params;
  const event = await Event.findOneAndUpdate(
    { _id: id, deleted: false },
    { deleted: true, deletedAt: new Date() },
    { new: true }
  ).lean();
  if (!event) {
    return reply
      .status(404)
      .send({ message: "Evento no encontrado o ya eliminado" });
  }
  return reply.send({
    message: "Evento eliminado (soft delete) correctamente",
  });
}
