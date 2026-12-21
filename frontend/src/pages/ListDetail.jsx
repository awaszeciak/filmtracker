import AuthContext from '../context/AuthContext'
import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Folder, Clock, CheckCircle, Pencil, Trash2, X, Check, Film} from 'lucide-react'
import './ListDetail.css'

function ListDetail() {
    const { id } = useParams();
    const { currentUser } = useContext(AuthContext);
    const [list, setList] = useState(null);
    const [films, setFilms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [newListName, setNewListName] = useState("");
    const navigate = useNavigate();


    async function fetchList() {
         try {
            const response = await fetch(`http://localhost:8000/lists/${id}`, {"credentials": "include"})
            if (!response.ok) {
                throw new Error("Failed to fetch lists")   
            }
            const data = await response.json()
            setList(data.list)
            setFilms(data.films)
        } catch(error){
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    async function removeFilm(filmId) {
        try {
            const response = await fetch(`http://localhost:8000/lists/${id}/films/${filmId}`, {"method": "DELETE", "credentials": "include"})
            if (!response.ok) {
                throw new Error("Failed to remove list")
            }

            setFilms(previousFilms => previousFilms.filter(film => film.id_filmu !== filmId))

        } catch (error) {
            console.error(error)
        }
    }

    async function renameList() {
        try {
            if (!newListName.trim()) {
                return;
            }
        
            const response = await fetch(`http://localhost:8000/lists/${id}`, {
                "method": "PUT", 
                "credentials": "include",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({nazwa: newListName.trim()})
            })

            if (!response.ok) {
                throw new Error("Failed to remove list")
            }

            const data = await response.json()

            setList(data)
            setIsEditing(false)

        } catch (error) {
            console.error(error)
        }
    }

    async function deleteList() {
        try {
            if (!window.confirm("Czy na pewno chcesz usunąć tę listę?")) {
                return;
            }
            const response = await fetch(`http://localhost:8000/lists/${id}`, {
                "method": "DELETE", 
                "credentials": "include",
            })

            if (!response.ok) {
                throw new Error("Failed to remove list")
            }

            navigate("/lists")



        } catch (error) {
            console.error(error)
        }
    }


    useEffect(() => {
        if (currentUser) {
            setLoading(true)
            fetchList()
        } else {
            setList(null)
            setFilms([])
            setLoading(false)
        }
    }, [currentUser, id])

    if (loading === true) {
        return <p>Ładowanie</p>
    }

    if (list === null) {
        return <p>Nie znaleziono listy</p>
    }

    return (<div className='list-detail-page'>

        <Link className = 'list-back-link' to="/lists"><ArrowLeft/>Moje listy</Link>

        <div className='list-detail-header'>
            <div className='list-detail-heading'>
                {isEditing ? (
                    <div className='list-edit-form'>
                        <input maxLength={100} type="text" value={newListName} onChange={e => setNewListName(e.target.value)}/> 
                        <button className='list-save-button' type='button' onClick={renameList} disabled={!newListName.trim()}><Check size={18}/>Zapisz</button>
                        <button className='list-action-button' type="button" onClick={() => setIsEditing(false)}>Anuluj</button>
                    </div>   
                ) : (
                    <h1>
                        {list.typ === 'obejrzane' ? <CheckCircle size={30} /> : list.typ === 'do_obejrzenia' ? <Clock size={30}/> : <Folder size={30}/>}
                        {list.nazwa}</h1>
              )}

              <p>Liczba filmów: {films.length}</p>
            </div>
            
            {list.typ === 'wlasna' && !isEditing && (
                <div className='list-detail-actions'>
                    <button className='list-action-button' type="button" onClick={() => {setIsEditing(true); setNewListName(list.nazwa)}}><Pencil size={18} />Zmień nazwę</button>
                    <button className='list-delete-button' type="button" onClick={() => deleteList()}><Trash2 size={18} />Usuń listę</button>
                </div>
            )}
        </div>

        {films.length === 0 && (
            <div className='list-detail-empty'>
                <div className='list-detail-empty-icon'>
                    <Film size={36}/>
                </div>
                <h2>Ta lista jest jeszcze pusta</h2>
                <p>Przeglądaj katalog i dodawaj filmy do swojej kolekcji</p>
                <Link to='/films'>Przeglądaj filmy</Link>
            </div>
        )}

        <div className='list-films-grid'>
            {films.map(film => (
                <div key={film.id_filmu} className='list-film-item'>
                    <Link className='list-film-card' to={`/films/${film.id_filmu}`}>
                        <img src={film.plakat_url} alt={film.tytul}/>
                        <h3>{film.tytul}</h3>
                        <p>{film.rok_produkcji}</p>
                    </Link>
                    <button className='list-remove-film-button' type="button" onClick={() => removeFilm(film.id_filmu)}><X title="Usuń z listy" size={20}/></button>
                </div>
            ))}
        </div>
    </div>)
}

export default ListDetail