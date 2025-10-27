import {
  loginAdminUser,
  createAdminUser,
  listAdminUsers,
  deleteAdminUser,
} from "./controller.js";

export default function init(fastify, opts, done) {
  fastify.post("/auth/admin/login", loginAdminUser);

  const protectedOpts = { preValidation: [fastify.AdminSession] };

  fastify.get("/admin/users", protectedOpts, listAdminUsers);
  fastify.post("/admin/user", protectedOpts, createAdminUser);
  fastify.delete("/admin/user/:id", protectedOpts, deleteAdminUser);

  done();
}
