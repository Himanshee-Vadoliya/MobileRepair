const DeviceModel = require("../models/DeviceModel");
const Brand = require("../models/Brand");

// Create Model
exports.createModel = async (req, res) => {
  try {
    const { brandId, modelName } = req.body;

    const existing = await DeviceModel.findOne({
      where: { brandId, modelName },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Model already exists",
      });
    }

    const model = await DeviceModel.create({
      brandId,
      modelName,
    });

    res.status(201).json({
      success: true,
      data: model,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Models
exports.getModels = async (req, res) => {
  try {
    const models = await DeviceModel.findAll({
      include: [{ model: Brand, attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
    });

    res.json({
      success: true,
      data: models,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Models By Brand
exports.getModelsByBrand = async (req, res) => {
  try {
    const { brandId } = req.params;

    const models = await DeviceModel.findAll({
      where: { brandId, status: "active" },
      order: [["createdAt", "DESC"]],
    });

    res.json({
      success: true,
      data: models,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Model
exports.getModelById = async (req, res) => {
  try {
    const model = await DeviceModel.findByPk(req.params.id);

    if (!model) {
      return res.status(404).json({
        success: false,
        message: "Model not found",
      });
    }

    res.json({
      success: true,
      data: model,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Model
exports.updateModel = async (req, res) => {
  try {
    const model = await DeviceModel.findByPk(req.params.id);
    if (!model) {
      return res.status(404).json({
        success: false,
        message: "Model not found",
      });
    }

    await model.update(req.body);

    res.json({
      success: true,
      data: model,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Model
exports.deleteModel = async (req, res) => {
  try {
    const model = await DeviceModel.findByPk(req.params.id);

    if (!model) {
      return res.status(404).json({
        success: false,
        message: "Model not found",
      });
    }

    await model.destroy();

    res.json({
      success: true,
      message: "Model deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
