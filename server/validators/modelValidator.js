const { body } = require("express-validator");

exports.modelCreationValidation = [
  body("brandId")
    .notEmpty()
    .withMessage("Brand is required")
    .bail()
    .isInt()
    .withMessage("Brand ID must be a number"),
  body("modelName")
    .notEmpty()
    .withMessage("Model name is required")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Model name must be at least 2 characters"),
];

exports.modelUpdateValidation = [
  body("brandId")
    .notEmpty()
    .withMessage("Brand is required")
    .bail()
    .isInt()
    .withMessage("Brand ID must be a number"),
  body("modelName")
    .notEmpty()
    .withMessage("Model name is required")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Model name must be at least 2 characters"),
  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive"),
];
