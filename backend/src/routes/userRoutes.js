const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const jwtMiddleware = require("../middlewares/jwtMiddleware");
const bcryptMiddleware = require("../middlewares/bcryptMiddleware");
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { isIP } = require("node:net");

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => {
        const clientIP = process.env.RAILWAY_ENVIRONMENT_NAME
            ? req.get("X-Real-IP")
            : req.ip;

        if (!clientIP || !isIP(clientIP)) {
            return "unknown-client";
        }

        return ipKeyGenerator(clientIP);
    },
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
