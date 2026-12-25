import Loan from "../Models/Loans.js";
import BookCopy from "../Models/BookCopy.js";
import Book from "../Models/Book.js";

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

    const userId = req.session.userId;

    if (!userId) {
        return res.status(401).json({
            status: "Error",
            message: "You must be logged in to borrow books."
        });
    }

    const { bookId, loanDuration } = req.body;

    if (!bookId) {
        return res.status(404).json({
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
            return res.status(400).json({
                status: "Error",
                message: "Book does not exist.",
                error: {
                    code: "BOOK_NOT_FOUND",
                    details: [
                        {
                            error: "Invalid book ID.",
                            code: "INVALID_BOOK_ID",
                            mesasge: "Please select a valid book."
                        }
                    ]
                }
            });
        }

        const bookCopies = BookCopy.viewBookCopiesViaBookId(bookId);

        if (bookCopies.length === 0) {
            return res.status(409).json({
                status: "Error",
                message: "There are 0 available copies of this book."
            });
        }

        const firstBookCopy = bookCopies[0];

        console.log(firstBookCopy);

        const loan = Loan.loanBook(
            { userId, bookCopyId: firstBookCopy.id }, loanDuration
        );

        return res.status(201).json({
            status: "Success",
            message: `Book ${book.title} is borrowed.`,
            loanDetails: {
                id: loan.lastInsertRowid,
                borrowingUser: loan.userId,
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

};


const LoanController = { loanBook, returnBook };

export default LoanController;
