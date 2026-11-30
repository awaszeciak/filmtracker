import { useState, useContext } from 'react'
import AuthContext from '../context/AuthContext.jsx'
import { useNavigate, Link } from 'react-router-dom'
import { CircleAlert } from 'lucide-react'
import './Login.css'

function Login() {

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const {currentUser, setCurrentUser} = useContext(AuthContext);
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        const config = {"method": "POST", "headers": {"Content-Type": "application/json"}, "body": JSON.stringify({"email": email, "password": password}), "credentials": "include"}
        try {
            const loginResponse = await fetch("http://localhost:8001/auth/login", config);
            if (!loginResponse.ok) {
                setError("Nieprawidłowy e-mail lub hasło")
                return;
            }

            const userResponse = await fetch("http://localhost:8001/auth/me", {"credentials": "include"});
            
            if (!userResponse.ok) {
                setError("Nie udało się pobrać danych użytkownika");
                return;
            }

            const userData = await userResponse.json();
            setCurrentUser(userData);

            navigate("/");

        }
        catch {
            setError("Nie można połączyć się z serwerem")
        }

    }

    return (
        <div className='login-page'>
            <form className='login-card' onSubmit={handleSubmit}>
                <div className='login-header'>
                    <h1>Logowanie</h1>
                    <p>Zaloguj się do swojego konta FilmTracker</p>
                </div>

                <input placeholder='Adres e-mail' onChange={(event) =>
                    setEmail(event.target.value)   
                }
                    value={email} type="email" name="email"></input>
                <input placeholder='Hasło' onChange={(event) =>
                    setPassword(event.target.value)
                } 
                value={password} type="password" name="password"></input>
                <button type="submit">Zaloguj się</button>

                
                {error && <p className='login-error'><CircleAlert></CircleAlert>{error}</p>}

                <div className='login-register'>
                    Nie masz jeszcze konta?
                    <Link to="/register"> Zarejestruj się</Link>
                </div>
            </form>
        </div>
    )
}

export default Login