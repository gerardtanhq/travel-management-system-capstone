const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const jwtMiddleware = require("../middlewares/jwtMiddleware");
const bcryptMiddleware = require("../middlewares/bcryptMiddleware");
const { rateLimit } = require("express-rate-limit");

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        message: "Too many login attempts. Please try again later.",
    },
});

router.post(
  "/login",
  loginLimiter,
  userController.login,
  bcryptMiddleware.comparePassword,
  jwtMiddleware.generateToken,
  userController.sendToken
);

module.exports = router;
