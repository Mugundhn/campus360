const { User } = require("../models");
const { generateToken } = require("../config/jwt");
const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");

// Authentication Controller
const authController = {
  // User registration (Admin only)
  async register(req, res) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array()
        });
      }

      const { name, email, password, role } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "User with this email already exists"
        });
      }

      // Create new user
      const user = await User.create({
        name,
        email,
        password,
        role: role || "Student"
      });

      const token = generateToken({ id: user.id, email: user.email, role: user.role });

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
          user: user.getPublicProfile(),
          token
        }
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error during registration"
      });
    }
  },

  // User login
  async login(req, res) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array()
        });
      }

      const { email, password } = req.body;

      // Find user by email
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: "Account is deactivated"
        });
      }

      // Verify password
      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      // Update last login
      await user.update({ lastLogin: new Date() });

      // Generate token
      const token = generateToken({ id: user.id, email: user.email, role: user.role });

      res.json({
        success: true,
        message: "Login successful",
        data: {
          user: user.getPublicProfile(),
          token
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error during login"
      });
    }
  },

  // Get current user profile
  async getProfile(req, res) {
    try {
      res.json({
        success: true,
        data: req.user.getPublicProfile()
      });
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }
};

module.exports = authController;
