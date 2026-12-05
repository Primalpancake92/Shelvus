import MediaAsset from "../../Models/MediaAsset.js";
import BookModel from "../../Models/BookModel.js";
import BookImageModel from "../../Models/BookImageModel.js";
import path from "path";
import crypto from "crypto";
import R2Storage from "../../services/R2/r2Storage.js";

const addBookCover = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            status: "Error",
            message: "No file was uploaded."
        });
    }

    const { buffer, mimetype, size, originalname } = req.file;
    const { book_id } = req.body;

    const bookId = Number(book_id), contentType = mimetype, sizeBytes = size;

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            status: "Error",
            message: "The book ID is not a valid number."
        });
    }
    
    const extension = path.extname(originalname);
    const storageKey = `/book-covers/${crypto.randomUUID()}${extension}`;
    let uploaded = false; // This is the upload to the R2 bucket.

    try {
        const book = BookModel.getBookById(book_id);

        if (!book) return res.status(404).json({
            status: "Error",
            message: `There are no books with the ID ${book_id}.`
        });

        const bookCover = MediaAsset.getBookCover(book);

        if (bookCover.storage_key) {
            return res.status(409).json({
                status: "Error",
                message: `There is already a book cover for book ${book.id}.`
            });
        }
        
        await R2Storage.uploadToBucket(storageKey, buffer, mimetype);
        uploaded = true;

        // Create the entry on the the BookImage entity
        // Then link it to the BookImage entity
        
        BookImageModel.addBookCover({ bookId, storageKey, contentType, sizeBytes });

        return res.status(201).json({
            status: "Success",
            message: `The book cover for ${bookId} was uploaded successfully.`,
            storageKey: storageKey,
            url: `${process.env.PUBLIC_BASE_URL}/${storageKey}`
        });

    } catch (err) {
        console.log("Book cover upload failed.", err);
        
        if (uploaded) {
            await R2Storage.deleteBucketContent(storageKey);
        }

        return res.status(500).json({
            status: "Error",
            message: "Server could not process this book cover upload request.",
            error: err.message
        });
    }
};

const updateBookCover = async (req, res) => {
    
};