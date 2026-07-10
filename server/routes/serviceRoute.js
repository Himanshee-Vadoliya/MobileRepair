const express = require("express");
const router = express.Router();

const {
  getServices,
  getServiceById,
  addService,
  updateService,
  deleteService,
} = require("../controllers/serviceController");
// const { serviceValidation } = require("../validators/serviceValidator");
// const { validate } = require("../middleware/validate");

router.get("/", getServices);
router.get("/:id", getServiceById);
router.post("/", addService);
router.put("/:id", updateService);
router.delete("/:id", deleteService);

module.exports = router;
