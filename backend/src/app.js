//////////////////////////////////////////////////////
// INCLUDES
//////////////////////////////////////////////////////
require("dotenv").config();

const requiredEnvVariables = [
    "DB_HOST",
    "DB_USER",
    "DB_DATABASE",
    "JWT_SECRET",
    "JWT_EXPIRES_IN",
    "FRONTEND_URL",
];

for (const variable of requiredEnvVariables) {
    if (!process.env[variable]?.trim()) {
        throw new Error(`Missing environment variable: ${variable}`);
    }
}

if (Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
    throw new Error("JWT_SECRET must be at least 32 bytes long");
}

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const errorMiddleware = require("./middlewares/errorMiddleware");

//////////////////////////////////////////////////////
// CREATE APP
//////////////////////////////////////////////////////
const app = express();

//////////////////////////////////////////////////////
// USES
//////////////////////////////////////////////////////
app.use(helmet());

app.use(
    cors({
        origin: process.env.FRONTEND_URL,
    }),
);

app.use(express.json());
app.use(express.urlencoded({extended:false}));


//////////////////////////////////////////////////////
// SETUP ROUTES
//////////////////////////////////////////////////////
const mainRoutes = require('./routes/mainRoutes');
app.use("/", mainRoutes);

//////////////////////////////////////////////////////
// ERROR HANDLING
//////////////////////////////////////////////////////
app.use(errorMiddleware.handleError);

//////////////////////////////////////////////////////
// EXPORT APP
//////////////////////////////////////////////////////
module.exports = app;