/** Slow, twinkling gold dust drifting up through the card. Tiny and cheap. */
export class GoldDust {
  private ctx: CanvasRenderingContext2D;
  private motes: { x: number; y: number; r: number; v: number; p: number; s: number }[] = [];
  private raf = 0;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private last = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
    const n = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : this.w < 600 ? 26 : 44;
    for (let i = 0; i < n; i++) this.motes.push(this.mote(Math.random() * this.h));
    this.raf = requestAnimationFrame(this.frame);
  }

  private mote(y: number) {
    return { x: Math.random() * this.w, y, r: 0.6 + Math.random() * 1.6, v: 6 + Math.random() * 14, p: Math.random() * 6, s: 0.4 + Math.random() * 0.8 };
  }

  resize = () => {
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = this.canvas.clientWidth || innerWidth;
    this.h = this.canvas.clientHeight || innerHeight;
    this.canvas.width = this.w * this.dpr;
    this.canvas.height = this.h * this.dpr;
  };

  dispose() {
    cancelAnimationFrame(this.raf);
  }

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min((now - (this.last || now)) / 1000, 0.05);
    this.last = now;
    const g = this.ctx;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, this.w, this.h);
    g.globalCompositeOperation = "lighter";
    for (const m of this.motes) {
      m.y -= m.v * dt;
      m.p += dt * m.s;
      if (m.y < -6) Object.assign(m, this.mote(this.h + 6));
      const a = 0.18 + 0.5 * Math.max(0, Math.sin(m.p * 2.2));
      const x = m.x + Math.sin(m.p) * 10;
      const grd = g.createRadialGradient(x, m.y, 0, x, m.y, m.r * 5);
      grd.addColorStop(0, `rgba(255,226,160,${a})`);
      grd.addColorStop(0.35, `rgba(230,180,90,${a * 0.35})`);
      grd.addColorStop(1, "rgba(230,180,90,0)");
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, m.y, m.r * 5, 0, Math.PI * 2);
      g.fill();
    }
  };
}
