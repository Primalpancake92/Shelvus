import db from "../config/database_conn.js";
import MediaAssetModel from "./MediaAsset.js";

class BookImageModel {
    // Create: link an existing MediaAsset to a book at a position (0 = cover).
    static addBookImage({ bookId, position, mediaId }) {
        const prepStmt = db.prepare(`
            INSERT INTO BookImage (book_id, position, media_id)
            VALUES (?, ?, ?)
        `);

        return prepStmt.run(bookId, position, mediaId);
    }

    // Create: save an uploaded cover. Inserts the MediaAsset row and the
    // BookImage row in one transaction, so both are saved or neither is.
    // Returns the new media id.
    static addBookCover({ bookId, storageKey, contentType, sizeBytes }) {
        const saveCover = db.transaction(() => {
            const createdMedia = MediaAssetModel.createMediaAsset({
                storageKey, contentType, sizeBytes
            });

            const mediaId = createdMedia.lastInsertRowid;

            BookImageModel.addBookImage({ bookId, position: 0, mediaId });

            return mediaId;
        });

        return saveCover();
    }

    // Read: every image of a book, cover first.
    static getBookImages(bookId) {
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

        return prepStmt.all(bookId);
    }

    // Update: point a book's image slot at a different MediaAsset
    // (e.g. replacing a cover). Returns the old media id so the caller
    // can delete the old asset and R2 file, or undefined if the slot is empty.
    static updateBookImage({ bookId, position, mediaId }) {
        const current = db.prepare(`
            SELECT media_id FROM BookImage
            WHERE book_id = ? AND position = ?
        `).get(bookId, position);

        if (!current) {
            return undefined;
        }

        db.prepare(`
            UPDATE BookImage
            SET media_id = ?
            WHERE book_id = ? AND position = ?
        `).run(mediaId, bookId, position);

        return current.media_id;
    }

    // Delete: remove a book's image slot. Returns the media id that was
    // linked so the caller can delete the MediaAsset row and the R2 file,
    // or undefined if there was nothing at that position.
    static removeBookImage({ bookId, position }) {
        const prepStmt = db.prepare(`
            DELETE FROM BookImage
            WHERE book_id = ? AND position = ?
            RETURNING media_id
        `);

        const deleted = prepStmt.get(bookId, position);

        return deleted?.media_id;
    }
}

export default BookImageModel;
