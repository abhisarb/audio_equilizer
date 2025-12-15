# Quick Start Guide

## 🚀 Running the Application

### Option 1: Frontend Only (Recommended)

The easiest way to get started - no backend needed!

1. **Open the application**:
   ```bash
   # Navigate to the project
   cd c:\abhijeet\myproject\audio_equilizer
   
   # Open in browser (double-click or use command)
   start index.html
   ```

2. **Grant microphone permission** when prompted

3. **Click "Start Recording"**

4. **Speak or play music** and watch the magic happen! ✨

### Option 2: With Backend (For Gemini API)

If you want to use Gemini API instead of Web Speech API:

**Terminal 1 - Start Backend**:
```bash
cd c:\abhijeet\myproject\audio_equilizer\backend
mvn spring-boot:run
```

**Terminal 2 - Open Frontend**:
```bash
cd c:\abhijeet\myproject\audio_equilizer
start index.html
```

---

## 📹 Creating Demo Videos

### Video 1: Visualizer Demo

**Steps**:
1. Open the application
2. Grant microphone permission
3. Click "Start Recording"
4. Play music or speak
5. Show the circular visualizer responding to audio
6. Demonstrate different frequencies (bass, mid, treble)
7. Show the statistics updating in real-time

**What to highlight**:
- Smooth 60 FPS animations
- Color-coded frequency bars
- Pulsating center circle
- Real-time statistics

### Video 2: Transcription Demo

**Steps**:
1. Start recording
2. Speak clearly: "This is a demonstration of real-time speech transcription"
3. Show partial results appearing
4. Show final transcription
5. Click copy button
6. Click download button

**What to highlight**:
- Real-time transcription
- Partial results updating
- Copy and download features

---

## 📁 Project Files

### Frontend Files
- `index.html` - Main application
- `styles.css` - Design system
- `app.js` - Main controller
- `visualizer.js` - Circular visualizer
- `transcription.js` - Transcription manager

### Backend Files
- `backend/pom.xml` - Maven configuration
- `backend/src/main/java/...` - Java source files
- `backend/src/main/resources/application.yml` - Configuration

### Documentation
- `README.md` - Project documentation
- `backend/README.md` - Backend documentation
- [Walkthrough](file:///C:/Users/purus/.gemini/antigravity/brain/29b71117-7fd0-4a11-9184-a5e25b46d09c/walkthrough.md) - Complete project walkthrough
- [PrepXL Report](file:///C:/Users/purus/.gemini/antigravity/brain/29b71117-7fd0-4a11-9184-a5e25b46d09c/prepxl_enhancement_report.md) - Website enhancement analysis

---

## 🎯 Features

✅ Circular audio visualizer (60 FPS)  
✅ Real-time speech transcription  
✅ Modern glassmorphism UI  
✅ Responsive design  
✅ Audio statistics tracking  
✅ Copy/download transcription  
✅ Spring Boot backend ready  
✅ Gemini API integration ready  

---

## 🐛 Troubleshooting

**Microphone not working?**
- Check browser permissions
- Ensure you're using HTTPS or localhost
- Try a different browser (Chrome/Edge recommended)

**No transcription appearing?**
- Speak clearly and loudly
- Check microphone volume
- Ensure Web Speech API is supported (Chrome/Edge)

**Visualizer not animating?**
- Check if audio is being captured
- Look at the volume indicator
- Try playing music instead of speaking

---

## 📞 Support

For questions about this project, refer to:
- [Main README](file:///c:/abhijeet/myproject/audio_equilizer/README.md)
- [Walkthrough Document](file:///C:/Users/purus/.gemini/antigravity/brain/29b71117-7fd0-4a11-9184-a5e25b46d09c/walkthrough.md)
- [Implementation Plan](file:///C:/Users/purus/.gemini/antigravity/brain/29b71117-7fd0-4a11-9184-a5e25b46d09c/implementation_plan.md)

---

**Status**: ✅ Ready to use!  
**Browser**: Chrome or Edge recommended  
**Time to start**: < 1 minute
