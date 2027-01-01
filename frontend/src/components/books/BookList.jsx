import { useState } from "react";
import BookCover from "./BookCover";
import BorrowModal from "./BorrowModal";
import BookViewModal from "./BookViewModal";
import useGetBooks from "../../hooks/useGetBooks";
import Pagination from "../ui/Pagination";

const BOOKS_PER_PAGE = 16;
const BOOK_ROUTER_ENDPOINT = "find-all-books";

export default function BookList({ keyword, currentPage, onPageChange }) {
    const endpoint = keyword
        ? `search-book?title=${encodeURIComponent(keyword)}`
        : BOOK_ROUTER_ENDPOINT;

    const { books, loading, error } = useGetBooks(endpoint);

    // The book whose Borrow button was clicked, or null while the modal is closed.
    const [selectedBook, setSelectedBook] = useState(null);
    const [viewBook, setViewBook] = useState(null);

    if (loading) return <p className="text-center">Loading books...</p>;
    if (error) return <p className="text-center">{error}</p>;
    if (books.length === 0) return <p className="text-center">No books found.</p>;

    const totalPages = Math.ceil(books.length / BOOKS_PER_PAGE);
    const firstBook = (currentPage - 1) * BOOKS_PER_PAGE;
    const booksOnPage = books.slice(firstBook, firstBook + BOOKS_PER_PAGE);

    const handlePageChange = (page) => {
        onPageChange(page);
        window.scrollTo({ top: 0, behavior: "instant" });
    };

    return (
        <>
            <div className="justify-center grid grid-cols-1 gap-x-8 gap-y-12
            md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:gap-x-15 3xl:gap-y-25">
                {booksOnPage.map((book, index) => (
                    <BookCover key={index} book={book} onBorrow={() => {
                        setSelectedBook(book);
                    }} onView={() => {
                        setViewBook(book);
                    }}/>
                ))}
            </div>
            <Pagination currentPage={currentPage} totalPages={totalPages}
            itemsPerPage={BOOKS_PER_PAGE} totalItems={books.length}
            onPageChange={handlePageChange} />
            {selectedBook && (
                <BorrowModal book={selectedBook} onClose={() => setSelectedBook(null)} />
            )}

            {viewBook && (
                <BookViewModal book={viewBook} onClose={() => setViewBook(null)}/>
            )}
        </>
    );
}
