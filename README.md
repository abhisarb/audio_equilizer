# Circular Audio Equalizer with Real-Time Transcription

A full-stack application featuring a stunning circular audio visualizer with real-time speech transcription capabilities.

## 🎯 Features

### Frontend
- ✨ **Circular Audio Visualizer**: Beautiful 360° frequency visualization
- 🎤 **Microphone Access**: Real-time audio capture via MediaStream API
- 🎨 **Modern Design**: Glassmorphism effects with vibrant gradients
- ⚡ **60 FPS Performance**: Smooth animations optimized for performance
- 🗣️ **Live Transcription**: Real-time speech-to-text using Web Speech API
- 📊 **Audio Statistics**: Frequency, volume, sample rate, and duration tracking
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- ♿ **Accessible**: Keyboard navigation and ARIA labels

### Backend
- 🚀 **Spring Boot WebFlux**: Reactive, non-blocking architecture
- 🔌 **WebSocket Support**: Bi-directional streaming communication
- 📡 **SSE (Server-Sent Events)**: Real-time transcription updates
- 🤖 **Gemini API Integration**: Ready for Google's AI transcription service
- 🛡️ **Error Handling**: Robust error handling and network resilience
- 🎯 **Low Latency**: Optimized for near-instant transcription response

## 📁 Project Structure

```
audio_equilizer/
├── frontend/
│   ├── index.html          # Main HTML structure
│   ├── styles.css          # Modern CSS with design system
│   ├── app.js              # Main application controller
│   ├── visualizer.js       # Circular visualizer implementation
│   └── transcription.js    # Transcription manager
│
└── backend/
    ├── pom.xml             # Maven dependencies
    ├── src/main/
    │   ├── java/com/prepxl/audio/
    │   │   ├── AudioTranscriptionApplication.java
    │   │   ├── config/
    │   │   │   ├── WebSocketConfig.java
    │   │   │   └── CorsConfig.java
    │   │   ├── controller/
    │   │   │   └── TranscriptionController.java
    │   │   ├── service/
    │   │   │   └── GeminiTranscriptionService.java
    │   │   └── model/
    │   │       └── TranscriptionResponse.java
    │   └── resources/
    │       └── application.yml
    └── README.md
```

## 🚀 Quick Start

### Frontend Only (No Backend Required)

The frontend uses the **Web Speech API** by default, which works in modern browsers without any backend.

1. **Open the application**:
   ```bash
   # Simply open index.html in your browser
   # Or use a local server:
   cd audio_equilizer
   python -m http.server 8000
   # Then open http://localhost:8000
   ```

2. **Grant microphone permission** when prompted

3. **Click "Start Recording"** to begin

4. **Speak into your microphone** and watch:
   - Circular visualizer react to frequencies
   - Real-time transcription appear
   - Audio statistics update

### Backend Setup (Optional - For Gemini API)

If you want to use the Gemini API instead of Web Speech API:

1. **Set up Gemini API key**:
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env and add your Gemini API key
   ```

2. **Build and run**:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```

3. **Update frontend** to use backend:
   ```javascript
   // In transcription.js, change:
   this.transcriptionManager = new BackendTranscriptionManager('http://localhost:8080');
   ```

## 🎨 Design Features

### Color Palette
- **Primary Gradient**: Purple (#667eea) to Deep Purple (#764ba2)
- **Accent Gradient**: Cyan (#4facfe) to Bright Cyan (#00f2fe)
- **Success Gradient**: Green (#43e97b) to Cyan (#38f9d7)
- **Background**: Dark theme (#0a0e27)

### Visual Effects
- Glassmorphism cards with backdrop blur
- Smooth gradient animations
- Pulsating center circle
- Dynamic color-coded frequency bars
- Floating animations
- Micro-interactions on hover

### Typography
- **Headings**: Inter (700 weight)
- **Body**: Inter (400 weight)
- **Monospace**: JetBrains Mono (for stats)

## 🎯 Technical Implementation

### Web Audio API
```javascript
// Audio context setup
audioContext = new AudioContext();
analyser = audioContext.createAnalyser();
analyser.fftSize = 512;
analyser.smoothingTimeConstant = 0.8;

// Microphone connection
microphone = audioContext.createMediaStreamSource(stream);
microphone.connect(analyser);
```

### Circular Visualizer Algorithm
1. Get frequency data from AnalyserNode
2. Normalize values (0-255 → 0-1)
3. Apply smoothing for fluid animations
4. Calculate bar positions in circular pattern
5. Render with dynamic color gradients
6. Apply glow effects for high frequencies

### Performance Optimizations
- RequestAnimationFrame for 60 FPS
- Canvas rendering with device pixel ratio
- Efficient data processing
- Smooth interpolation
- Minimal DOM manipulation

## 📊 Audio Statistics

The application tracks and displays:
- **Volume**: Real-time dB level
- **Frequency**: Dominant frequency in Hz
- **Sample Rate**: Audio sample rate in kHz
- **Duration**: Recording duration
- **FPS**: Visualizer frame rate

## 🎤 Transcription Features

### Web Speech API (Default)
- Browser-native speech recognition
- No backend required
- Works offline (Chrome/Edge)
- Real-time partial results
- Automatic punctuation

### Backend Transcription (Optional)
- Gemini API integration
- Higher accuracy
- More language support
- Custom model configuration
- Streaming results

## ⌨️ Keyboard Shortcuts

- `Ctrl + Space`: Toggle recording
- Standard browser controls for accessibility

## 🌐 Browser Support

| Browser | Visualizer | Web Speech API |
|---------|------------|----------------|
| Chrome | ✅ | ✅ |
| Edge | ✅ | ✅ |
| Firefox | ✅ | ⚠️ Limited |
| Safari | ✅ | ⚠️ Limited |

## 📱 Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## 🔧 Configuration

### Visualizer Settings
```javascript
config = {
    barCount: 128,          // Number of frequency bars
    barWidth: 4,            // Width of each bar
    smoothing: 0.7,         // Animation smoothing
    rotationSpeed: 0.002,   // Rotation speed
    centerRadius: 80,       // Center circle radius
}
```

### Audio Settings
```javascript
audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true
}
```

## 🐛 Troubleshooting

### Microphone Access Denied
- Check browser permissions
- Ensure HTTPS or localhost
- Try different browser

### No Transcription
- Check browser compatibility
- Ensure microphone is working
- Speak clearly and loudly

### Low FPS
- Close other applications
- Reduce barCount in config
- Check browser performance

## 📦 Dependencies

### Frontend
- No external dependencies
- Pure vanilla JavaScript
- Modern CSS features
- Web APIs (MediaStream, Web Audio, Web Speech)

### Backend
- Spring Boot 3.2.0
- Spring WebFlux
- Spring WebSocket
- Google Cloud AI Platform
- Lombok
- Jackson

## 🎓 Learning Resources

- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [MediaStream API](https://developer.mozilla.org/en-US/docs/Web/API/MediaStream_API)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [Spring WebFlux](https://docs.spring.io/spring-framework/reference/web/webflux.html)

## 📄 License

This project is created for educational purposes as part of a pre-interview assignment.

## 👨‍💻 Author

Created as part of a Full-Stack Development Pre-Interview Assignment

## 🙏 Acknowledgments

- Google Fonts (Inter, JetBrains Mono)
- Web Audio API community
- Spring Boot team
- Gemini API documentation

---

**Note**: This is a demonstration project showcasing modern web development practices, reactive programming, and real-time audio processing.
