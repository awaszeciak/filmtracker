import { useState } from "react"
import { useNavigate, Link } from "react-router-dom";
import './Login.css'
import { CircleAlert } from 'lucide-react'

function Register() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [error, setError] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (confirmPassword != password) {
            setError("Hasła muszą być identyczne");
            return;
        }
        
        try {
            const config = {"method": "POST", "headers": {"Content-Type": "application/json"}, "body": JSON.stringify({username, email, password})}
            const response = await fetch("http://localhost:8001/auth/register", config);

            if (response.ok) {
                navigate("/login");
            } else {
                const data = await response.json();
                setError(data.detail);
            }
        } catch {
            setError("Nie można połączyć z serwerem. Spróbuj ponownie później.")
        }

        
    }

    const navigate = useNavigate();

    return (
        <div className="login-page">
            <form onSubmit={handleSubmit} className="login-card">
                <div className="login-header">
                    <h1>Utwórz konto</h1>
                    <p>Dołącz do FilmTrackera i odkrywaj filmy</p>
                </div>
                <input type="text" required placeholder="Nazwa użytkownika"
                value={username} onChange={(event) => setUsername(event.target.value)}></input>
                <input type="email" required placeholder="Adres e-mail"
                value={email} onChange={(event) => setEmail(event.target.value)}></input>
                <input type="password"  minLength={8} required placeholder="Hasło"
                value={password} onChange={(event) => setPassword(event.target.value)}></input>
                <input type="password" required placeholder="Powtórz hasło"
                value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)}></input>
                <button type="submit">Zarejestruj się</button>

                {error && <p className="login-error"><CircleAlert size={18}></CircleAlert>{error}</p>}

                <div className="login-register">
                    Masz już konto?
                    <Link to="/login"> Zaloguj się</Link>
                </div>
            </form>
        </div>
    )
}

export default Register