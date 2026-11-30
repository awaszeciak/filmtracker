import { useState, createContext, useEffect } from "react"

const AuthContext = createContext();

export function AuthProvider({children}) {
    const [currentUser, setCurrentUser] = useState(null);
    useEffect(() => {
        async function checkAuth() {
            try {
                const response = await fetch("http://localhost:8001/auth/me", {"credentials": "include"})
                if (response.ok) {
                    const userData = await response.json();
                    setCurrentUser(userData);
                }
            } catch {
                console.log("Nie można połączyć się z backendem");
            }
            
        }
        checkAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ currentUser, setCurrentUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext