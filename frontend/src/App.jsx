import './App.css'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Lists from './pages/Lists'
import Films from './pages/Films'
import Watched from './pages/Watched'
import {Routes, Route} from 'react-router-dom'
import Favourites from './pages/Favourites'
import Search from './pages/Search'
import Stats from './pages/Stats'
import FilmDetail from './pages/FilmDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import ListDetail from './pages/ListDetail'

function App() {
  return(
    <div className="app-layout">
      <Navbar/>
      <main>
        <Routes>
          <Route path="/" element={ <Home />} />
          <Route path="/films" element={<Films />} />
          <Route path="/lists" element={<Lists />} />
          <Route path="/watched" element={<Watched />} />
          <Route path="/favourites" element ={<Favourites />} />
          <Route path="/search" element={<Search />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/films/:id" element={<FilmDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register/>}></Route>
          <Route path="/lists/:id" element={<ListDetail/>} />
        </Routes>
      </main>
    </div>
  )
}

export default App
