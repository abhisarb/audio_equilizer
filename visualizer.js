class CircularVisualizer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.animationId = null;
        this.isRunning = false;

        this.config = {
            barCount: 128,
            barWidth: 4,
            barGap: 2,
            minBarHeight: 10,
            maxBarHeight: 150,
            smoothing: 0.7,
            rotation: 0,
            rotationSpeed: 0.002,
            centerRadius: 80,
            glowIntensity: 0.5
        };

        this.previousData = new Array(this.config.barCount).fill(0);

        this.colors = {
            primary: { r: 102, g: 126, b: 234 },
            secondary: { r: 118, g: 75, b: 162 },
            accent: { r: 0, g: 242, b: 254 },
            success: { r: 67, g: 233, b: 123 }
        };

        this.fps = 0;
        this.frameCount = 0;
        this.lastFpsUpdate = Date.now();

        this.setupCanvas();
        this.setupResizeObserver();
    }

    setupCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        this.ctx.scale(dpr, dpr);

        this.width = rect.width;
        this.height = rect.height;
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;
    }

    setupResizeObserver() {
        const resizeObserver = new ResizeObserver(() => {
            this.setupCanvas();
        });
        resizeObserver.observe(this.canvas);
    }

    start(analyser) {
        this.analyser = analyser;
        this.bufferLength = analyser.frequencyBinCount;
        this.dataArray = new Uint8Array(this.bufferLength);
        this.isRunning = true;
        this.animate();
    }

    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.clear();
    }

    animate() {
        if (!this.isRunning) return;

        this.animationId = requestAnimationFrame(() => this.animate());
        this.analyser.getByteFrequencyData(this.dataArray);
        this.updateFPS();
        this.clear();
        this.drawCircularBars();
        this.drawCenterCircle();
        this.config.rotation += this.config.rotationSpeed;
    }

    updateFPS() {
        this.frameCount++;
        const now = Date.now();
        const elapsed = now - this.lastFpsUpdate;

        if (elapsed >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / elapsed);
            this.frameCount = 0;
            this.lastFpsUpdate = now;

            const fpsElement = document.getElementById('fpsValue');
            if (fpsElement) {
                fpsElement.textContent = this.fps;
            }
        }
    }

    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    drawCircularBars() {
        const { barCount, barWidth, minBarHeight, maxBarHeight, smoothing, centerRadius } = this.config;
        const step = Math.floor(this.bufferLength / barCount);

        for (let i = 0; i < barCount; i++) {
            const index = i * step;
            const value = this.dataArray[index] || 0;
            const normalized = value / 255;
            const smoothed = this.previousData[i] * smoothing + normalized * (1 - smoothing);
            this.previousData[i] = smoothed;

            const barHeight = minBarHeight + (smoothed * (maxBarHeight - minBarHeight));
            const angle = (i / barCount) * Math.PI * 2 + this.config.rotation;
            const innerRadius = centerRadius;
            const outerRadius = centerRadius + barHeight;

            const x1 = this.centerX + Math.cos(angle) * innerRadius;
            const y1 = this.centerY + Math.sin(angle) * innerRadius;
            const x2 = this.centerX + Math.cos(angle) * outerRadius;
            const y2 = this.centerY + Math.sin(angle) * outerRadius;

            const gradient = this.ctx.createLinearGradient(x1, y1, x2, y2);
            const color = this.getColorForFrequency(i / barCount, smoothed);
            gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.3)`);
            gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 1)`);

            this.ctx.beginPath();
            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = barWidth;
            this.ctx.lineCap = 'round';
            this.ctx.moveTo(x1, y1);
            this.ctx.lineTo(x2, y2);
            this.ctx.stroke();

            if (smoothed > 0.7) {
                this.ctx.shadowBlur = 20;
                this.ctx.shadowColor = `rgba(${color.r}, ${color.g}, ${color.b}, ${this.config.glowIntensity})`;
                this.ctx.stroke();
                this.ctx.shadowBlur = 0;
            }
        }
    }

    drawCenterCircle() {
        const { centerRadius } = this.config;
        const average = this.dataArray.reduce((sum, val) => sum + val, 0) / this.dataArray.length;
        const normalizedAverage = average / 255;
        const pulseRadius = centerRadius * (0.8 + normalizedAverage * 0.2);

        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, pulseRadius
        );
        gradient.addColorStop(0, 'rgba(102, 126, 234, 0.3)');
        gradient.addColorStop(0.7, 'rgba(102, 126, 234, 0.1)');
        gradient.addColorStop(1, 'rgba(102, 126, 234, 0)');

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, pulseRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, pulseRadius * 0.6, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(10, 14, 39, 0.8)';
        this.ctx.fill();
        this.ctx.strokeStyle = `rgba(102, 126, 234, ${0.5 + normalizedAverage * 0.5})`;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }

    getColorForFrequency(position, intensity) {
        if (position < 0.33) {
            const t = position / 0.33;
            return this.interpolateColor(this.colors.primary, this.colors.secondary, t);
        }
        else if (position < 0.66) {
            const t = (position - 0.33) / 0.33;
            return this.interpolateColor(this.colors.secondary, this.colors.accent, t);
        }
        else {
            const t = (position - 0.66) / 0.34;
            return this.interpolateColor(this.colors.accent, this.colors.success, t);
        }
    }

    interpolateColor(color1, color2, t) {
        return {
            r: Math.round(color1.r + (color2.r - color1.r) * t),
            g: Math.round(color1.g + (color2.g - color1.g) * t),
            b: Math.round(color1.b + (color2.b - color1.b) * t)
        };
    }

    getAverageVolume() {
        if (!this.dataArray) return 0;
        const average = this.dataArray.reduce((sum, val) => sum + val, 0) / this.dataArray.length;
        return Math.round(average);
    }

    getDominantFrequency() {
        if (!this.dataArray) return 0;

        let maxValue = 0;
        let maxIndex = 0;

        for (let i = 0; i < this.dataArray.length; i++) {
            if (this.dataArray[i] > maxValue) {
                maxValue = this.dataArray[i];
                maxIndex = i;
            }
        }

        const nyquist = 22050;
        const frequency = (maxIndex / this.bufferLength) * nyquist;
        return Math.round(frequency);
    }
}

window.CircularVisualizer = CircularVisualizer;
