class TranscriptionManager {
    constructor() {
        this.isActive = false;
        this.transcriptionElement = document.getElementById('transcriptionContent');
        this.statusElement = document.getElementById('transcriptionStatus');
        this.useWebSpeechAPI = true;
        this.recognition = null;
        this.finalTranscript = '';
        this.interimTranscript = '';

        this.setupWebSpeechAPI();
    }

    setupWebSpeechAPI() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.warn('Web Speech API not supported in this browser');
            this.showToast('Speech recognition not supported', 'error');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        this.recognition.maxAlternatives = 1;

        this.recognition.onstart = () => {
            console.log('Speech recognition started');
            this.updateStatus('Listening...', true);
        };

        this.recognition.onresult = (event) => {
            this.interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;

                if (event.results[i].isFinal) {
                    this.finalTranscript += transcript + ' ';
                } else {
                    this.interimTranscript += transcript;
                }
            }

            this.updateDisplay();
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);

            if (event.error === 'no-speech') {
                return;
            }

            this.showToast(`Recognition error: ${event.error}`, 'error');

            if (event.error === 'network' && this.isActive) {
                setTimeout(() => {
                    if (this.isActive) {
                        this.recognition.start();
                    }
                }, 1000);
            }
        };

        this.recognition.onend = () => {
            console.log('Speech recognition ended');

            if (this.isActive) {
                try {
                    this.recognition.start();
                } catch (error) {
                    console.error('Failed to restart recognition:', error);
                }
            } else {
                this.updateStatus('Stopped', false);
            }
        };
    }

    start() {
        if (!this.recognition) {
            this.showToast('Speech recognition not available', 'error');
            return;
        }

        this.isActive = true;
        this.finalTranscript = '';
        this.interimTranscript = '';

        try {
            this.recognition.start();
            this.clearPlaceholder();
        } catch (error) {
            console.error('Failed to start recognition:', error);
            this.showToast('Failed to start transcription', 'error');
        }
    }

    stop() {
        this.isActive = false;

        if (this.recognition) {
            try {
                this.recognition.stop();
            } catch (error) {
                console.error('Failed to stop recognition:', error);
            }
        }

        this.updateStatus('Stopped', false);
    }

    clear() {
        this.finalTranscript = '';
        this.interimTranscript = '';
        this.transcriptionElement.innerHTML = '<p class="placeholder">Start recording to see live transcription...</p>';
        this.updateStatus('Waiting...', false);
    }

    clearPlaceholder() {
        const placeholder = this.transcriptionElement.querySelector('.placeholder');
        if (placeholder) {
            this.transcriptionElement.innerHTML = '';
        }
    }

    updateDisplay() {
        this.clearPlaceholder();

        let html = '';

        if (this.finalTranscript) {
            html += `<p class="final">${this.escapeHtml(this.finalTranscript)}</p>`;
        }

        if (this.interimTranscript) {
            html += `<p class="partial">${this.escapeHtml(this.interimTranscript)}</p>`;
        }

        this.transcriptionElement.innerHTML = html;
        this.transcriptionElement.parentElement.scrollTop = this.transcriptionElement.parentElement.scrollHeight;
    }

    updateStatus(text, isActive) {
        const statusDot = this.statusElement.querySelector('.status-dot');
        const statusText = this.statusElement.querySelector('span:last-child');

        if (statusText) {
            statusText.textContent = text;
        }

        if (isActive) {
            this.statusElement.classList.add('active');
        } else {
            this.statusElement.classList.remove('active');
        }
    }

    getTranscript() {
        return this.finalTranscript.trim();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        const container = document.getElementById('toastContainer');
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 250ms ease-in-out';
            setTimeout(() => {
                container.removeChild(toast);
            }, 250);
        }, 3000);
    }
}

class BackendTranscriptionManager extends TranscriptionManager {
    constructor(backendUrl = 'http://localhost:8080') {
        super();
        this.backendUrl = backendUrl;
        this.websocket = null;
        this.mediaRecorder = null;
        this.useWebSpeechAPI = false;
    }

    async start(audioStream) {
        this.isActive = true;

        try {
            await this.connectWebSocket();
            this.startAudioStreaming(audioStream);
            this.updateStatus('Streaming...', true);
        } catch (error) {
            console.error('Failed to start backend transcription:', error);
            this.showToast('Failed to connect to transcription service', 'error');
        }
    }

    async connectWebSocket() {
        return new Promise((resolve, reject) => {
            this.websocket = new WebSocket(`${this.backendUrl.replace('http', 'ws')}/transcribe`);

            this.websocket.onopen = () => {
                console.log('WebSocket connected');
                resolve();
            };

            this.websocket.onmessage = (event) => {
                const data = JSON.parse(event.data);

                if (data.isFinal) {
                    this.finalTranscript += data.text + ' ';
                } else {
                    this.interimTranscript = data.text;
                }

                this.updateDisplay();
            };

            this.websocket.onerror = (error) => {
                console.error('WebSocket error:', error);
                reject(error);
            };

            this.websocket.onclose = () => {
                console.log('WebSocket closed');
                if (this.isActive) {
                    setTimeout(() => this.connectWebSocket(), 1000);
                }
            };
        });
    }

    startAudioStreaming(audioStream) {
        this.mediaRecorder = new MediaRecorder(audioStream, {
            mimeType: 'audio/webm;codecs=opus',
            audioBitsPerSecond: 16000
        });

        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0 && this.websocket?.readyState === WebSocket.OPEN) {
                this.websocket.send(event.data);
            }
        };

        this.mediaRecorder.start(250);
    }

    stop() {
        super.stop();

        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }

        if (this.websocket) {
            this.websocket.close();
        }
    }
}

window.TranscriptionManager = TranscriptionManager;
window.BackendTranscriptionManager = BackendTranscriptionManager;
