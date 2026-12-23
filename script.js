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
    ctx.globlAlpha = 1;
    for (let i = 0; i < data.length; i++) {
        const height = Math.pow((data[i] / 255), 3) * (canvas.height / 2) * 0.9;
        const gradient = ctx.createLinearGradient(0, centerY - height, 0, centerY + height);
        gradient.addColorStop(0, "#BFA5D9");
        gradient.addColorStop(0.5, "#FFF0F5");
        gradient.addColorStop(1, "#F5AFCB");
        ctx.fillStyle = gradient;
        ctx.fillRect(
            i * barWidth,
            centerY - height,
            Math.max(1, barWidth - 2),
            height * 2
        );
    }
}