import Loan from "../Models/Loan.js";
import BookCopy from "../Models/BookCopy.js";
import Book from "../Models/Book.js";
import User from "../Models/User.js";

/*
    Loan controller summary;

    This controller provides the means to control HTTP responses when a user
    will eventually fetch the REST API.

    It will contain borrowing a book (creating a loan instance), returning
    a book (updating a loan instance), viewing the loan and the associated book.
    and removing the loan instance (an admin level access method).
*/

const loanBook = async (req, res) => {
    /**
     * Method summary:
     *
     * When user clicks on a book they are offered two buttons, this fetches from an endpoint where it manipulates data on the model level.
     * It manipulates the Loan model data.
    **/

    if (!req.body) {
        return res.status(400).json({
            status: "Error",
            message: "No request was sent."
        });
    }

    const userId = req.session.userId;

    if (!userId) {
        return res.status(401).json({
            status: "Error",
            message: "You must be logged in to borrow books."
        });
    }

    const user = await User.getUserById(userId);

    if (!user) {
        return res.status(404).json({
            status: "Error",
            message: `No user exists for ID ${userId}.`
        });
    }

    if (!user.account_active) {
        return res.status(403).json({
            status: "Error",
            message: "Account is no longer active."
        })
    }

    const { bookId, loanDuration } = req.body;

    if (!bookId) {
        return res.status(400).json({
            status: "Error",
            message: "You have not selected a book to borrow."
        });
    }

    if (!Number.isInteger(loanDuration)|| loanDuration < 1 || loanDuration > 4) {
        return res.status(400).json({
            status: "Error",
            message: `The loan duration ${loanDuration} that you have entered
            is not valid.`
        });
    }

    try {
        const book = Book.getBookById(bookId);

        if (!book) {
            return res.status(404).json({
                status: "Error",
                message: "Book does not exist.",
                error: {
                    code: "BOOK_NOT_FOUND",
                    details: [
                        {
                            error: "Invalid book ID.",
                            code: "INVALID_BOOK_ID",
                            message: "Please select a valid book."
                        }
                    ]
                }
            });
        }

        const bookCopies = BookCopy.viewAvailableBookCopies(bookId);

        if (bookCopies.length === 0) {
            return res.status(409).json({
                status: "Error",
                message: "There are 0 available copies of this book."
            });
        }

        const firstBookCopy = bookCopies[0];

        const loan = Loan.createLoan(
            { userId, bookCopyId: firstBookCopy.id }, loanDuration
        );

        return res.status(201).json({
            status: "Success",
            message: `Book ${book.title} is borrowed.`,
            loanDetails: {
                id: loan.lastInsertRowid,
                borrowingUser: userId,
                book: {
                    title: book.title,
                    author: book.author,
                    isbn: book.isbn,
                    bookCopyBarcode: firstBookCopy.barcode
                }
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            status: "Error",
            message: "Server could not process the borrow request. Please try again.",
            details: {
                code: "REQUEST_PROCESSING_ERROR"
            }
        });
    };
};

const returnBook = (req, res) => {
    if (!req.body) {
        return res.status(400).json({
            status: "Error",
            message: "The request body is empty. Please select a book to return."
        });
    }

    const userId = req.session.userId, loanId = req.body.loanId;

    if (!userId) return res.status(401).json({
        status: "Error",
        message: "There is no userId found. Please login."
    });

    if (!loanId) return res.status(400).json({
        status: "Error",
        message: "There is no such loan found. Please view the correct associated loan entry."
    });

    try {
        // Check if the user exists and is stored inside the sesion. If not, tell them to login first.
        const user = User.getUserById(userId);

        if (!user) {
            console.log(`User was not found with ${userId}.`);

            return res.status(404).json({
                status: "Error",
                message: `There was no user found with ID ${userId}.`
            });
        }

        // Check if the loan exist with the loanId provided from the frontend component that contains it JSON.

        const loan = Loan.getLoanById(loanId);

        if (!loan) {
            console.log(`Loan does not exist for ${loanId}.`);

            return res.status(404).json({
                status: "Error",
                message: `There were no loans found for ${loanId}.`
            });
        }

        if (loan.user_id !== userId) {
            return res.status(403).json({
                status: "Error",
                message: `Loan exist but is not for user ${userId}.`
            });
        }

        if (loan.return_date) {
            return res.status(409).json({
                status: "Error",
                message: "This book has already been returned."
            });
        }

        Loan.returnBook({ userId, loanId });

        const returnedLoan = Loan.getLoanById(loanId);

        return res.status(200).json({
            status: "Success",
            message: "Book returned successfully.",
            body: {
                loanDate: returnedLoan.borrow_date,
                returnDate: returnedLoan.return_date
            }
        });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({
            status: "Error",
            message: "Server could not process you request."
        });
    }
};

const LoanController = { loanBook, returnBook };

export default LoanController;
