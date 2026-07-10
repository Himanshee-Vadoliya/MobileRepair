const { body } = require("express-validator");

// REGISTER validation
exports.registerValidation = [
  body("name").notEmpty().withMessage("Name is required").trim(),

  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email"),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),

  body("role")
    .optional()
    .isIn(["admin", "customer"])
    .withMessage("Role must be either admin or customer"),
];

// LOGIN validation
exports.loginValidation = [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email"),

  body("password").notEmpty().withMessage("Password is required"),

  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(["admin", "customer"])
    .withMessage("Role must be either admin or customer"),
];
