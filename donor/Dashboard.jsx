import Editor from './Editor'
import Records from './Records'
import React,{useState} from 'react'
import {LayoutDashboard,Users,FilePenLine,LogOut,CalendarDays,UserPlus,HeartPulse,ShieldCheck} from 'lucide-react'
import './dashboard.css'

import {indiaDate} from './api'
export default function Dashboard({t,exit,stats,refresh}){
 const [list,show]=useState(false)
 const groups=['O+','B+','A+','AB+','O−','B−','A−','AB−','UNKNOWN']
 const counts=['total','month_count','today'].map(key=>groups.map(g=>Number(stats.groups.find(r=>r.blood_group===g.replace('−','-'))?.[key]||0)))
 const recent=stats.recent.map(r=>[r.full_name,r.blood_group,r.city,indiaDate(r.registered_at),r.id])
 const [period,setPeriod]=useState(0)
 const labels=t(['Total donors','This month','Today'],['एकूण रक्तदाते','या महिन्यात','आज'])
 const names=t(['All time','This month','Today'],['सर्व नोंदी','या महिन्यात','आज'])
 const icons=[Users,CalendarDays,UserPlus]
 const values=counts[period]
 return <div className="admin">
 <div className="rail">
 <div className="identity"><ShieldCheck/>{t('Admin panel','प्रशासक विभाग')}</div>
 <button aria-current={!list?'page':undefined} onClick={()=>{refresh();show(false);setPeriod(0)}}><LayoutDashboard/>{t('Dashboard','डॅशबोर्ड')}</button>
 <button aria-current={list===true?'page':undefined} onClick={()=>show(true)}><Users/>{t('Donor data','रक्तदाता माहिती')}</button>
 <button aria-current={list==="editor"?"page":undefined} onClick={()=>show("editor")}><FilePenLine/>{t('PDF format editor','पीडीएफ संपादक')}</button>
 <button onClick={exit}><LogOut/>{t('Log out','लॉग आउट')}</button>
 </div>
 {list==="editor"?<Editor t={t}/>:list?<Records {...{groups,t}}/>:<div className="overview">
 <div className="heading"><h1>{t('Donor dashboard','रक्तदाता डॅशबोर्ड')}</h1></div>
 <div className="stats">{icons.map((Icon,i)=><button key={i} aria-pressed={period===i} onClick={()=>setPeriod(i)}><Icon/><div>{labels[i]}<em>{counts[i].reduce((a,b)=>a+b).toLocaleString('en-IN')}</em></div></button>)}</div>
 <div className="panel">
 <div className="heading"><h3>{t('Donors by blood group','रक्तगटानुसार रक्तदाते')}</h3><select aria-label={t('Period','कालावधी')} value={period} onChange={e=>setPeriod(+e.target.value)}>{names.map((n,i)=><option key={i} value={i}>{n}</option>)}</select></div>
 <div className="bars" aria-live="polite">{groups.map((g,i)=><div key={g}>{values[i]}<i style={{height:100*values[i]/Math.max(1,...values)+'px'}}/>{g==='UNKNOWN'?'?':g}</div>)}</div>
 {values[8]>0&&<small style={{color:'#75380c'}}>{t('? = Unknown blood group','? = रक्तगट माहीत नाही')}</small>}
 </div>
 <div className="panel">
 <div className="heading"><h3>{t('Recent registrations','अलीकडील नोंदणी')}</h3><HeartPulse color="#b34b13"/></div>
 <table><thead><tr>{t(['Donor name','Blood group','City','Date (IST)'],['नाव','रक्तगट','शहर','दिनांक (IST)']).map(v=><th key={v}>{v}</th>)}</tr></thead>
 <tbody>{recent.map(([name,g,city,time,id])=><tr key={id}><td>{name}</td><td><b>{g}</b></td><td>{city}</td><td>{time}</td></tr>)}</tbody></table>
 </div></div>}</div>
}
