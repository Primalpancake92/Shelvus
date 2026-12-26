import express from "express";
import LoanController from "../Controllers/loan.js";
const borrowRoutes = express.Router();

// This route sends a POST request for the logged-in user to borrow a book
borrowRoutes.post("/loan/borrow", LoanController.loanBook);

export default borrowRoutes;
