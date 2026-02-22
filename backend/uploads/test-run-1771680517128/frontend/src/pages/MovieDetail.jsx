import React, {useEffect,useState} from 'react'
import { useParams } from 'react-router-dom'
export default function MovieDetail(){
  const {id} = useParams()
  const [movie,setMovie]=useState(null)
  useEffect(()=>{ fetch('/api/movies/'+id).then(r=>r.json()).then(setMovie) },[id])
  if(!movie) return <div className="container">Loading...</div>
  return <div className="container">
    <h2>{movie.title}</h2>
    <p>{movie.genre} — {movie.durationMinutes} min</p>
    <p>{movie.description}</p>
    <p><em>To book, click the available show from backend (this demo shows only movie info).</em></p>
  </div>
}
