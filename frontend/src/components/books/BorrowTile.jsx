import BookList from "./BookList";
import Search from "../ui/Search";
import { useState } from "react";

// The main panel on the Borrow page: a title and search box above the list of book cards.
export default function BorrowTile() {
    const [keyword, setKeyword] = useState("");

    const [currentPage, setCurrentPage] = useState(() => {
        return Number(sessionStorage.getItem("borrowPage")) || 1
    });

    // Also saves the page, so a refresh keeps the user's place.
    const changePage = (page) => {
        setCurrentPage(page);
        sessionStorage.setItem("borrowPage", page);
    };

    // A new search starts on page 1.
    const handleSearch = (text) => {
        if (text === keyword) return;
        setKeyword(text);
        changePage(1);
    };

    return (
        <section className="relative rounded-4xl py-6 sm:py-10">
            <h1 className="mb-15 text-center text-5xl font-bold">Borrow a Book</h1>
            <Search onSearch={handleSearch} />
            <BookList keyword={keyword} currentPage={currentPage} onPageChange={changePage} />
        </section>
    );
}
