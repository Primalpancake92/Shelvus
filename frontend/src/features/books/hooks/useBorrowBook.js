import { useState } from "react";
import { apiFetch } from "../../../lib/api.js";

export default function useBorrowBook() {
    const [ borrowedBook, setBorrowedBook ] = useState(null);
    const [ loading, setLoading ] = useState(false);
    const [ error, setError ] = useState(null);

    // The backend gets the user from the session cookie, so no user ID is sent.
    const borrowBook = async (bookId, loanDuration) => {
        try {
            setError(null);
            setLoading(true);

            const response = await apiFetch("/borrow/loan/borrow", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ bookId, loanDuration })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setBorrowedBook(data.loanDetails);
        } catch (err) {
            console.error(err.message);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return { borrowBook, borrowedBook, loading, error };
}
