import React,{useEffect,useState} from 'react'
import Dashboard from './Dashboard'
import {api,failure} from './api'
import {ShieldCheck} from 'lucide-react'
export default function Admin({t}){
 const [stats,set]=useState(),[error,note]=useState(''),[busy,wait]=useState(false)
 async function refresh(){
  try{set(await api('admin/dashboard'))}catch(e){if(e.status!==401)note(failure(e,t))}
 }
 useEffect(()=>{
  const reset=()=>set(null)
  window.addEventListener('expired',reset)
  refresh()
  return ()=>window.removeEventListener('expired',reset)
 },[])
 async function login(e){
  e.preventDefault()
  const form=new URLSearchParams(new FormData(e.currentTarget))
  wait(true);note('')
  try{await api('login','POST',form);await refresh()}
  catch(e){note(e.status===401?t('Incorrect username or password.','वापरकर्ता नाव किंवा पासवर्ड चुकीचा आहे.'):failure(e,t))}
  finally{wait(false)}
 }
 async function exit(){
  try{await api('logout','POST');location.replace('/')}catch(e){alert(failure(e,t))}
 }
 if(stats)return <Dashboard {...{t,stats,refresh,exit}}/>
 return <main className="login"><ShieldCheck size={70}/><h1>{t('Admin login','प्रशासक लॉगिन')}</h1>
 <form onSubmit={login}>
 <label>{t('Username','वापरकर्ता नाव')}<input name="username" autoComplete="username" required/></label>
 <label>{t('Password','पासवर्ड')}<input name="password" type="password" autoComplete="current-password" required/></label>
 <p role="alert">{error}</p>
 <button disabled={busy}>{t('Sign in','लॉगिन करा')}</button>
 </form><a href="/">{t('Back to registration','नोंदणी पृष्ठावर परत जा')}</a></main>
}
