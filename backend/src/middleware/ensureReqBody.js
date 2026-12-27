const checkReq = (req, res, next) => {
    if (!req.body) {
        return res.status(400).json({
            status: "Error",
            message: "Missing a request body.",
            details: {
                code: "MISSING_REQUEST_BODY"
            }
        });
    }

    next();
};

export default checkReq;
