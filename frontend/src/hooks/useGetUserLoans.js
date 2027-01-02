import { useState, useEffect } from "react";
import { apiFetch } from "../lib/api.js";

export default function useGetUserLoans () {
    const [userLoans, setUserLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let outdated = false;

        const getUserLoans = async () => {
            try {
                const response = await apiFetch(`/borrow/loan/all-loans`, {
                    method: "GET",
                    credentials: "include"
                });

                if (!response.ok) {
                    throw new Error("Response not returned from endpoint.");
                }

                // jsonifies the response object so we can present the data.
                const data = await response.json();

                if (!data) {
                    throw new Error("No data was returned.", data.loans);
                }

                if (outdated) {
                    return;
                }

                setUserLoans(data.loans);
            } catch (error) {
                console.log(error.message);
                setError(true);
            } finally {
                if (!outdated) setLoading(false);
            }
        };

        getUserLoans();

        return () => {
            outdated = true;
        }
    }, []);

    return { userLoans, loading, error };
}
