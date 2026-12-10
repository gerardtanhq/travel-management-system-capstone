const model = require("../models/itineraryModel");
const { isValidId } = require("../utils/idValidation");
const { validateItineraryEntry } = require("../utils/travelValidation");

module.exports.createItinerary = (req, res, next) => {
    const { day, activity, travelID } = req.body;

    if (!isValidId(travelID)) {
        return res.status(400).json({
            message: "Invalid travel ID",
        });
    }

    const error = validateItineraryEntry(day, activity);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const data = {
        day: Number(day),
        activity: activity.trim(),
        travelID: Number(travelID),
    };

    model.insertSingle(data, (error, results) => {
        if (error) {
            return next(error);
        }

        res.status(201).json({
            message: "Itinerary created successfully",
            itineraryID: results.insertId
        });
    });
};

module.exports.getItinerariesByTravelID = (req, res, next) => {
    const travelID = req.params.travelID;

    if (!isValidId(travelID)) {
        return res.status(400).json({
            message: "Invalid travel ID",
        });
    }

    model.selectByTravelID(travelID, (error, results) => {
        if (error) {
            return next(error);
        }

        res.status(200).json(results);
    });
};


module.exports.updateItinerary = (req, res, next) => {
    const itineraryID = req.params.itineraryID;
    const { day, activity } = req.body;

    if (!isValidId(itineraryID)) {
        return res.status(400).json({
            message: "Invalid itinerary ID",
        });
    }

    const error = validateItineraryEntry(day, activity);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const data = {
        itineraryID: Number(itineraryID),
        day: Number(day),
        activity: activity.trim(),
    };

    model.updateById(data, (error, results) => {
        if (error) {
            return next(error);
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({
                message: "Itinerary not found"
            });
        }

        res.status(200).json({
            message: "Itinerary updated successfully"
        });
    });
};


module.exports.deleteItinerary = (req, res, next) => {
    const itineraryID = req.params.itineraryID;

    if (!isValidId(itineraryID)) {
        return res.status(400).json({
            message: "Invalid itinerary ID",
        });
    }

    model.deleteById(itineraryID, (error, results) => {
        if (error) {
            return next(error);
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({
                message: "Itinerary not found"
            });
        }

        res.status(200).json({
            message: "Itinerary deleted successfully"
        });
    });
};
