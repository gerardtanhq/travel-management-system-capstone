const pool = require("../services/db");
const AppError = require("../utils/AppError");

const validateTravelDay = async (connection, travelID, day) => {
    const [rows] = await connection.execute(
        `SELECT travelPeriod
         FROM travelListing
         WHERE travelID = ?
         FOR UPDATE`,
        [travelID]
    );

    if (rows.length === 0) {
        throw new AppError("Travel listing not found", 404);
    }

    const totalDays = Number(rows[0].travelPeriod.split(" ")[0]);

    if (!Number.isInteger(totalDays) || totalDays < 1) {
        throw new AppError("Travel listing has an invalid duration", 409);
    }

    if (day > totalDays) {
        throw new AppError(
            `Itinerary day cannot exceed the travel duration of ${totalDays} days`,
            400
        );
    }
};

module.exports.insertSingle = (data, callback) => {
    pool.withTransaction(async (connection) => {
        await validateTravelDay(connection, data.travelID, data.day);

        const [results] = await connection.execute(
            `INSERT INTO itinerary (day, activity, travelID)
             VALUES (?, ?, ?)`,
            [data.day, data.activity, data.travelID],
        );

        return results;
    }).then(
        (results) => callback(null, results),
        (error) => callback(error),
    );
};

module.exports.selectByTravelID = (travelID, callback) => {
    const sqlStatement = `
        SELECT *
        FROM itinerary
        WHERE travelID = ?
        ORDER BY day ASC;
    `;

    const values = [travelID];

    pool.query(sqlStatement, values, callback);
};


module.exports.updateById = (data, callback) => {
    pool.withTransaction(async (connection) => {
        const [rows] = await connection.execute(
            `SELECT travelID
             FROM itinerary
             WHERE itineraryID = ?`,
            [data.itineraryID],
        );

        if (rows.length === 0) {
            throw new AppError("Itinerary not found", 404);
        }

        const travelID = rows[0].travelID;

        await validateTravelDay(connection, travelID, data.day);

        const [results] = await connection.execute(
            `UPDATE itinerary
             SET day = ?, activity = ?
             WHERE itineraryID = ?`,
            [data.day, data.activity, data.itineraryID],
        );

        return results;
    }).then(
        (results) => callback(null, results),
        (error) => callback(error),
    );
};


module.exports.deleteById = (itineraryID, callback) => {
    const sqlStatement = `
        DELETE FROM itinerary
        WHERE itineraryID = ?;
    `;

    pool.query(sqlStatement, [itineraryID], callback);
};
