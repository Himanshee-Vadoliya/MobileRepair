const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Bookings = require("./Booking");

const BookingTrack = sequelize.define(
  "BookingTrack",
  {
    TrackID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    BookingID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Bookings,
        key: "id",
      },
      onDelete: "CASCADE",
    },

    Status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "Received",
    },

    Remarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    UpdatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },

    NotifyCustomer: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    NotificationSentAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    Attachment: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    CreatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "mr_booking_tracks",
    timestamps: false,
  },
);

// Define associations
const Booking = require("./Booking");
BookingTrack.belongsTo(Booking, {
  foreignKey: "BookingID",
  as: "mr_booking",
});

Booking.hasMany(BookingTrack, {
  foreignKey: "BookingID",
  as: "mr_booking_tracks",
});

module.exports = BookingTrack;
