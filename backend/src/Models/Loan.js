import db from "../config/database_conn.js";
import User from "./User.js";
import Book from "./Book.js";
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
            SELECT * FROM Loan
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
                l.due_date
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

    static createLoan = ({ userId, bookCopyId }, loanDuration) => {
        // find the user to see if they exist in the user table
        const userFound = User.getUserById(userId);

        if (!userFound) {
            throw new Error(`There is no user with the user ID ${userId}`);
        }

        const bookCopyFound = BookCopy.viewBookCopy(bookCopyId);


        if (!bookCopyFound) {
            throw new Error(`There is no book that exists with ID ${bookId}`);
        }

        const prepStmt = db.prepare(`
            INSERT INTO Loan (
                user_id, copy_id, borrow_date, due_date, return_date
            ) VALUES (?, ?, 'now', )
        `);
    }
}


export default Loan;
