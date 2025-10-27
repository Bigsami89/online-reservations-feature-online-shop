export default async (request, reply) => {
  try {
    // 1. Verify token & populate request.user with the JWT payload
    await request.jwtVerify();

    // 2. Load the User model
    const { User } = request.server.mongoose.models;

    // 3. Fetch the user from the DB
    //    Assuming your JWT payload includes { id: '...userId...' }
    const user = await User.findById(request.user.id);
    if (!user) {
      return reply.unauthorized({ message: "User not found" });
    }

    // 4. Attach the full user document
    request.user = user;

    // 5. (Optional) Enforce a specific role
    //    e.g. only allow admins to proceed
    if (user.role !== "user") {
      return reply.unauthorized({ message: "Admins only" });
    }

    // If you only wanted to ensure the user exists,
    // just omit the role check above.
  } catch (err) {
    // Handles both JWT verification errors and DB errors
    return reply.send(err);
  }
};
