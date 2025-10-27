import Fastify from "fastify";
import dotenv from "dotenv";
import fastifyJwt from "fastify-jwt";

dotenv.config();

// Instantiate Fastify
const fastify = Fastify();

// Plugins
fastify.register(fastifyJwt, { secret: process.env.JWT_SECRET });
fastify.register(import("./plugins/mongo/index.js"), {
  uri: process.env.MONGO_URI,
});
fastify.register(import("./plugins/mailgun/index.js"), {
  apiKey: process.env.MAILGUN_API_KEY,
  domain: process.env.MAILGUN_DOMAIN,
  from: process.env.MAILGUN_FROM,
});
fastify.register(import("./plugins/S3/index.js"));

const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    await fastify.listen({ port });
    fastify.log.info(`Server running at http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
start();