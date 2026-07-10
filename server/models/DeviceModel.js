const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Brand = require("./Brand");

const DeviceModel = sequelize.define(
  "mr_device_models",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    brandId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Brand,
        key: "id",
      },
    },
    modelName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      defaultValue: "active",
    },
  },
  {
    timestamps: true,
    underscored: true,
  },
);

Brand.hasMany(DeviceModel, { foreignKey: "brandId" });
DeviceModel.belongsTo(Brand, { foreignKey: "brandId" });

module.exports = DeviceModel;
