import React,{useEffect,useState} from 'react'
import {MapPin,CheckCircle2} from 'lucide-react'
import directory from './india.json.gz?url'

const names={
 'रावेर':'raver','सावदा':'savda','सावदे':'savda','फैजपूर':'faizpur','फैजपुर':'faizpur','यावल':'yawal',
 'शिरपूर':'shirpur','शिरपुर':'shirpur','बोदर्ली':'bodarli','बोदरली':'bodarli','बुऱ्हाणपूर':'burhanpur',
 'बुरहानपूर':'burhanpur','बऱ्हाणपूर':'burhanpur','बर्हाणपूर':'burhanpur','निंभोरा':'nimbhora','निंभोरा बुद्रुक':'nimbhora',
 'कोचूर':'kochur','कोचुर':'kochur','तांदलवाडी':'tandalwadi','भुसावळ':'bhusawal','साकेगाव':'sakegaon','बामणोद':'bamnod',
 'जळगाव':'jalgaon','धुळे':'dhule','चोपडा':'chopda','अमळनेर':'amalner','जामनेर':'jamner','भडगाव':'bhadgaon',
 'पाचोरा':'pachora','धरणगाव':'dharangaon','एरंडोल':'erandol','पारोळा':'parola','चाळीसगाव':'chalisgaon',
 'ऐनपूर':'ainpur','खिरवड':'khirwad','खानापूर':'khanapur','रसलपूर':'rasalpur','विवरा':'vivra','मोरगाव':'morgaon',
 'पाल':'pal','अहिरवाडी':'ahirwadi','अभोडा':'abhoda','वाघोद':'waghod','पटोंडी':'patondi','मस्कावद':'maskawad',
 'पुणे':'pune','नाशिक':'nashik','नागपूर':'nagpur','मुंबई':'mumbai','औरंगाबाद':'aurangabad','अकोला':'akola',
 'वरणगाव':'varangaon','वरणगांव':'varangaon','हिंगोणा':'hingona','विरोदा':'viroda','मारुळ':'marul','पाडळसा':'padalsa',
 sawda:'savda',rawer:'raver',bhusaval:'bhusawal',yaval:'yawal',faizapur:'faizpur','nimbhora bk':'nimbhora'
}
const mrNames={Jalgaon:'जळगाव',Dhule:'धुळे',Maharashtra:'महाराष्ट्र',Burhanpur:'बुऱ्हाणपूर','Madhya Pradesh':'मध्य प्रदेश',Pune:'पुणे',Nashik:'नाशिक',Nagpur:'नागपूर',Akola:'अकोला'}
function key(value){
 const x=value.normalize().trim().toLowerCase().replace(/[\u200c\u200d]/g,'').replace(/\s+/g,' ')
 return Object.hasOwn(names,x)?names[x]:x.replace(/[\s.'-]/g,'')
}
let loading
Object.assign(names,{'बारडोली':'bardoli','उडुपी':'udupi','अलीगढ':'aligarh','अलीगड':'aligarh','पुणे शहर':'punecity','अजयगड':'ajaigarh','मथुरा':'mathura','दिल्ली':'delhi','बेंगळुरू':'bangalore','इंदूर':'indore','भोपाळ':'bhopal','सुरत':'surat','जयपूर':'jaipur','चेन्नई':'chennai','हैदराबाद':'hyderabad','कोलकाता':'kolkata','लखनौ':'lucknow','अहमदाबाद':'ahmedabad',bengaluru:'bangalore',mysuru:'mysore',gurugram:'gurgaon',prayagraj:'allahabad'})
Object.assign(mrNames,{Gujarat:'गुजरात',Surat:'सुरत',Udupi:'उडुपी',Karnataka:'कर्नाटक',Aligarh:'अलीगड','Uttar Pradesh':'उत्तर प्रदेश','Madhya Pradesh':'मध्य प्रदेश',Panna:'पन्ना',Pune:'पुणे'})
const letters='कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहळ'.split('')
const roman='k kh g gh n ch chh j jh n t th d dh n t th d dh n p ph b bh m y r l v sh sh s h l'.split(' ')
const vowels={अ:'a',आ:'a',इ:'i',ई:'i',उ:'u',ऊ:'u',ए:'e',ऐ:'ai',ओ:'o',औ:'au','ा':'a','ि':'i','ी':'i','ु':'u','ू':'u','े':'e','ै':'ai','ो':'o','ौ':'au','ृ':'ri','ं':'n','्':''}
function normalize(x){
 const a=key(x).replace(/़/g,'')
 let out=''
 for(let i=0;i<a.length;i++){
  const j=letters.indexOf(a[i])
  out+=j<0?(vowels[a[i]]??a[i]):roman[j]+(letters.includes(a[i+1])?'a':'')
 }
 return out.replace(/[^a-z0-9]/g,'')
}
const sound=x=>x.replace(/ph/g,'f').replace(/w/g,'v').replace(/[aeiouh]/g,'').replace(/(.)\1+/g,'$1')
function near(a,b){
 if(!a||a===b)return true
 if(a.length<3)return false
 if(sound(a)&&sound(a)===sound(b))return true
 if(Math.abs(a.length-b.length)>1||a.length<4)return false
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 return a.slice(i+ +(a.length>=b.length))===b.slice(i+ +(b.length>=a.length))
}
async function load(){
 const res=await fetch(directory)
 if(!res.ok)throw Error()
 const bytes=await res.arrayBuffer()
 const rows=await (new Uint8Array(bytes)[0]===31?new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))):new Response(bytes)).json()
 for(const r of rows)r.push(normalize(r[0]),normalize(r[1]),normalize(r[2]))
 return rows
}
function lookup(rows,x,y,p){
 const exact=[],prefix=[],area=[],similar=[]
 for(const r of rows){
  if(p){if(r[4]===p)prefix.push(r);continue}
  const a=r[5],b=r[6]
  if(x&&y&&a===x&&b===y)exact.push(r)
  else if(b.startsWith(y)&&a.startsWith(x))prefix.push(r)
  else if(x&&(r[7]===x||b===x||b===x+'city'||x==='delhi'&&r[3]==='Delhi')&&b.startsWith(y))area.push(r)
 }
 if(!exact.length&&!p&&(x.length>=3||y.length>=3)){
  for(const r of rows){
   if(r[5].startsWith(x)&&r[6].startsWith(y))continue
   if(near(y,r[6])&&near(x,r[5])&&!area.includes(r))similar.push(r)
  }
 }
 return {auto:exact.length===1&&(!area.length||exact[0][7]!==x&&!prefix.length)?exact[0]:null,list:exact.concat(prefix,similar,area)}
}
const outputs=['district','state','pincode']
export function Address({data,D,t,busy}){
 const [status,update]=useState(''),[marked,mark]=useState([]),[hits,setHits]=useState([]),[limit,setLimit]=useState(15)
 const [query,setQuery]=useState(null)
 useEffect(()=>{
  if(!query)return
  let active=true
  const timer=setTimeout(async()=>{
   try{
    const rows=await (loading??=load())
    if(!active)return
    const {auto,list}=lookup(rows,...query)
    if(auto){
     const vals={}
     outputs.forEach((k,i)=>{if(!data[k])vals[k]=t(auto[i+2],mrNames[auto[i+2]]||auto[i+2])})
     D(old=>({...old,...vals}));mark(Object.keys(vals));update('found')
    }else{setHits(list);update(list.length?'list':'manual')}
   }catch{loading=null;if(active)update('manual')}
  },240)
  return ()=>{active=false;clearTimeout(timer)}
 },[query])
 function reset(){setHits([]);setLimit(15);update('');setQuery(null)}
 function change(k,value){
  const next={...data,[k]:value}
  if(k!=='postalAddress'){
   reset()
   if(k==='city'||k==='taluka'){
    for(const name of marked)next[name]=''
    mark([])
    const x=normalize(next.city||''),y=normalize(next.taluka||'')
    if(Math.max(x.length,y.length)>=2)setQuery([x,y,''])
   }else{
    mark(marked.filter(n=>n!==k))
    if(k==='pincode'&&value.length===6)setQuery(['','',value])
   }
  }
  D(next)
 }
 function select(r){
  reset()
  const [city,taluka,district,state,pincode]=r
  D({...data,city,taluka,district:t(district,mrNames[district]||district),state:t(state,mrNames[state]||state),pincode})
  mark(outputs);update(taluka?'found':'missing')
 }
 function field(k,title,placeholder=title){
  const pin=k==='pincode',filled=marked.includes(k)
  return <label>{title}{k!=='postalAddress'&&<b> *</b>}
   <span className={'slot'+(filled?' filled':'')}>
    <input disabled={busy} name={k} required={k!=='postalAddress'} value={data[k]||''} placeholder={placeholder}
     maxLength={pin?6:k==='postalAddress'?255:120} inputMode={pin?'numeric':undefined}
     pattern={pin?'[1-9][0-9]{5}':undefined}
     onChange={e=>change(k,pin?e.target.value.replace(/[०-९]/g,c=>c.charCodeAt(0)-2406).replace(/[^0-9]/g,''):e.target.value)}/>
    {filled&&<CheckCircle2 size={18} aria-hidden="true"/>}
   </span></label>
 }
 return <><h2><MapPin/>{t('Address','पत्ता')}</h2>
 <p className="hint">{t('Enter the village and taluka. Check the suggested address or enter it manually.','गाव आणि तालुका लिहा. आपोआप भरलेली माहिती तपासा किंवा स्वतः भरा.')}</p>
 <div className="grid">
 {field('postalAddress',t('Postal address','टपालाचा पत्ता'),t('House number, street, locality','घर क्रमांक, गल्ली, वस्ती'))}
 {field('city',t('Village or city','गाव किंवा शहर'))}{field('taluka',t('Taluka','तालुका'))}
 {field('district',t('District','जिल्हा'))}{field('state',t('State','राज्य'))}{field('pincode',t('PIN code','पिनकोड'))}</div>
 <div className="addressStatus" role="status">
 {status==='manual'?t('No match. Enter the address manually.','नोंद सापडली नाही. पत्ता स्वतः भरा.'):
 status==='found'?t('Verify or edit the address.','पत्ता तपासा किंवा दुरुस्त करा.'):
 status==='missing'?t('Enter the taluka manually.','तालुका स्वतः भरा.'):
 hits.length?t('Select a postal office or enter manually.','पोस्ट ऑफिस निवडा किंवा स्वतः पत्ता भरा.'):''}</div>
 {!!hits.length&&<div key={query.join('|')} style={{maxHeight:230,overflowY:'auto'}}>
 {hits.slice(0,limit).map((r,i)=><button type="button" disabled={busy} key={i} onClick={()=>select(r)}
 style={{display:'block',width:'100%',height:'auto',textAlign:'left',background:'#fff8ef',color:'#723612',padding:12,borderBottom:'1px solid #eccdac'}}>
 {r[0]} · {r[4]}<br/><small>{r.slice(1,4).filter(Boolean).join(' / ')}</small></button>)}
 {hits.length>limit&&<button type="button" onClick={()=>setLimit(limit+25)}>{t('More','आणखी')}</button>}
 <button type="button" onClick={reset}>{t('Enter manually','स्वतः भरा')}</button></div>}</>
}
export function Questions({data,D,t,busy}){
 return <><p className="hint">{t('Choose Yes or No for each question.','प्रत्येक प्रश्नासाठी ‘होय’ किंवा ‘नाही’ निवडा.')}</p>
 {['before','urgent'].map((k,i)=><div className="question" key={k} role="radiogroup" aria-labelledby={k+'-label'} aria-required="true">
 <div className="prompt"><span className="number" aria-hidden="true">{t(i+1,'१२'[i])}</span>
 <span id={k+'-label'}>{i?t('Are you available to donate blood in an emergency?','आपत्कालीन रक्तदानासाठी उपलब्ध आहात का?'):t('Have you donated blood before?','तुम्ही यापूर्वी रक्तदान केले आहे का?')}<b> *</b></span></div>
 <div className="options">{['1','2'].map(v=><label key={v}><input required disabled={busy} type="radio" name={k} value={v} checked={data[k]===v} onChange={()=>D({...data,[k]:v})}/>
 <span className="choice"><svg viewBox="0 0 24 24" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>{v==='1'?t('Yes','होय'):t('No','नाही')}</span></label>)}</div></div>)}</>
}
