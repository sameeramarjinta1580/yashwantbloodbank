import {api,failure,ageOn,indiaDate} from './api'
import {Save,RotateCcw,Download} from "lucide-react"
import React,{useState,useEffect} from 'react'
import {bases,defaults,paint,picture,download} from './receipt'
const sample={name:'अनया पाटील',dateOfBirth:'1996-05-18',city:'रावेर',district:'जळगाव',state:'महाराष्ट्र',gender:'1',phone:'9000000000',email:'anaya@example.org',before:'2',urgent:'1'}
export default function Editor({t}){
 const [o,set]=useState(defaults),[page,turn]=useState(0),[images,render]=useState([]),[status,note]=useState(''),[valid,ready]=useState(false)
 const [loaded,load]=useState(false),[saving,wait]=useState(false)
 useEffect(()=>{api('admin/templates/latest').then(r=>{set({...defaults,...r.config});load(true)}).catch(e=>note(failure(e,t)))},[])
 async function publish(){
  wait(true)
  try{await api('admin/templates','POST',o);note(t('Template saved','स्वरूप जतन केले'))}
  catch(e){note(failure(e,t))}finally{wait(false)}
 }
 const update=(key,value)=>{set({...o,[key]:value});note('')}
 const labels=t(['Name','Date','Age','Gender','Blood group','Mobile','Email','City','District','State','Past donation','Date of birth','Emergency availability'],['नाव','दिनांक','वय','लिंग','रक्तगट','मोबाईल','ईमेल','शहर','जिल्हा','राज्य','पूर्वीचे रक्तदान','जन्मतारीख','आपत्कालीन उपलब्धता'])
 useEffect(()=>{
  let stale=false
  ready(false)
  Promise.all(bases.map(async(base,i)=>{
   const canvas=document.createElement('canvas');canvas.width=840;canvas.height=1192
   const c=canvas.getContext('2d');c.scale(2,2);c.drawImage(await base,0,0,420,595.28)
   await paint(c,i,o)
   return canvas.toDataURL()
  })).then(urls=>{if(!stale){render(urls);ready(true)}}).catch(()=>{if(!stale)note(t('Shorten the text to fit the page.','मजकूर लहान करा.'))})
  return ()=>{stale=true}
 },[o])
 function input(key,label,type='text'){
  const props={value:o[key],onChange:e=>update(key,type==='range'?+e.target.value:e.target.value),onFocus:()=>turn(+key.startsWith('benefit'))}
  return <label>{label}{type==='area'?<textarea rows={4} {...props}/>:<input type={type} min="18" max="34" {...props}/>}</label>
 }
 async function upload(e){
  const file=e.target.files[0];if(!file)return
  const url=URL.createObjectURL(file)
  try{
   const img=await picture(url),canvas=document.createElement('canvas')
   canvas.width=canvas.height=320
   const s=320/Math.max(img.width,img.height)
   canvas.getContext('2d').drawImage(img,(320-img.width*s)/2,(320-img.height*s)/2,img.width*s,img.height*s)
   update('image',canvas.toDataURL())
  }catch{note(t('Choose a valid image','योग्य प्रतिमा निवडा'))}finally{URL.revokeObjectURL(url);e.target.value=''}
 }
 if(!loaded)return <p>{status||t('Loading…','लोड होत आहे…')}</p>
 return <div className="overview editor">
 <div className="heading"><h1>{t('PDF format editor','पीडीएफ संपादक')}</h1></div>
 <div className="work">
 <div className="panel">
 <details open><summary>{t('Title & pledge','शीर्षक आणि संकल्प')}</summary>
 {input('title',t('Document title','शीर्षक'))}
 <div className="heading">{input('color',t('Title color','रंग'),'color')}{input('size',t('Size','आकार')+' · '+o.size,'range')}</div>
 {input('pledge',t('Pledge','संकल्प'),'area')}</details>
 <details><summary>{t('Logo & position','बोधचिन्ह व स्थान')}</summary>
 <input type="file" accept="image/png,image/jpeg" onChange={upload}/>
 <label><input type="checkbox" checked={o.left} onChange={()=>update('left',!o.left)}/>{t('Place on left','डावीकडे ठेवा')}</label></details>
 <details><summary onClick={()=>turn(0)}>{t('Visible donor fields','रक्तदात्याची माहिती')}</summary>
 {labels.map((label,i)=><label key={i}><input type="checkbox" checked={!o.hidden.includes(i)} onChange={e=>update('hidden',e.target.checked?o.hidden.filter(n=>n!==i):[...o.hidden,i])}/>{label}</label>)}</details>
 <details><summary onClick={()=>turn(1)}>{t('Donation benefits','रक्तदानाचे फायदे')}</summary>{[1,2,3].map(i=><div key={i}>{input('benefit'+i,t('Benefit ','फायदा ')+i,'area')}</div>)}</details>
 <button disabled={saving||!valid||!o.title.trim()} onClick={publish}><Save size={16}/>{t('Save template','जतन करा')}</button>
 <button className="back" onClick={()=>{set(defaults);note(t('Save to apply defaults','मूळ स्वरूप जतन करा'))}}><RotateCcw size={16}/>{t('Restore defaults','मूळ स्वरूप')}</button>
 <div role="status">{status}</div></div>
 <div className="panel preview"><div className="heading"><h3>{t('Live preview','पूर्वदृश्य')}</h3>{[0,1].map(i=><button key={i} aria-pressed={i===page} onClick={()=>turn(i)}>{t('Page ','पान ')}{i+1}</button>)}</div>
 <img src={images[page]} alt="PDF"/>
 <button disabled={!valid} onClick={()=>download({...sample,age:ageOn(sample.dateOfBirth)},'A+',indiaDate(Date.now()),o)}><Download size={16}/>{t('Sample PDF','नमुना पीडीएफ')}</button></div>
 </div></div>
}
