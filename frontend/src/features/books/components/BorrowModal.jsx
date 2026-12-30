import { useEffect, useRef, useState } from "react";
import Icon from "../../../components/ui/Icon";
import Select from "../../../components/ui/Select";
import useBorrowBook from "../hooks/useBorrowBook";

const DEFAULT_WEEKS = 1;

const buttonStyle = `flex-1 cursor-pointer rounded-full px-3 py-3 font-semibold
transition duration-300 ease-in-out motion-safe:active:scale-95
disabled:cursor-not-allowed disabled:opacity-60`;

const formatWeeks = (weeks) => `${weeks} ${weeks === 1 ? "week" : "weeks"}`;

// The backend accepts loans of 1 to 4 weeks.
const WEEK_OPTIONS = [1, 2, 3, 4].map((weeks) => ({ value: weeks, label: formatWeeks(weeks) }));

export default function BorrowModal({ book, onClose }) {
    const { borrowBook, borrowedBook, loading, error } = useBorrowBook();
    const [weeks, setWeeks] = useState(DEFAULT_WEEKS);
    const dialogRef = useRef(null);
    const [closing, setClosing] = useState(false);

    // Plays the closing animation. onAnimationEnd closes the dialog once it finishes.
    const startClosing = () => {
        if (!loading) {
            setClosing(true);
        }
    };

    // A click on the dimmed area lands on the dialog itself, not on anything inside it.
    const backgroundClickClose = (event) => {
        if (event.target === dialogRef.current) {
            startClosing();
        }
    };

    // showModal puts the dialog above the page, keeps focus inside it and lets Escape close it.
    useEffect(() => {
        dialogRef.current.showModal();
    }, []);

    return (
        <dialog ref={dialogRef} onClose={onClose} aria-labelledby="borrow-modal-title"
        onClick={backgroundClickClose}
        onCancel={(event) => {
            event.preventDefault();
            startClosing();
        }}
        onAnimationEnd={() => {
            if (closing) dialogRef.current.close();
        }}
        className={`m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-0 text-center
        text-foreground shadow-[0_20px_40px_rgba(40,62,53,0.25)] backdrop:bg-foreground/60
        backdrop:transition-opacity backdrop:duration-200
        ${closing ? "animate-fade-down backdrop:opacity-0" : "motion-safe:animate-fade-up"}`}>
            <div className="p-8">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full
                bg-secondary text-primary">
                    <Icon name="book" className="h-6 w-6" />
                </div>

                <h2 id="borrow-modal-title" className="mt-4 text-2xl font-bold wrap-break-word">
                    {borrowedBook ? "Book borrowed" : `Borrow ${book.title}`}
                </h2>

                {borrowedBook ? (
                    <p role="status" className="mt-2 text-lg text-muted">
                        You have {book.title} for {formatWeeks(weeks)}.
                    </p>
                ) : (
                    <div className="mt-4">
                        <Select label="How long would you like it for?" options={WEEK_OPTIONS}
                        value={weeks} onChange={setWeeks} disabled={loading} />
                    </div>
                )}

                {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}

                <div className="mt-8 flex gap-2">
                    <button type="button" onClick={startClosing} disabled={loading}
                    className={`${buttonStyle} bg-gray-100 hover:bg-secondary`}>
                        {borrowedBook ? "Done" : "Cancel"}
                    </button>
                    {!borrowedBook && (
                        <button type="button" onClick={() => borrowBook(book.id, weeks)}
                        disabled={loading} className={`${buttonStyle} bg-secondary hover:bg-primary/40`}>
                            {loading ? "Borrowing..." : "Borrow"}
                        </button>
                    )}
                </div>
            </div>
        </dialog>
    );
}
