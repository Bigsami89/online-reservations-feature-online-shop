import {
  listEventsController,
  getEventController,
  createEventController,
  updateEventController,
  deleteEventController,
} from "./controller.js";

export default function (fastify, opts, done) {
  // Listar todos los eventos (público)
  fastify.get("/events", listEventsController);

  // Obtener un evento por ID (público)
  fastify.get("/event/:id", getEventController);

  // Crear un nuevo evento (admin)
  fastify.post(
    "/event",
    { preValidation: [fastify.AdminSession] },
    createEventController
  );

  // Actualizar un evento existente (admin)
  fastify.put(
    "/event/:id",
    { preValidation: [fastify.AdminSession] },
    updateEventController
  );

  // Eliminar un evento (admin)
  fastify.delete(
    "/event/:id",
    { preValidation: [fastify.AdminSession] },
    deleteEventController
  );

  done();
}
