// Backend address, read from VITE_API_URL in frontend/.env so it can differ
// between development and deployment without changing any code.
export const API_URL = import.meta.env.VITE_API_URL;

// Sends a request to the backend with the session cookie. A 401 means the session
// has ended, so the user is sent to the login page. Not for logging in itself,
// where a 401 can mean a wrong password.
export const apiFetch = async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
        credentials: "include",
        ...options
    });

    if (response.status === 401) {
        // replace, not assign, so Back does not return to the page that needed a login.
        window.location.replace("/login");
    }

    return response;
};
