import {useEffect,useState} from 'react';
const t=()=>new Date().toISOString().slice(0,10);
export default function App(){
const [hs,setHs]=useState<any[]>(()=>JSON.parse(localStorage.getItem('h')||'[]'));
const [n,setN]=useState('');
useEffect(()=>{localStorage.setItem('h',JSON.stringify(hs))},[hs]);
const add=()=>{if(n.trim()){setHs([...hs,{id:Date.now(),name:n,done:[]}]);setN('')}};
const tog=(h:any)=>setHs(hs.map(x=>x.id==h.id?{...x,done:x.done.includes(t())?x.done.filter((d:string)=>d!=t()):[...x.done,t()]}:x));
return <div style={{minHeight:'100vh',background:'#0f172a',color:'#fff',fontFamily:'sans-serif',padding:20}}>
<h1>🔥 Habit Track</h1>
<div style={{display:'flex',gap:8}}><input value={n} onChange={e=>setN(e.target.value)} placeholder="Nayi habit likho" style={{flex:1,padding:14,borderRadius:12,border:'none',fontSize:16}}/><button onClick={add} style={{padding:'0 20px',borderRadius:12,border:'none',background:'#22c55e',color:'#fff',fontSize:22}}>+</button></div>
{hs.map(h=><div key={h.id} style={{display:'flex',gap:12,alignItems:'center',background:'#1e293b',padding:16,borderRadius:16,marginTop:12}}><button onClick={()=>tog(h)} style={{width:44,height:44,borderRadius:'50%',border:'2px solid #22c55e',background:h.done.includes(t())?'#22c55e':'transparent',color:'#fff',fontSize:20}}>{h.done.includes(t())?'✓':''}</button><div style={{flex:1}}><b>{h.name}</b><br/>🔥 {h.done.length} din pura</div><button onClick={()=>setHs(hs.filter(x=>x.id!=h.id))} style={{background:'none',border:'none',fontSize:20}}>🗑️</button></div>)}
</div>}

