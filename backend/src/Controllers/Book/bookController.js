import { errorTypeRegistries } from "@aws-sdk/client-s3";
import Book from "../../Models/BookModel.js";

const addBook = (req, res) => {
    const { title, genre, publication_year } = req.body;

    // There must be a check for the user being a librarian?
    if (!title || ! genre || !publication_year) {
        return res.status(400).json({
            status: "Error",
            message: "No input data to add the book"
        });
    }

    try {
        Book.createBook({ genre, title, publication_year });

        const bookAdded = Book.getBookByTitle(title);

        return res.status(200).json({
            status: "Success",
            message: "Book has been added.",
            book_details: {
                id: `${bookAdded.id}`,
                title: `${bookAdded.title}`,
                genre: `${bookAdded.genre}`,
                publication_year: `${bookAdded.publication_year}`
            }
        });
    } catch (err) {
        return res.status(500).json({
            status: "Error",
            message: "Server could not process the request",
            error: err.message
        });
    }
};

const findBookById = (req, res) => {
    const { book_id } = req.body;
    
    if (!book_id) {
        return res.status(400).json({
            status: "Error",
            message: "No book ID was entered."
        })
    }

    try {
        const book = Book.getBookById(book_id);

        if (!book) {
            return res.status(404).json({
                status: "Error",
                message: `There are no books with the ID ${book_id}`
            });
        }

        return res.status(200).json({
            status: "Success",
            message: `Book ${book_id} has been found`,
            book: {
                title: book.title,
                author: book.author,
                isbn: book.isbn,
                genre: book.genre,
                publication_year: book.publication_year
            }
        });
    } catch (err) {
        return res.status(500).json({
            status: "Error",
            body: "Server could not process this request.",
            message: err.message
        });
    }
};

const findBookByTitle = (req, res) => {
    const { title } = req.body;

    if (!title) {
        return res.status(400).json({
            status: "Error",
            message: "You have not entered a title yet."
        });
    }

    try {
        const book = Book.getBookByTitle(title);

        if (!book) {
            return res.status(404).json({
                status: "Error",
                message: `No books were found with the title ${title}`
            });
        }

        return res.status(200).json({
            status: "Success",
            message: {
                title: book.title,
                genre: book.genre,
                publication_year: book.publication_year
            }
        });
    } catch (err) {
        return res.status(500).json({
            status: "Error",
            message: "Server could not process the request",
            error: err.message
        });
    }
};

const updateBook = (req, res) => {
    const { title, genre, publication_year } = req.body;

    if (!title || !genre || !publication_year) {
        return res.status(400).json({
            status: "Error",
            message: "You have not entered anything"
        });
    }

    try {
        const book = Book.updateBookDetails(title, { publication_year, genre });

        if (!book) {
            return res.status(400).json({
                status: "Error",
                message: `Book does not exist for title ${title}.`
            });
        }

        const updatedBook = Book.updateBookDetails(
            title, { publication_year, genre }
        );

        return res.status(200).json({
            status: "Success",
            message: "Book was successfully updated.",
            book: {
                id: book.id,
                title: book.title,
                genre: book.genre,
                publication_year: book.publication_year
            }
        });
    } catch (err) {
        return res.status(500).json({
            status: "Error",
            message: "Server could not process this request",
            error: err.message
        });
    }
};

const deleteBook = (req, res) => {
    const { title } = req.body;

    if (!title) {
        res.status(400).json({
            status: "Error",
            message: "You have not entered a title."
        });
    }

    try {
        const bookFound = Book.getBookByTitle(title);

        if (!bookFound) {
            res.status(400).json({
                status: "Error",
                message: `There are no books with the title ${title}`
            });
        }

        Book.removeBook(bookFound.title);

        return res.status(200).json({
            status: "Success",
            message: `The book, ${title}, has been removed.`
        });
    } catch (err) {
        return res.status(500).json({
            status: "Error",
            message: "Could not process request",
            error: err.message
        })
    }
};

const bookController = {
    addBook,
    findBookByTitle,
    updateBook,
    deleteBook
};

export default bookController;