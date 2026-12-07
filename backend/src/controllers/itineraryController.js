const model = require("../models/itineraryModel");

module.exports.createItinerary = (req, res, next) => {
    const { day, activity, travelID } = req.body;

    if (
        day === undefined ||
        !activity ||
        travelID === undefined
    ) {
        return res.status(400).json({
            message: "Day, activity and travelID are required"
        });
    }

    const data = {
        day,
        activity,
        travelID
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

    if (day === undefined || !activity?.trim()) {
        return res.status(400).json({
            message: "Day and activity are required"
        });
    }

    const data = {
        itineraryID,
        day,
        activity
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
