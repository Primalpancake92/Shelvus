import Icon from "./Icon";

const DOTS = "…";

const range = (first, last) => {
    return Array.from({ length: last - first + 1 }, (_, index) => first + index);
};

// Always shows the first and last page, with the current page and its neighbours
// between them, e.g. 1 … 3 4 5 … 7. More than nine pages show two neighbours on each
// side instead of one. Near either end the dots on that side become page numbers, so
// the row always has the same number of items and never changes width.
const getPageItems = (currentPage, totalPages) => {
    if (totalPages <= 6) return range(1, totalPages);

    const neighbours = totalPages > 9 ? 2 : 1;
    const endLength = neighbours * 2 + 3;

    if (currentPage <= neighbours + 2) {
        return [...range(1, endLength), DOTS, totalPages];
    }

    if (currentPage >= totalPages - neighbours - 1) {
        return [1, DOTS, ...range(totalPages - endLength + 1, totalPages)];
    }

    return [1, DOTS, ...range(currentPage - neighbours, currentPage + neighbours), DOTS, totalPages];
};

// Shows which results are on the page, the page numbers and a link back to the top.
// onPageChange is given the number of the page to show, starting from 1.
export default function Pagination({ currentPage, totalPages, itemsPerPage, totalItems, onPageChange }) {
    if (totalPages <= 1) return null;

    const firstResult = (currentPage - 1) * itemsPerPage + 1;
    const lastResult = Math.min(currentPage * itemsPerPage, totalItems);

    const buttonStyle = `flex h-11 w-11 items-center justify-center rounded-full
    font-semibold text-base cursor-pointer transition duration-300 ease-in-out
    enabled:hover:shadow-md motion-safe:enabled:active:scale-100 disabled:cursor-default disabled:opacity-40`;

    return (
        <div className="mt-25 flex flex-col items-center gap-5">
            <p className="text-muted">Showing {firstResult} – {lastResult} of {totalItems} results</p>

            <nav aria-label="Pages" className="flex flex-wrap items-center justify-center gap-2">
                <button type="button" aria-label="Previous page" className={`${buttonStyle} bg-white`}
                disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
                    <Icon name="arrowLeft" className="w-5 h-5" />
                </button>

                {getPageItems(currentPage, totalPages).map((item, index) => (
                    item === DOTS ? (
                        <span key={`dots-${index}`} aria-hidden="true" className="flex h-11 w-11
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

            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="mt-4 flex cursor-pointer items-center gap-2 text-lg font-semibold
            text-muted transition-colors duration-300 hover:text-foreground">
                <Icon name="arrowRight" className="h-5 w-5 -rotate-90" />
                Back to Top
            </button>
        </div>
    );
}
