import React,{useEffect,useState} from 'react'
import {MapPin,CheckCircle2} from 'lucide-react'
import directory from './postal.tsv.gz?url'

// Only an exact village + taluka with one postal result is safe to suggest.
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
async function load(){
 const response=await fetch(directory)
 if(!response.ok)throw Error('directory')
 const text=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).text()
 const table=new Map()
 for(const row of text.trim().split('\n')){
  const [taluka,city,district,state,pincode]=row.split('\t')
  const k=taluka+'|'+city
  table.set(k,table.has(k)?null:{district,state,pincode})
 }
 return table
}
export function Address({data,D,t,busy}){
 const [status,update]=useState('')
 const [marked,mark]=useState([])
 const latest=React.useRef(data);latest.current=data
 const city=data.city||'',taluka=data.taluka||''
 useEffect(()=>{
  let active=true
  update('')
  if(!city.trim()||!taluka.trim())return
  const timer=setTimeout(async()=>{
   try{
    const table=await (loading??=load())
    if(!active)return
    const row=table.get(key(taluka)+'|'+key(city))
    if(!row){update('manual');return}
    const values={}
    for(const [k,v] of Object.entries(row))if(!latest.current[k])values[k]=t(v,mrNames[v]||v)
    D(old=>({...old,...values}))
    mark(Object.keys(values));update('found')
   }catch{loading=null;if(active)update('manual')}
  },300)
  return ()=>{active=false;clearTimeout(timer)}
 },[city,taluka])
 function change(k,value){
  const next={...data,[k]:value}
  if(k==='city'||k==='taluka'){
   for(const name of ['district','state','pincode'])next[name]=''
   mark([]);update('')
  }else mark(marked.filter(x=>x!==k))
  D(next)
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
 <div role="status" className="addressStatus">{status==='manual'?t('No unique match. Enter the district, state and PIN code manually.','अचूक जुळणी मिळाली नाही. जिल्हा, राज्य आणि पिनकोड स्वतः भरा.'):status==='found'?t('Check the details. You can edit them.','माहिती तपासा. गरज असल्यास ती बदलू शकता.'):''}</div></>
}

export function Questions({data,D,t,busy}){
 return <><p className="hint">{t('Choose Yes or No for each question.','प्रत्येक प्रश्नासाठी ‘होय’ किंवा ‘नाही’ निवडा.')}</p>
 {['before','urgent'].map((k,i)=><div className="question" key={k} role="radiogroup" aria-labelledby={k+'-label'} aria-required="true">
 <div className="prompt"><span className="number" aria-hidden="true">{t(i+1,'१२'[i])}</span>
 <span id={k+'-label'}>{i?t('Are you available to donate blood in an emergency?','आपत्कालीन रक्तदानासाठी उपलब्ध आहात का?'):t('Have you donated blood before?','तुम्ही यापूर्वी रक्तदान केले आहे का?')}<b> *</b></span></div>
 <div className="options">{['1','2'].map(v=><label key={v}><input required disabled={busy} type="radio" name={k} value={v} checked={data[k]===v} onChange={()=>D({...data,[k]:v})}/>
 <span className="choice"><svg viewBox="0 0 24 24" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>{v==='1'?t('Yes','होय'):t('No','नाही')}</span></label>)}</div></div>)}</>
}
