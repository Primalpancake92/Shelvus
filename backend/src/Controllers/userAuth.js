import User from "../Models/User.js";

const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(401).json({
            status: "Error",
            message: `You have entered nothing in the input fields.
            Please fill in the username/email and password field to login.`
        });
    }

    try {
        const user = await User.findByEmail(email);

        if (!user || user.password !== password) {
            return res.status(401).json({
                status: "Error: Not authorised.",
                message: `Credentials are invalid. Please enter the correct email
                and password.`
            });
        }

        req.session.userId = user.id;
        req.session.email = user.email;
        req.session.username = user.username;
        req.session.firstName = user.first_name;
        req.session.lastName = user.last_name;

        return req.session.save((err) => {
            if (err) {
                return res.status(500).json({
                    status: "Error",
                    message: "Failed to establish user session."
                });
            }

            return res.status(200).json({
                status: "Success",
                message: "Login successful!",
                user: {
                    session: {
                        userId: req.session.userId,
                        email: req.session.email,
                        firstName: req.session.firstName,
                        lastName: req.session.lastName,
                        username: req.session.username
                    }
                }
            });
        });
    } catch (err) {
        return res.status(500).json({
            status: "Error",
            message: "Server error during login",
            error: err.message
        });
    }
};

const registerUser = async (req, res) => {
    const {
        email, firstName, lastName,
        username, password, accountActive
    } = req.body;

    if (!email || !password || !firstName || !lastName || !username) {
        return res.status(400).json({
            message: "You have not provided input for the required fields"
        });
    }

    try {
        await User.createNewUser({
            email, firstName, lastName,
            username, password, accountActive
        });

        return res.status(201).json({
            message: `${firstName} ${lastName} has been successfully registered.`
        });
    } catch (error) {
        if (
            error.code === "SQLITE_CONSTRAINT_UNIQUE" || error.code ===
            "SQLITE_CONSTRAINT_PRIMARYKEY"
        ) {
            return res.status(409).json({
                status: "Error",
                message: "The email or username is already taken."
            });
        }

        return res.status(500).json({
            status: "Error",
            message: "Server could not create user.",
            error: error.message
        })
    }
};

const forgotPassword = (req, res) => {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
        return res.status(400).json({
            status: "Error",
            message: "Email or password is empty"
        });
    }

    try {
        const user = User.findByEmail(email);

        if (!user) {
            return res.status(404).json({
                status: "Error",
                message: `User with email ${email} not found.`
            });
        }

        User.updatePassword(email, newPassword);

        return res.status(200).json({
            status: "Success",
            message: "You have successfully changed your password"
        });
    } catch (err) {
        return res.status(500).json({
            status: "Server Error",
            message: "Server could not process the request",
            error: err.message
        });
    }
};

const logout = async (req, res) => {
    if (!req.session) {
        return res.status(400).json({
            status: "Error",
            message: "There is no session to clear"
        });
    }

    try {
        return req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({
                    status: "Error",
                    message: "Server could not delete session data",
                    error: err.message
                });
            }

            res.clearCookie("connect.sid", { path: "/" });

            return res.status(200).json({
                status: "Success",
                message: "User session data removed"
            });
        });
    } catch (err) {
        return res.status(500).json({
            status: "Error",
            message: "Server error logging out the user",
            error: err.message
        });
    }
};

const userAuthController = {
    loginUser,
    registerUser,
    forgotPassword,
    logout
};

export default userAuthController;
