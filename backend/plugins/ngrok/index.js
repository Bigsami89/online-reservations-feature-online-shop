import ngrok from "@ngrok/ngrok";
import fp from "fastify-plugin";

export default fp((fastify, opts, done) => {
  const { authtoken, port } = opts;

  const startTunnel = async () => {
    const listener = await ngrok.connect({
      addr: port || 3000,
      authtoken,
    });

    const ngrokUri = listener.url();

    fastify.decorate("ngrokUri", ngrokUri);

    console.log(`Ingress established at: ${ngrokUri}`);
  };

  startTunnel();

  done();
});
