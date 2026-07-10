// GET all services
const { Op } = require("sequelize");
const Service = require("../models/service");

// ================= GET ALL =================
exports.getServices = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 10,
      sortBy = "id",
      sort = "asc",
      search = "",
    } = req.query;
    page = parseInt(page, 10) || 1;
    limit = parseInt(limit, 10) || 10;
    search = String(search || "").trim();

    if (limit > 100) limit = 100;

    const offset = (page - 1) * limit;

    // validate sort fields
    const allowedFields = ["id", "name", "price"];
    if (!allowedFields.includes(sortBy)) sortBy = "id";

    const sortOrder = String(sort).toUpperCase() === "DESC" ? "DESC" : "ASC";

    const where = {};
    if (search) {
      const orConditions = [{ name: { [Op.like]: `%${search}%` } }];
      const numeric = Number(search);
      if (!Number.isNaN(numeric)) {
        orConditions.push({ id: numeric });
      }
      where[Op.or] = orConditions;
    }

    const result = await Service.findAndCountAll({
      where,
      limit,
      offset,
      order: [[sortBy, sortOrder]],
    });

    const total = result.count;
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: result.rows,
      meta: {
        total,
        page,
        totalPages,
        limit,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET single service
exports.getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Service.findByPk(id);
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service not found" });
    }
    res.json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ADD service
exports.addService = async (req, res) => {
  try {
    const { name, price } = req.body;

    const service = await Service.create({
      name,
      price,
    });

    res.json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE service
exports.updateService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findByPk(id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    await service.update({
      name: req.body.name,
      price: req.body.price,
    });

    res.json({
      success: true,
      message: "Service updated successfully",
      data: service,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE service
exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findByPk(id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    await service.destroy();

    res.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
