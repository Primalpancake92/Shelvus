import bookData from "./bookData.js";

// Most books get 2 or 3 copies. The books listed here, by id, are the exceptions.
const specialCopyCounts = {
    3: 1, // Sapiens: one copy, to test borrowing the last one
    4: 0  // Pride and Prejudice: no copies, to test a book that can't be borrowed
};

const conditions = ["New", "Good", "Fair"];

const bookCopyData = [];

for (const { id } of bookData) {
    const numberOfCopies = specialCopyCounts[id] ?? (id % 2 === 0 ? 3 : 2);

    for (let copyNumber = 1; copyNumber <= numberOfCopies; copyNumber++) {
        bookCopyData.push({
            book_id: id,
            // For example SHV-001-2 is the second copy of book 1.
            barcode: `SHV-${String(id).padStart(3, "0")}-${copyNumber}`,
            condition: conditions[copyNumber - 1]
        });
    }
}

export default bookCopyData;
