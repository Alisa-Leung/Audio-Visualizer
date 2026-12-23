const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let audioCtx;
let analyzer;
let data;

file.onchange = () => {
    if (!file.files.length) return;
    audio.src = URL.createObjectURL(file.files[0]);
}

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();
        analyzer.smoothingTimeConstant = 0.8;
        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);
        analyzer.fftSize = 512;
        data = new Uint8Array(analyzer.frequencyBinCount);
    }
    audioCtx.resume();
    draw();
}

function draw() {
    requestAnimationFrame(draw);
    analyzer.getByteFrequencyData(data);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centerY = canvas.height / 2;
    const startBin = 0;
    const endBin = data.length * 0.75;
    const barCount = endBin - startBin;
    const barWidth = canvas.width / barCount;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(canvas.width, centerY);
    ctx.strokeStyle = "#F6C6D8";
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1;
    ctx.stroke()
    ctx.globalAlpha = 1;
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, "#8D79C7");
    gradient.addColorStop(0.25, "#829FE8");
    gradient.addColorStop(0.5, "#D5B5F0");
    gradient.addColorStop(0.75, "#F29BC2");
    gradient.addColorStop(1, "#D96B9B");
    ctx.fillStyle = gradient;
    for (let i = 0; i < barCount; i++) {
        const height = Math.pow((data[i] / 255), 3) * (canvas.height / 2) * 0.9;
        ctx.fillRect(
            i * barWidth,
            centerY - height,
            Math.max(1, barWidth - 2),
            height * 2
        );
    }
}