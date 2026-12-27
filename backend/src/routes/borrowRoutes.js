import express from "express";
import LoanController from "../Controllers/loan.js";
import AuthMiddleware from "../middleware/auth.js";
import checkReq from "../middleware/ensureReqBody.js";
const borrowRoutes = express.Router();

// This route sends a POST request for the logged-in user to borrow a book
borrowRoutes.post(
    "/loan/borrow",
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    checkReq,
    LoanController.loanBook
);

// This route sends a POST request for the logged-in user to return a book.
// There is no checkActiveUser, so inactive users can still return their books.
borrowRoutes.post(
    "/loan/return",
    AuthMiddleware.checkUserFromSession,
    checkReq,
    LoanController.returnBook
);

export default borrowRoutes;
