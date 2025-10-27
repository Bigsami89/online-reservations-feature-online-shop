import { sendLoginCode, verifyCode } from "./controller.js";

export default function init(fastify, opts, done) {
  fastify.post("/auth/email/login/code", sendLoginCode);
  fastify.post("/auth/email/login/code/verify", verifyCode);

  done();
}
