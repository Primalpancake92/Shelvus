import { useState, useEffect } from "react";
import { API_URL } from "../../../../lib/api";

export default function useGetBooks(bookRouterEndpoint) {
    const [books, setBooks] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(null);

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                setError(false);
                setLoading(true);

                const response = await fetch(`${API_URL}/book/${bookRouterEndpoint}`, {
                    credentials: "include"
                });

                if (!response.ok) {
                    throw new Error("No response received from endpoint.");
                }

                const data = await response.json();

                if (!data.books) {
                    throw new Error("There were no books found.");
                }

                setBooks(data.books);
            } catch (error) {
                console.error(error.message);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchBooks();
    }, [bookRouterEndpoint]);

    return { books, loading, error };
}
