import { useState, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext'
import { Link } from 'react-router-dom'
import { ListVideo, CheckCircle, Clock, Folder, Plus, ArrowRight } from 'lucide-react'
import './Lists.css'

function Lists() {

    const [lists, setLists] = useState([]);
    const [loading, setLoading] = useState(true);
    const { currentUser } = useContext(AuthContext);
    const [newListName, setNewListName] = useState("");

    async function fetchLists() {
        try {
            const response = await fetch(`http://localhost:8000/lists`, {"credentials": "include"})
            if (!response.ok) {
                throw new Error("Failed to fetch lists")   
            }
            const data = await response.json()
            setLists(data)
        } catch(error){
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    async function createList() {
        try {
            if (!newListName.trim()) {
                return;
            }

            const response = await fetch(`http://localhost:8000/lists`, {
                "method": "POST",
                "credentials": "include",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({ nazwa: newListName.trim()})
            })

            if (!response.ok) {
                throw new Error("Failed to create list");
                
            }

            setNewListName("");
            await fetchLists();
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        if (currentUser) {
            setLoading(true)
            fetchLists()
        } else {
            setLists([])
            setLoading(false)
        }
    }, [currentUser])

    if (loading) {
        return <p>Ładowanie...</p>            
    }


    if (!currentUser) {
        return (
            <div className='lists-page'>
                <div className='lists-header'>
                    <div className='lists-heading'>
                        <h1><ListVideo size={30}/>Moje listy</h1>
                        <p>Organizuj filmy i twórz własne kolekcje.</p>
                    </div>
                </div>

                <div className='lists-empty'>
                    <div className='lists-empty-icon'>
                        <ListVideo size={36}/>
                    </div>

                    <h2>Stwórz własne kolekcje filmów</h2>

                    <p>
                        Zaloguj się, aby tworzyć listy, zapisywać obejrzane filmy i planować kolejne seanse.
                    </p>

                    <Link to="/login">Zaloguj się</Link>
                </div>
            </div>

        )
    }

    return (
        <div className='lists-page'>
            <div className='lists-header'>
                <div className='lists-heading'>
                    <h1><ListVideo size={30}/>Moje listy</h1>
                    <p>Organizuj filmy i twórz własne kolekcje.</p>
                </div>

                <div className='lists-counter'>
                    <span>{lists.length}</span>
                    <p>Twoje listy</p>
                </div>
            </div>

            <div className='create-list-panel'>
                <h2>Utwórz nową listę</h2>

                <div className='create-list-form'>
                    <input type="text" placeholder='Nazwa nowej listy' value={newListName} maxLength={100} onChange={e => setNewListName(e.target.value)}/>
                    <button type="button" onClick={createList} disabled={!newListName.trim()}><Plus size={20}/>Utwórz listę</button>
                </div>
            </div>

            <div className='lists-grid'>
                {lists.map(list => (
                    <Link to={`/lists/${list.id_listy}`} key={list.id_listy} className='list-card'>
                        <div className='list-card-icon'>
                            {list.typ === 'obejrzane' ? (
                                <CheckCircle size={28}/>
                            ) : list.typ === 'do_obejrzenia' ? (
                                <Clock size={28}/>
                            ) : (
                                <Folder size = {28}/>
                            )}
                        </div>

                        <h3>{list.nazwa}</h3>

                        <div className='list-card-footer'>
                            <span>
                                {list.typ === 'wlasna' ? "Lista własna" : "Lista systemowa"}
                            </span>

                            <ArrowRight size={20}/>
                        </div>

                    </Link>
                ))}
            </div>

        </div>
    )

}

export default Lists