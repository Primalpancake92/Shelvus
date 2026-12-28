import Loan from "../Models/Loan.js";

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

    const { loanDuration } = req.body;

    if (!Number.isInteger(loanDuration)|| loanDuration < 1 || loanDuration > 4) {
        return res.status(400).json({
            status: "Error",
            message: `The loan duration ${loanDuration} that you have entered
            is not valid.`
        });
    }

    // The book and its free copies were saved to the request by the middleware.
    const book = req.book;
    const firstBookCopy = req.bookCopies[0];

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
};

const returnBook = (req, res) => {
    const userId = req.session.userId, loanId = req.body.loanId;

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
};

const LoanController = { loanBook, returnBook };

export default LoanController;
