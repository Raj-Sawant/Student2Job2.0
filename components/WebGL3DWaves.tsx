"use client";
import { useEffect, useRef } from "react";

// Dark-toned silk wave background
// Very dark base (#03030c), waves are dim and moody — no bright blowout
export default function WebGL3DWaves() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl =
      (canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return;

    const vert = `attribute vec2 p; void main(){ gl_Position=vec4(p,0,1); }`;

    /* ── Fragment shader ───────────────────────────────────────
       Key design choices for "dark toned":
       - Base colour: near-black #03030c
       - Radial glow: very faint violet (0.05 max)
       - Wave glow factor: 0.0004  (vs 0.0012 before)
       - Wave sharp factor: 0.00006 (vs 0.00018 before)
       - All colour multipliers capped so nothing blows out white
       - Vignette strength increased → edges darker
    ─────────────────────────────────────────────────────────── */
    const frag = `
precision highp float;
uniform vec2  R;
uniform float T;

float ribbon(vec2 uv, float y0, float spd, float freq, float amp, float w){
  float y = y0
    + amp       * sin(uv.x * freq       + T * spd)
    + amp * 0.4 * sin(uv.x * freq * 1.7 + T * spd * 0.65 + 1.9)
    + amp * 0.2 * sin(uv.x * freq * 0.6 + T * spd * 1.1  + 3.2);
  float d = abs(uv.y - y);
  float g = exp(-d * d / (w * w * 2.5)) * w * 0.55;   /* soft outer glow  — dimmed */
  float s = exp(-d * d / (w * w * 0.03)) * 0.30;       /* sharp inner line — dimmed */
  return g + s;
}

void main(){
  vec2 uv = gl_FragCoord.xy / R;
  uv.x *= R.x / R.y;
  float t = T * 0.15;   /* slow motion */

  /* ── Almost-black base ───────────────────── */
  vec3 col = vec3(0.010, 0.008, 0.030);

  /* ── Very faint radial centre glow ──────── */
  vec2 c = vec2(R.x / R.y * 0.5, 0.50);
  float r = length(uv - c);
  col += vec3(0.028, 0.008, 0.065) * exp(-r * r * 1.2);  /* subtle violet tint */

  float w;
  /* ── Primary purple ribbons (dim) ─────────── */
  w = ribbon(uv, 0.50, 0.80, 2.8, 0.10, 0.032); col += w * vec3(0.38, 0.12, 0.72) * 0.70;
  w = ribbon(uv, 0.47, 1.00, 3.3, 0.09, 0.026); col += w * vec3(0.34, 0.10, 0.68) * 0.65;
  w = ribbon(uv, 0.53, 0.65, 2.4, 0.10, 0.028); col += w * vec3(0.32, 0.09, 0.64) * 0.60;

  /* ── Secondary purple ribbons ─────────────── */
  w = ribbon(uv, 0.43, 1.15, 3.9, 0.08, 0.020); col += w * vec3(0.28, 0.08, 0.58) * 0.50;
  w = ribbon(uv, 0.57, 0.58, 2.1, 0.09, 0.022); col += w * vec3(0.28, 0.08, 0.58) * 0.50;

  /* ── Subtle cyan accent ───────────────────── */
  w = ribbon(uv, 0.51, 0.45, 1.7, 0.10, 0.016); col += w * vec3(0.05, 0.32, 0.52) * 0.28;
  w = ribbon(uv, 0.49, 0.38, 1.4, 0.08, 0.013); col += w * vec3(0.06, 0.28, 0.48) * 0.22;

  /* ── Outer faint ribbons ──────────────────── */
  w = ribbon(uv, 0.34, 1.30, 4.6, 0.06, 0.015); col += w * vec3(0.24, 0.07, 0.50) * 0.35;
  w = ribbon(uv, 0.66, 0.50, 1.9, 0.07, 0.015); col += w * vec3(0.24, 0.07, 0.50) * 0.35;
  w = ribbon(uv, 0.24, 1.55, 5.5, 0.04, 0.010); col += w * vec3(0.18, 0.05, 0.38) * 0.22;
  w = ribbon(uv, 0.76, 0.38, 1.4, 0.05, 0.010); col += w * vec3(0.18, 0.05, 0.38) * 0.22;

  /* ── Hard vignette — darkens all edges ───── */
  float vx = uv.x * (1.0 - uv.x) * (R.y / R.x) * 3.2;
  float vy = uv.y * (1.0 - uv.y) * 3.2;
  float vig = clamp(vx * vy * 6.0 + 0.08, 0.0, 1.0);
  col *= vig;

  /* ── Clamp — never over-bright ───────────── */
  col = clamp(col, 0.0, 0.55);   /* hard cap keeps colours dark */

  /* ── Mild tone map + gamma ───────────────── */
  col = col / (col + 0.80);
  col = pow(col, vec3(0.92));

  gl_FragColor = vec4(col, 1.0);
}
    `;

    function mkShader(type: number, src: string) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      return s;
    }
    const prog = gl.createProgram()!;
    gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, vert));
    gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const ploc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(ploc);
    gl.vertexAttribPointer(ploc, 2, gl.FLOAT, false, 0, 0);

    const uR = gl.getUniformLocation(prog, "R");
    const uT = gl.getUniformLocation(prog, "T");

    function resize() {
      canvas!.width  = window.innerWidth;
      canvas!.height = window.innerHeight;
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
    }
    window.addEventListener("resize", resize, { passive: true });
    resize();

    const t0 = performance.now();
    let raf: number;
    function draw() {
      gl!.uniform2f(uR, canvas!.width, canvas!.height);
      gl!.uniform1f(uT, (performance.now() - t0) / 1000);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} id="hero-canvas" aria-hidden="true" />;
}
