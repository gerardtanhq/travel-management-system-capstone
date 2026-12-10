const model = require("../models/travelListingModel");
const { validateTravelListing } = require("../utils/travelValidation");
const { isValidId } = require("../utils/idValidation");

module.exports.createTravelListing = (req, res, next) => {
    const { data, error } = validateTravelListing(req.body);

    if (error) {
        return res.status(400).json({ message: error });
    }

    model.insertSingle(data, (error, results) => {
        if (error) {
            return next(error);
        }

        res.status(201).json({
            message: "Travel listing created successfully",
            travelID: results.insertId,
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

    if (!isValidId(travelID)) {
        return res.status(400).json({
            message: "Invalid travel ID",
        });
    }

    model.selectById(travelID, (error, results) => {
        if (error) {
            return next(error);
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Travel listing not found",
            });
        }

        res.status(200).json(results[0]);
    });
};

module.exports.searchTravelListings = (req, res, next) => {
    const description = req.query.description;

    if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
            message: "A search keyword is required",
        });
    }

    if (description.trim().length > 255) {
        return res.status(400).json({
            message: "Search keyword must not exceed 255 characters",
        });
    }

    model.selectByDescription(description.trim(), (error, results) => {
        if (error) {
            return next(error);
        }

        res.status(200).json(results);
    });
};

module.exports.updateTravelListing = (req, res, next) => {
    const travelID = req.params.travelID;

    if (!isValidId(travelID)) {
        return res.status(400).json({
            message: "Invalid travel ID",
        });
    }

    const { data, error } = validateTravelListing(req.body);

    if (error) {
        return res.status(400).json({ message: error });
    }

    model.updateById(travelID, data, (error, results) => {
        if (error) {
            return next(error);
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({
                message: "Travel listing not found",
            });
        }

        res.status(200).json({
            message: "Travel listing updated successfully",
        });
    });
};

module.exports.deleteTravelListing = (req, res, next) => {
    const travelID = req.params.travelID;

    if (!isValidId(travelID)) {
        return res.status(400).json({
            message: "Invalid travel ID",
        });
    }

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
