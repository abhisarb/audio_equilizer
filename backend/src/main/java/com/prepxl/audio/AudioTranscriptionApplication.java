package com.prepxl.audio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class AudioTranscriptionApplication {

    public static void main(String[] args) {
        SpringApplication.run(AudioTranscriptionApplication.class, args);
    }
}
