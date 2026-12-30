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
// Compare ISO calendar dates without converting the birthday to a timestamp.
export function ageOn(birth,day=indiaDate(Date.now())){
 if(!birth||birth>day)return ''
 const years=Number(day.slice(0,4))-Number(birth.slice(0,4))-(day.slice(5)<birth.slice(5)?1:0)
 return years>=1&&years<=120?String(years):''
}
export function birthBounds(day){
 const [year,month,date]=day.split('-').map(Number)
 function limit(years,offset){
  const y=year-years
  const last=new Date(Date.UTC(y,month,0)).getUTCDate()
  return new Date(Date.UTC(y,month-1,Math.min(date,last)+offset)).toISOString().slice(0,10)
 }
 return {min:limit(121,1),max:limit(1,0)}
}
const genders=[null,'FEMALE','MALE','OTHER','UNDISCLOSED']
export function payload(d,group,consent){
 return {name:d.name.trim(),phone:d.phone,dateOfBirth:d.dateOfBirth||null,group:group.replace('−','-'),email:d.email||null,
 gender:genders[+d.gender||0],city:d.city.trim(),postalAddress:d.postalAddress?.trim()||null,taluka:d.taluka?.trim()||null,pincode:d.pincode||null,district:d.district.trim(),state:d.state.trim(),
 before:d.before==='1',urgent:d.urgent==='1',consent}
}
export function donor(r){
 return {id:r.id,name:r.full_name,phone:r.mobile,age:String(r.age_at_registration),group:r.blood_group.replace('-','−'),
 email:r.email||'',gender:String(genders.indexOf(r.gender)||''),city:r.city,postalAddress:r.postal_address||"",taluka:r.taluka||"",pincode:r.pincode||"",legacyTaluka:!r.taluka,legacyPin:!r.pincode,district:r.district,state:r.state,
 before:r.donated_before?'1':'2',urgent:r.emergency_available?'1':'2',dateOfBirth:r.date_of_birth?.slice(0,10)||'',
 legacyAge:r.date_of_birth?'':String(r.age_at_registration),lastDonation:r.last_donation?.slice(0,10)||'',
 consent:!!r.contact_consent,registered:indiaDate(r.registered_at),template:r.template_id}
}
export function failure(e,t){
 return e.status===409?t('Blood donor already exists.','रक्तदाता आधीच नोंदणीकृत आहे.'):
 e.status===400?t('Please check the information entered.','कृपया भरलेली माहिती तपासा.'):
 t('Request failed. Please try again.','विनंती अयशस्वी झाली. पुन्हा प्रयत्न करा.')
}
