const { DataTypes } = require("sequelize");
const sequelize = require("../config/db"); // 👈 NO CURLY BRACES

const Service = sequelize.define("mr_service", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  price: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
});

module.exports = Service;
