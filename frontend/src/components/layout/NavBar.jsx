    import Icon from "../ui/Icon";
    import { NavLink } from "react-router-dom";
    import useGetMe from "../../hooks/useGetMe";
    import DropDownMenu from "./DropDownMenu"

    const navLinks = [
        { id: 1, to: "/home", name: "Home" },
        { id: 2, to: "/browse", name: "Browse" },
        { id: 3, to: "/borrow", name: "Borrow" },
        { id: 4, to: "/return", name: "Return" }
    ];

    export default function NavBar() {
        const { me, loading, error } = useGetMe();

        return (
            <nav className="relative mx-auto w-full max-w-525 flex z-1 items-center gap-2 sm:gap-3
            h-20 p-3 sm:px-6 xl:max-3xl:px-16 3xl:h-24">
                <header className="flex items-center gap-5 flex-1">
                    <div className="hidden sm:flex rounded-full bg-secondary  w-12 h-12 lg:w-13 lg:h-13 3xl:w-14 3xl:h-14
                    items-center justify-center">
                        <Icon name="book" className="w-8 lg:w-9"/>
                    </div>
                    <span className="hidden md:block text-2xl font-bold lg:text-[1.625rem] 3xl:text-[2rem]">Shelvus</span>
                </header>

                <div className="flex items-center sm:gap-1 md:gap-2
                rounded-full p-1 3xl:p-1.5 bg-white backdrop-blur-lg h-10 md:h-11 lg:h-12 3xl:h-14">
                    {navLinks.map((link) => (
                        <NavLink key={link.id} to={link.to} className=
                        {({ isActive }) => (
                            `flex h-full items-center justify-center
                            ${isActive ? "text-foreground bg-secondary" : "text-primary"}
                            text-[clamp(0.7rem,3.9vw,1rem)] md:text-lg lg:text-xl 3xl:text-[1.375rem]
                            font-normal px-[clamp(0.375rem,2vw,0.75rem)] lg:px-5 3xl:px-5 rounded-full
                            hover:text-foreground transition-all duration-300
                            ease-in-out`
                        )}>
                            {link.name}
                        </NavLink>
                    ))}
                </div>

                <div className="flex items-center flex-1 justify-end">
                    { !loading && me ?
                        <p className="hidden lg:block mr-5 text-black lg:text-lg 3xl:text-xl">
                            {me.firstName} {me.lastName}
                        </p>
                        :
                        <p className="hidden lg:block mr-5 lg:text-lg 3xl:text-xl">
                            User not found
                        </p>
                    }
                    <DropDownMenu />
                </div>
            </nav>
        )
    }
