import Fastify from "fastify";
import dotenv from "dotenv";
import fastifyJwt from "fastify-jwt";

dotenv.config();

// Instantiate Fastify
const fastify = Fastify({ logger: true });

// Plugins obligatorios
fastify.register(fastifyJwt, { secret: process.env.JWT_SECRET });
fastify.register(import("./plugins/mongo/index.js"), {
  uri: process.env.MONGO_URI,
});

// Plugins opcionales - solo si están configurados
if (process.env.MAILGUN_API_KEY && process.env.MAILGUN_DOMAIN) {
  fastify.register(import("./plugins/mailgun/index.js"), {
    apiKey: process.env.MAILGUN_API_KEY,
    domain: process.env.MAILGUN_DOMAIN,
    from: process.env.MAILGUN_FROM,
  });
  fastify.log.info("✅ Mailgun plugin registered");
} else {
  fastify.log.warn("⚠️  Mailgun not configured - email features disabled");
}

if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  fastify.register(import("./plugins/S3/index.js"), {
    region: process.env.AWS_REGION,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    bucket: process.env.S3_BUCKET,
    signedUrlExpiresIn: 3000,
    publicReadLinks: true,
    folder: "images",
  });
  fastify.log.info("✅ S3 plugin registered");
} else {
  fastify.log.warn("⚠️  S3 not configured - file upload features disabled");
}

const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    await fastify.listen({ port, host: '0.0.0.0' });
    fastify.log.info(`🚀 Server running at http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
start();
