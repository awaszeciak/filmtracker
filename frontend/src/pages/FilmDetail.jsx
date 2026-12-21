import { useParams } from 'react-router-dom'
import { useState, useEffect, useContext } from 'react'
import { Star, Heart, ListPlus, ChevronDown, CheckCircle, Clock, Folder } from 'lucide-react'
import './FilmDetail.css'
import AuthContext from '../context/AuthContext'

function FilmDetail() {
    const { id } = useParams()
    const [film, setFilm] = useState(null)
    const [userRating, setUserRating] = useState(null)
    const [ratingLoading, setRatingLoading] = useState(true)
    const [selectedRating, setSelectedRating] = useState(0)
    const [isFavorite, setIsFavorite] = useState(false);
    const [favoriteLoading, setFavoriteLoading] = useState(false);
    const { currentUser } = useContext(AuthContext)
    const [lists, setLists] = useState([])
    const [showList, setShowList] = useState(false)

    const handleRating = () => {
        if (selectedRating === 0) {
            return
        }

        const method = userRating === null ? "POST" : "PUT"
        fetch(`http://localhost:8000/films/${id}/rating`, {
            method: method,
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                wartosc: selectedRating
            })

        }).then(response => {
            if (!response.ok) {
                throw new Error("Nie udało się zapisać oceny")
            }
            return response.json()
        }).then(data => {
            setUserRating(data)
            fetchFilm()
            setSelectedRating(data.wartosc)
        }).catch(
            error => console.error("Błąd zapisywania oceny:", error)
        )


    }

    const toggleFavorite = async () => {
        if (!currentUser || favoriteLoading) {
            return
        }

        setFavoriteLoading(true)

        try {
            const response = await fetch(
                `http://localhost:8000/films/${id}/favorite`,
                {
                    method: isFavorite ? "DELETE" : "POST",
                    credentials: "include"
                }
            )

            if (!response.ok) {
                throw new Error("Nie udało się zmienić statusu ulubionych")
            }

            setIsFavorite(previous => !previous)

        } catch (error) {
            console.error(error)
        } finally {
            setFavoriteLoading(false)
        }
    }

    async function fetchLists() {
        try {
            const response = await fetch(
                `http://localhost:8000/lists`, {
                    "credentials": "include"
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch lists");
            }

            const data = await response.json();
            setLists(data);

        } catch (error) {
            console.log(error)
        }
    }

    async function toggleLists() {
        if (!showList) {
            await fetchLists()
        }

        setShowList(!showList)

    }

    async function addFilmToList(listId) {
        try {
            const response = await fetch(
                `http://localhost:8000/lists/${listId}/films/${id}`, {
                    "method": "POST",
                    "credentials": "include"
                }
            );

            if (response.status === 409) {
                alert("Ten film znajduje się już na tej liście");
                return;
            }

            if (!response.ok) {
                throw new Error("Failed to add film to list");
            }

            setShowList(false);

        } catch (error) {
            console.log(error)
        }
    }

    const fetchFavoriteStatus = async () => {
        try {
            const response = await fetch(
                `http://localhost:8000/films/${id}/favorite`, {
                    "credentials": "include"
                }
            );

            if (response.ok) {
                const data = await response.json();
                setIsFavorite(data.is_favorite)
            }
        } catch (error) {
            console.error("Error fetching favorite status:", error);
        }
    }

    const fetchFilm = () => {
        fetch(`http://localhost:8000/films/${id}`)
            .then(response => response.json())
            .then(data => setFilm(data))
            .catch(error => console.error('Błąd pobierania filmu: ', error))
    }

    useEffect(() => {
        fetchFilm()
    }, [id])

    useEffect(() => {
        setIsFavorite(false)

        if (currentUser) {
            fetchFavoriteStatus();
        }
    }, [id, currentUser])

    useEffect(() => {
        setRatingLoading(true)
        setUserRating(null)
        fetch(`http://localhost:8000/films/${id}/rating`, {
            credentials: 'include'
        }).then(response => {
            if (response.ok) {
                return response.json().then(data => {
                    setUserRating(data)
                    setSelectedRating(Number(data.wartosc))
                })
            } else if (response.status === 404) {
                setUserRating(null)
                setSelectedRating(0)
            }
        }).catch(error => console.error("Błąd pobierania oceny:", error)).finally(() => setRatingLoading(false))
    }, [id])

    if (film == null) {
        return <p>Ładowanie filmu...</p>
    }

    return (
        <div className="film-detail">
            <div className="film-detail-card">


                <div className="film-poster">
                    <img src={film.poster_url} alt={`${film.title}`}></img>
                </div>

                <div className="film-info">
                    <div className='film-heading'>
                        <div className="film-title-row">
                            <h1>{film.title}</h1>

                            {currentUser && (
                                <div className = 'film-title-actions'>
                                    <button
                                        className={`favorite-button ${isFavorite ? "active" : ""}`}
                                        onClick={toggleFavorite}
                                        disabled={favoriteLoading}
                                        aria-label={isFavorite ? "Usuń z ulubionych" : "Dodaj do ulubionych"}
                                    >
                                        <Heart
                                            size={28}
                                            fill={isFavorite ? "currentColor" : "none"}
                                        />
                                    </button>
                                    <div className='list-dropdown-container'>
                                    <button className='add-to-list-button' type="button" onClick={toggleLists}>
                                        <escape><ListPlus size={20}/></escape>
                                        Dodaj do listy
                                        <escape><ChevronDown size={16}/></escape>
                                    </button>
                                        {showList && (
                                            <div className='list-dropdown'>
                                                {lists.map(list => (
                                                    <button className='list-dropdown-item' type='button' key={list.id_listy} onClick={() => addFilmToList(list.id_listy)}>
                                                        {list.typ === 'obejrzane' ? (<CheckCircle size={18}/>) : list.typ === 'do_obejrzenia' ? (<Clock size={18}/>) : (<Folder size={18} />)}
                                                        
                                                        {list.nazwa}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>



                        <p className="film-director">
                            {film.directors.join(', ')}
                        </p>
                    </div>

                    <p>{film.year}</p>

                    <div className='film-genres'>
                        {film.genres.map(genre => (
                            <span key={genre}>{genre}</span>
                        ))}
                    </div>


                    <p>{film.description}</p>


                    <div className='film-rating'>
                        {film.average_rating !== null ? (
                            <>
                                <Star size={22} color="#FFAA00" />
                                <div className="rating-info">
                                    <span className='rating-value'>
                                        {film.average_rating.toFixed(1)} / 10
                                    </span>
                                    <span className='rating-count'>
                                        ({film.rating_count} ocen)
                                    </span>
                                </div>
                            </>
                        ) : (
                            <p>Brak ocen</p>
                        )}
                    </div>


                    <div className="rating-selector">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(value => (
                            <button key={value} onClick={() => setSelectedRating(value)}>
                                <Star color={value <= selectedRating ? "#FFAA00" : "#888"} fill={value <= selectedRating ? "#FFAA00" : "none"} />
                            </button>
                        ))}
                    </div>
                    <button onClick={handleRating}>
                        Zapisz ocenę
                    </button>

                </div>



            </div>

            <section className="film-cast">
                <h2>Główna obsada</h2>


                <div className="cast-grid">
                    {film.cast.map(actor => (
                        <div className="cast-card" key={actor.id}>
                            <div className="cast-avatar">
                                {actor.name.split(' ').map(word => word.charAt(0)).join('')}
                            </div>

                            <div className="cast-info">
                                <h3>{actor.name}</h3>
                                <p>{actor.character}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className='film-metadata'>
                <h3>Informacje</h3>
                <div className="metadata-row">
                    <span>Rok produkcji</span>
                    <span>{film.year}</span>
                </div>
                <div className="metadata-row">
                    <span>Gatunki</span>
                    <span>{film.genres.join(', ')}</span>
                </div>
                <div className='metadata-row'>
                    <span>Czas trwania</span>
                    <span>{film.runtime} minut</span>
                </div>
                <div className='metadata-row'>
                    <span>Reżyseria</span>
                    <span>{film.directors.join(', ')}</span>
                </div>
            </section>


        </div>
    )
}

export default FilmDetail