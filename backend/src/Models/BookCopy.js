import db from "../config/database_conn.js";

/*
    In this class it contains the methods interact with the database entity,
    BookCopy. This static class allows the controller to modify the database 
    via this class, and ultimately allow the user to then loan the book.

    The checking of the book will be done by the BookModel entity, in the 
    controller. This method is the 'getBookById' method.
*/

class BookCopyModel {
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

    static viewBookCopiesViaBookId = (book_id) => {
        if (!book_id) throw new Error(`There was no book id provided.`);

        const prepStmt = db.prepare(`
            SELECT
                
        `);
    }

    static viewBookCopies = () => {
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
    }

    static countNumberOfCopies = (id) => {
        if (!id) throw new Error(`There are no book copies with the id ${id}`);

        const bookCopy = 

        const numberOfBookCopies = db.prepare(`
            SELECT 
                
        `);
    }
}

export default BookCopyModel;