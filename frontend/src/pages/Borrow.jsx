import WaveBackground from "../components/layout/WaveBackground";
import BorrowTile from "../components/books/BorrowTile";

export default function Borrow() {
    return (
        <div className="relative font-display text-foreground">
            <WaveBackground />
            <BorrowTile />
        </div>
    );
}
