class AudioEqualizerApp {
    constructor() {
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.stream = null;

        this.visualizer = null;
        this.transcriptionManager = null;

        this.isRecording = false;
        this.startTime = null;
        this.durationInterval = null;

        this.elements = {
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),
            clearBtn: document.getElementById('clearBtn'),
            copyBtn: document.getElementById('copyBtn'),
            downloadBtn: document.getElementById('downloadBtn'),
            statusIndicator: document.getElementById('statusIndicator'),
            permissionPrompt: document.getElementById('permissionPrompt'),
            volumeIndicator: document.getElementById('volumeIndicator'),
            frequencyValue: document.getElementById('frequencyValue'),
            sampleRateValue: document.getElementById('sampleRateValue'),
            canvas: document.getElementById('visualizerCanvas')
        };

        this.init();
    }

    init() {
        this.visualizer = new CircularVisualizer(this.elements.canvas);
        this.transcriptionManager = new TranscriptionManager();
        this.setupEventListeners();
        this.updateStatus('Ready');
    }

    setupEventListeners() {
        this.elements.startBtn.addEventListener('click', () => this.start());
        this.elements.stopBtn.addEventListener('click', () => this.stop());
        this.elements.clearBtn.addEventListener('click', () => this.clear());
        this.elements.copyBtn.addEventListener('click', () => this.copyTranscription());
        this.elements.downloadBtn.addEventListener('click', () => this.downloadTranscription());

        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.ctrlKey) {
                e.preventDefault();
                if (this.isRecording) {
                    this.stop();
                } else {
                    this.start();
                }
            }
        });
    }

    async start() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            this.elements.permissionPrompt.classList.add('hidden');
            this.setupAudioContext();
            this.visualizer.start(this.analyser);
            this.transcriptionManager.start();

            this.isRecording = true;
            this.startTime = Date.now();
            this.startDurationTimer();

            this.updateStatus('Recording', 'recording');
            this.elements.startBtn.disabled = true;
            this.elements.stopBtn.disabled = false;
            this.startStatsUpdate();
            this.showToast('Recording started', 'success');

        } catch (error) {
            console.error('Failed to start recording:', error);
            this.handleMicrophoneError(error);
        }
    }

    setupAudioContext() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 512;
        this.analyser.smoothingTimeConstant = 0.8;
        this.microphone = this.audioContext.createMediaStreamSource(this.stream);
        this.microphone.connect(this.analyser);

        const sampleRate = this.audioContext.sampleRate / 1000;
        this.elements.sampleRateValue.textContent = `${sampleRate.toFixed(1)} kHz`;
    }

    stop() {
        if (this.visualizer) {
            this.visualizer.stop();
        }

        if (this.transcriptionManager) {
            this.transcriptionManager.stop();
        }

        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }

        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }

        this.stopDurationTimer();
        this.isRecording = false;
        this.updateStatus('Stopped');
        this.elements.startBtn.disabled = false;
        this.elements.stopBtn.disabled = true;
        this.showToast('Recording stopped', 'success');
    }

    clear() {
        if (this.transcriptionManager) {
            this.transcriptionManager.clear();
        }

        this.elements.frequencyValue.textContent = '0 Hz';
        this.elements.volumeIndicator.querySelector('.volume-value').textContent = '0';
        this.elements.durationValue.textContent = '00:00';
        this.showToast('Cleared', 'success');
    }

    startStatsUpdate() {
        this.statsInterval = setInterval(() => {
            if (!this.isRecording || !this.visualizer) return;

            const volume = this.visualizer.getAverageVolume();
            this.elements.volumeIndicator.querySelector('.volume-value').textContent = volume;

            const frequency = this.visualizer.getDominantFrequency();
            this.elements.frequencyValue.textContent = `${frequency} Hz`;

        }, 100);
    }

    startDurationTimer() {
        this.durationInterval = setInterval(() => {
            if (!this.startTime) return;

            const elapsed = Date.now() - this.startTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);

            this.elements.durationValue.textContent =
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    stopDurationTimer() {
        if (this.durationInterval) {
            clearInterval(this.durationInterval);
            this.durationInterval = null;
        }

        if (this.statsInterval) {
            clearInterval(this.statsInterval);
            this.statsInterval = null;
        }
    }

    copyTranscription() {
        const transcript = this.transcriptionManager.getTranscript();

        if (!transcript) {
            this.showToast('No transcription to copy', 'error');
            return;
        }

        navigator.clipboard.writeText(transcript)
            .then(() => {
                this.showToast('Copied to clipboard', 'success');
            })
            .catch(error => {
                console.error('Failed to copy:', error);
                this.showToast('Failed to copy', 'error');
            });
    }

    downloadTranscription() {
        const transcript = this.transcriptionManager.getTranscript();

        if (!transcript) {
            this.showToast('No transcription to download', 'error');
            return;
        }

        const blob = new Blob([transcript], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transcription-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.showToast('Downloaded', 'success');
    }

    updateStatus(text, type = 'ready') {
        const statusText = this.elements.statusIndicator.querySelector('.status-text');
        statusText.textContent = text;
        this.elements.statusIndicator.classList.remove('recording', 'error');
        if (type !== 'ready') {
            this.elements.statusIndicator.classList.add(type);
        }
    }

    handleMicrophoneError(error) {
        let message = 'Failed to access microphone';

        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
            message = 'Microphone access denied. Please grant permission and try again.';
        } else if (error.name === 'NotFoundError') {
            message = 'No microphone found. Please connect a microphone and try again.';
        } else if (error.name === 'NotReadableError') {
            message = 'Microphone is already in use by another application.';
        }

        this.showToast(message, 'error');
        this.updateStatus('Error', 'error');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        const container = document.getElementById('toastContainer');
        container.appendChild(toast);

        if (!document.getElementById('toast-animation-style')) {
            const style = document.createElement('style');
            style.id = 'toast-animation-style';
            style.textContent = `
                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        setTimeout(() => {
            toast.style.animation = 'slideOut 250ms ease-in-out';
            setTimeout(() => {
                if (container.contains(toast)) {
                    container.removeChild(toast);
                }
            }, 250);
        }, 3000);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.app = new AudioEqualizerApp();
    });
} else {
    window.app = new AudioEqualizerApp();
}
