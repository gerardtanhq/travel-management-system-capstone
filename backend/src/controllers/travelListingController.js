const model = require("../models/travelListingModel");

module.exports.createTravelListing = (req, res, next) => {
    const {
        title,
        description,
        price,
        country,
        travelPeriod,
        imageURL,
        itinerary = []
    } = req.body;

    if (
        !title ||
        !description ||
        price === undefined ||
        !country ||
        !travelPeriod ||
        !imageURL
    ) {
        return res.status(400).json({
            message: "All travel listing fields are required"
        });
    }

    if (
        !Array.isArray(itinerary) ||
        !itinerary.every((activity) => typeof activity === "string")
    ) {
        return res.status(400).json({
            message: "Itinerary must be an array of activity descriptions"
        });
    }

    const data = {
        title,
        description,
        price,
        country,
        travelPeriod,
        imageURL,
        itinerary
    };

    model.insertSingle(data, (error, results) => {
        if (error) {
            return next(error);
        }

        res.status(201).json({
            message: "Travel listing created successfully",
            travelID: results.insertId
        });
    });
};

module.exports.getAllTravelListings = (req, res, next) => {
    model.selectAll((error, results) => {
        if (error) {
            return next(error);
        }

        res.status(200).json(results);
    });
};

module.exports.getTravelListingById = (req, res, next) => {
    const travelID = req.params.travelID;

    model.selectById(travelID, (error, results) => {
        if (error) {
            return next(error);
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Travel listing not found"
            });
        }

        res.status(200).json(results[0]);
    });
};

module.exports.searchTravelListings = (req, res, next) => {
    const description = req.query.description;

    if (!description) {
        return res.status(400).json({
            message: "Description search text is required"
        });
    }

    model.selectByDescription(description, (error, results) => {
        if (error) {
            return next(error);
        }

        res.status(200).json(results);
    });
};

module.exports.updateTravelListing = (req, res, next) => {
    const travelID = req.params.travelID;

    const {
        title,
        description,
        price,
        country,
        travelPeriod,
        imageURL,
        itinerary
    } = req.body;

    if (
        !title ||
        !description ||
        price === undefined ||
        !country ||
        !travelPeriod ||
        !imageURL
    ) {
        return res.status(400).json({
            message: "All travel listing fields are required"
        });
    }

    if (
        itinerary !== undefined &&
        (
            !Array.isArray(itinerary) ||
            !itinerary.every((activity) => typeof activity === "string")
        )
    ) {
        return res.status(400).json({
            message: "Itinerary must be an array of activity descriptions"
        });
    }

    const data = {
        title,
        description,
        price,
        country,
        travelPeriod,
        imageURL,
        itinerary
    };

    model.updateById(travelID, data, (error, results) => {
        if (error) {
            return next(error);
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({
                message: "Travel listing not found"
            });
        }

        res.status(200).json({
            message: "Travel listing updated successfully"
        });
    });
};

module.exports.deleteTravelListing = (req, res, next) => {
    const travelID = req.params.travelID;

    model.deleteById(travelID, (error, results) => {
        if (error) {
            return next(error);
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({
                message: "Travel listing not found",
            });
        }

        res.status(200).json({
            message: "Travel listing deleted successfully",
        });
    });
};