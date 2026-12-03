// Calcul et dessin de la forme d'onde d'un son.

export function getWaveform(audioBuffer, samples) {
  const data = audioBuffer.getChannelData(0);
  const blockSize = Math.max(1, Math.floor(data.length / samples));
  const waveform = [];

  for (let i = 0; i < samples; i++) {
    const start = i * blockSize;
    const end = Math.min(start + blockSize, data.length);
    let min = 1;
    let max = -1;

    for (let j = start; j < end; j++) {
      if (data[j] < min) min = data[j];
      if (data[j] > max) max = data[j];
    }
    waveform.push({ min, max });
  }
  return waveform;
}

export function drawWaveform(canvas, waveform, color = "#000") {
  const ctx = canvas.getContext("2d");
  const middle = canvas.height / 2;
  const step = canvas.width / waveform.length;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = color;

  waveform.forEach(({ min, max }, i) => {
    const x = i * step;
    ctx.beginPath();
    ctx.moveTo(x, middle + min * middle);
    ctx.lineTo(x, middle + max * middle);
    ctx.stroke();
  });
}
