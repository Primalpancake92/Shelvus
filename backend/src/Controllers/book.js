import Book from "../Models/Book.js";

const getAllBooks = async (req, res) => {
    const allBooks = await Book.getAllBooks();

    return res.status(200).json({
        status: "Success",
        message: "All books have been fetched",
        books: allBooks.map((book) => ({
            id: book.id,
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            publicationYear: book.publication_year,
            genre: book.genre
        }))
    });
}

const addBook = (req, res) => {
    const { title, genre, publicationYear } = req.body;

    // There must be a check for the user being a librarian?
    if (!title || ! genre || !publicationYear) {
        return res.status(400).json({
            status: "Error",
            message: "No input data to add the book"
        });
    }

    if (Book.getBookByTitle(title)) {
        return res.status(409).json({
            status: "Error",
            message: `There already exists a book with the title ${title}.`,
            details: {
                code: "BOOK_ALREADY_EXISTS"
            }
        });
    }

    Book.createBook({ genre, title, publicationYear });

    const bookAdded = Book.getBookByTitle(title);

    return res.status(200).json({
        status: "Success",
        message: "Book has been added.",
        bookDetails: {
            id: `${bookAdded.id}`,
            title: `${bookAdded.title}`,
            genre: `${bookAdded.genre}`,
            publicationYear: `${bookAdded.publication_year}`
        }
    });
};

const findBookById = (req, res) => {
    const { bookId } = req.body;

    if (!bookId) {
        return res.status(400).json({
            status: "Error",
            message: "No book ID was entered."
        })
    }

    const book = Book.getBookById(bookId);

    if (!book) {
        return res.status(404).json({
            status: "Error",
            message: `There are no books with the ID ${bookId}`
        });
    }

    return res.status(200).json({
        status: "Success",
        message: `Book ${bookId} has been found`,
        book: {
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            genre: book.genre,
            publicationYear: book.publication_year
        }
    });
};

const findBookByTitle = (req, res) => {
    const { title } = req.body;

    if (!title) {
        return res.status(400).json({
            status: "Error",
            message: "You have not entered a title yet."
        });
    }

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
            publicationYear: book.publication_year
        }
    });
};

const updateBook = (req, res) => {
    const { title, genre, publicationYear } = req.body;

    if (!title || !genre || !publicationYear) {
        return res.status(400).json({
            status: "Error",
            message: "You have not entered anything"
        });
    }

    const book = Book.updateBookDetails(title, { publicationYear, genre });

    if (!book) {
        return res.status(400).json({
            status: "Error",
            message: `Book does not exist for title ${title}.`
        });
    }

    const updatedBook = Book.updateBookDetails(
        title, { publicationYear, genre }
    );

    return res.status(200).json({
        status: "Success",
        message: "Book was successfully updated.",
        book: {
            id: book.id,
            title: book.title,
            genre: book.genre,
            publicationYear: book.publication_year
        }
    });
};

const deleteBook = (req, res) => {
    const { title } = req.body;

    if (!title) {
        res.status(400).json({
            status: "Error",
            message: "You have not entered a title."
        });
    }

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
};

const searchBook = (req, res) => {
    const bookTitle = req.query.title;

    if (!bookTitle) {
        return res.status(400).json({
            status: "Error",
            message: "You have not entered a book title.",
            details: {
                code: "NO_BOOK_TITLE"
            }
        });
    }

    const booksSearched = Book.searchBookByTitle(bookTitle);

    return res.status(200).json({
        status: "Success",
        message: `Books of title ${bookTitle} found`,
        books: booksSearched.map((book) => ({
            id: book.id,
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            genre: book.genre,
            publicationYear: book.publication_year
        }))
    });
};

const bookController = {
    getAllBooks,
    addBook,
    findBookByTitle,
    findBookById,
    updateBook,
    deleteBook,
    searchBook
};

export default bookController;
