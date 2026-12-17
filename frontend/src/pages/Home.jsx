import './Home.css'
import { Link } from 'react-router-dom'
import { Film, List } from 'lucide-react'

function Home() {
    return (
    <div className="home-page">
        <section className="home-hero">
            <h1>Twój świat filmów w jednym miejscu.</h1>
            <p>Wszystkie Twoje ulubione filmy, oceny i listy.</p>
            <div className="hero-actions">
                <Link className="hero-primary" to="/films"><Film size={18}/>Przeglądaj filmy</Link>
                <Link className="hero-secondary" to="/lists"><List size={18}/>Moje listy</Link>
            </div>
        </section>
    </div>
    )
}

export default Home