require('dotenv').config(); //read .env file and set environment variables

const mysql = require('mysql2');
const fs = require("node:fs");

const setting = {
    connectionLimit : 10, //set limit to 10 connection
    host     : process.env.DB_HOST, //get host from environment variable
    socketPath: process.env.DB_SOCKET_PATH || undefined,
    user     : process.env.DB_USER, //get user from environment variable
    password : process.env.DB_PASSWORD, //get password from environment variable
    database : process.env.DB_DATABASE, //get database from environment variable
    multipleStatements: false, //disallow multiple sql statements
    dateStrings: true //return date as string instead of Date object
}

if (process.env.DB_SERVER_PUBLIC_KEY_PATH) {
    setting.authPlugins = {
        caching_sha2_password: mysql.authPlugins.caching_sha2_password({
            serverPublicKey: fs.readFileSync(
                process.env.DB_SERVER_PUBLIC_KEY_PATH,
                "utf8"
            ),
        }),
    };
}

const pool = mysql.createPool(setting);

pool.withTransaction = async (operation) => {
    const connection = await pool.promise().getConnection();

    try {
        await connection.beginTransaction();

        const result = await operation(connection);

        await connection.commit();

        return result;
    } catch (error) {
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.error("Rollback failed:", rollbackError);
            connection.destroy();
            throw error;
        }

        throw error;
    } finally {
        connection.release();
    }
};

module.exports = pool;