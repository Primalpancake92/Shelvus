export const handleError = (err, req, res, next) => {
    console.error(err);

    if (res.headersSent) {
        return next(err);
    }

    return res.status(500).json({
        status: "Error",
        message: "Server could not process your request.",
        details: {
            code: "REQUEST_PROCESSING_ERROR"
        }
    });
};
