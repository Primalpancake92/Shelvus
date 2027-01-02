import express from "express";
import LoanController from "../Controllers/loan.js";
import AuthMiddleware from "../Middleware/auth.js";
import ensureReq from "../Middleware/ensureReq.js";
import checkRecords from "../Middleware/checkRecords.js";
const borrowRoutes = express.Router();

// This route sends a GET request to check for the list of borrows for a specific user
borrowRoutes.get("/loan/all-loans",
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    LoanController.getUserLoans);

// This route sends a POST request for the logged-in user to borrow a book
borrowRoutes.post(
    "/loan/borrow",
    AuthMiddleware.checkUserFromSession,
    AuthMiddleware.checkActiveUser,
    ensureReq.checkReqBody,
    checkRecords.checkBookExists,
    checkRecords.checkAvailableCopies,
    LoanController.loanBook
);

// This route sends a POST request for the logged-in user to return a book.
// There is no checkActiveUser, so inactive users can still return their books.
borrowRoutes.post(
    "/loan/return",
    AuthMiddleware.checkUserFromSession,
    ensureReq.checkReqBody,
    checkRecords.checkLoan,
    LoanController.returnBook
);

export default borrowRoutes;
