const { Webhook } = require("svix");
const User = require("../models/User");
const { sendMail, isConfigured } = require("../utils/mailer");
const { fn, col, where } = require("sequelize");

exports.handleClerkWebhook = async (req, res) => {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
  let evt;

  if (!WEBHOOK_SECRET) {
    console.warn("WARNING: CLERK_WEBHOOK_SECRET is not configured in .env. Bypassing signature verification for development.");
    evt = req.body;
  } else {
    // Get the headers
    const svix_id = req.headers["svix-id"];
    const svix_timestamp = req.headers["svix-timestamp"];
    const svix_signature = req.headers["svix-signature"];

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
      return res.status(400).json({ error: "Error occurred -- no svix headers" });
    }

    const payload = req.rawBody ? req.rawBody.toString("utf8") : JSON.stringify(req.body);
    const wh = new Webhook(WEBHOOK_SECRET);

    try {
      evt = wh.verify(payload, {
        "svix-id": svix_id,
        "svix-timestamp": svix_timestamp,
        "svix-signature": svix_signature,
      });
    } catch (err) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).json({ error: "Invalid signature" });
    }
  }

  const { type, data } = evt;

  // Handle user.created event
  if (type === "user.created") {
    try {
      const email = data.email_addresses?.[0]?.email_address;
      if (!email) {
        return res.status(400).json({ error: "No email address found in Clerk payload data." });
      }

      const firstName = data.first_name || "";
      const lastName = data.last_name || "";
      const name = `${firstName} ${lastName}`.trim() || email.split("@")[0];

      // Check if user already exists
      let user = await User.findOne({
        where: where(fn("lower", col("email")), email.toLowerCase()),
      });

      if (!user) {
        user = await User.create({
          name,
          email: email.toLowerCase(),
          password: "clerk_managed_password", // clerk auth'ed
          role: "customer", // default role
        });
        console.log(`Successfully created user: ${user.email} in database via Clerk Webhook.`);
      } else {
        console.log(`User ${user.email} already exists in database.`);
      }

      // Send welcome email
      if (isConfigured) {
        const subject = "Welcome to Mobile Repair Service!";
        const html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h2 style="color: #3B7497; text-align: center;">Welcome, ${name}!</h2>
            <p>Thank you for signing up with <strong>Mobile Repair Service</strong>. We are thrilled to have you on board!</p>
            <p>You can now book repair services, track your device repair status in real-time, and manage your account.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="http://localhost:3000/sign-in" style="background-color: #3B7497; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Log In to Your Dashboard</a>
            </div>
            <hr style="border: 0; border-top: 1px solid #eee;" />
            <p style="font-size: 12px; color: #888; text-align: center;">This is an automated email. Please do not reply directly to this message.</p>
          </div>
        `;
        const text = `Hi ${name},\n\nWelcome to Mobile Repair Service! Thank you for signing up. You can now book repair services and track your repair status.\n\nBest regards,\nMobile Repair Team`;

        try {
          await sendMail({
            to: email,
            subject,
            html,
            text,
          });
          console.log(`Welcome email successfully sent to ${email}`);
        } catch (mailError) {
          console.error("Failed to send welcome email:", mailError.message);
        }
      } else {
        console.log("SMTP mailer is not configured; skipped sending welcome email.");
      }

      return res.status(200).json({
        success: true,
        message: "User synced and welcome email processed",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (dbError) {
      console.error("Error creating user from Clerk webhook:", dbError.message);
      return res.status(500).json({ error: dbError.message });
    }
  }

  res.status(200).json({ success: true, message: `Event '${type}' received but not processed.` });
};
