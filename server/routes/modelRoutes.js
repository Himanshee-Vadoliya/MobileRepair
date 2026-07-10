const express = require("express");
const router = express.Router();

const {
  createModel,
  getModels,
  getModelsByBrand,
  getModelById,
  updateModel,
  deleteModel,
} = require("../controllers/modelController");
const {
  modelCreationValidation,
  modelUpdateValidation,
} = require("../validators/modelValidator");
const { validate } = require("../middleware/validate");

// Admin
router.post("/", modelCreationValidation, validate, createModel);
router.put("/:id", modelUpdateValidation, validate, updateModel);
router.delete("/:id", deleteModel);

// Public
router.get("/", getModels);
router.get("/brand/:brandId", getModelsByBrand);
router.get("/:id", getModelById);

module.exports = router;
