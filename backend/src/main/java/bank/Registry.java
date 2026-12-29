package bank;

import jakarta.persistence.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import java.util.Optional;

@Entity @Table(name="admin_users")
class Admin {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 String username;
 String passwordHash;
 boolean enabled;
}
interface Admins extends JpaRepository<Admin,Long>{
 Optional<Admin> findByUsername(String username);
}

@SpringBootApplication
public class Registry {
 public static void main(String[] args){ SpringApplication.run(Registry.class,args); }

 @Bean BCryptPasswordEncoder passwords(){return new BCryptPasswordEncoder(12);}

 @Bean ApplicationRunner bootstrap(Admins admins, BCryptPasswordEncoder encoder){
  return args->{
   String secret=System.getenv("INITIAL_ADMIN_PASSWORD");
   if(secret==null||admins.count()!=0)return;
   if(secret.isBlank()||secret.length()<14||secret.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72)
    throw new IllegalArgumentException("Initial password requires 14+ characters and at most 72 UTF-8 bytes");
   Admin admin=new Admin();
   admin.username="admin";
   admin.passwordHash=encoder.encode(secret);
   admin.enabled=true;
   admins.save(admin);
  };
 }

 @Bean UserDetailsService users(Admins admins){
  return name->admins.findByUsername(name)
   .map(a->User.withUsername(a.username).password(a.passwordHash).roles("ADMIN").disabled(!a.enabled).build())
   .orElseThrow(()->new UsernameNotFoundException("Invalid credentials"));
 }

 @Bean SecurityFilterChain security(HttpSecurity http) throws Exception {
  return http.authorizeHttpRequests(a->a
   .requestMatchers("/","/index.html","/assets/**","/admindonor","/api/csrf","/api/register","/api/login","/error").permitAll()
   .anyRequest().hasRole("ADMIN"))
   .exceptionHandling(e->e.authenticationEntryPoint((req,res,x)->res.setStatus(401)))
   .formLogin(f->f.loginProcessingUrl("/api/login")
    .successHandler((req,res,user)->res.setStatus(204))
    .failureHandler((req,res,x)->res.setStatus(401)))
   .logout(l->l.logoutUrl("/api/logout").logoutSuccessHandler((req,res,u)->res.setStatus(204)))
   .build();
 }
}
