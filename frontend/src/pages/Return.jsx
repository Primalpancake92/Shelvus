import WaveBackground from "../components/layout/WaveBackground";
import ReturnLayout from "../components/layout/ReturnLayout.jsx";

export default function Return() {
    return (
        <div className="relative font-display text-foreground">
            <WaveBackground />
            <section className="relative rounded-4xl py-6 sm:py-10">
                <h1 className="mb-15 text-center text-5xl font-bold">Return a Book</h1>
                <ReturnLayout />
            </section>
        </div>
    );
}
