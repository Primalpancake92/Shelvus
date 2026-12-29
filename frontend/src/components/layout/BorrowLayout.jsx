import { useState } from "react";
import BookCover from "../../features/books/components/BookCover.jsx";
import useGetBooks from "../../features/books/components/hooks/useGetBooks";
import Pagination from "../ui/Pagination";

const BOOKS_PER_PAGE = 16;
const BOOK_ROUTER_ENDPOINT = "find-all-books";

export default function BorrowLayout() {
    const { books, loading, error } = useGetBooks(BOOK_ROUTER_ENDPOINT);
    const [currentPage, setCurrentPage] = useState(() => {
        return Number(sessionStorage.getItem("borrowPage")) || 1
    });

    if (loading) return <p>Loading books...</p>;
    if (error) return <p>{error}</p>;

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
                    <BookCover key={index} book={book} />
                ))}
            </div>
            <Pagination currentPage={currentPage} totalPages={totalPages}
            onPageChange={handlePageChange} />
        </>
    );
}
