import WaveBackground from "../components/layout/WaveBackground";
import WelcomeSection from "../components/home/WelcomeSection";
import StatsTiles from "../components/home/StatsTiles";

export default function Home() {

    return (
        <div className="relative font-display text-foreground">
            <WaveBackground />
            <WelcomeSection />
            <StatsTiles />
        </div>
    );
}
