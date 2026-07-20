const express = require("express");
const cors = require("cors");
require("dotenv").config();
const path = require("path");

const sequelize = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoute");
const brandRoutes = require("./routes/brandRoutes");
const modelRoutes = require("./routes/modelRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const bookingTrackRoutes = require("./routes/bookingTrackRoutes");
const webhookRoutes = require("./routes/webhookRoutes");

const app = express();
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use(cors());
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/models", modelRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/bookingtracks", bookingTrackRoutes);
app.use("/api/webhooks", webhookRoutes);

app.get("/api/metadata/:page", (req, res) => {
  const { page } = req.params;

  const metadataMap = {
    home: {
      title: "Home | Mobile Repair",
      description:
        "Book mobile repair services, track repair status, and manage your device repairs online.",
    },
    login: {
      title: "Login | Mobile Repair",
      description:
        "Login to your Mobile Repair account to book services and manage repairs.",
    },
    register: {
      title: "Register | Mobile Repair",
      description:
        "Create a new account to book mobile repair services and manage your bookings.",
    },
    user: {
      title: "User Dashboard | Mobile Repair",
      description:
        "Access your Mobile Repair dashboard to view bookings, manage your account, and track repairs.",
    },
    "user-my-bookings": {
      title: "My Bookings | Mobile Repair",
      description:
        "View your current and past mobile repair bookings in one place.",
    },
    "admin-bookings": {
      title: "Admin Bookings | Mobile Repair",
      description: "View and manage all customer repair bookings.",
    },
    "admin-brands": {
      title: "Admin Brands | Mobile Repair",
      description: "Manage brands used for device models and repair services.",
    },
    "admin-brands-create": {
      title: "Create Brand | Mobile Repair",
      description: "Add a new brand to the mobile repair management system.",
    },
    "admin-dashboard": {
      title: "Admin Dashboard | Mobile Repair",
      description: "Admin overview for bookings, brands, models, and services.",
    },
    "admin-models": {
      title: "Admin Models | Mobile Repair",
      description: "Manage device models for repair bookings and services.",
    },
    "admin-models-create": {
      title: "Create Model | Mobile Repair",
      description: "Add a new device model for customers to select.",
    },
    "admin-services": {
      title: "Admin Services | Mobile Repair",
      description: "Manage repair service options and pricing.",
    },
    "admin-services-create": {
      title: "Create Service | Mobile Repair",
      description: "Add a new repair service option for your shop.",
    },
  };

  const metadata = metadataMap[page] || {
    title: "Mobile Repair",
    description: "Mobile Repair service management and booking platform.",
  };

  res.json(metadata);
});

// Protected test route
// const authMiddleware = require("./middleware/authMiddleware");

// app.get("/api/profile", authMiddleware, (req, res) => {
//   res.json({
//     message: "Protected route accessed",
//     user: req.user,
//   });
// });

const PORT = process.env.PORT || 5000;
sequelize
  .sync()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.log("DB ERROR:", err);
  });
