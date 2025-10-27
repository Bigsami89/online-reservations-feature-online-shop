import axios from "axios";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * @param fastify – your Fastify instance
 * @param imageUrl – string|URL for the image
 * @param folder – S3 prefix
 */
export const uploadImageFromUrlToS3 = async (
  fastify,
  imageUrl,
  folder = "covers"
) => {
  // 1) Pull the actual S3 client and config off Fastify
  const s3 = fastify.S3Client;
  const { bucket } = fastify.S3Config;

  // 2) Ensure imageUrl is a string or URL
  const urlObj =
    typeof imageUrl === "string"
      ? new URL(imageUrl)
      : imageUrl instanceof URL
      ? imageUrl
      : (() => {
          throw new TypeError("imageUrl must be a string or URL");
        })();

  // 3) Fetch a Readable stream
  const response = await axios.get(urlObj.toString(), {
    responseType: "stream",
  });

  // 4) Compute extension from urlObj.pathname
  const extRaw = path.extname(urlObj.pathname) || ".png";
  const ext = extRaw.split("?")[0] || ".png";

  // 5) Build S3 key
  const key = `${folder}/${uuidv4()}${ext}`;

  const parallelUpload = new Upload({
    client: s3, // your S3Client
    params: {
      Bucket: bucket,
      Key: key,
      Body: response.data, // Readable stream
      ContentType: response.headers["content-type"],
      ACL: "private",
    },
    queueSize: 4, // concurrency of multipart parts
    partSize: 5 * 1024 * 1024, // 5 MiB per part
  });

  await parallelUpload.done();
};

export const createPresignedDownloadUrl = async (request, reply) => {
  const fastify = request.server;
  const s3 = fastify.S3Client;
  const { bucket, signedUrlExpiresIn } = fastify.S3Config;
  const { key } = request.body;

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  const url = await getSignedUrl(s3, command, {
    expiresIn: signedUrlExpiresIn || 300,
  });

  reply.send(url);
};

export const createPresignedUploadUrl = async (request, reply) => {
  const fastify = request.server;
  const s3 = fastify.S3Client;
  const { fileType } = request.body;
  const { bucket, signedUrlExpiresIn, publicReadLinks, folder } =
    fastify.S3Config;

  /*let ACL = "private";
  if (publicReadLinks) ACL = "public-read";*/

  const ext = getExtensionFromMime(fileType);
  if (!ext) throw fastify.httpErrors.badRequest("Invalid extension type");
  const key = `${folder}/${uuidv4()}${ext}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    //ContentType: contentType, // Optional, but recommended for proper uploads
    //ACL,
  });

  const url = await getSignedUrl(s3, command, {
    expiresIn: signedUrlExpiresIn || 300,
  });

  reply.send({ url, key });
};

const getExtensionFromMime = (mimeType) => {
  if (!mimeType) return null;
  const parts = mimeType.split("/");
  if (parts.length !== 2) return null;
  return "." + parts[1].toLowerCase();
};
