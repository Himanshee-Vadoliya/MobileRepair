const { body } = require("express-validator");

exports.brandValidation = [
  body("name")
    .notEmpty()
    .withMessage("Brand name is required")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Brand name must be at least 2 characters"),
  body("logo")
    .optional({ nullable: true, checkFalsy: true })
    .isURL()
    .withMessage("Logo must be a valid URL"),
  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive"),
];
