const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getUsers,
  profile,
  updateProfile,
  clerkSync,
} = require("../controllers/authController");
const {
  registerValidation,
  loginValidation,
} = require("../validators/authValidator");
const { validate } = require("../middleware/validate");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", registerValidation, validate, register);
router.post("/login", loginValidation, validate, login);
router.post("/clerk-sync", clerkSync);
router.get("/dashboard", getUsers);

router.get("/profile", authMiddleware, profile);
router.put("/profile", authMiddleware, updateProfile);

module.exports = router;
