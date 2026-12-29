export async function api(path,method='GET',data){
 const opts={method,headers:{},cache:'no-store'}
 if(method!=='GET'){
  const csrf=await api('csrf')
  opts.headers[csrf.header]=csrf.token
  if(data instanceof URLSearchParams) opts.body=data
  else if(data){opts.headers['Content-Type']='application/json';opts.body=JSON.stringify(data)}
 }
 const res=await fetch('/api/'+path,opts)
 if(!res.ok){
  if(res.status===401&&path.startsWith('admin/'))window.dispatchEvent(new Event('expired'))
  throw Object.assign(new Error('Request failed'),{status:res.status})
 }
 if(res.status!==204)return res.json()
}
export const indiaDate=d=>new Date(d).toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})
const genders=[null,'FEMALE','MALE','OTHER','UNDISCLOSED']
export function payload(d,group,consent){
 return {name:d.name.trim(),phone:d.phone,age:+d.age,group:group.replace('−','-'),email:d.email||null,
 gender:genders[+d.gender||0],city:d.city.trim(),district:d.district.trim(),state:d.state.trim(),
 before:d.before==='1',date:d.before==='1'&&d.date?d.date:null,urgent:d.urgent==='1',consent}
}
export function donor(r){
 return {id:r.id,name:r.full_name,phone:r.mobile,age:String(r.age_at_registration),group:r.blood_group.replace('-','−'),
 email:r.email||'',gender:String(genders.indexOf(r.gender)||''),city:r.city,district:r.district,state:r.state,
 before:r.donated_before?'1':'2',urgent:r.emergency_available?'1':'2',date:r.last_donation?.slice(0,10)||'',
 consent:!!r.contact_consent,registered:indiaDate(r.registered_at),template:r.template_id}
}
export function failure(e,t){
 return e.status===409?t('Blood donor already exists.','रक्तदाता आधीच नोंदणीकृत आहे.'):
 e.status===400?t('Please check the information entered.','कृपया भरलेली माहिती तपासा.'):
 t('Request failed. Please try again.','विनंती अयशस्वी झाली. पुन्हा प्रयत्न करा.')
}
