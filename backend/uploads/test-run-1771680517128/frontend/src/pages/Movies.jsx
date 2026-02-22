import React, {useEffect, useState} from 'react'
import { Link } from 'react-router-dom'
export default function Movies(){
  const [movies,setMovies]=useState([])
  useEffect(()=>{ fetch('/api/movies').then(r=>r.json()).then(setMovies).catch(e=>console.error(e)) },[])
  return <div className="container">
    <h2>Movies</h2>
    {movies.map(m=>(
      <div key={m.id} className="movie-card">
        <h3>{m.title}</h3>
        <p>{m.genre} — {m.durationMinutes} min</p>
        <p>{m.description}</p>
        <Link to={'/movies/'+m.id}>Details & Book</Link>
      </div>
    ))}
  </div>
}
