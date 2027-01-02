import db from "../config/database_conn.js";
import User from "./User.js";
import BookCopy from "./BookCopy.js";

class Loan {
    static getAllLoans = () => {
        const prepStmt = db.prepare(`
            SELECT * FROM Loan
        `);

        return prepStmt.all();
    };

    static getLoanById = (loanId) => {
        const prepStmt = db.prepare(`
            SELECT
                copy_id,
                user_id,
                borrow_date,
                due_date,
                return_date
            FROM Loan
            WHERE id = ?
        `);

        const loan = prepStmt.get(loanId);

        return loan;
    };

    static updateLoan = (loan) => {
        const { id, userId, bookCopyId, borrowDate, dueDate } = loan;

        const prepStmt = db.prepare(`
            UPDATE Loan
            SET copy_id = ?, user_id = ?, borrow_date = ?, due_date = ?
            WHERE id = ?
        `);

        const updatedLoan = prepStmt.run(bookCopyId, userId, borrowDate, dueDate, id);

        return updatedLoan;
    };

    static deleteLoan = (loanId) => {
        const prepStmt = db.prepare(`
            DELETE FROM Loan
            WHERE id = ?
        `);

        const deletedLoan = prepStmt.run(loanId);

        return deletedLoan;
    };

    /*
    This method works by the user accessing their account and accessing the borrowing
    history. These will show the different books they have borrowed and their details.
    Thinking on whether I should include the details of the book too.
    */
    static getBorrowedBooksViaId = (userId) => {
        const prepStmt = db.prepare(`
            SELECT
                l.id,
                bc.book_id,
                b.title,
                b.isbn,
                l.borrow_date,
                l.due_date,
                l.return_date
            FROM Loan AS l
                INNER JOIN BookCopy AS bc
                ON l.copy_id = bc.id
                INNER JOIN Book as b
                ON bc.book_id = b.id
            WHERE l.user_id = ?
        `);

        const borrowedBooks = prepStmt.all(userId);

        return borrowedBooks;
    };

    /*
    This method works by the user clicking on a specific log on their borrow history.
    Once the user clicks on it, it uses the book copy id data that is already stored on
    the div element that is rendered from the HTTP fetch from getBorrowedBooksViaId.

    This method essentially forms the basis of the frontend rendering the loan id,
    the title of the book, the book author, isbn, genre, and the publication year.
    */

    static getBorrowedBookDetails = (loanId) => {
        const prepStmt = db.prepare(`
            SELECT
                l.id,
                b.title,
                b.author,
                b.isbn,
                b.genre,
                b.publication_year
            FROM Loan AS l
            INNER JOIN BookCopy AS bc
                ON l.copy_id = bc.id
            INNER JOIN Book AS b
                ON bc.book_id = b.id
            WHERE l.id = ?
        `);

        const borrowedBookDetails = prepStmt.get(loanId);

        return borrowedBookDetails;
    };

    /*
        borrowBook: lends a free copy of a book to the logged-in user.

        Route:    POST /borrow
        Session:  userId
        Body:     bookId, loanDuration (whole weeks, 1 to 4)

        Flow:
        1. Get userId from the session.
             Missing -> 401
        2. Get bookId and loanDuration from the body and check them.
             Missing or invalid -> 400
        3. Find the user with User.getUserById(userId).
             Not found or inactive -> 403
        4. Find the book with Book.getBookById(bookId).
             Not found -> 404
        5. Get the free copies with BookCopy.viewAvailableBookCopies(bookId).
             Empty array -> 409
        6. Take the first free copy. Its id is the bookCopyId.
        7. Save the loan with
           Loan.createLoan({ userId, bookCopyId }, loanDuration).
        8. Reply with the new loan's id (lastInsertRowid) -> 201

        Errors:
        - Copy was just taken (SQLITE_CONSTRAINT_UNIQUE) -> 409
        - Anything else: log it, send a general message -> 500
    */

    static createLoan = ({ userId, bookCopyId }, loanDuration) => {
        // find the user to see if they exist in the user table
        const userFound = User.getUserById(userId);

        if (!userFound) {
            throw new Error(`There is no user with the user ID ${userId}`);
        }

        const bookCopyFound = BookCopy.viewBookCopy(bookCopyId);

        if (!bookCopyFound) {
            throw new Error(`There is no book that exists with ID ${bookCopyId}`);
        }

        const prepStmt = db.prepare(`
            INSERT INTO Loan (
                user_id, copy_id, borrow_date, due_date, return_date
            ) VALUES (
                ?, ?, DATETIME('now'), DATETIME('now', ?), NULL
            )
        `);

        const createdLoan = prepStmt.run(
            userId, bookCopyId, `+${loanDuration * 7} days`
        );

        return createdLoan;
    };

    static returnBook = ({ userId, loanId }) => {
        // Find the user first
        const userFound = User.getUserById(userId);

        // If not found, throw an error
        if (!userFound) {
            throw new Error(`There are no users with the ID ${userId}`);
        }

        // Find the loan
        const foundLoan = this.getLoanById(loanId);

        // If not found, throw an error
        if (!foundLoan) {
            throw new Error(`There are no loans with the ID ${loanId}`);
        }

        // have to find if the user borrowed that book or not
        if (foundLoan.user_id !== userId) {
            throw new Error(`The user never borrowed this book.`);
        }

        if (foundLoan.return_date !== null) {
            throw new Error("This book loan has already been returned.");
        }

        const prepStmt = db.prepare(`
            UPDATE Loan
            SET return_date = DATETIME('now')
            WHERE id = ?
        `);

        const returnedLoan = prepStmt.run(loanId);

        return returnedLoan;
    };
}


export default Loan;
