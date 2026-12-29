import Icon from "../../../components/ui/Icon";

const buttonStyle = `flex w-40 py-3 cursor-pointer items-center justify-center gap-2
rounded-full px-3 py-2 text-md font-semibold transition duration-300 ease-in-out
motion-safe:active:scale-95`;

export default function BookCover({ book, onView, onBorrow }) {
    return (
        <div className="flex w-full flex-col rounded-2xl bg-white p-5
        shadow-[0_8px_16px_rgba(40,62,53,0.12)]">
            {/* Note to self, this is a placeholder. CDN will cover these images in the long run. For now LEAVE THIS, until that feature is implemented in the backend. */}
            <div className="flex h-[clamp(14rem,40vh,30rem)] w-full shrink-0 items-center justify-center
            rounded-md bg-secondary text-primary">
                <Icon name="book" className="w-14 h-14" />
            </div>

            <div key={book.id} className="mt-5 motion-safe:animate-fade-up">
                <h3 className="truncate line-clamp-3 text-2xl font-bold leading-snug wrap-break-word">{book.title}</h3>
                <p className="mt-1 text-lg text-muted">Release Year: {book.publicationYear}</p>
                <p className="mt-1 text-lg text-muted">Genre: {book.genre}</p>
            </div>

            <div className="flex justify-center mt-7 items-center gap-2">
                <button type="button" onClick={() => onView?.(book)} className={`${buttonStyle}
                bg-gray-100 hover:bg-secondary`}>
                    <Icon name="eye" className="w-4 h-4" />
                    View
                </button>
                <button type="button" onClick={() => onBorrow?.(book)} className={`${buttonStyle}
                bg-secondary hover:bg-primary/40`}>
                    <Icon name="bookmark" className="w-4 h-4" />
                    Borrow
                </button>
            </div>
        </div>
    );
}
