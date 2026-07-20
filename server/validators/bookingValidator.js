const { body } = require("express-validator");

exports.bookingValidation = [
  body("mobileNumber")
    .notEmpty()
    .withMessage("Mobile number is required")
    .trim()
    .matches(/^[0-9]{10,15}$/)
    .withMessage("Enter a valid mobile number"),
  body("serviceId")
    .notEmpty()
    .withMessage("Service selection is required")
    .bail()
    .isInt()
    .withMessage("Service selection is invalid"),
  body("userId")
    .notEmpty()
    .withMessage("User ID is required")
    .bail()
    .isInt()
    .withMessage("User ID is invalid"),
  body("issue")
    .notEmpty()
    .withMessage("Issue description is required")
    .trim()
    .isLength({ min: 5 })
    .withMessage("Describe your issue in more detail"),
  body("deviceModelId")
    .optional({ nullable: true })
    .isInt()
    .withMessage("Device model selection is invalid"),
  body("deviceModel").optional({ nullable: true }).trim(),
  body().custom((_, { req }) => {
    if (!req.body.deviceModelId && !req.body.deviceModel) {
      throw new Error("Device model selection is required");
    }
    return true;
  }),
];

exports.bookingStatusValidation = [
  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isIn(["Pending", "In Progress", "Completed", "Cancelled"])
    .withMessage("Invalid status value"),
];
