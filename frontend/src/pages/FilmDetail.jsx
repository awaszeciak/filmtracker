import { useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Star } from 'lucide-react'
import './FilmDetail.css'

function FilmDetail() {
    const {id} = useParams()
    const [film, setFilm] = useState(null)
    const [userRating, setUserRating] = useState(null)
    const [ratingLoading, setRatingLoading] = useState(true)
    const [selectedRating, setSelectedRating] = useState(0)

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

    const fetchFilm = () => {
        fetch(`http://localhost:8000/films/${id}`)
            .then(response => response.json())
            .then(data => setFilm(data))
            .catch(error => console.error('Błąd pobierania filmu: ', error))
    }

    useEffect(()=>{
       fetchFilm()
    }, [id])

    useEffect(()=>{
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

    return(
        <div className="film-detail">
            <div className="film-detail-card">


                <div className="film-poster">
                    <img src={film.poster_url} alt={`${film.title}`}></img>
                </div>

                <div className="film-info">

                    <div className='film-heading'>
                        <h1>{film.title}</h1>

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
                                <Star size={22} color="#FFAA00"/>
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
                        {[1,2,3,4,5,6,7,8,9,10].map(value => (
                            <button key={value} onClick={() => setSelectedRating(value)}>
                                <Star color={value <= selectedRating ? "#FFAA00" : "#888"} fill={value <= selectedRating ? "#FFAA00" : "none" }/>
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