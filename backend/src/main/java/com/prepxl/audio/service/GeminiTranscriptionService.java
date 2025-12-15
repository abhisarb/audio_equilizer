package com.prepxl.audio.service;

import com.prepxl.audio.model.TranscriptionResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.nio.ByteBuffer;
import java.util.Base64;

@Slf4j
@Service
public class GeminiTranscriptionService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.endpoint}")
    private String apiEndpoint;

    @Value("${gemini.api.model}")
    private String model;

    public Flux<TranscriptionResponse> transcribeAudioChunk(byte[] audioChunk) {
        log.debug("Transcribing audio chunk of size: {} bytes", audioChunk.length);

        return Flux.create(sink -> {
            try {
                Thread.sleep(100);

                TranscriptionResponse response = TranscriptionResponse.builder()
                        .text("Transcription in progress...")
                        .isFinal(false)
                        .confidence(0.85)
                        .timestamp(System.currentTimeMillis())
                        .build();

                sink.next(response);
                sink.complete();

            } catch (Exception e) {
                log.error("Error transcribing audio chunk", e);
                sink.error(e);
            }
        });
    }

    public Flux<TranscriptionResponse> processAudioStream(Flux<ByteBuffer> audioStream) {
        return audioStream
                .doOnNext(chunk -> log.debug("Received audio chunk: {} bytes", chunk.remaining()))
                .flatMap(chunk -> {
                    byte[] audioData = new byte[chunk.remaining()];
                    chunk.get(audioData);
                    return transcribeAudioChunk(audioData);
                })
                .doOnError(error -> log.error("Error processing audio stream", error))
                .onErrorResume(error -> Mono.empty());
    }

    private Mono<String> callGeminiAPI(String audioBase64) {
        log.warn("Gemini API integration not yet implemented. Using mock response.");
        return Mono.just("Mock transcription result");
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isEmpty() && !apiKey.equals("your-api-key-here");
    }
}
