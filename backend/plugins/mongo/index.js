// src/plugins/mongo.js
import fp from "fastify-plugin";
import mongoose from "mongoose";

export default fp(async (fastify, opts) => {
  const { uri, mongooseOptions = {} } = opts;
  if (!uri) {
    throw new Error("MongoDB URI (opts.uri) is required");
  }

  // Opciones por defecto + las que reciba el usuario
  const optsWithDefaults = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    ...mongooseOptions,
  };

  try {
    fastify.log.info("🔗 Connecting to MongoDB...");
    // Conecta y espera la promesa
    await mongoose.connect(uri, optsWithDefaults);
    fastify.log.info("✅ MongoDB connected");
  } catch (err) {
    fastify.log.error(err, "❌ MongoDB connection error");
    throw err;
  }

  // Configuraciones globales (si las necesitas)
  mongoose.set("strictQuery", false);

  fastify.decorate("mongoose", mongoose);

  // Asegúrate de cerrar al shutdown de Fastify
  fastify.addHook("onClose", async (instance, done) => {
    fastify.log.info("🔌 Closing MongoDB connection");
    await mongoose.disconnect();
    done();
  });
});
