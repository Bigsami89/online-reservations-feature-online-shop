import axios from "axios";

const generateRandomCode = (length = 6) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

const getUniqueReservationCode = async (Reservation, email) => {
  let code, exists;
  do {
    code = generateRandomCode(6);
    exists = await Reservation.findOne({ code, email });
  } while (exists);
  return code;
};

function sanitizeDescription(text) {
  // Replace accents, remove colons and other non-allowed chars
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/[^a-zA-Z0-9 \-.,]/g, "") // keep only allowed chars (adjust if you want)
    .slice(0, 250); // Openpay max length
}

export const createPaymentLink = async (fastify, data) => {
  const {
    merchantId,
    privateKey,
    isProduction,
    frontendUrl,
    totalAmount,
    title,
    reservationId,
    firstName,
    lastName,
    email,
  } = data;

  const apiUrl = isProduction
    ? `https://api.openpay.mx/v1/${merchantId}/checkouts`
    : `https://sandbox-api.openpay.mx/v1/${merchantId}/checkouts`;

  const sanitizedTitle = sanitizeDescription(title);
  const checkoutData = {
    amount: totalAmount,
    description: "CB evento, " + sanitizedTitle,
    currency: "MXN",
    order_id: reservationId,
    redirect_url: `${frontendUrl}/checkout/return?reservationId=${reservationId}`,
    send_email: true,
    customer: {
      name: firstName,
      last_name: lastName,
      email,
    },
  };

  // Basic Auth
  const authHeader =
    "Basic " + Buffer.from(`${privateKey}:`).toString("base64");

  try {
    const response = await axios.post(apiUrl, checkoutData, {
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
    });
    return response.data;
  } catch (err) {
    throw err.response?.data || err;
  }
};

export const paymentWebhook = async (request, reply) => {
  const fastify = request.server;
  try {
    const { verification_code } = request.body || {};
    if (verification_code) {
      console.log("VERIFICATION CODE----------------------------------------");
      //console.log(verification_code);
      // Respond with the verification code as required by Openpay
      return reply.send({ verification_code });
    }

    const { type, transaction } = request.body;

    console.log("THIS IS THE WEBHOOOK!");
    /*console.log(transaction);
    console.log(type);*/

    // Validate event type and presence of transaction/charge data
    //const validTypes = ["payment.completed"];
    /*if (!validTypes.includes(type) || !transaction) {
      return reply
        .status(400)
        .send({ error: "Invalid webhook payload or unsupported event type" });
    }*/

    // 2) Grab the merchant order_id and Openpay's transaction ID
    const orderId = transaction.order_id; // your own order identifier

    const { Reservation } = fastify.mongoose.models;
    const reservation = await Reservation.findById(orderId);

    if (!reservation) {
      fastify.log.error(`Webhook: no reservation for orderId=${orderId}`);
      throw reply.status(404).send({ error: "Reservation not found" });
    }

    // 4) Update status & record Openpay's paymentId
    reservation.status = "paid";
    reservation.payment = { transaction, type };
    reservation.code = await getUniqueReservationCode(
      Reservation,
      reservation.email
    );

    await reservation.save();

    // 5) Acknowledge to Openpay
    return reply.code(200).send({ success: true });
  } catch (error) {
    // Otherwise, log and return 500
    fastify.log.error(error);
    return reply.status(500).send({ error: "Failed to process webhook" });
  }
};
