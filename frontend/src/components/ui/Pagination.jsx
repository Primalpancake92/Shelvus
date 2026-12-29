import Icon from "./Icon";

const DOTS = "…";

// Shows three page numbers that slide along with the current page, which stays in
// the middle. The first half also shows the last page (2 3 4 … 6) and the second half
// shows the first page (1 … 3 4 5), so there are always five items and the row never
// changes width. Five pages or fewer are all shown.
const getPageItems = (currentPage, totalPages) => {
    if (totalPages <= 5) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    // Stops the three numbers from going below 1 or above the last page.
    const middle = Math.min(Math.max(currentPage, 2), totalPages - 1);
    const nearbyPages = [middle - 1, middle, middle + 1];
    const isFirstHalf = currentPage <= Math.ceil(totalPages / 2);

    return isFirstHalf
        ? [...nearbyPages, DOTS, totalPages]
        : [1, DOTS, ...nearbyPages];
};

// Previous and next arrows around the page numbers, e.g. 2 3 4 … 6.
// onPageChange is given the number of the page to show, starting from 1.
export default function Pagination({ currentPage, totalPages, onPageChange }) {
    if (totalPages <= 1) return null;

    const pageItems = getPageItems(currentPage, totalPages);
    const buttonStyle = `flex h-11 w-11 items-center justify-center rounded-full
    font-semibold text-base cursor-pointer transition duration-300 ease-in-out
    enabled:hover:shadow-md motion-safe:enabled:active:scale-100 disabled:cursor-default disabled:opacity-40`;

    return (
        <nav aria-label="Pages" className="mt-25 h-15 flex flex-wrap items-center justify-center gap-2">
            <button type="button" aria-label="Previous page" className={`${buttonStyle} bg-white`}
            disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
                <Icon name="arrowLeft" className="w-5 h-5" />
            </button>

            {pageItems.map((item) => (
                item === DOTS ? (
                    <span key="dots" aria-hidden="true" className="flex h-11 w-11
                    items-center justify-center text-muted">
                        {DOTS}
                    </span>
                ) : (
                    <button key={item} type="button" aria-label={`Page ${item}`}
                    aria-current={item === currentPage ? "page" : undefined}
                    className={`${buttonStyle} ${item === currentPage
                        ? "bg-foreground text-white" : "bg-white"}`}
                    onClick={() => onPageChange(item)}>
                        {item}
                    </button>
                )
            ))}

            <button type="button" aria-label="Next page" className={`${buttonStyle} bg-white`}
            disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
                <Icon name="arrowRight" className="w-5 h-5" />
            </button>
        </nav>
    );
}
