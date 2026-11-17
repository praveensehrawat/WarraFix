package com.warrantyradar;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class WarrantyRadarApplication {
    public static void main(String[] args) {
        SpringApplication.run(WarrantyRadarApplication.class, args);
    }
}
