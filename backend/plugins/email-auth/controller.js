import crypto from "crypto";

export async function registerUser(newUser, fastify) {
  const { User } = fastify.models;
  const { email, fullname, phone } = newUser;
  // Find or create user
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({ fullname, email, phone, isVerified: true });
  } else {
    user.isVerified = true;
    user.verificationToken = {};
    await user.save();
  }
  // Issue JWT
  const token = await fastify.jwt.sign(
    { _id: user._id, role: "user" },
    { expiresIn: "1d" }
  );
  return token;
}

export async function sendLoginCode(request, reply) {
  const { fullname, email, phone } = request.body;
  const { User } = request.server.models;
  let user = await User.findOne({ email });
  if (!user) {
    user = new User({ fullname, email, phone });
  }

  const code = crypto.randomInt(100000, 999999).toString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  user.verificationToken = { code, expiresAt };
  await user.save();

  // send email
  await request.server.mailer.sendMail({
    to: email,
    subject: "Tu código de verificación",
    text: `Tu código es ${code}. Expira en 15 minutos.`,
  });

  return reply.send({ message: "Código de verificación enviado" });
}

export async function verifyCode(request, reply) {
  const { email, code } = request.body;
  const { User } = request.server.models;

  const user = await User.findOne({ email });
  if (!user || !user.verificationToken) {
    return reply.status(404).send({ message: "Usuario no encontrado" });
  }
  if (user.verificationToken.code !== code) {
    return reply.status(400).send({ message: "Código inválido" });
  }
  if (user.verificationToken.expiresAt < new Date()) {
    return reply.status(400).send({ message: "Código expirado" });
  }

  user.isVerified = true;
  user.verificationToken = {};
  await user.save();

  const token = await reply.jwtSign({ _id: user._id, role: "user" });
  return reply.send({ token });
}
