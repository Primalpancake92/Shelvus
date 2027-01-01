import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

// How long to wait after the last key press before searching, in milliseconds.
const SEARCH_DELAY = 300;

// A search box. onSearch is given the text shortly after the user stops typing or
// deleting, or straight away when they press Enter, click the icon or clear the box.
export default function Search({ onSearch }) {
    const [searchQuery, setSearchQuery] = useState("");
    const inputRef = useRef(null);
    const timerRef = useRef(null);

    // Cancels a waiting search if the user leaves the page.
    useEffect(() => () => clearTimeout(timerRef.current), []);

    const searchNow = (text) => {
        clearTimeout(timerRef.current);
        onSearch?.(text.trim());
    };

    const handleSearchValue = (event) => {
        const text = event.target.value;
        setSearchQuery(text);

        // Each key press restarts the wait, so only the last one sends a request.
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => searchNow(text), SEARCH_DELAY);
    };

    const handleSubmit = (event) => {
        // Stops the browser from reloading the page.
        event.preventDefault();
        searchNow(searchQuery);
    };

    // Empties the box, shows all the books again and puts the cursor back in the box.
    const handleClear = () => {
        setSearchQuery("");
        searchNow("");
        inputRef.current.focus();
    };

    return (
        <form onSubmit={handleSubmit} className="relative mx-auto mb-12 w-full max-w-xl">
            {/* The placeholder fades out while the box is in use. */}
            <input ref={inputRef} type="text" enterKeyHint="search" value={searchQuery} onChange={handleSearchValue}
            placeholder="Search for a book you like!" aria-label="Search books"
            className="w-full rounded-full border border-foreground/15 bg-white py-3.5 pl-6 pr-24
            outline-none transition-colors placeholder:text-muted/70 placeholder:transition-colors
            focus:border-primary focus:placeholder:text-transparent" />
            {/* type="button" stops the cross from submitting the form. */}
            {searchQuery && (
                <button type="button" onClick={handleClear} aria-label="Clear search"
                className="absolute right-14 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer
                items-center justify-center rounded-full bg-secondary text-foreground
                transition-colors duration-300 ease-in-out hover:bg-primary/40">
                    <Icon strokeWidth={2.25} className="h-3.5 w-3.5">
                        <path d="M6 6l12 12M18 6L6 18" />
                    </Icon>
                </button>
            )}
            <button type="submit" aria-label="Search" className="absolute inset-y-1.5 right-1.5 flex
            aspect-square cursor-pointer items-center justify-center rounded-full bg-secondary transition duration-300 ease-in-out
            hover:bg-primary/40 motion-safe:active:scale-95">
                <Icon name="search" className="h-5 w-5" />
            </button>
        </form>
    );
}
