import './Navbar.css'
import { NavLink } from 'react-router-dom'
import { Clapperboard, Search, UserRound, List, Heart, LogOut, ChevronDown, LogIn} from 'lucide-react'
import { useContext, useState } from 'react'
import AuthContext from '../context/AuthContext'

function Navbar() {

    const {currentUser, setCurrentUser} = useContext(AuthContext);
    const [menuOpen, setMenuOpen] = useState(false);


    async function handleLogout() {
        try {
            const config = {"method": "POST", "credentials": "include"}
            const response = await fetch("http://localhost:8001/auth/logout", config);

            if (response.ok) {
                setCurrentUser(null);
                setMenuOpen(false);
            }
        } catch {
            console.error("Nie udało się połączyć z serwerem");
        }
        
    }

    return (
        <header className="navbar">
            <div className='navbar-container'>
                <div className="navbar-brand">
                    <div className="navbar-brand-icon">
                        <Clapperboard size={20} strokeWidth={2.5}/>
                    </div>
                    <span>Film<span className="brand-accent">Tracker</span></span>
                </div>
                <nav>
                    <ul>
                        <li>
                            <NavLink to="/">Strona główna</NavLink>
                        </li>
                        <li>
                            <NavLink to="/films">Filmy</NavLink>
                        </li>
                        <li>
                            <NavLink to="/lists">Moje listy</NavLink>
                        </li>
                        <li>
                            <NavLink to="/favourites">Ulubione</NavLink>
                        </li>
                        <li>
                            <NavLink to="/stats">Statystyki</NavLink>
                        </li>
                    </ul>
                </nav>
                <div className='navbar-actions'>
                    <NavLink to="/search" aria-label="Szukaj">
                        <Search size={20}/>
                    </NavLink>

                    <div className='user-menu'>
                        {currentUser ? 
                        <button className="user-trigger" type="button" onClick={() => setMenuOpen(!menuOpen)}>
                            <span className="user-avatar">{currentUser.username[0]}</span>
                            <span>{currentUser.username}</span>
                            <ChevronDown className={menuOpen ? 'user-arrow user-arrow-open' : 'user-arrow'} size={16}></ChevronDown>
                        </button> : <div className='auth-actions'>
                                        <NavLink to="/register">Zarejestruj się</NavLink> 
                                        <NavLink className="login-button" to="/login"><LogIn size={18}></LogIn>Zaloguj się</NavLink>
                                    </div>}
                        {menuOpen && currentUser &&
                            <div className='user-dropdown'> 
                                <div className="user-dropdown-header"> 
                                    <p>Zalogowano jako</p> 
                                    <p>{currentUser.email}</p>
                                </div>
                                <hr/>
                                <NavLink to="/profile"><UserRound></UserRound>Mój profil</NavLink>
                                <NavLink to="/lists"><List></List>Moje listy</NavLink>
                                <NavLink to="/favourites"><Heart></Heart>Ulubione filmy</NavLink>
                                <button type="button" onClick={handleLogout}><LogOut></LogOut>Wyloguj się</button>
                            </div>
                        }
                    </div>
                </div>

            </div>
            
        </header>
    )
}

export default Navbar