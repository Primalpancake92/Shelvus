import express from "express";
const bookRouter = express.Router();
import bookController from "../Controllers/book.js";
import AuthMiddleware from "../Middleware/auth.js";
import ensureReq from "../Middleware/ensureReq.js";
import checkRecords from "../Middleware/checkRecords.js";

// This is the POST HTTP method route
bookRouter.post(
    "/add-book",
    ensureReq.checkReqBody,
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
bookRouter.get("/find-book", ensureReq.checkReqBody, bookController.findBookByTitle);

// This is the get HTTP method that finds all books that matches the search query
bookRouter.get("/search-book", ensureReq.checkReqQuery, AuthMiddleware.checkUserFromSession, AuthMiddleware.checkActiveUser, bookController.searchBook );

// This is the PUT HTTP method
bookRouter.put(
    "/update-book",
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    AuthMiddleware.checkAdmin,
    ensureReq.checkReqBody,
    bookController.updateBook
);

// This is the DELETE HTTP method
bookRouter.delete(
    "/delete-book",
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    AuthMiddleware.checkAdmin,
    ensureReq.checkReqBody,
    bookController.deleteBook
);

export default bookRouter;
