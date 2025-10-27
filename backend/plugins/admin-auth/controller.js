import bcrypt from "bcrypt";

const isAdminExists = async (adminUser, Admin) => {
  const { email } = adminUser;
  const admin = await Admin.findOne({ email });
  return !!admin;
};

export const newAdminUser = async (adminUser, saltRounds, Admin) => {
  const isAdminExist = await isAdminExists(adminUser, Admin);
  if (isAdminExist) return;
  const { fullname, email, password } = adminUser;
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  return Admin.create({
    fullname,
    email,
    password: hashedPassword,
  });
};

export async function listAdminUsers(request, reply) {
  try {
    const fastify = request.server;
    const adminUser = request.user;
    const { Admin } = fastify.mongoose.models;
    const admins = await Admin.find({ _id: { $ne: adminUser._id } })
      .select("-password")
      .lean();
    return reply.send(admins);
  } catch (error) {
    return reply
      .status(500)
      .send({ message: "Something went wrong trying to list admin users" });
  }
}

export async function createAdminUser(request, reply) {
  try {
    const fastify = request.server;
    const { Admin } = fastify.mongoose.models;
    const payload = request.body;
    const admin = await newAdminUser(payload, fastify.saltRounds, Admin);
    return reply
      .status(201)
      .send({ _id: admin._id, fullname: admin.fullname, email: admin.email });
  } catch (err) {
    // Si falla por duplicado o validación
    console.log(err);
    return reply
      .status(500)
      .send({ message: "Something went wrong trying to create an admin user" });
  }
}

export async function deleteAdminUser(request, reply) {
  try {
    const { id } = request.params;
    const { Admin } = request.server.mongoose.models;
    const admin = await Admin.findByIdAndDelete(id).lean();
    if (!admin) {
      return reply.status(404).send({ message: "Admin not found" });
    }
    return reply.send({ message: "Admin deleted successfully" });
  } catch (error) {
    return reply
      .status(500)
      .send({ message: "Something went wrong trying to delete an admin user" });
  }
}

export async function loginAdminUser(request, reply) {
  const fastify = request.server;
  try {
    const { email, password } = request.body;
    const { Admin } = fastify.mongoose.models;
    const admin = await Admin.findOne({ email }).lean();
    if (!admin) {
      return reply.status(404).send({ message: "Admin not found" });
    }
    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) {
      return reply.status(401).send({ message: "Invalid credentials" });
    }
    const token = fastify.jwt.sign(
      { _id: admin._id, role: "admin", email: admin.email },
      { expiresIn: "1d" }
    );
    return reply.send({
      fullname: admin.fullname,
      email: admin.email,
      token,
      role: "admin",
    });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({
      message: "Something went wrong trying to login, please try again",
    });
  }
}
