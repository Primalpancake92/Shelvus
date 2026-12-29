import BorrowLayout from "../../../components/layout/BorrowLayout";

// The main panel on the Borrow page: a title above the list of book cards.
export default function BorrowTile() {
    return (
        <section className="relative rounded-4xl py-6 sm:py-10">
            <h1 className="mb-15 text-center text-5xl font-bold">Borrow a Book</h1>
            <BorrowLayout />
        </section>
    );
}
