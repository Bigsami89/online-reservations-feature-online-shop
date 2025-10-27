import {
  createPresignedDownloadUrl,
  createPresignedUploadUrl,
} from "./controller.js";

export default function (fastify, opts, done) {
  fastify.post("/upload/presigned/url", createPresignedUploadUrl);
  fastify.post("/download/presigned/url", createPresignedDownloadUrl);

  done();
}
