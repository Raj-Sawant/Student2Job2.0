"use client";
import { useEffect, useRef } from "react";

export default function WebGLBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const vs = `attribute vec4 p; void main(){ gl_Position=p; }`;
    const fs = `
      precision highp float;
      uniform vec2 iRes; uniform float iTime;
      const float spd=0.2,gSW=0.015,aW=0.05,mjW=0.025,mnW=0.0125,mjF=5.0,mnF=1.0,sc=5.0;
      const vec4 lC=vec4(0.4,0.2,0.8,1.0);
      const float lSp=1.0*spd,lA=1.0,lF=0.2,wSp=0.2*spd,wF=0.5,wA=1.0,oF=0.5,oSp=1.33*spd,minO=0.6,maxO=2.0,minW=0.01,maxW=0.2;
      const int lPG=16;
      #define dC(p,r,c) smoothstep(r+gSW,r,length(c-(p)))
      #define dSL(p,hw,t) smoothstep(hw,0.0,abs(p-(t)))
      #define dCL(p,hw,t) smoothstep(hw+gSW,hw,abs(p-(t)))
      #define dPL(f,w,t) dCL(f/2.0,w,abs(mod(t,f)-(f)/2.0))
      float dGL(float a){ return dCL(0.0,aW,a)+dPL(mjF,mjW,a)+dPL(mnF,mnW,a); }
      float dG(vec2 s){ return min(1.0,dGL(s.x)+dGL(s.y)); }
      float rnd(float t){ return (cos(t)+cos(t*1.3+1.3)+cos(t*1.4+1.4))/3.0; }
      float getPY(float x,float hf,float off){ return rnd(x*lF+iTime*lSp)*hf*lA+off; }
      void main(){
        vec2 uv=gl_FragCoord.xy/iRes.xy;
        vec2 sp=(gl_FragCoord.xy-iRes.xy/2.0)/iRes.x*2.0*sc;
        float hf=1.0-(cos(uv.x*6.28)*0.5+0.5);
        float vf=1.0-(cos(uv.y*6.28)*0.5+0.5);
        sp.y+=rnd(sp.x*wF+iTime*wSp)*wA*(0.5+hf);
        sp.x+=rnd(sp.y*wF+iTime*wSp+2.0)*wA*hf;
        vec4 lines=vec4(0.0);
        vec4 bg1=vec4(0.1,0.1,0.3,1.0),bg2=vec4(0.3,0.1,0.5,1.0);
        for(int l=0;l<16;l++){
          float nli=float(l)/float(16);
          float ot=iTime*oSp,op=float(l)+sp.x*oF;
          float r=rnd(op+ot)*0.5+0.5;
          float hw=mix(minW,maxW,r*hf)/2.0;
          float off=rnd(op+ot*(1.0+nli))*mix(minO,maxO,hf);
          float lp=getPY(sp.x,hf,off);
          float line=dSL(lp,hw,sp.y)/2.0+dCL(lp,hw*0.15,sp.y);
          float cx=mod(float(l)+iTime*lSp,25.0)-12.0;
          vec2 cp=vec2(cx,getPY(cx,hf,off));
          float circ=dC(cp,0.01,sp)*4.0;
          lines+=(line+circ)*lC*r;
        }
        vec4 col=mix(bg1,bg2,uv.x);
        col*=vf; col.a=1.0; col+=lines;
        gl_FragColor=col;
      }`;

    function mkShader(type: number, src: string) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src); gl!.compileShader(s); return s;
    }
    const prog = gl.createProgram()!;
    gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, "p");
    const resLoc = gl.getUniformLocation(prog, "iRes");
    const timeLoc = gl.getUniformLocation(prog, "iTime");

    function resize() {
      canvas!.width = window.innerWidth;
      canvas!.height = window.innerHeight;
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
    }
    window.addEventListener("resize", resize);
    resize();

    const start = Date.now();
    let rafId: number;
    function render() {
      const t = (Date.now() - start) / 1000;
      gl!.clearColor(0,0,0,1); gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.useProgram(prog);
      gl!.uniform2f(resLoc, canvas!.width, canvas!.height);
      gl!.uniform1f(timeLoc, t);
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buf);
      gl!.vertexAttribPointer(posLoc, 2, gl!.FLOAT, false, 0, 0);
      gl!.enableVertexAttribArray(posLoc);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(render);
    }
    render();
    return () => { cancelAnimationFrame(rafId); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full -z-10 opacity-60 pointer-events-none"
    />
  );
}
