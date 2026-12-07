module.exports.handleError = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON request body"
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            message: "Request body is too large"
        });
    }

    console.error("Unexpected server error:", {
        method: req.method,
        path: req.path,
        name: error.name,
        code: error.code
    });

    return res.status(500).json({
        message: "An unexpected server error occurred"
    });
};