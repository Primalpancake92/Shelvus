import express from "express";
const bookRouter = express.Router();
import bookController from "../Controllers/book.js";
import AuthMiddleware from "../middleware/auth.js";
import checkReq from "../middleware/ensureReqBody.js";

// This is the POST HTTP method route
bookRouter.post(
    "/add-book",
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    AuthMiddleware.checkAdmin,
    checkReq,
    bookController.addBook
);

// This is the GET HTTP method 
bookRouter.get("/find-book", checkReq, bookController.findBookByTitle);

// This is the PUT HTTP method
bookRouter.put(
    "/update-book",
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    AuthMiddleware.checkAdmin,
    checkReq,
    bookController.updateBook
);

// This is the DELETE HTTP method
bookRouter.delete(
    "/delete-book",
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    AuthMiddleware.checkAdmin,
    checkReq,
    bookController.deleteBook
);

export default bookRouter;