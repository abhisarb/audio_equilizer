package com.prepxl.audio.controller;

import com.prepxl.audio.model.TranscriptionResponse;
import com.prepxl.audio.service.GeminiTranscriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import java.nio.ByteBuffer;
import java.time.Duration;

@Slf4j
@RestController
@RequestMapping("/api/transcription")
@RequiredArgsConstructor
public class TranscriptionController {

    private final GeminiTranscriptionService transcriptionService;

    @GetMapping("/health")
    public String health() {
        boolean configured = transcriptionService.isConfigured();
        return configured ? "Service is ready" : "Service not configured (missing API key)";
    }

    @PostMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<TranscriptionResponse>> streamTranscription(
            @RequestBody Flux<ByteBuffer> audioStream) {

        log.info("Starting transcription stream");

        return transcriptionService.processAudioStream(audioStream)
                .map(response -> ServerSentEvent.<TranscriptionResponse>builder()
                        .data(response)
                        .build())
                .doOnComplete(() -> log.info("Transcription stream completed"))
                .doOnError(error -> log.error("Error in transcription stream", error));
    }

    @PostMapping("/transcribe")
    public Flux<TranscriptionResponse> transcribe(@RequestBody byte[] audioData) {
        log.info("Transcribing audio chunk of size: {} bytes", audioData.length);
        return transcriptionService.transcribeAudioChunk(audioData);
    }

    @GetMapping("/test")
    public String test() {
        return "Audio Transcription Service is running!";
    }
}
