import fp from "fastify-plugin";
import UserSchema from "./models/User.js";
import userRoutes from "./routes.js";
import { registerUser } from "./controller.js";
import UserSession from "./middleware/userSession.js";

export default fp((fastify, opts, done) => {
  //Init models
  const mongoose = fastify.mongoose;
  mongoose.model("User", UserSchema);

  //Init middlewares
  fastify.decorate("UserSession", UserSession);
  
  //Init routes
  fastify.register(userRoutes);

  //Init additionals
  fastify.decorate("registerAndLoginUser", (user) => registerUser(user, fastify));

  done();
});
