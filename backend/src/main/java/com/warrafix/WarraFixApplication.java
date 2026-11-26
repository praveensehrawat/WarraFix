package com.warrafix;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class WarraFixApplication {
    public static void main(String[] args) {
        SpringApplication.run(WarraFixApplication.class, args);
    }
}
