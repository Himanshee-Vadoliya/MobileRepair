const express = require("express");
const router = express.Router();

const bookingTrackController = require("../controllers/bookingTrackController");

// Create booking track
router.post("/", bookingTrackController.createTrack);

// Get all tracks
router.get("/", bookingTrackController.getAllTracks);

// Get booking history
router.get("/booking/:bookingId", bookingTrackController.getTracksByBooking);

// Get single track
router.get("/:id", bookingTrackController.getTrackById);

router.put("/:id", bookingTrackController.updateTrackStatus);

// Update track
router.put("/status/:id", bookingTrackController.updateTrack);

// Delete track
router.delete("/:id", bookingTrackController.deleteTrack);

module.exports = router;
