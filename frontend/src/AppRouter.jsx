import { Route, Routes } from "react-router-dom";
import Account from "./pages/Account";
import Borrow from "./pages/Borrow";
import Return from "./pages/Return"
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Browse from "./pages/Browse";
import UserLayout from "./components/layout/UserLayout";

export default function AppRouter() {
    return (
        <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route element={<UserLayout />}>
                <Route path="/account" element={<Account />} />
                <Route path="/home" element={<Home />} />
                <Route path="/browse" element={<Browse />} />
                <Route path="/borrow" element={<Borrow />} />
                <Route path="/return" element={<Return />} />
            </Route>
        </Routes>
    )
}