import { useState, useRef, useEffect } from "react";
import Icon from "../ui/Icon";
import PopUpModal from "./PopUpModal";
import useLogout from "../../hooks/useLogout";

const accountOptions = [
    { id: 1, type: "page", to: "/account", name: "My Account", icon: "user" },
    { id: 2, type: "page", to: "/settings", name: "My Settings", icon: "settings" },
    { id: 3, type: "page", to: "/history", name: "History", icon: "clock" },
    { id: 4, type: "action", action: "logout", name: "Logout", icon: "logOut" }
];

export default function DropDownMenu() {
    const { logout, loading, error } = useLogout();
    const [ clickedAccount, setClickedAccount ] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!menuRef.current.contains(event.target)) {
                setClickedAccount(false);
            }
        }

        window.addEventListener("mousedown", handleClickOutside);

        return () => {
            window.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div ref={menuRef} className="relative w-10 h-10 sm:w-12 sm:h-12 lg:w-13 lg:h-13 3xl:w-14 3xl:h-14 flex justify-center items-center">
            <div className="flex w-10 h-10 sm:w-12 sm:h-12 lg:w-13 lg:h-13 3xl:w-14 3xl:h-14 items-center justify-center
            rounded-full shrink-0 border-2 border-transparent hover:cursor-pointer
            transition-all bg-foreground
            duration-50 ease-in-out" onClick={() => setClickedAccount(!clickedAccount)}>
                <Icon name="person" className="w-7 sm:w-8 lg:w-9 text-white" />
            </div>
            <PopUpModal listOptions={accountOptions} logout={logout} loading={loading}
            error={error} onClose={() => setClickedAccount(false)} isOpen={clickedAccount}/>
        </div>
    );
}
