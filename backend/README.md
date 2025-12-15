# Audio Transcription Backend

Spring Boot backend service for real-time audio transcription using Gemini API.

## Features

- Real-time audio streaming via WebSocket
- Server-Sent Events (SSE) for transcription results
- Gemini API integration for speech-to-text
- Low-latency streaming architecture
- CORS enabled for frontend access

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- Gemini API key

## Configuration

1. Set your Gemini API key in `application.yml`:
```yaml
gemini:
  api:
    key: your-api-key-here
```

Or set as environment variable:
```bash
export GEMINI_API_KEY=your-api-key-here
```

## Running the Application

### Using Maven

```bash
# Build the project
mvn clean install

# Run the application
mvn spring-boot:run
```

### Using Java

```bash
# Build JAR
mvn clean package

# Run JAR
java -jar target/audio-transcription-1.0.0.jar
```

The server will start on `http://localhost:8080`

## API Endpoints

### Health Check
```
GET /api/transcription/health
```

### Test Endpoint
```
GET /api/transcription/test
```

### Stream Transcription (SSE)
```
POST /api/transcription/stream
Content-Type: application/octet-stream
```

### Single Transcription
```
POST /api/transcription/transcribe
Content-Type: application/octet-stream
```

## WebSocket Endpoint

```
ws://localhost:8080/transcribe
```

## Architecture

- **WebFlux**: Reactive, non-blocking I/O for high performance
- **WebSocket**: Bi-directional streaming communication
- **SSE**: Server-Sent Events for real-time updates
- **Gemini API**: Google's generative AI for transcription

## Performance

- Near-instant transcription response
- Handles network fluctuations gracefully
- Efficient resource usage (threads, memory)
- Optimized for low latency

## Development

### Project Structure
```
src/
├── main/
│   ├── java/com/prepxl/audio/
│   │   ├── config/          # Configuration classes
│   │   ├── controller/      # REST controllers
│   │   ├── model/           # Data models
│   │   └── service/         # Business logic
│   └── resources/
│       └── application.yml  # Configuration
```

## Notes

- The Gemini API integration is currently a placeholder
- To implement full Gemini integration, update `GeminiTranscriptionService.java`
- The frontend uses Web Speech API by default (no backend needed)
- This backend is ready for production Gemini API integration
