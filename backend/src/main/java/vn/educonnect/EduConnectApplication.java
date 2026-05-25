package vn.educonnect;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class EduConnectApplication {
    public static void main(String[] args) {
        SpringApplication.run(EduConnectApplication.class, args);
    }
}
