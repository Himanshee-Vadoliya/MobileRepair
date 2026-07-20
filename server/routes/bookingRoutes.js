const express = require("express");
const router = express.Router();

const {
  createBooking,
  getBookings,
  updateConfirmBooking,
  updateBookingStatus,
  updateBookingPrice,
  deleteBooking,
  getBookingById,
} = require("../controllers/bookingController");
const {
  bookingValidation,
  bookingStatusValidation,
} = require("../validators/bookingValidator");
const { validate } = require("../middleware/validate");
const upload = require("../middleware/upload");

router.get("/", getBookings);
router.post(
  "/",
  upload.single("image"),
  bookingValidation,
  validate,
  createBooking,
);
router.put("/:id", bookingStatusValidation, validate, updateBookingStatus);
router.put("/:id/cost", updateBookingPrice);
router.put("/confirm/:id", updateConfirmBooking);
router.delete("/:id", deleteBooking);
router.get("/:id", getBookingById);
module.exports = router;
