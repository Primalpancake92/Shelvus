import db from "../config/database_conn.js";
import MediaAssetModel from "./MediaAsset.js";

class BookImageModel {
    // This is the create operation that links an existing media asset to a
    // book at a position (position 0 is the cover).
    static addBookImage = ({ bookId, position, mediaId }) => {
        const prepStmt = db.prepare(`
            INSERT INTO BookImage (book_id, position, media_id)
            VALUES (?, ?, ?)
        `);

        const addedImage = prepStmt.run(bookId, position, mediaId);

        return addedImage;
    };

    // This is the create operation that saves an uploaded cover. The media
    // asset and the book image are saved in one transaction, so both are
    // saved or neither is. Returns the new media id.
    static addBookCover = ({ bookId, storageKey, contentType, sizeBytes }) => {
        const saveCover = db.transaction(() => {
            const createdMedia = MediaAssetModel.createMediaAsset({
                storageKey, contentType, sizeBytes
            });

            const mediaId = createdMedia.lastInsertRowid;

            this.addBookImage({ bookId, position: 0, mediaId });

            return mediaId;
        });

        const newMediaId = saveCover();

        return newMediaId;
    };

    static getBookImageAtPosition = ({ bookId, position }) => {
        const prepStmt = db.prepare(`
            SELECT bi.media_id, ma.storage_key
            FROM BookImage AS bi
            INNER JOIN MediaAsset AS ma
                ON ma.id = bi.media_id
            WHERE
                bi.book_id = ?
                AND bi.position = ?
        `);

        const bookImages = prepStmt.get(bookId, position);

        return bookImages;
    };

    // This is the read operation that returns every image of a book,
    // cover first.
    static getBookImage = (bookId) => {
        const prepStmt = db.prepare(`
            SELECT
                bi.position,
                bi.media_id,
                ma.storage_key,
                ma.content_type
            FROM BookImage AS bi
            INNER JOIN MediaAsset AS ma
                ON bi.media_id = ma.id
            WHERE bi.book_id = ?
            ORDER BY bi.position
        `);

        return prepStmt.run(bookId);
    };

    // This is the update operation that points a book's image at a different
    // media asset. Returns the old media id, so the caller can delete the old
    // asset and its file, or nothing if there is no image at that position.
    static updateBookImage = ({ bookId, position, mediaId }) => {
        const findStmt = db.prepare(`
            SELECT media_id
            FROM BookImage
            WHERE book_id = ? AND position = ?
        `);

        const currentImage = findStmt.get(bookId, position);

        if (!currentImage) {
            return;
        }

        const prepStmt = db.prepare(`
            UPDATE BookImage
            SET media_id = ?
            WHERE book_id = ? AND position = ?
        `);

        prepStmt.run(mediaId, bookId, position);

        return currentImage.media_id;
    };

    // This is the delete operation that removes a book's image. Returns the
    // media id that was linked, so the caller can delete the media asset and
    // its file, or nothing if there was no image at that position.
    static removeBookImage = ({ bookId, position }) => {
        const prepStmt = db.prepare(`
            DELETE FROM BookImage
            WHERE book_id = ? AND position = ?
            RETURNING media_id
        `);

        const deletedImage = prepStmt.get(bookId, position);

        if (!deletedImage) {
            return;
        }

        return deletedImage.media_id;
    };
}

export default BookImageModel;
