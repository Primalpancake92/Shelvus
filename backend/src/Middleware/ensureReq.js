const checkReqBody = (req, res, next) => {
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

const checkReqQuery = (req, res, next) => {
    if (!req.query) {
        return res.status(400).json({
            status: "Error",
            message: "Missing query in request.",
            details: {
                code: "MISSING_REQUEST_QUERY"
            }
        });
    }

    next();
};

const ensureReq = { checkReqBody, checkReqQuery };

export default ensureReq;
