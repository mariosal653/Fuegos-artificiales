(() => {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  let cw = canvas.width = window.innerWidth;
  let ch = canvas.height = window.innerHeight;

  const fireworks = [];
  const particles = [];
  const colors = ['#ff4b1f', '#ff9068', '#f7b733', '#fc4a1a', '#a8c0ff', '#ffe47a', '#ff6b6b', '#8f94fb'];

  window.addEventListener('resize', () => {
    cw = canvas.width = window.innerWidth;
    ch = canvas.height = window.innerHeight;
  });

  class Firework {
    constructor() {
      this.x = Math.random() * cw;
      this.y = ch;
      this.targetY = Math.random() * ch * 0.5 + ch * 0.1;
      this.speed = Math.random() * 2 + 4;
      this.trail = [];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
      this.trail.push([this.x, this.y]);
      if (this.trail.length > 5) this.trail.shift();
      this.y -= this.speed;
      if (this.y <= this.targetY) {
        explode(this.x, this.y, this.color);
        return true;
      }
      return false;
    }
    draw() {
      ctx.beginPath();
      ctx.moveTo(this.trail[0][0], this.trail[0][1]);
      ctx.lineTo(this.x, this.y);
      ctx.strokeStyle = this.color;
      ctx.stroke();
    }
  }

  class Particle {
    constructor(x, y, color) {
      this.x = x;
      this.y = y;
      this.speed = Math.random() * 3 + 2;
      this.angle = Math.random() * Math.PI * 2;
      this.friction = 0.95;
      this.gravity = 0.05;
      this.alpha = 1;
      this.decay = Math.random() * 0.015 + 0.005;
      this.color = color;
    }
    update() {
      this.speed *= this.friction;
      this.x += Math.cos(this.angle) * this.speed;
      this.y += Math.sin(this.angle) * this.speed + this.gravity;
      this.alpha -= this.decay;
      return this.alpha <= this.decay;
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
      ctx.restore();
    }
  }

  function explode(x, y, color) {
    for (let i = 0; i < 50; i++) {
      particles.push(new Particle(x, y, color));
    }
  }

  // Mostrar el mensaje centrado en el canvas usando partículas de fuegos artificiales
  const fullText = "Este es un detalle para ti Fabi";
  let textParticles = [];
  let textShown = false;

  function createTextParticles(text, centerX, centerY, color) {
    // Crear un canvas temporal para obtener la forma del texto
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = cw;
    tempCanvas.height = ch;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.font = 'bold 60px Arial';
    tempCtx.textAlign = 'center';
    tempCtx.textBaseline = 'middle';
    tempCtx.fillStyle = '#fff';
    tempCtx.fillText(text, centerX, centerY);
    // Obtener los píxeles del texto
    const imageData = tempCtx.getImageData(0, 0, cw, ch);
    const particlesArr = [];
    for (let y = 0; y < ch; y += 6) {
      for (let x = 0; x < cw; x += 6) {
        const idx = (y * cw + x) * 4;
        if (imageData.data[idx + 3] > 128) {
          // Crear una partícula en la posición del texto
          particlesArr.push({
            x: centerX,
            y: ch,
            tx: x,
            ty: y,
            color: color,
            alpha: 1,
            speed: Math.random() * 5 + 2
          });
        }
      }
    }
    return particlesArr;
  }

  function updateTextParticles() {
    for (let p of textParticles) {
      // Mover la partícula hacia su destino
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      p.x += dx * 0.08;
      p.y += dy * 0.08;
      // Desvanecer lentamente
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) {
        p.alpha -= 0.01;
      }
    }
    // Eliminar partículas que ya se desvanecieron
    textParticles = textParticles.filter(p => p.alpha > 0);
  }

  function drawTextParticles() {
    for (let p of textParticles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    }
  }

  function loop() {
    requestAnimationFrame(loop);
    // Borrado semitransparente para estelas
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, cw, ch);
    // Modo de fusión para colores brillantes
    ctx.globalCompositeOperation = 'lighter';

    // Lanzar muchos fuegos cada frame con probabilidad
    for (let i = 0; i < 3; i++) {
      if (Math.random() < 0.4) {
        fireworks.push(new Firework());
      }
    }

    // Actualizar y dibujar fuegos
    for (let i = fireworks.length - 1; i >= 0; i--) {
      if (fireworks[i].update()) fireworks.splice(i, 1);
    }
    fireworks.forEach(fw => fw.draw());

    // Actualizar y dibujar partículas
    for (let i = particles.length - 1; i >= 0; i--) {
      if (particles[i].update()) particles.splice(i, 1);
    }
    particles.forEach(p => p.draw());

    // Mostrar el texto con partículas una sola vez, centrado
    if (!textShown) {
      textParticles = createTextParticles(fullText, cw / 2, ch / 2, colors[Math.floor(Math.random() * colors.length)]);
      textShown = true;
    }
    updateTextParticles();
    drawTextParticles();
  }

  loop();
})();
