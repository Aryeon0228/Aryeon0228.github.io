// Draw from vector shapes rather than a pre-packed atlas. Whenever the UV islands
// shrink, the full design fits their new texel budget and the gutter stays empty.
export function drawLabel(c, mint) {
  const ink = mint ? '#237679' : '#ca425e';
  const ground = mint ? '#75dfc2' : '#ff98af';
  const milk = '#fff6dc';
  function fill(path, colour) {
    c.fillStyle = colour;
    c.fill(new Path2D(path));
  }
  function line(path, colour, width) {
    c.lineWidth = width;
    c.strokeStyle = colour;
    c.stroke(new Path2D(path));
  }
  function oval(x,y,rx,ry,colour,angle=0) {
    c.fillStyle = colour;
    c.beginPath();
    c.ellipse(x,y,rx,ry,angle,0,2*Math.PI);
    c.fill();
  }
  function sparkle(x,y,r) {
    c.save();
    c.translate(x,y);
    c.scale(r,r);
    fill('M0 -1 Q.2 -.2 .85 0 Q.2 .2 0 1 Q-.2 .2 -.85 0 Q-.2 -.2 0 -1',milk);
    c.restore();
  }
  c.lineJoin = c.lineCap = 'round';
  c.fillStyle = ground;
  c.fillRect(0,0,100,200);
  fill('M0 0H100V23 Q94 34 88 23 Q82 34 76 23 Q70 34 64 23 Q57 34 50 23 Q43 34 36 23 Q30 34 24 23 Q18 34 12 23 Q6 34 0 23Z',milk);
  line('M0 9H100', ground, 4);
  line('M0 15H100', ground, 1.8);
  fill('M0 159 Q19 167 40 153 T100 150 V200 H0Z',milk);
  line('M0 149 Q16 157 37 144 M76 138 Q87 137 100 142',milk,2);
  line('M10 187 H90 M10 192 H90',ground,2);

  // A tiny debossed MILK wordmark, legible on the base 128-texel texture.
  const milkPath = 'M16 57V41L24 50L32 41V57 M44 41V57 M55 41V57H65 M74 41V57 M85 41L75 49L85 57';
  line(milkPath, ink, 6.7);
  c.save();
  c.translate(0,-2);
  line(milkPath,milk,5.1);
  c.restore();

  sparkle(10,78,6);
  sparkle(90,119,6);
  sparkle(19,135,4);
  sparkle(90,66,3);
  for (const [x,y] of [[8,113],[84,76],[71,129],[24,67],[34,133],[15,122]]) oval(x,y,1.7,1.7,milk);
  if (mint) {
    const scoop = 'M18 110 C9 88 25 76 40 76 C68 65 89 90 82 112 C92 126 74 129 67 122 Q59 133 48 125 Q38 135 28 125 C14 133 6 119 18 110Z';
    fill(scoop, '#ebffec');
    line(scoop,ink,2.8);
    fill('M50 78 Q30 79 33 64 Q48 62 50 78 M51 78 Q53 59 71 63 Q72 80 51 78','#2f9879');
    line('M39 69L47 76 M56 74L65 67','#a4edab',2);
    fill('M26 88L33 85L31 93Z M65 84L71 89L64 93Z M43 83L50 86L46 91Z M41 117L47 121L39 124Z M61 118L57 122L55 117Z','#805547');
  } else {
    const strawberry = 'M50 80 C87 66 95 101 66 124 Q50 138 34 124 C5 101 13 66 50 80Z';
    fill(strawberry,'#ff4d66');
    line(strawberry,'#c03653',2.7);
    fill('M50 79 Q35 63 24 77 Q40 77 39 86 L51 80 Q57 86 62 86 Q63 77 76 77 Q68 64 54 75 L57 65 L49 65Z','#39845d');
    for(const [x,y] of [[31,88],[49,91],[66,88],[35,115],[51,122],[65,115]]) oval(x,y,1.5,2.5,'#ffe9a6');
    line('M22 98 Q21 91 26 88','#ffacac',3.5);
  }
  for(const x of [37,63]) {
    oval(x,101,3.2,4.3,'#492a36');
    oval(x-1,99,1,1,milk);
  }
  oval(28,107,5,3,mint?'#ffafaf':'#ffb0ab');
  oval(72,107,5,3,mint?'#ffafaf':'#ffb0ab');
  line('M44 105 Q46 110 50 105 Q54 110 56 105','#492a36',2.5);
  fill('M50 167 C58 156 68 168 50 179 C32 168 42 156 50 167',ink);
  line('M16 172H33 M67 172H84',ink,2.5);
}

export function createLabels() {
  const art = [false,true].map(mint => {
    const sheet = document.createElement('canvas');
    sheet.width = 300;
    sheet.height = 600;
    const c = sheet.getContext('2d');
    c.scale(3,3);
    drawLabel(c,mint);
    return sheet;
  });
  const raster = document.createElement('canvas');
  const c = raster.getContext('2d',{willReadFrequently:true});
  return rect => {
    raster.width = rect.width;
    raster.height = rect.height;
    c.imageSmoothingQuality = 'high';
    return art.map(sheet => {
      c.drawImage(sheet,0,0,rect.width,rect.height);
      return c.getImageData(0,0,rect.width,rect.height).data;
    });
  };
}
