import useGetUserLoans from "../../hooks/useGetUserLoans.js";
import ReturnTile from "../books/ReturnTile.jsx";

export default function ReturnLayout() {
    const { userLoans, loading, error } = useGetUserLoans();

    if (loading) {
        return <p className="text-center">Fetching borrowed books...</p>
    }

    if (error) {
        return <p className="text-center">Could not fetch books borrowed. Please try again.</p>
    }

    // returnDate is null until the book is returned, so this keeps the books still out.
    const activeLoans = userLoans.filter((userLoan) => userLoan.returnDate === null);

    if (activeLoans.length === 0) {
        return <p className="text-center">You have no books to return.</p>
    }

    return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 3xl:max-w-7xl 3xl:gap-8">
            {activeLoans.map((userLoan) => (
                <ReturnTile key={userLoan.loanId} bookLoan={userLoan} />
            ))}
        </div>
    )
}
