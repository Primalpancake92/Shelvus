import db from "../config/database_conn.js";

class User {
    static createNewUser = ({
        email, firstName, lastName, username,
        password, accountActive = 1, role = "user"
    }) => {
        const prepStmt = db.prepare(
            `INSERT INTO User (
                email, first_name, last_name,
                username, password, account_active,
                role
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`
        );

        const info = prepStmt.run(email, firstName, lastName, username,
        password, accountActive, role);

        return info;
    };

    static getUserById = (id) => {
        const prepStmt = db.prepare(`
            SELECT
                id,
                username,
                email,
                first_name,
                last_name,
                account_active,
                role
            FROM USER
            WHERE id = ?
        `);

        const user = prepStmt.get(id);

        return user;
    };

    static findByEmail = (email) => {
        const prepStmt = db.prepare(`
            SELECT * FROM User WHERE email = ?
        `);

        return prepStmt.get(email);
    };

    static viewAllUsers = () => {
        const prepStmt = db.prepare(`
            SELECT * FROM User
        `);

        return prepStmt.all();
    };

    static isUserUnique = ({ email, username }) => {
        const prepStmt = db.prepare(`
            SELECT COUNT(*) AS count
            FROM User
            Where email = ? and username = ?
        `);

        const numbersFound = prepStmt.get(email, username);
        return numbersFound > 0;
    };

    static updateDetails = (email, { firstName, lastName, username,
    password }) => {
        const currentUser = this.findByEmail(email);
        if (!currentUser) return;

        const newFirstName = firstName ?? currentUser.first_name;
        const newLastName = lastName ?? currentUser.last_name;
        const newUsername = username ?? currentUser.username;
        const newPassword = password ?? currentUser.password;

        const prepStmt = db.prepare(`
            UPDATE User
            SET first_name = ?,
                last_name = ?,
                username = ?,
                password = ?
            WHERE email = ?
        `);

        const updatedInfo = prepStmt.run(newFirstName, newLastName, newUsername,
            newPassword, email
        );

        return updatedInfo.changes;
    };

    static updatePassword = (email, newPassword) => {
        const currentUser = this.findByEmail(email);

        if (!currentUser) {
            return;
        }

        const prepStmt = db.prepare(`
            UPDATE User
            SET password = ?
            WHERE email = ?
        `);

        const updatedPassword = prepStmt.run(email, newPassword);

        return updatedPassword;
    };

    static deleteUser = (email) => {
        const prepStmt = db.prepare(`
            DELETE FROM User
            WHERE email = ?
        `);

        const info = prepStmt.run(email);

        return info.changes > 0;
    };
}

export default User;
