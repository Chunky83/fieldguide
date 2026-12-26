const WIDTH = 1024;
const HEIGHT = 512;
const CELL = WIDTH / 24;

// A grid whose colors run once around the model, with a name on each side, to show how a flat
// picture wraps around it.
export function paintTestGrid() {
  const canvas = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });
  const pen = canvas.getContext("2d");
  if (!pen) return canvas;
  pen.fillRect(0, 0, WIDTH, HEIGHT);

  const rainbow = pen.createLinearGradient(0, 0, WIDTH, 0);
  for (let i = 0; i <= 12; i++) rainbow.addColorStop(i / 12, `hsl(${i * 30} 100% 60%)`);
  pen.strokeStyle = rainbow;
  pen.lineWidth = 7;
  pen.beginPath();
  for (let i = 0; i <= 24; i++) {
    pen.moveTo(i * CELL, 0);
    pen.lineTo(i * CELL, HEIGHT);
    pen.moveTo(0, i * CELL);
    pen.lineTo(WIDTH, i * CELL);
  }
  pen.stroke();

  pen.font = "600 52px Inter Variable, sans-serif";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  // Both ends meet on the left side, so its name goes half on each.
  ["Left", "Front", "Right", "Back", "Left"].forEach((side, i) => {
    const x = (i * WIDTH) / 4;
    pen.fillStyle = "#000000";
    pen.fillRect(x - CELL * 2, HEIGHT / 2 - CELL, CELL * 4, CELL * 2);
    pen.fillStyle = "#ffffff";
    pen.fillText(side, x, HEIGHT / 2);
  });
  return canvas;
}
