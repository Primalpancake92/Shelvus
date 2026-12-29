import express from "express";
const bookRouter = express.Router();
import bookController from "../Controllers/book.js";
import AuthMiddleware from "../Middleware/auth.js";
import checkReq from "../Middleware/ensureReqBody.js";

// This is the POST HTTP method route
bookRouter.post(
    "/add-book",
    checkReq,
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    AuthMiddleware.checkAdmin,
    bookController.addBook
);

// This is the GET HTTP method that is used to fetch all the books from the database
bookRouter.get(
    "/find-all-books", AuthMiddleware.checkUserFromSession, AuthMiddleware.checkActiveUser, bookController.getAllBooks
);

// This is the GET HTTP method that finds a specific book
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
