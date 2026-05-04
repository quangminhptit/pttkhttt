package pttkhttt.btl.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContext;

@SpringBootApplication
public class BackendApplication {

	public static ApplicationContext context;

	public static void main(String[] args) {
		context = SpringApplication.run(BackendApplication.class, args);
	}

}
