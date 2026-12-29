package bank;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
@Controller
class Routes {
 @GetMapping("/admindonor") String admin(){return "forward:/index.html";}
}
