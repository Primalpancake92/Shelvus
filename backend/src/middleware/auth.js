import User from "../Models/User.js";

const checkUserFromSession = async (req, res, next) => {
    const userId = req.session?.userId;

    if (!userId) {
        return res.status(401).json({
            status: "Error",
            message: "You must be logged in.",
            details: {
                code: "USER_NOT_AUTHENTICATED"
            }
        })
    }

    try {
        // this block checks if the uesr exists from the user model.
        const user = await User.getUserById(userId);

        if (!user) {
            return res.status(401).json({
                status: "Error",
                message: `The user with ID ${userId} is not found.`,
                details: {
                    code: "USER_NOT_AUTHENTICATED"
                }
            });
        }

        req.user = user;
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            status: "Error",
            message: "Server could not process your request.",
        });
    }

    next();
};

const checkActiveUser = (req, res, next) => {
    const isActive = req.user.account_active;

    if (!isActive) {
        return res.status(403).json({
            status: "Error",
            message: "User account is no longer active.",
            details: {
                code: "USER_NOT_ACTIVE"
            }
        });
    }

    next();
};

const checkAdmin = (req, res, next) => {
    const adminStatus = req.user.role;

    if (adminStatus !== "admin") {
        return res.status(403).json({
            status: "Error",
            message: "User is unauthorised to make this operation.",
            details: {
                code: "UNAUTHORISED_ACCESS"
            }
        });
    }

    next();
};

const authMiddleware = {
    checkUserFromSession, checkActiveUser, checkAdmin
};

export default authMiddleware;
