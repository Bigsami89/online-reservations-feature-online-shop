import {
  uploadImageFromUrlToS3
} from "./controller.js";
import { S3Client } from "@aws-sdk/client-s3";
import { FileSchema } from "./models/file.js";
import fileRoutes from "./routes.js";
import fp from "fastify-plugin";

export default fp((fastify, opts, done) => {
  //Init models
  const mongoose = fastify.mongoose;
  mongoose.model("File", FileSchema);

  // Init Routes
  fastify.register(fileRoutes);

  // Init Additionals
  const {
    region,
    accessKeyId,
    secretAccessKey,
    bucket,
    signedUrlExpiresIn,
    publicReadLinks,
    folder
  } = opts;

  const S3 = new S3Client({
    region,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  // Expose S3 client if needed for direct usage
  fastify.decorate("S3Client", S3);
  fastify.decorate("S3Config", {
    bucket,
    signedUrlExpiresIn,
    publicReadLinks,
    folder
  });

  fastify.decorate("uploadImageFromUrlToS3", (imageUrl, folder) =>
    uploadImageFromUrlToS3(fastify, imageUrl, folder)
  );

  done();
});
