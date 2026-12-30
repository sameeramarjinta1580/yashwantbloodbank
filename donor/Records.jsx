import {api,donor,failure,payload,ageOn,birthBounds} from './api'
import React,{useState,useRef} from 'react'
import {Eye,Pencil,Trash2,FileDown,Download,X} from 'lucide-react'
import excel from 'write-excel-file'
import {download,defaults} from './receipt'

export default function Records({groups,t}){
 const [filters,set]=useState({}),[page,go]=useState(1),[row,select]=useState({}),[mode,change]=useState('')
 const dialog=useRef()
 const fields={name:t('Name','नाव'),phone:t('Mobile','मोबाईल'),group:t('Blood group','रक्तगट'),city:t('Village or city','गाव किंवा शहर'),taluka:t('Taluka','तालुका'),district:t('District','जिल्हा'),registered:t('Registered','नोंदणी दिनांक'),dateOfBirth:t('Date of birth','जन्मतारीख'),age:t('Age at registration','नोंदणीवेळचे वय'),gender:t('Gender','लिंग'),email:t('Email','ईमेल'),postalAddress:t('Postal address','टपालाचा पत्ता'),pincode:t('PIN code','पिनकोड'),state:t('State','राज्य'),before:t('Donated before?','पूर्वी रक्तदान केले आहे का?'),urgent:t('Emergency availability','आपत्कालीन उपलब्धता')}
 const keys=Object.keys(fields)
 const answers=t(['Yes','No'],['होय','नाही'])
 const options={group:groups,gender:t(['Female','Male','Other','Prefer not to say'],['स्त्री','पुरुष','इतर','सांगू इच्छित नाही']),before:answers,urgent:answers}
 const display=(r,k)=>k!=='group'&&options[k]?options[k][r[k]-1]||'':r[k]
 const [batch,receive]=useState({items:[],total:0,matches:0}),[locations,setLocations]=useState({})
 const [revision,refresh]=useState(0),[error,note]=useState(''),[busy,wait]=useState(false)
 async function fetchPage(n,size){
  const {registered,...rest}=filters
  const query=new URLSearchParams({...rest,date:registered||'',page:n,size})
  return api('admin/donors?'+query)
 }
 React.useEffect(()=>{
  let stale=false
  const timer=setTimeout(()=>fetchPage(page-1,10).then(r=>{
   if(stale)return
   if(!r.items.length&&page>1){go(1);return}
   receive(r);note('')
  }).catch(e=>{if(!stale)note(failure(e,t))}),150)
  return ()=>{stale=true;clearTimeout(timer)}
 },[filters,page,revision])
 React.useEffect(()=>{api('admin/locations').then(setLocations).catch(e=>note(failure(e,t)))},[revision])
 const results=batch.items.map(donor)
 const pages=Math.max(1,Math.ceil(batch.matches/10)),current=page
 async function print(r){
  try{
   const version=await api('admin/templates/'+r.template)
   await download(r,r.group,r.registered,{...defaults,...version.config})
  }catch(e){note(failure(e,t))}
 }
 const filter=k=>({value:filters[k]||'',onChange:e=>{set({...filters,[k]:e.target.value});go(1)}})
 function open(r,m){select(r);change(m);dialog.current.showModal()}
 async function save(e){
  e.preventDefault()
  if(busy)return
  wait(true)
  try{
   await api('admin/donors/'+row.id,mode==='delete'?'DELETE':'PUT',mode==='delete'?undefined:payload(row,row.group,row.consent))
   refresh(n=>n+1);dialog.current.close()
  }catch(err){alert(failure(err,t))}finally{wait(false)}
 }
 async function exportRows(){
  const results=[]
  for(let n=0;;n++){
   const r=await fetchPage(n,100)
   results.push(...r.items.map(donor))
   if(!r.items.length||results.length>=r.matches)break
  }
  const header=keys.map(k=>({value:fields[k],fontWeight:'bold',backgroundColor:'#672d10',color:'#ffffff'}))
  return excel([header,...results.map(r=>keys.map(k=>({type:String,value:String(display(r,k)??'')})))],{fileName:'donors.xlsx',stickyRowsCount:1,columns:keys.map(()=>({width:25}))})
 }
 const action=t('Actions','कृती'),edit=t('Edit','संपादन'),remove=t('Delete','हटवा'),view=t('View','पहा')
 const reset=<button type="button" className="plain clear" onClick={()=>{set({});go(1)}}>{t('Reset','रीसेट')}</button>
 const choose=k=><label key={k}>{fields[k]}<select name={k} className={filters[k]?'chosen':''} {...filter(k)}>
 <option value="">{t('All','सर्व')}</option>
 {(k==='group'?groups:locations[k]||[]).map(v=><option key={v}>{v}</option>)}</select></label>
 return <div className="overview records">
 <div className="heading"><h1>{t('Donor data','रक्तदाता माहिती')}</h1><span role='alert' hidden={!error}>{error}</span></div>
 <div className="panel">
 <div className="heading"><h3 aria-live="polite">{batch.matches} / {batch.total} {t('donors','रक्तदाते')}</h3>
 <div className="top">{reset}<button disabled={!results.length} onClick={()=>exportRows().catch(e=>note(failure(e,t)))}><Download size={16}/>{t('Export Excel','एक्सेल डाउनलोड')}</button></div></div>
 <div className="filters">
 <label>{t('Search donors','रक्तदाता शोधा')}<input type="search" placeholder={t('Name or mobile number','नाव किंवा मोबाईल क्रमांक')} {...filter('search')}/></label>
 {choose('group')}<label>{fields.registered}<input type="date" {...filter('registered')}/></label>
 {['city','taluka','district'].map(choose)}{reset}</div>
 <table><thead><tr>{[...Object.values(fields).slice(0,7),action].map(v=><th key={v}>{v}</th>)}</tr></thead>
 <tbody>{results.map(r=><tr key={r.id}>
 {keys.slice(0,7).map(k=><td key={k} data-label={fields[k]}>{k==='group'?<b>{r[k]}</b>:k==='registered'?r[k].split('-').reverse().join('/'):r[k]||'—'}</td>)}
 <td data-label={action}><div className="tools">{[[Eye,view,()=>open(r,'view')],[Pencil,edit,()=>open(r,'edit')],[FileDown,'PDF',()=>print(r)],[Trash2,remove,()=>open(r,'delete')]].map(([Icon,title,fn])=><button key={title} aria-label={title+' '+r.name} title={title} onClick={fn}><Icon size={17}/></button>)}</div></td>
 </tr>)}</tbody></table>
 {!results.length&&<p>{t('No matching donors. Try resetting the filters.','नोंद आढळली नाही. फिल्टर रीसेट करा.')}</p>}
 <div className="heading pager"><button disabled={current===1} onClick={()=>go(current-1)}>{t('Previous','मागे')}</button>{current} / {pages}<button disabled={current===pages} onClick={()=>go(current+1)}>{t('Next','पुढे')}</button></div>
 </div>
 <dialog ref={dialog}><form onSubmit={save}>
 <div className="heading"><h3>{mode==='delete'?remove+' '+row.name+'?':mode==='edit'?edit:row.name}</h3><button type="button" aria-label="Close" onClick={()=>dialog.current.close()}><X size={18}/></button></div>
 {mode!=='delete'&&<div className="details">{keys.map(k=>{
 const props={value:row[k]||'',required:!['gender','email','postalAddress'].includes(k)&&!(k==='taluka'&&row.legacyTaluka)&&!(k==='pincode'&&row.legacyPin),onChange:e=>select({...row,[k]:e.target.value})}
 if(k==='dateOfBirth'&&mode==='edit')return <label key={k}>{fields[k]}
  <input name={k} type="date" {...birthBounds(row.registered)} value={row[k]} required={!row.legacyAge}
   onChange={e=>select({...row,dateOfBirth:e.target.value,age:e.target.value?ageOn(e.target.value,row.registered):row.legacyAge})}/>
 </label>
 return <label key={k}>{fields[k]}{mode==='view'||k==='registered'||k==='age'?<div>{display(row,k)||'—'}</div>:options[k]?<select {...props}>{k==='gender'&&<option value="">—</option>}{options[k].map((v,i)=><option key={v} value={k==='group'?v:i+1}>{v}</option>)}</select>:<input {...props} maxLength={k==='postalAddress'?255:k==='pincode'?6:undefined} name={k} type={({email:'email',phone:'tel'})[k]||'text'} pattern={k==='pincode'?'[1-9][0-9]{5}':k==='phone'?'[6-9][0-9]{9}':'.*\\S.*'}/>}</label>
 })}</div>}
 {mode!=='view'&&<button>{mode==='delete'?remove:t('Save changes','बदल जतन करा')}</button>}
 </form></dialog></div>
}
