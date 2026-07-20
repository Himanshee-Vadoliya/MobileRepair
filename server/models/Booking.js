const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = require("../models/User");
const Service = require("../models/service");
const DeviceModel = require("../models/DeviceModel");

const Booking = sequelize.define("mr_bookings", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  mobileNumber: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

  estimated_cost: {
    type: DataTypes.INTEGER,
  },

  serviceId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  confirmation: {
    type: DataTypes.TINYINT,
    allowNull: true,
  },

  deviceModelId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: DeviceModel,
      key: "id",
    },
  },

  issue: {
    type: DataTypes.TEXT,
    allowNull: false,
  },

  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  status: {
    type: DataTypes.ENUM("Pending", "In Progress", "Completed", "Cancelled"),
    defaultValue: "Pending",
  },
});

// Booking belongs to User
Booking.belongsTo(User, {
  foreignKey: "userId",
  as: "mr_user",
});

User.hasMany(Booking, {
  foreignKey: "userId",
  as: "mr_bookings",
});

// Booking belongs to Service
Booking.belongsTo(Service, {
  foreignKey: "serviceId",
  as: "mr_service",
});

Service.hasMany(Booking, {
  foreignKey: "serviceId",
  as: "mr_bookings",
});

// Booking belongs to Device Model
Booking.belongsTo(DeviceModel, {
  foreignKey: "deviceModelId",
  as: "mr_device_models",
});

DeviceModel.hasMany(Booking, {
  foreignKey: "deviceModelId",
  as: "mr_bookings",
});

module.exports = Booking;
