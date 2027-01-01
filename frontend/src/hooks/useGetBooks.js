import { useState, useEffect } from "react";
import { apiFetch } from "../lib/api";

export default function useGetBooks(bookRouterEndpoint) {
    const [books, setBooks] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    // loading is only true for the first fetch. After that the old books stay on
    // screen until the new ones arrive, so the list does not flicker on each search.
    useEffect(() => {
        // Set once a newer search starts, so a slow old response cannot replace it.
        let outdated = false;

        const fetchBooks = async () => {
            try {
                const response = await apiFetch(`/book/${bookRouterEndpoint}`);

                if (!response.ok) {
                    throw new Error(`Failed to fetch the books (${response.status}).`);
                }

                const data = await response.json();

                if (!data.books) {
                    throw new Error("There were no books found.");
                }

                if (outdated) return;

                setBooks(data.books);
                setError(null);
            } catch (error) {
                if (outdated) return;

                console.error(error.message);
                setError(error.message);
            } finally {
                if (!outdated) setLoading(false);
            }
        }

        fetchBooks();

        return () => {
            outdated = true;
        };
    }, [bookRouterEndpoint]);

    return { books, loading, error };
}
