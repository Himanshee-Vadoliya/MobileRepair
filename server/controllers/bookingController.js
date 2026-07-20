const { Op } = require("sequelize");
const Booking = require("../models/Booking");
const Service = require("../models/service");
const User = require("../models/User");
const DeviceModel = require("../models/DeviceModel");
const BookingTrack = require("../models/BookingTrack");
const { sendMail, isConfigured } = require("../utils/mailer");

exports.createBooking = async (req, res) => {
  try {
    const { mobileNumber, deviceModelId, issue, serviceId, userId } = req.body;

    const booking = await Booking.create({
      mobileNumber,
      deviceModelId: deviceModelId || null,
      issue,
      serviceId,
      userId,
      image: req.file ? req.file.filename : null,
    });

    // Create initial booking track record
    await BookingTrack.create({
      BookingID: booking.id,
      Status: "Pending",
      Remarks: "Booking received and pending approval.",
      UpdatedAt: new Date(),
    });

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: {
        ...booking.toJSON(),
        imageUrl,
      },
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: {
        userId: req.params.id,
      },
      include: [
        { model: User, as: "mr_user" },
        { model: Service, as: "mr_service" },
        { model: DeviceModel, as: "mr_device_models" },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};
exports.updateConfirmBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    const { confirmation } = req.body;
    booking.confirmation = confirmation !== undefined ? confirmation : 1;
    if (booking.confirmation === 2) {
      booking.status = "Cancelled";
    }
    await booking.save();
    res.json({
      success: true,
      message: `Booking confirmation status updated to ${booking.confirmation}`,
      data: booking,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

exports.getBookings = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sort = "desc",
      search = "",
    } = req.query;
    page = parseInt(page, 10) || 1;
    limit = parseInt(limit, 10) || 10;
    search = String(search || "").trim();

    if (limit > 100) limit = 100;
    if (page < 1) page = 1;

    const offset = (page - 1) * limit;
    const sortOrder = String(sort).toUpperCase() === "ASC" ? "ASC" : "DESC";

    const allowedSortFields = ["id", "mobileNumber", "status", "createdAt"];
    if (!allowedSortFields.includes(sortBy)) {
      sortBy = "createdAt";
    }

    const where = {};
    if (search) {
      const orConditions = [
        { mobileNumber: { [Op.like]: `%${search}%` } },
        { issue: { [Op.like]: `%${search}%` } },
        { status: { [Op.like]: `%${search}%` } },
      ];

      const numeric = Number(search);
      if (!Number.isNaN(numeric)) {
        orConditions.push({ id: numeric });
      }

      // association aliases are generated from model/table names (mr_user, mr_service)
      orConditions.push({ "$mr_user.name$": { [Op.like]: `%${search}%` } });
      orConditions.push({ "$mr_service.name$": { [Op.like]: `%${search}%` } });
      orConditions.push({
        "$mr_device_models.model_name$": { [Op.like]: `%${search}%` },
      });

      where[Op.or] = orConditions;
    }

    const result = await Booking.findAndCountAll({
      where,
      include: [
        { model: User, as: "mr_user" },
        { model: Service, as: "mr_service" },
        { model: DeviceModel, as: "mr_device_models" },
      ],
      distinct: true,
      order: [[sortBy, sortOrder]],
      limit,
      offset,
    });

    const total = result.count;
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: result.rows,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};
exports.updateBookingPrice = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    booking.estimated_cost = req.body.estimated_cost;
    booking.status = "Completed";

    await booking.save();

    // Create a new tracking status record
    await BookingTrack.create({
      BookingID: booking.id,
      Status: "Completed",
      Remarks: `Estimated cost updated to ₹${req.body.estimated_cost}. Estimate is pending customer confirmation.`,
      UpdatedAt: new Date(),
    });

    res.json({
      success: true,
      message: `Booking estimated cost updated to ${booking.estimated_cost}`,
      data: booking,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};
exports.updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [
        { model: User, as: "mr_user" },
        { model: Service, as: "mr_service" },
        { model: DeviceModel, as: "mr_device_models" },
      ],
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    const previousStatus = booking.status;
    booking.status = req.body.status;

    await booking.save();

    // Create a new tracking status record
    await BookingTrack.create({
      BookingID: booking.id,
      Status: req.body.status,
      Remarks: `Status updated to ${req.body.status}.`,
      UpdatedAt: new Date(),
    });

    // send email notification when status changes and user has email
    if (isConfigured && booking.mr_user?.email) {
      const userEmail = booking.mr_user.email;
      const subject = `Booking #${booking.id} status updated`;
      const html = `
        <p>Hi ${booking.mr_user.name || "Customer"},</p>
        <p>Your booking status has changed from <strong>${previousStatus}</strong> to <strong>${booking.status}</strong>.</p>
        <ul>
          <li><strong>Booking ID:</strong> ${booking.id}</li>
          <li><strong>Service:</strong> ${booking.mr_service?.name || "N/A"}</li>
          <li><strong>Device:</strong> ${booking.mr_device_models?.model_name || "N/A"}</li>
          <li><strong>Issue:</strong> ${booking.issue}</li>
        </ul>
        <p>If you have any questions, reply to this email.</p>
      `;

      try {
        await sendMail({
          to: userEmail,
          subject,
          html,
          text: `Your booking status changed from ${previousStatus} to ${booking.status}. Booking ID: ${booking.id}`,
        });
      } catch (mailError) {
        console.error("Failed to send booking status email:", mailError);
      }
    }

    res.json({
      success: true,
      message: `Booking status updated to ${booking.status}`,
      data: booking,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }
    await booking.destroy();
    res.json({
      success: true,
      message: "Booking deleted",
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};
