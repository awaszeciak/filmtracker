import { useState, useEffect, useContext } from 'react'
import { Link } from 'react-router-dom'
import AuthContext from '../context/AuthContext'
import './Favourites.css'
import { Heart } from 'lucide-react'

function Favourites() {
    const { currentUser } = useContext(AuthContext)
    const [films, setFilms] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (currentUser) {
            fetchFavourites()
        } else {
            setFilms([])
            setLoading(false)
        }
    }, [currentUser])

    const fetchFavourites = async () => {
        setLoading(true)

        try {
            const response = await fetch(`http://localhost:8000/favorites`, {
                credentials: 'include'
            })

            if (!response.ok) {
                throw new Error('Nie udało się pobrać ulubionych filmów')
            }
            const data = await response.json()
            setFilms(data)

        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }

    }

    const removeFavourite = async (id) => {
        try {
            const response = await fetch(
                `http://localhost:8000/films/${id}/favorite`,
                {
                    method: 'DELETE',
                    credentials: 'include'
                }
            )

            if (!response.ok) {
                throw new Error('Nie udało się usunąć filmu')
            }

            setFilms(previousFilms =>
                previousFilms.filter(film => film.id_filmu !== id)
            )

        } catch (error) {
            console.error(error)
        }
    }

    if (loading) {
        return <p>Ładowanie...</p>
    }

    if (!currentUser) {
        return (
            <div className='favourites-page'>
                <div className='favourites-header'>
                    <div className='favourites-heading'>
                        <h1>
                            <Heart size={30} />
                            Ulubione filmy
                        </h1>
                        <p>Twoja osobista kolekcja filmów.</p>
                    </div>
                </div>

                <div className='favourites-empty'>
                    <div className='favourites-empty-icon'>
                        <Heart size={36} />
                    </div>

                    <h2>Stwórz swoją kolekcję ulubionych filmów</h2>

                    <p>
                        Zaloguj się, aby zapisywać ulubione filmy i wracać do nich w dowolnym momencie.
                    </p>

                    <Link to="/login">Zaloguj się</Link>
                </div>

            </div>
        )
    }

    return (
        <div className='favourites-page'>
            <div className='favourites-header'>
                <div className='favourites-heading'>
                    <h1>
                        <Heart size={30} />
                        Ulubione filmy
                    </h1>
                    <p>Twoja osobista kolekcja filmów, do których warto wracać.</p>
                </div>

                <div className='favourites-counter'>
                    <span>{films.length}</span>
                    <p>Ulubione filmy</p>
                </div>
            </div>

            {films.length === 0 && (
                <div className='favourites-empty'>
                    <div className='favourites-empty-icon'>
                        <Heart size={36} />
                    </div>

                    <h2>Nie masz jeszcze ulubionych filmów.</h2>

                    <p>
                        Odkrywaj filmy i dodawaj je do swojej kolekcji, klikając serduszko.
                    </p>

                    <Link to="/films">Przeglądaj filmy</Link>
                </div>


            )}

            <div className='favourites-grid'>
                {films.map(film => (
                    <div className="favourite-item" key={film.id_filmu}>

                        <Link
                            to={`/films/${film.id_filmu}`}
                            className="favourite-card"
                        >
                            <img src={film.plakat_url} alt={film.tytul} />

                            <div className="favourite-info">
                                <h3>{film.tytul}</h3>
                                <p>{film.rok_produkcji}</p>
                            </div>
                        </Link>

                        <button
                            className="remove-favourite-button"
                            onClick={() => removeFavourite(film.id_filmu)}
                            aria-label="Usuń z ulubionych"
                        >
                            <Heart size={20} fill="currentColor" />
                        </button>

                    </div>
                ))}
            </div>
        </div>
    )
}


export default Favourites