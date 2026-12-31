import { useState } from "react";
import BookCover from "../../features/books/components/BookCover.jsx";
import BorrowModal from "../../features/books/components/BorrowModal.jsx";
import BookViewModal from "../../features/books/components/BookViewModal.jsx";
import useGetBooks from "../../features/books/hooks/useGetBooks";
import Pagination from "../ui/Pagination";

const BOOKS_PER_PAGE = 16;
const BOOK_ROUTER_ENDPOINT = "find-all-books";

export default function BorrowLayout() {
    const { books, loading, error } = useGetBooks(BOOK_ROUTER_ENDPOINT);
    const [currentPage, setCurrentPage] = useState(() => {
        return Number(sessionStorage.getItem("borrowPage")) || 1
    });

    // The book whose Borrow button was clicked, or null while the modal is closed.
    const [selectedBook, setSelectedBook] = useState(null);
    const [viewBook, setViewBook] = useState(null);

    if (loading) return <p className="relative w-full justify-center items-center">Loading books...</p>;
    if (error) return <p className="relative w-full justify-center items-center">{error}</p>;

    const totalPages = Math.ceil(books.length / BOOKS_PER_PAGE);
    const firstBook = (currentPage - 1) * BOOKS_PER_PAGE;
    const booksOnPage = books.slice(firstBook, firstBook + BOOKS_PER_PAGE);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        sessionStorage.setItem("borrowPage", page);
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
