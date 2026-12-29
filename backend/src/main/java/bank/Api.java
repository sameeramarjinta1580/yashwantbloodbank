package bank;

import com.fasterxml.jackson.databind.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.time.*;
import java.sql.Timestamp;
import java.util.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@RestController @RequestMapping("/api")
class Api {
 private final JdbcClient db;
 private final ObjectMapper json;
 private static final ZoneId INDIA=ZoneId.of("Asia/Kolkata");
 Api(JdbcClient db,ObjectMapper json){this.db=db;this.json=json;}

 @GetMapping("/csrf") Map<String,String> csrf(CsrfToken token){
  return Map.of("token",token.getToken(),"header",token.getHeaderName());
 }
 record Donor(@NotBlank @Size(max=150) String name,
   @NotNull @Pattern(regexp="[6-9][0-9]{9}") String phone,
   @Email @Size(max=254) String email,@Min(1) @Max(120) int age,
   @Pattern(regexp="FEMALE|MALE|OTHER|UNDISCLOSED") String gender,
   @NotNull @Pattern(regexp="(AB|A|B|O)[+-]|UNKNOWN") String group,
   @NotBlank @Size(max=120) String city,@NotBlank @Size(max=120) String district,
   @NotBlank @Size(max=120) String state,@NotNull Boolean before,LocalDate date,
   @NotNull Boolean urgent,@AssertTrue boolean consent){
  Donor{
   if(phone!=null)phone=phone.replace(" ","").replaceFirst("^\\+91","");
   if(group!=null)group=group.replace('−','-');
  }
  @AssertTrue public boolean isHistoryValid(){
   return date==null||(Boolean.TRUE.equals(before)&&date.getYear()>=1000&&!date.isAfter(LocalDate.now(INDIA)));
  }
 }
 private Map<String,Object> parameters(Donor d){
  var values=new HashMap<String,Object>();
  var bean=new org.springframework.jdbc.core.namedparam.BeanPropertySqlParameterSource(d);
  for(var field:Donor.class.getRecordComponents())values.put(field.getName(),bean.getValue(field.getName()));
  return values;
 }
 private static final String FIELDS="""
  full_name=:name,mobile=:phone,email=:email,age_at_registration=:age,gender=:gender,
  blood_group=:group,city=:city,district=:district,state=:state,donated_before=:before,
  last_donation=:date,emergency_available=:urgent
  """;
 @ExceptionHandler(DuplicateKeyException.class) @ResponseStatus(HttpStatus.CONFLICT)
 Map<String,String> duplicate(){return Map.of("message","Blood donor already exists");}

 record Template(long id,String config){}
 private Template latest(){
  return db.sql("SELECT id,config FROM pdf_templates ORDER BY id DESC LIMIT 1").query(Template.class).single();
 }
 private Map<String,Object> template(Template t)throws Exception{
  return Map.of("id",t.id,"config",json.readTree(t.config));
 }
 @PostMapping("/register") @Transactional @ResponseStatus(CREATED)
 Map<String,Object> register(@Valid @RequestBody Donor d)throws Exception{
  Template t=latest();
  db.sql("INSERT INTO donors SET "+FIELDS+",contact_consent=1,template_id=:version")
    .params(parameters(d)).param("version",t.id).update();
  return template(t);
 }
 private void changed(int n){if(n==0)throw new ResponseStatusException(NOT_FOUND);}
 @PutMapping("/admin/donors/{id}") @ResponseStatus(NO_CONTENT)
 void edit(@PathVariable long id,@Valid @RequestBody Donor d){
  changed(db.sql("UPDATE donors SET "+FIELDS+" WHERE id=:id AND contact_consent=1")
    .params(parameters(d)).param("id",id).update());
 }
 @DeleteMapping("/admin/donors/{id}") @ResponseStatus(NO_CONTENT)
 void delete(@PathVariable long id){changed(db.sql("DELETE FROM donors WHERE id=?").param(id).update());}

 @GetMapping("/admin/donors/{id}")
 Map<String,Object> get(@PathVariable long id){
  var rows=db.sql("SELECT * FROM donors WHERE id=?").param(id).query().listOfRows();
  if(rows.isEmpty())throw new ResponseStatusException(NOT_FOUND);
  return rows.getFirst();
 }
 static Timestamp start(LocalDate day){return Timestamp.from(day.atStartOfDay(INDIA).toInstant());}
 @GetMapping("/admin/donors")
 Map<String,Object> list(@RequestParam(defaultValue="") String search,
  @RequestParam(defaultValue="") String group,@RequestParam(defaultValue="") String district,
  @RequestParam(required=false) LocalDate date,@RequestParam(defaultValue="0") int page,
  @RequestParam(defaultValue="10") int size){
  if(page<0||size<1||size>100)throw new ResponseStatusException(BAD_REQUEST);
  String where=" FROM donors WHERE 1=1";
  Map<String,Object> p=new HashMap<>();
  if(!search.isBlank()){where+=" AND (LOCATE(:q,full_name)>0 OR LOCATE(:q,mobile)>0)";p.put("q",search.strip());}
  if(!group.isBlank()){where+=" AND blood_group=:g";p.put("g",group.replace('−','-'));}
  if(!district.isBlank()){where+=" AND district=:district";p.put("district",district);}
  if(date!=null){
   where+=" AND registered_at>=:lo AND registered_at<:hi";
   p.put("lo",start(date));p.put("hi",start(date.plusDays(1)));
  }
  long matches=db.sql("SELECT count(*)"+where).params(p).query(Long.class).single();
  var rows=db.sql("SELECT *"+where+" ORDER BY registered_at DESC,id DESC LIMIT :size OFFSET :offset")
   .params(p).param("size",size).param("offset",(long)page*size).query().listOfRows();
  return Map.of("items",rows,"matches",matches,"total",db.sql("SELECT count(*) FROM donors").query(Long.class).single());
 }

 @GetMapping("/admin/districts") List<String> districts(){return db.sql("SELECT DISTINCT district FROM donors ORDER BY district").query(String.class).list();}
 @GetMapping("/admin/dashboard")
 Map<String,Object> dashboard(){
  LocalDate today=LocalDate.now(INDIA);
  var counts=db.sql("""
   SELECT blood_group,count(*) total,sum(registered_at>=?) today,sum(registered_at>=?) month_count
   FROM donors GROUP BY blood_group
   """).params(start(today),start(today.withDayOfMonth(1))).query().listOfRows();
  return Map.of("groups",counts,"recent",db.sql("SELECT id,full_name,blood_group,city,registered_at FROM donors ORDER BY registered_at DESC,id DESC LIMIT 6").query().listOfRows());
 }
 @GetMapping("/admin/templates/latest")
 Map<String,Object> current()throws Exception{return template(latest());}
 @GetMapping("/admin/templates/{id}")
 Map<String,Object> version(@PathVariable long id)throws Exception{
  return template(db.sql("SELECT id,config FROM pdf_templates WHERE id=?").param(id)
    .query(Template.class).optional().orElseThrow(()->new ResponseStatusException(NOT_FOUND)));
 }
 @PostMapping("/admin/templates") @ResponseStatus(CREATED) @Transactional
 Map<String,Object> publish(@RequestBody JsonNode cfg,Principal user)throws Exception{
  if(!cfg.isObject())throw new ResponseStatusException(BAD_REQUEST);
  for(var entry:cfg.properties()){
   JsonNode v=entry.getValue();
   boolean ok=switch(entry.getKey()){
    case "title" -> v.isTextual()&&!v.asText().isBlank()&&v.asText().length()<=100;
    case "pledge","benefit1","benefit2","benefit3" -> v.isTextual()&&v.asText().length()<=1000;
    case "size" -> v.isInt()&&v.asInt()>=18&&v.asInt()<=34;
    case "color" -> v.isTextual()&&v.asText().matches("#[a-fA-F0-9]{6}");
    case "left" -> v.isBoolean();
    case "image" -> v.isTextual()&&(v.asText().isEmpty()||(v.asText().length()<650000&&v.asText().matches("data:image/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+")));
    case "hidden" -> v.isArray()&&v.size()<=13&&java.util.stream.StreamSupport.stream(v.spliterator(),false).allMatch(n->n.isInt()&&n.asInt()>=0&&n.asInt()<13);
    default -> false;
   };
   if(!ok)throw new ResponseStatusException(BAD_REQUEST);
  }
  db.sql("INSERT INTO pdf_templates(config,created_by) SELECT ?,id FROM admin_users WHERE username=? AND enabled=1")
    .params(cfg.toString(),user.getName()).update();
  return Map.of("id",db.sql("SELECT LAST_INSERT_ID()").query(Long.class).single());
 }
}
