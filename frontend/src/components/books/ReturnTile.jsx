import { useState } from "react";
import Icon from "../ui/Icon";

/*
Parent Component: ReturnLayout.jsx

This component provides a list of return logs, and gets this information from the parent component, who's sole purpose is to provide the singular array entry data of the loan to this component.
*/

const buttonStyle = `flex flex-1 cursor-pointer items-center justify-center gap-2
rounded-full px-3 py-3 font-semibold transition duration-300 ease-in-out
motion-safe:active:scale-95 lg:w-36 lg:flex-none`;

// The database saves dates in UTC as "2027-01-16 10:00:00". This reads one as UTC.
const toDate = (date) => new Date(`${date.replace(" ", "T")}Z`);

// For example "16 Jan 2027", in the user's own time zone.
const formatDate = (date) => {
    return toDate(date).toLocaleDateString("en-GB", {
        day: "numeric", month: "short", year: "numeric"
    });
};

// Picks the due date's colour from how much of the loan is left: green at first,
// orange from halfway, and red for the last quarter and once it is overdue.
const getDueColour = ({ borrowDate, dueDate }, now) => {
    const loanLength = toDate(dueDate) - toDate(borrowDate);
    const timeLeft = toDate(dueDate) - now;
    const fractionLeft = timeLeft / loanLength;

    if (fractionLeft <= 1 / 4) return "bg-red-100 text-red-800";
    if (fractionLeft <= 1 / 2) return "bg-orange-100 text-orange-800";
    return "bg-[#d9eedd] text-[#145232]";
};

export default function ReturnTile({ bookLoan, onView, onReturn }) {
    // The time on the user's computer when the page opened.
    const [now] = useState(() => Date.now());

    return (
        <div className="flex w-full flex-col gap-5 rounded-2xl bg-white p-5
        shadow-[0_8px_16px_rgba(40,62,53,0.12)] lg:flex-row lg:items-center lg:gap-8">
            <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
                {/* Placeholder until real cover images are added, like in BookCover. */}
                <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-md
                bg-secondary text-primary sm:h-32 sm:w-24">
                    <Icon name="book" className="h-10 w-10" />
                </div>

                <div className="min-w-0">
                    <h2 className="line-clamp-3 text-xl font-bold leading-snug wrap-break-word sm:text-2xl">
                        {bookLoan.bookTitle}
                    </h2>
                    <p className="mt-1 text-muted sm:text-lg">Borrowed: {formatDate(bookLoan.borrowDate)}</p>
                    <p className={`mt-2 w-fit whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-semibold sm:px-3 sm:text-base
                    ${getDueColour(bookLoan, now)}`}>
                        Due: {formatDate(bookLoan.dueDate)}
                    </p>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                <button type="button" onClick={() => onView?.(bookLoan)} className={`${buttonStyle}
                bg-gray-100 hover:bg-secondary`}>
                    <Icon name="eye" className="h-4 w-4" />
                    View
                </button>
                <button type="button" onClick={() => onReturn?.(bookLoan)} className={`${buttonStyle}
                bg-secondary hover:bg-primary/40`}>
                    <Icon name="rotateCcw" className="h-4 w-4" />
                    Return
                </button>
            </div>
        </div>
    );
}
