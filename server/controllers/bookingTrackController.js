const BookingTrack = require("../models/BookingTrack");
const Booking = require("../models/Booking");
const User = require("../models/User");
const DeviceModel = require("../models/DeviceModel");

// Helper function to sync booking status based on track status
async function syncBookingStatus(bookingId, trackStatus) {
  if (!bookingId || !trackStatus) return;
  try {
    const booking = await Booking.findByPk(bookingId);
    if (booking) {
      if (trackStatus === "Accepted") {
        booking.status = "In Progress";
      } else if (trackStatus === "Rejected") {
        booking.status = "Cancelled";
      } else if (["Pending", "In Progress", "Completed", "Cancelled"].includes(trackStatus)) {
        booking.status = trackStatus;
      }
      await booking.save();
    }
  } catch (err) {
    console.error("Failed to sync booking status from tracking:", err.message);
  }
}

// Create tracking entry
exports.createTrack = async (req, res) => {
  try {
    const track = await BookingTrack.create(req.body);

    // Sync booking status
    if (req.body.Status) {
      await syncBookingStatus(req.body.BookingID, req.body.Status);
    }

    res.status(201).json({
      success: true,
      message: "Booking track created successfully",
      data: track,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all tracking records (with joined fields for admin dashboard)
exports.getAllTracks = async (req, res) => {
  try {
    const tracks = await BookingTrack.findAll({
      include: [
        {
          model: Booking,
          as: "mr_booking",
          include: [
            { model: User, as: "mr_user" },
            { model: DeviceModel, as: "mr_device_models" },
          ],
        },
      ],
      order: [["UpdatedAt", "DESC"]],
    });

    // Format output for client dashboard
    const formatted = tracks.map((t) => {
      const booking = t.mr_booking;
      return {
        TrackID: t.TrackID,
        BookingID: t.BookingID,
        Status: t.Status,
        Remarks: t.Remarks,
        UpdatedAt: t.UpdatedAt,
        customer: booking?.mr_user?.name || "N/A",
        phone: booking?.mobileNumber || "N/A",
        device: booking?.mr_device_models?.modelName || "N/A",
      };
    });

    res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update tracking status
exports.updateTrackStatus = async (req, res) => {
  try {
    const status = await BookingTrack.findByPk(req.params.id);

    if (!status) {
      return res.status(404).json({
        success: false,
        message: "Track record not found",
      });
    }

    await status.update(req.body);

    // Sync booking status
    if (req.body.Status) {
      await syncBookingStatus(status.BookingID, req.body.Status);
    }

    res.status(200).json({
      success: true,
      message: "Booking track updated successfully",
      data: status,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get tracking history by BookingID
exports.getTracksByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const tracks = await BookingTrack.findAll({
      where: {
        BookingID: bookingId,
      },
      order: [["UpdatedAt", "ASC"]],
    });

    res.status(200).json({
      success: true,
      data: tracks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single track record
exports.getTrackById = async (req, res) => {
  try {
    const track = await BookingTrack.findByPk(req.params.id);

    if (!track) {
      return res.status(404).json({
        success: false,
        message: "Track record not found",
      });
    }
    res.status(200).json({
      success: true,
      data: track,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update tracking record
exports.updateTrack = async (req, res) => {
  try {
    const track = await BookingTrack.findByPk(req.params.id);

    if (!track) {
      return res.status(404).json({
        success: false,
        message: "Track record not found",
      });
    }

    await track.update(req.body);

    // Sync booking status
    if (req.body.Status) {
      await syncBookingStatus(track.BookingID, req.body.Status);
    }

    res.status(200).json({
      success: true,
      message: "Booking track updated successfully",
      data: track,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete tracking record
exports.deleteTrack = async (req, res) => {
  try {
    const track = await BookingTrack.findByPk(req.params.id);

    if (!track) {
      return res.status(404).json({
        success: false,
        message: "Track record not found",
      });
    }

    await track.destroy();

    res.status(200).json({
      success: true,
      message: "Booking track deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
