import AdminSchema from "./models/AdminUser.js";
import initRoutes from "./routes.js";
import fp from "fastify-plugin";
import AdminSession from "./middleware/adminSession.js";
import { newAdminUser } from "./controller.js";

export default fp((fastify, opts, done) => {
  const { defaultAdminUser, saltRounts } = opts;

  //Include models
  const mongoose = fastify.mongoose;
  const Admin = mongoose.model("Admin", AdminSchema);

  // Create default and init values
  newAdminUser(defaultAdminUser, saltRounts, Admin);

  //Middlewares
  fastify.decorate("AdminSession", AdminSession);

  //Include routes
  fastify.register(initRoutes);

  // Additional decorators
  fastify.decorate("saltRounds", saltRounts);

  done();
});
