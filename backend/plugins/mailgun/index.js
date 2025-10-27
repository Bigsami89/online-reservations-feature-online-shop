import fp from "fastify-plugin";
import formData from "form-data";
import Mailgun from "mailgun.js";

export default fp(async (fastify, opts) => {
  const { apiKey, domain, from } = opts;
  if (!apiKey || !domain) {
    throw new Error("Mailgun apiKey and domain are required");
  }
  const mailgun = new Mailgun(formData);
  const mg = mailgun.client({ username: "api", key: apiKey });

  fastify.decorate("mailer", {
    sendMail: async ({ to, subject, text, html }) => {
      const message = {
        from,
        to,
        subject,
        text,
        html,
      };
      return mg.messages.create(domain, message);
    },
  });
});
