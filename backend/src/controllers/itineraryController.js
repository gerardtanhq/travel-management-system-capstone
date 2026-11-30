const model = require("../models/itineraryModel");

module.exports.createItinerary = (req, res) => {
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
            return res.status(500).json(error);
        }

        res.status(201).json({
            message: "Itinerary created successfully",
            itineraryID: results.insertId
        });
    });
};

module.exports.getItinerariesByTravelID = (req, res) => {
    const travelID = req.params.travelID;

    model.selectByTravelID(travelID, (error, results) => {
        if (error) {
            return res.status(500).json(error);
        }

        res.status(200).json(results);
    });
};


module.exports.updateItinerary = (req, res) => {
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
            return res.status(500).json(error);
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


module.exports.deleteItinerary = (req, res) => {
    const itineraryID = req.params.itineraryID;

    model.deleteById(itineraryID, (error, results) => {
        if (error) {
            return res.status(500).json({
                message: "Unable to delete itinerary"
            });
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
