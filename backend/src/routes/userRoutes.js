import express from "express";
const userRouter = express.Router();
import userController from "../Controllers/user.js";
import userAuthController from "../Controllers/userAuth.js";
import AuthMiddleware from "../middleware/auth.js";
import checkReq from "../middleware/ensureReqBody.js";

// This is a GET method that routes to the route to fetch all users in 
// the system.

// Only admins can use this route.
userRouter.get(
    "/users",
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    AuthMiddleware.checkAdmin,
    userController.getAllUsers
);

// This route sends a HTTP GET request to fetch for all the users.
userRouter.get("/find", checkReq, userController.findUserByEmail);

// This route sends a post request when the user wants to login with credentials
userRouter.post("/login", checkReq, userAuthController.loginUser);

//This method registers a new user
userRouter.post("/register", checkReq, userAuthController.registerUser);

userRouter.post("/logout", userAuthController.logout);

userRouter.get("/me", AuthMiddleware.checkUserFromSession, userController.getUserBySession);

userRouter.put("/forgotPassword", checkReq, userAuthController.forgotPassword);

// This is the route sends a PUT request for updating user details
userRouter.put("/update", checkReq, userController.updateUser);

// Defines the GET request for the user entity
userRouter.get("/:id", (req, res) => {
    res.send("This gets the user");
});

// This route sends a delete request for removing the user
userRouter.delete("/:id", (req, res) => {
    res.send("This is the delete method for the user");
});

export default userRouter;