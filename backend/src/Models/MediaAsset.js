import db from "../config/database_conn.js";

class MediaAssetModel {
    static getAllMedia = () => {
        const prepStmt = db.prepare(`
            SELECT * FROM MediaAsset
        `);

        return prepStmt.all();
    };

    // This applies to both users and books.
    static createMediaAsset = (uploadedMedia) => {
        const {
            storageKey, contentType, sizeBytes, width, height, userId
        } = uploadedMedia;

        if (!storageKey) {
            throw new Error("There is no associated storage key.");
        };

        const prepStmt = db.prepare(`
            INSERT INTO MediaAsset (storage_key, content_type, size_bytes,
            width, height, uploaded_by) 
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        const createdBookMediaAsset = prepStmt.run(
            storageKey, contentType, sizeBytes, width,
            height, userId
        );

        return createdBookMediaAsset;
    };

    static fetchBookCovers = () => {
        const prepStmt = db.prepare(`
            SELECT 
                b.id,
                b.title,
                b.author,
                b.isbn,
                b.publication_year,
                ma.storage_key
            FROM Book AS b
            LEFT JOIN BookImage as bi
                ON b.id = bi.book_id
                AND bi.position = 0
            LEFT JOIN MediaAsset as ma
                ON bi.media_id = ma.id
        `);
        
        return prepStmt.all();
    };

    static getBookCover = (book) => {
        const { id } = book;

        const prepStmt = db.prepare(`
            SELECT 
                b.id,
                b.title,
                b.author,
                b.isbn,
                b.publication_year,
                ma.storage_key
            FROM Book AS b
            LEFT JOIN BookImage as bi
                ON b.id = bi.book_id
                AND bi.position = 0
            LEFT JOIN MediaAsset as ma
                ON bi.media_id = ma.id
            WHERE
                b.id = ?
        `);

        const bookCover = prepStmt.get(id);

        return bookCover;
    };

    // omit this for now as we are not going to delete just yet.
    // This is an admin based functionality.
    static removeBookMediaAsset = (book) => {
        const { storageKey } = book;

        const prepStmt = db.prepare(`
            DELETE FROM MediaAsset
            WHERE storage_key = ?
        `);

        const deletedEntry = prepStmt.run(storageKey);

        return deletedEntry;
    };
    
    static fetchProfilePictures = () => {
        const prepStmt = db.prepare(`
            SELECT 
                u.email,
                u.first_name,
                u.last_name,
                ma.storage_key
            FROM User AS u
            INNER JOIN MediaAsset AS ma
                ON u.avatar_id = ma.id
        `);

        const userProfilePics = prepStmt.all();

        return userProfilePics;
    };
    
    static getProfilePicture = (profile) => {
        const { id } = profile;

        if (!id) {
            throw new Error("No user id was provided to search images.");
        }

        const prepStmt = db.prepare(`
            SELECT
                u.id,
                u.email,
                u.username,
                ma.size_bytes,
                ma.storage_key
            FROM MediaAsset AS ma
            INNER JOIN User AS u
                ON ma.id = u.avatar_id
            WHERE
                u.id = ?
        `);

        const profilePicture = prepStmt.get(id);

        return profilePicture;
    };
}

export default MediaAssetModel;