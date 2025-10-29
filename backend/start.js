import Fastify from "fastify";
import app from "./app.js";

const fastify = Fastify({ 
  logger: {
    level: 'info'
  }
});

fastify.register(app);

const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server listening on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();