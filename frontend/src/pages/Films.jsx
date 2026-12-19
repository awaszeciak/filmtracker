import { useState, useEffect } from 'react'
import './Films.css'
import { Link } from 'react-router-dom'
import { Clapperboard } from 'lucide-react'

function Films() {

    const [films, setFilms] = useState([])

    useEffect(() => {
        fetch('http://127.0.0.1:8000/films').then(response => response.json()).then(data => setFilms(data)).catch(error => console.error('Błąd pobierania filmów: ', error));
    }, [])


    return (
        <div className="films-page">
            <div className="films-header">
                <h1>
                    <Clapperboard size={30} />
                    Odkrywaj filmy
                </h1>
                <p>Przeglądaj filmy i twórz własną kolekcję</p>
            </div>
            <div className="films-grid">
                {films.map( film => (
                    <Link to={`/films/${film.id}`} className="film-card" key={film.id}>
                        <img src={film.poster_url} alt={film.title} />
                        <h3>{film.title}</h3>
                        <div className='film-card-info'>
                            <span>{film.year}</span>
                            <span className='film-card-director'>
                                {film.directors.join(', ')}
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export default Films