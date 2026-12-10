const pool = require("../services/db");
const AppError = require("../utils/AppError");

const insertItineraryRows = async (connection, travelID, itinerary) => {
    const rows = itinerary
        .map((activity, index) => [index + 1, activity, travelID])
        .filter((row) => row[1].trim());

    if (rows.length > 0) {
        await connection.query(
            `INSERT INTO itinerary (day, activity, travelID)
             VALUES ?`,
            [rows],
        );
    }
};

const syncItineraryRows = async (connection, travelID, itinerary) => {
    const [existingRows] = await connection.execute(
        `SELECT itineraryID, day, activity
         FROM itinerary
         WHERE travelID = ?
         FOR UPDATE`,
        [travelID],
    );

    const remainingByDay = new Map(existingRows.map((row) => [row.day, row]));

    const newActivities = itinerary.map((activity, index) => {
        const day = index + 1;
        const existing = remainingByDay.get(day);

        if (!activity.trim() || existing) {
            return "";
        }

        return activity;
    });

    for (const [index, activity] of itinerary.entries()) {
        const day = index + 1;
        const existing = remainingByDay.get(day);

        if (!existing || !activity.trim()) continue;

        if (activity !== existing.activity) {
            await connection.execute(
                `UPDATE itinerary
                 SET activity = ?
                 WHERE itineraryID = ?`,
                [activity, existing.itineraryID],
            );
        }

        remainingByDay.delete(day);
    }

    if (remainingByDay.size > 0) {
        const ids = [...remainingByDay.values()].map((row) => row.itineraryID);

        await connection.query(
            `DELETE FROM itinerary WHERE itineraryID IN (?)`,
            [ids],
        );
    }

    await insertItineraryRows(connection, travelID, newActivities);
};

module.exports.insertSingle = (data, callback) => {
    pool.withTransaction(async (connection) => {
        const [results] = await connection.execute(
            `INSERT INTO travelListing
                (title, description, price, country, travelPeriod, imageURL)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                data.title,
                data.description,
                data.price,
                data.country,
                data.travelPeriod,
                data.imageURL,
            ],
        );

        await insertItineraryRows(
            connection,
            results.insertId,
            data.itinerary || [],
        );

        return results;
    }).then(
        (results) => callback(null, results),
        (error) => callback(error),
    );
};

module.exports.selectAll = (callback) => {
    const sqlStatement = `
        SELECT *
        FROM travelListing;
    `;

    pool.query(sqlStatement, callback);
};

module.exports.selectById = (travelID, callback) => {
    const sqlStatement = `
        SELECT *
        FROM travelListing
        WHERE travelID = ?;
    `;

    pool.query(sqlStatement, [travelID], callback);
};

module.exports.selectByDescription = (description, callback) => {
    const sqlStatement = `
        SELECT *
        FROM travelListing
        WHERE title LIKE ?
            OR country LIKE ?
            OR description LIKE ?
        ORDER BY price ASC;
    `;

    const searchTerm = `%${description}%`;
    const values = [searchTerm, searchTerm, searchTerm];

    pool.query(sqlStatement, values, callback);
};

module.exports.updateById = (travelID, data, callback) => {
    pool.withTransaction(async (connection) => {
        const [results] = await connection.execute(
            `UPDATE travelListing
             SET
                title = ?,
                description = ?,
                price = ?,
                country = ?,
                travelPeriod = ?,
                imageURL = ?
             WHERE travelID = ?`,
            [
                data.title,
                data.description,
                data.price,
                data.country,
                data.travelPeriod,
                data.imageURL,
                travelID,
            ],
        );

        if (results.affectedRows > 0 && data.itinerary !== undefined) {
            await syncItineraryRows(connection, travelID, data.itinerary);
        } else if (results.affectedRows > 0) {
            const totalDays = Number(data.travelPeriod.split(" ")[0]);

            const [rows] = await connection.execute(
                `SELECT itineraryID
                FROM itinerary
                WHERE travelID = ? AND day > ?
                LIMIT 1
                FOR UPDATE`,
                [travelID, totalDays],
            );

            if (rows.length > 0) {
                throw new AppError(
                    "Travel duration cannot be reduced below existing itinerary days without updating the itinerary",
                    400,
                );
            }
        }

        return results;
    }).then(
        (results) => callback(null, results),
        (error) => callback(error),
    );
};

module.exports.deleteById = (travelID, callback) => {
    pool.withTransaction(async (connection) => {
        const [rows] = await connection.execute(
            `SELECT travelID
             FROM travelListing
             WHERE travelID = ?
             FOR UPDATE`,
            [travelID],
        );

        if (rows.length === 0) {
            return { affectedRows: 0 };
        }
        await connection.execute(`DELETE FROM itinerary WHERE travelID = ?`, [
            travelID,
        ]);

        const [results] = await connection.execute(
            `DELETE FROM travelListing WHERE travelID = ?`,
            [travelID],
        );

        return results;
    }).then(
        (results) => callback(null, results),
        (error) => callback(error),
    );
};
