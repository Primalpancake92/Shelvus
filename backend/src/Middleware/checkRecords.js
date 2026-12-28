import Book from "../Models/Book.js";
import BookCopy from "../Models/BookCopy.js";
import Loan from "../Models/Loan.js";

const checkBookExists = (req, res, next) => {
    const bookId = req.body.bookId;

    if (!bookId) {
        return res.status(400).json({
            status: "Error",
            message: "You have not selected a book to borrow."
        });
    }

    const book = Book.getBookById(bookId);

    if (!book) {
        return res.status(404).json({
            status: "Error",
            message: "Book does not exist.",
            details: {
                code: "BOOK_NOT_FOUND"
            }
        });
    }

    req.book = book;

    next();
};

const checkAvailableCopies = (req, res, next) => {
    const bookId = req.book.id;

    const bookCopies = BookCopy.viewAvailableBookCopies(bookId);

    if (bookCopies.length === 0) {
        return res.status(409).json({
            status: "Error",
            message: "There are 0 available copies of this book."
        });
    }

    req.bookCopies = bookCopies;

    next();
};

const checkLoan = (req, res, next) => {
    const loanId = req.body.loanId;
    const userId = req.session.userId;

    if (!loanId) {
        return res.status(400).json({
            status: "Error",
            message: "There is no loan Id provided."
        });
    }

    const loan = Loan.getLoanById(loanId);
    // If there is no loan that is found
    if (!loan) {
        console.log(`Loan does not exist for ${loanId}.`);

        return res.status(404).json({
            status: "Error",
            message: `There were no loans found for ${loanId}.`
        });
    }
    // If the user id from the queried loan does not match the user session id
    if (loan.user_id !== userId) {
        return res.status(403).json({
            status: "Error",
            message: `Loan exist but is not for user ${userId}.`
        });
    }
    // If the loan has been returned.
    if (loan.return_date) {
        return res.status(409).json({
            status: "Error",
            message: "This book has already been returned."
        });
    }
    // save the loan to the request API for it to be used by the next middleware
    req.loan = loan;

    next();
};

const checkRecords = { checkBookExists, checkAvailableCopies, checkLoan };

export default checkRecords;
