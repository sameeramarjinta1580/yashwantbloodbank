import {Address,Questions} from './Address'
import Admin from './Admin'
import {api,failure,payload,indiaDate,ageOn,birthBounds} from './api'
import {download,defaults} from './receipt'
import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {UserRound,HeartPulse,Languages,ArrowRight,Menu,Download} from 'lucide-react'
import logo from './logo.jpg'
import '@fontsource-variable/noto-sans-devanagari'
import './style.css'
const url='https://ykbloodbank.com/yashwantpratistan/'
function App(){
 const admin=location.pathname==='/admindonor'
 const [busy,wait]=useState(false),[error,note]=useState('')
 async function submit(e){
  e.preventDefault()
  if(busy)return
  const consent=e.currentTarget.elements.consent.checked
  wait(true);note('')
  try{
   const result=await api('register','POST',payload(data,data.group==='9'?'UNKNOWN':rows.group[1],consent))
   S({date:result.registered,age:result.age,config:{...defaults,...result.config}});O(false);window.scrollTo(0,0)
  }catch(err){note(failure(err,t))}finally{wait(false)}
 }
 const [mr,M]=useState(false),[open,O]=useState(false),[data,D]=useState({}),[msg,S]=useState('')
 const t=(a,b)=>mr?b:a
 const links=['','panchsutri.html','about.html','sanchalak-mandal.html','#initiatives','contact.html'].map((x,i)=><a key={i} href={url+x}>{t(['Home','Panchasutri','About Us','Our Board','Initiatives','Contact Us'],['मुख्यपृष्ठ','पंचसूत्री','आमच्याविषयी','संचालक मंडळ','उपक्रम','संपर्क करा'])[i]}</a>)
 const brand=<a className="brand" href={url}><img src={logo}/><div>यशवंत प्रतिष्ठान, रावेर<small>सेवा है यज्ञकुंड ।<br/>समिधा सम हम जले ।।</small></div></a>
 const today=indiaDate(Date.now())
 const rows={}
 function field(name,label,hint='',opts={},choices){
 rows[name]=[label,choices?choices[data[name]-1]:data[name]]
 const props={name,disabled:busy,maxLength:({email:254,name:150})[name]||120,required:true,value:data[name]||'',onChange:e=>{S('');D({...data,[name]:e.target.value})},...opts}
 return <label>{label}{props.required&&<b> *</b>}{choices?<select {...props}><option value="">{hint}</option>{choices.map((v,i)=><option key={i} value={i+1}>{v}</option>)}</select>:<input {...props} placeholder={hint}/>}</label>
 }

 const registration=<>
 <article><section><div>
 <strong className="jubilee"><span aria-hidden="true">✦</span>{t('Celebrating 75 years of Vidya Bharti','विद्या भारतीच्या अमृत महोत्सवी वर्षानिमित्त')}</strong>
 <div className="partners">{t('A joint initiative of Vidya Bharti and Yashwant Pratishthan, Raver',<>विद्या भारती व यशवंत प्रतिष्ठान, रावेर <span>यांच्या संयुक्त विद्यमाने</span></>)}</div>
<h1>{t('Blood Donor Registration','रक्तदाता नोंदणी')}</h1>{t('Join our donor registry so we can reach you when someone needs blood.','गरजेच्या वेळी आम्हाला तुमच्याशी संपर्क साधता यावा यासाठी नोंदणी करा.')}</div>
 <svg viewBox="0 0 360 180" aria-hidden="true">
 <defs><linearGradient id="red" x2=".7" y2="1"><stop stopColor="#ff7956"/><stop offset="1" stopColor="#be131a"/></linearGradient></defs>
 {[70,81,92].map(r=><circle key={r} cx="190" cy="91" r={r} stroke="#ffc17255" strokeDasharray={r===81?'2 5':''} fill="none"/>)}
 <path d="M190 14C178 40 138 74 138 107a52 52 0 00104 0C242 74 202 40 190 14" fill="url(#red)" stroke="#ffaf78" strokeWidth="2"/>
 <path d="M190 134Q143 99 174 91Q184 89 190 100Q198 87 209 92Q234 103 190 134" fill="#fff6de"/>
 <path d="M0 111H50l8 -14 10 32 11 -64 11 46H165M215 111H275l8 -23 8 43 10 -32 7 12H360" stroke="#ffda93" strokeWidth="2.5" fill="none"/>
 <g fill="#ffda93">{[[104,40],[266,50],[65,153],[314,73]].map(([x,y])=><path key={x} transform={'translate('+x+' '+y+')'} d="M-8 -2H-2V-8H2V-2H8V2H2V8H-2V2H-8Z"/>)}</g></svg></section></article>
 <form onSubmit={submit}>
 <aside>{t('Required fields are marked *','आवश्यक माहिती * चिन्हाने दर्शविली आहे')}</aside>
 <h2><UserRound/>{t('Personal details','वैयक्तिक माहिती')}</h2>
 <div className="grid">
 {field('name',t('Full name','पूर्ण नाव'),t('Enter full name','पूर्ण नाव लिहा'),{pattern:'.*\\S.*'})}
 {field('phone',t('Mobile number','मोबाईल क्रमांक'),t('10-digit mobile number','१० अंकी क्रमांक'),{type:'tel',pattern:'[6-9][0-9]{9}',maxLength:10})}
 {field('group',t('Blood group','रक्तगट'),t('Select blood group','रक्तगट निवडा'),{},['A+','A−','B+','B−','AB+','AB−','O+','O−',t("I don’t know",'माहित नाही')])}
 <div className="birth">
 {field('dateOfBirth',t('Date of birth','जन्मतारीख'),'',{type:'date',autoComplete:'bday',...birthBounds(today)})}
 <label>{t('Age (years)','वय (वर्षे)')}
 <input name="age" readOnly value={ageOn(data.dateOfBirth,today)} placeholder="—" aria-live="polite"/></label>
 </div>
 {field('gender',t('Gender','लिंग'),t('Select gender','लिंग निवडा'),{required:false},t(['Female','Male','Other','Prefer not to say'],['स्त्री','पुरुष','इतर','सांगू इच्छित नाही']))}
 {field('email',t('Email address','ईमेल'),t('Optional','ऐच्छिक'),{type:'email',required:false})}
 </div>
 <Address {...{data,D,t,busy}}/>
 <h2><HeartPulse/>{t('Donation details','रक्तदानाची माहिती')}</h2>
 <Questions {...{data,D,t,busy}}/>
 <div className="consent"><label><input id="consent" name="consent" disabled={busy} required type="checkbox"/><span>{t('I agree to Yashwant Pratishthan storing my details and contacting me about blood donation.','यशवंत प्रतिष्ठानने माझी माहिती जतन करण्यास व रक्तदानासाठी संपर्क साधण्यास माझी संमती आहे.')} <b> *</b></span></label></div>
 <p role="alert">{error}</p><button disabled={busy}>{t('Register as a donor','नोंदणी करा')} <ArrowRight size={18}/></button>
</form></>
 return <div lang={mr?'mr':'en'}>
 <header><section>{brand}<nav className={open?'show':''}>{links}</nav><button type="button" onClick={()=>M(!mr)}><Languages size={18}/>{t('मराठी','English')}</button><button className="menu" aria-label="Menu" onClick={()=>O(!open)}><Menu/></button></section></header>
 {admin ? <Admin t={t}/> : msg ? <main> <HeartPulse size={76}/>
 <h1>{t('Thank you, ','धन्यवाद, ')}{data.name}!</h1>
 <p>{t('Your willingness to donate blood could help someone in urgent need.','तुमच्या रक्तदानाच्या तयारीमुळे गरजू रुग्णाला वेळेत मदत मिळू शकते.')}</p>
 <div className="summary">{[rows.group,[t('Village or city','गाव किंवा शहर'),data.city],rows.phone].map(([k,v])=><div key={k}>{k}<b>{v}</b></div>)}</div>
 <p>{t('Your registration has been saved. Download a copy for your records.','तुमची नोंदणी झाली आहे. तुमच्या नोंदीसाठी प्रत डाउनलोड करा.')}</p>
 <button onClick={()=>download({...data,age:msg.age},rows.group[1],msg.date,msg.config).catch(()=>alert(t('Download failed. Please retry.','पुन्हा प्रयत्न करा.')))}><Download size={19}/>{t('Download Marathi PDF','पीडीएफ डाउनलोड करा')}</button>
 <button className="back" onClick={()=>{D({});S('');scrollTo(0,0)}}>{t('Back to registration','नोंदणी पृष्ठावर परत जा')}</button>
 </main> : registration}
 <footer><section>{brand}<div><a href={admin?'/':'/admindonor'}>{admin?t('Registration','नोंदणी'):t('Admin login','प्रशासक लॉगिन')}</a>{links}</div><div>{t('Kilbil Academy, Burhanpur Road, Raver, Jalgaon','किलबिल अकॅडमी, बर्हाणपूर रोड, रावेर, जि. जळगाव')}<a href="tel:+918208001565">+91 82080 01565</a><a href="tel:+919423986265">+91 94239 86265</a><a href="mailto:yashwantpratishthan@gmail.com">yashwantpratishthan@gmail.com</a></div></section><div className="sites">
<a href="https://vidyabharti.net/" target="_blank" rel="noopener noreferrer"><span>{t('Vidya Bharti Akhil Bhartiya Shiksha Sansthan','विद्या भारती अखिल भारतीय शिक्षा संस्थान')}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 3h6v6M21 3 10 14M10 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5"/></svg></a>
<i aria-hidden="true"></i>
<a href="https://ykbloodbank.com/yashwantpratistan/" target="_blank" rel="noopener noreferrer"><span>{t('Yashwant Pratishthan, Raver','यशवंत प्रतिष्ठान, रावेर')}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 3h6v6M21 3 10 14M10 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5"/></svg></a>
</div>
</footer></div>
}
createRoot(document.querySelector('#root')).render(<App/>)
