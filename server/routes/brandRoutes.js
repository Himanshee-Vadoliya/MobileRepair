const express = require("express");
const router = express.Router();

const {
  createBrand,
  getBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
} = require("../controllers/brandController");
const { brandValidation } = require("../validators/brandValidator");
const { validate } = require("../middleware/validate");

// Public routes
router.get("/", getBrands);
router.get("/:id", getBrandById);

// Admin routes
router.post("/", brandValidation, validate, createBrand);
router.put("/:id", brandValidation, validate, updateBrand);
router.delete("/:id", deleteBrand);

module.exports = router;
