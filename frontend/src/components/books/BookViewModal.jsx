import Icon from "../ui/Icon";
import { useEffect, useRef, useState } from "react";

export default function BookViewModal({ book, onClose }) {
    const [closing, setClosing] = useState(false);
    const ref = useRef(null);

    // Plays the closing animation. onAnimationEnd closes the dialog once it finishes.
    const startClosing = () => {
        setClosing(true);
    };

    // A click on the dimmed area lands on the dialog itself, not on anything inside it.
    const backgroundClickClose = (event) => {
        if (event.target === ref.current) {
            startClosing();
        }
    };

    useEffect(() => {
        ref.current.showModal();
    }, []);

    const details = [
        { label: "Author", value: book.author },
        { label: "Genre", value: book.genre },
        { label: "Release Year", value: book.publicationYear },
        { label: "ISBN", value: book.isbn }
    ];

    return (
        <dialog aria-labelledby="book-view-title" ref={ref} onClose={onClose}
        onClick={backgroundClickClose}
        onCancel={(event) => {
            event.preventDefault();
            startClosing();
        }}
        onAnimationEnd={() => {
            if (closing) ref.current.close();
        }}
        className={`m-auto w-[calc(100%-2rem)] max-w-2xl rounded-3xl bg-white p-0 text-foreground
        shadow-[0_20px_40px_rgba(40,62,53,0.25)] backdrop:bg-foreground/60
        backdrop:transition-opacity backdrop:duration-200
        ${closing ? "animate-fade-down backdrop:opacity-0" : "motion-safe:animate-fade-up"}`}>
            <div className="flex flex-col gap-6 p-8 sm:flex-row sm:gap-8">
                {/* Placeholder until real cover images are added, like in BookCover. */}
                <div className="flex h-48 w-full shrink-0 items-center justify-center rounded-md
                bg-secondary text-primary sm:h-80 sm:w-56">
                    <Icon name="book" className="h-14 w-14" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                    <h2 id="book-view-title" className="text-3xl font-bold leading-snug wrap-break-word">
                        {book.title}
                    </h2>

                    {/* Details without a value, such as a missing author, are left out. */}
                    <dl className="mt-6 flex flex-col gap-4">
                        {details.filter((detail) => detail.value).map((detail) => (
                            <div key={detail.label}>
                                <dt className="text-sm text-muted">{detail.label}</dt>
                                <dd className="text-lg font-semibold">{detail.value}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-auto pt-8">
                        <button type="button" className="w-full cursor-pointer rounded-full
                        bg-gray-100 px-3 py-3 font-semibold transition duration-300 ease-in-out
                        hover:bg-secondary motion-safe:active:scale-95" onClick={startClosing}>
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </dialog>
    );
}
