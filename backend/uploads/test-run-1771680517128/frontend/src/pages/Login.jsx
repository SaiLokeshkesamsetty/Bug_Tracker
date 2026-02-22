import React, {useState} from 'react'
export default function Login(){
  const [username,setUsername]=useState(''); const [password,setPassword]=useState('');
  const doLogin=async ()=> {
    const res = await fetch('/api/auth/login',{method:'POST',headers: {'Content-Type':'application/json'}, body: JSON.stringify({username,password})})
    if(res.ok){ const data=await res.json(); localStorage.setItem('token',data.token); alert('Logged in (demo)') }
    else { alert('Login failed') }
  }
  return <div className="container">
    <h2>Login</h2>
    <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} /><br/>
    <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} /><br/>
    <button onClick={doLogin}>Login</button>
  </div>
}
