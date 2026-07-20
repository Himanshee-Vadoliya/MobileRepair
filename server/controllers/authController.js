const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { fn, col, where } = require("sequelize");
const User = require("../models/User");

exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: {
        exclude: ["password"], // hide password
      },
    });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// REGISTER
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const normalizedEmail = email?.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: where(fn("lower", col("email")), normalizedEmail),
    });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: role || "customer", // Set default role to "customer" if not provided
    });

    res.status(201).json({ message: "User registered successfully", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const normalizedRole = role?.trim().toLowerCase();
    const normalizedEmail = email?.trim().toLowerCase();

    console.log("Login request received:", {
      email: normalizedEmail,
      role: normalizedRole,
    });

    const user = await User.findOne({
      where: where(fn("lower", col("email")), normalizedEmail),
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (normalizedRole && user.role?.trim().toLowerCase() !== normalizedRole) {
      console.log(
        `Role mismatch: user role is ${user.role}, but login role is ${normalizedRole}`,
      );
      return res.status(403).json({
        message: "Role mismatch. Please login with the correct role.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.profile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "name", "email", "role"],
    });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const normalizedEmail = email?.trim().toLowerCase();
    if (normalizedEmail && normalizedEmail !== user.email) {
      const existingUser = await User.findOne({
        where: where(fn("lower", col("email")), normalizedEmail),
      });
      if (existingUser) {
        return res
          .status(400)
          .json({ success: false, message: "Email already in use" });
      }
      user.email = normalizedEmail;
    }

    if (name) user.name = name;
    if (password) user.password = await bcrypt.hash(password, 10);

    await user.save();

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.clerkSync = async (req, res) => {
  try {
    const { name, email, role } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    let user = await User.findOne({
      where: where(fn("lower", col("email")), normalizedEmail),
    });

    if (!user) {
      user = await User.create({
        name: name || email.split("@")[0],
        email: normalizedEmail,
        password: "clerk_managed_password",
        role: role || "customer",
      });
    } else {
      let updated = false;
      if (name && user.name !== name) {
        user.name = name;
        updated = true;
      }
      if (updated) {
        await user.save();
      }
    }

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

