import db from "../config/database_conn.js";
import Book from "./Book.js";

/*
    In this class it contains the methods interact with the database entity,
    BookCopy. This static class allows the controller to modify the database
    via this class, and ultimately allow the user to then loan the book.

    The checking of the book will be done by the Book entity, in the
    controller. This method is the 'getBookById' method.
*/

class BookCopy {
    // This method creates the BookCopy table entry
    static createBookCopy = ({ bookId, barcode, condition }) => {

        const prepStmt = db.prepare(`
            INSERT INTO BookCopy(
                book_id, barcode, condition
            ) VALUES (?, ?, ?)
        `);

        return prepStmt.run(bookId, barcode, condition);
    };

    static viewBookCopy = (id) => {
        const prepStmt = db.prepare(`
            SELECT id, book_id, barcode, condition
            FROM BookCopy
            WHERE id = ?
        `);

        const bookCopy = prepStmt.get(id);

        if (!bookCopy) {
            throw new Error(`There are no book copies that are with the id ${id}`);
        }

        return {
            id: bookCopy.id,
            book_id: bookCopy.book_id,
            barcode: bookCopy.barcode,
            condition: bookCopy.condition
        };
    };

    static viewAllBookCopies = () => {
        const prepStmt = db.prepare(`
            SELECT * FROM BookCopy
        `);

        const bookCopies = prepStmt.all();

        return bookCopies;
    };

    static updateBookCopy = (id, { bookId, barcode, condition }) => {
        if (!id) {
            throw new Error("You must provide the BookCopy id.");
        }

        const bookCopy = this.viewBookCopy(id);

        const prepStmt = db.prepare(`
            UPDATE BookCopy
            SET
                book_id = ?,
                barcode = ?,
                condition = ?
            WHERE
                id = ?
        `);

        return prepStmt.run(bookId, barcode, condition, bookCopy.id);
    };

    static deleteBookCopy = (id) => {
        if (!id) {
            throw new Error("There was no id provided. Please enter an id.");
        }

        const bookCopy = this.viewBookCopy(id);

        const prepStmt = db.prepare(`
            DELETE FROM BookCopy
            WHERE id = ?
        `);

        const deletedBookCopy = prepStmt.run(bookCopy.id);

        return deletedBookCopy;
    };

    /*
        This method only shows all the book copies that are tied to the book id being passed through as a parameter. However, what it does not provide is the number of available book copies.
    */

    static viewBookCopiesViaBookId = (bookId) => {
        if (!bookId) throw new Error(`There was no book id provided.`);

        const prepStmt = db.prepare(`
            SELECT
                id,
                book_id,
                barcode
            FROM BookCopy
            WHERE book_id = ?
            ORDER BY barcode
        `);

        // we would need to check if the book exists from book model

        const book = Book.getBookById(bookId);

        if (!book) throw new Error(`There is no book with the ID ${bookId}`);

        const foundCopies = prepStmt.all(bookId);

        return foundCopies;
    };

    /*
        This method is the method that does the counting. The method
        viewBookCopiesViaId returns the table rows that contain the matching
        books from BookCopy via the book_id.

        This method creates a new data frame that is counting the number of rows
        that are returned from viewBookCopiesViaId via the length property.
    */

    static countNumberOfCopies = (bookId) => {
        if (!bookId) throw new Error(`
            There are no book copies with the id ${bookId}
        `);

        const bookCopies = this.viewBookCopiesViaBookId(bookId);

        return bookCopies.length;
    };

    static viewAvailableBookCopies = (bookId) => {
        // select the copies that have no return date.
        const prepStmt = db.prepare(`
            SELECT
                id,
                book_id,
                barcode
            FROM BookCopy
            WHERE book_id = ?
                AND id NOT IN (
                    SELECT copy_id
                    FROM Loan
                    WHERE return_date IS NULL
                )
            ORDER BY barcode
        `);

        const availableCopies = prepStmt.all(bookId);

        return availableCopies;
    };
}

export default BookCopy;
