import fp from "fastify-plugin";
import TransactionSchema from "./models/transactions.js";

export default fp((fastify, opts, done) => {
  //Init Models
  const mongoose = fastify.mongoose;
  mongoose.model("Transactions", TransactionSchema);

  //Init Additionals
  fastify.register(import("./openpay/index.js"), opts.openpay);

  done();
});
