import './Home.css'
import { Link } from 'react-router-dom'
import { Film, List, Star, LogIn, TrendingUp} from 'lucide-react'
import { useState, useEffect, useContext} from 'react'
import AuthContext from '../context/AuthContext'

function Home() {

    const [topRatedFilms, setTopRatedFilms] = useState([])

    const { currentUser } = useContext(AuthContext)

    useEffect(() => {
        fetchTopRatedFilms()
    }, [])

    async function fetchTopRatedFilms() {
        const response = await fetch(`http://localhost:8000/films/top-rated`)
        const films = await response.json()

        setTopRatedFilms(films)
    }

    return (
    <div className="home-page">
        <section className="home-hero">
            <span className='hero-eyebrow'>TWÓJ FILMOWY ŚWIAT</span>

            <h1>
                Każdy film to historia.<br />
                Stwórz swoją kolekcję.
            </h1>

            <p>Odkrywaj, oceniaj i zapisuj ulubione filmy.</p>

            <div className="hero-actions">
                <Link className="hero-primary" to="/films"><Film size={18}/>Przeglądaj filmy</Link>
                {currentUser ? (
                    <Link className='hero-secondary' to="/lists">
                        <List size={18}/>Moje listy
                    </Link>
                ) : (
                    <Link className='hero-secondary' to="/login">
                        <LogIn size={18}/>Zaloguj się
                    </Link>
                )}
            </div>
            <Film className='hero-decoration' size={260} aria-hidden="true"/>
        </section>

        <section className='home-top-rated'>
            <h2>
                <TrendingUp size={26} />
                Najwyżej oceniane filmy
            </h2>

            <div className='home-film-grid'>
                {topRatedFilms.map(film => (
                    <Link className='home-film-card' key={film.id_filmu} to={`/films/${film.id_filmu}`}>
                        <h3>{film.tytul}</h3>
                        <img src={film.plakat_url} alt={film.tytul}/>
                        <div className='home-film-info'>
                            <p>{film.rok_produkcji}</p>
                            <div className='home-film-rating'>
                                <Star size={16} />
                                {film.average_rating.toFixed(1)}
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>

    </div>
    )
}

export default Home