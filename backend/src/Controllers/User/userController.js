import User from "../../Models/UserModel.js";

const getAllUsers = async (req, res) => {
    const users = User.viewAllUsers();

    if (!users) {
        res.status(500).json({
            status: "Error",
            message: "There were no users found on the server"
        });
    }

    return res.status(200).json({
        status: "Success",
        users: users.map((user) => ({
            id: user.id,
            email: user.email,
            firstName: user.first_name,
            lastName: user.last_name,
            username: user.username,
            password: user.password,
            role: user.role,
            avatarId: user.avatar_id,
            accountActive: user.account_active,
            createdAt: user.created_at
        }))
    });
};

const findUserByEmail = async (req, res) => {
    // need to find the email from the database or the session?
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({
            message: "You have not entered an email address."
        });
    }
    
    try {
        const foundUser = await User.findByEmail(email);

        if (!foundUser) {
            return res.status(400).json({
                message: `There is no user found with the email ${email}`
            });
        };

        return res.status(200).json({
            email: foundUser.email,
            firstName: foundUser.first_name,
            lastName: foundUser.last_name,
            username: foundUser.username,
            accountActive: foundUser.account_active
        });

    } catch (error) {
        return res.status(500).json({
            message: "There is a server error. Unable to fetch the user.",
            error: error.message
        });
    }
};

const getUserBySession = async (req, res) => {
    const { email } = req.session;

    if (!email) {
        return res.status(400).json({
            message: "No email was found in the session."
        });
    }

    try {
        const user = await User.findByEmail(email);

        if (!user) {
            return res.status(400).json({
                message: `No user was found with the email ${email}`
            });
        }

        return res.status(200).json({
            email: user.email,
            firstName: user.first_name,
            lastName: user.last_name
        });
        
    } catch (err) {
        return res.status(500).json({
            message: "Server could not process this request.",
            error: err.message
        });
    }
};

const updateUser = async (req, res) => {
    const {
        email, firstName, lastName, 
        username, password 
    } = req.body;

    if (!email || !username) {
        return res.status(400).json({
            message: "Plesae fill in the required fields."
        });
    }
    
    const usersFound = await User.isUserUnique(email, username);
    
    if (usersFound) {
        return res.status(400).json({
            message: `Email (${email}) and username (${username}) already
            registered. Please use a unique email and username to update.`
        });
    }

    try {
        User.updateDetails(email, {
            first_name: firstName, last_name: lastName, username, password
        });
        
        const user = await User.findByEmail(email);

        return res.status(200).json({
            message: "User has been succesfully updated.",
            firstName: `${user.first_name}`,
            lastName: `${user.last_name}`,
            username: `${user.username}`,
            password: `${user.password}`
        });
    } catch (err) {
        return res.status(500).json({
            message: "Server could not process this request.",
            error: err.message
        });
    }
};

const deleteUser = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({
            status: "Error",
            message: "No email was entered"
        });
    }

    try{
        const userFound = await User.findByEmail(email);

        if (!userFound) {
            return res.status(400).json({
                status: "Error",
                message: `No user found with the email ${email}`
            });
        }

        return res.status(200).json({
            status: "Success",
            message: "User was successfully removed"
        });
    } catch (err) {
        return res.status(500).json({
            status: "Error",
            message: "Server could not process this request.",
            error: err.message
        });
    }
};

const userController = {
    getAllUsers,
    findUserByEmail,
    getUserBySession,
    updateUser,
    deleteUser
};

export default userController;