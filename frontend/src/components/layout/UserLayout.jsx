import { Outlet } from "react-router-dom";
import NavBar from "../../app/_components/NavBar";

export default function UserLayout() {
    return (
        <div className="min-h-screen">
            <NavBar />

            <main className="mx-auto max-w-525 px-6 py-8 xl:max-3xl:px-16">
                <Outlet />
            </main>
        </div>
    );
}
