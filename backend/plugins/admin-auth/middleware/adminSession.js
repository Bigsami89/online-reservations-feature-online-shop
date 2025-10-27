export default async (request, reply) =>{
  try {
    // Verifica y decodifica el JWT
    await request.jwtVerify();
    // Asegura que el role sea 'admin'
    if (request.user.role !== "admin") {
      return reply.status(401).send({ message: "Unauthorized: Admins only" });
    }
  } catch (err) {
    // Errores de verificación JWT o token expirado
    return reply.send(err);
  }
}
