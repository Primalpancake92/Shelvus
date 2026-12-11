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
    const { bookId: bookIdInput } = req.body;

    const bookId = Number(bookIdInput), contentType = mimetype, sizeBytes = size;

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            status: "Error",
            message: "The book ID is not a valid number."
        });
    }
    
    const extension = path.extname(originalname);
    const storageKey = `book-covers/${crypto.randomUUID()}${extension}`;
    let uploaded = false; // This is the upload to the R2 bucket.

    try {
        const book = BookModel.getBookById(bookId);

        if (!book) {
            return res.status(404).json({
                status: "Error",
                message: `There are no books with the ID ${bookId}.`
            }
        )}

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

const viewBookCovers = async (req, res) => {
    
};

const updateBookCover = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            status: "error",
            message: "No file was uploaded."
        });
    }

    const { originalname, mimetype, size, buffer } = req.file;
    const { bookId, position, mediaId } = req.body;

    const bookIdToNumber = Number(bookId), contentType = mimetype, sizeByte = size;

    if (!Number.isInteger(bookIdToNumber)) {
        return res.status(400).json({
            status: "Error",
            message: `The Id: ${bookIdToNumber} is not a valid book Id.`
        });
    }
    
    const extension = path.extname(originalname);
    const storageKey = `book-covers/${crypto.randomUUID()}${extension}`;
    let updated = false;

    try {
        const book = BookModel.getBookById(bookIdToNumber);

        if (!book) {
            return res.status(404).json({
                status: "Error",
                message: `There are no books associated with ${bookId}`,

            })
        }

        const bookCover = BookImageModel.getBookImageAtPosition(
            { bookId: book.id, position: 0 }
        );

        if (!bookCover) {
            return res.status(404).json({
                status: "Error",
                message: `There is no book cover associated with ${book.title}.`
            });
        }

        // add the new image and it is not a cover just yet.

        const newBookCover = MediaAsset.createMediaAsset({
            storageKey: storageKey,
            contentType: mimetype,
            sizeBytes: size
        });

        await R2Storage.uploadToBucket(storageKey, buffer, mimetype);
        updated = true;

        BookImageModel.updateBookImage({
            bookId: book.id,
            position: 0,
            mediaId: newBookCover.lastInsertRowid
        });

        MediaAsset.removeBookMediaAsset({
            storageKey: bookCover.storage_key
        });

        // remove the old R2 file.
        await R2Storage.DeleteObjectCommand(bookCover.storageKey);

        return res.status(200).json({
            status: "Success",
            message: `The book cover for ${book.id} has been updated successfully.`,
            storageKey: storageKey,
            url: `${process.env.PUBLIC_BASE_URL}/${storageKey}`
        });
    } catch (error) {
        console.log("Book cover upload failed.", error);
        
        if (updated) {
            await R2Storage.deleteBucketContent(storageKey);
        }

        return res.status(500).json({
            status: "Error",
            message: "Server could not process this request.",
            error: error.message
        });
    }
};

const removeBookCover = async (req, res) => {

};

const BookCoverController = {
    addBookCover,
    viewBookCovers,
    updateBookCover,
    removeBookCover
};

export default BookCoverController;