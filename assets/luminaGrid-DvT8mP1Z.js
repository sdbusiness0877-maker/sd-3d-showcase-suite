import{c as z,r as h,a as V,m as Z,S as K,b as q,B as I,v as y,V as P,f as Y,A as _,L as U,w as J,x as Q,o as ee,j as e,p as te,u as se,W as ae,t as re}from"./safeRenderer-BXovBmrZ.js";import{D as ne}from"./DemoComplianceBar-DbperBFB.js";import{A as oe,W as ie,S as le}from"./wind-Cwy5fEpW.js";import{Z as de}from"./zap-C4Lpq6st.js";import{C as ce}from"./cpu-0naT5vAZ.js";/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const me=[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]],ue=z("activity",me);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xe=[["path",{d:"M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2",key:"1sdynx"}],["path",{d:"M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1",key:"1gkd3k"}],["path",{d:"m11 7-3 5h4l-3 5",key:"b4a64w"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13",key:"4dh1rd"}]],O=z("battery-charging",xe),pe=`
  attribute float aStrandSeed;
  attribute float aAlong;
  attribute float aBand;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uReduced;

  varying float vAlong;
  varying float vEnergy;
  varying float vAlpha;

  vec3 sampleFibre(float t, float seed, float band, float s, float tm) {
    float r1 = fract(sin(seed * 91.345) * 47453.5453);
    float r2 = fract(sin(seed * 17.813 + 3.1) * 19384.231);
    float r3 = fract(sin(seed * 43.119 + 7.7) * 31942.811);

    // Beat blending weights across scroll story (0 -> 1)
    float wFan = 1.0 - smoothstep(0.18, 0.34, s);
    float wBrush = smoothstep(0.16, 0.30, s) * (1.0 - smoothstep(0.45, 0.60, s));
    float wHourglass = smoothstep(0.44, 0.58, s) * (1.0 - smoothstep(0.72, 0.84, s));
    float wIris = smoothstep(0.72, 0.86, s);

    float waveAmt = uReduced > 0.5 ? 0.0 : sin(t * 7.5 + seed * 14.0 - tm * 1.45) * (0.04 + 0.08 * t);

    // 1. Hero Fan emerging from right horizon with ragged particle wall
    float fanAngle = (band - 0.5) * 2.15 + (r1 - 0.5) * 0.25;
    float fanRadius = t * (3.9 + r2 * 0.85);
    vec3 pFan = vec3(
      2.65 - fanRadius * cos(fanAngle * 0.42),
      sin(fanAngle) * fanRadius * 0.58 + waveAmt + (r3 - 0.5) * 0.14 - 0.35 * t * t,
      (r2 - 0.5) * 1.6 - t * 0.55
    );

    // 2. Dual Transmission Brush & Routing Arcs
    float brushSplit = band > 0.5 ? 1.0 : -1.0;
    float stem = smoothstep(0.18, 0.55, t);
    vec3 pBrush = vec3(
      2.3 - t * 5.2,
      brushSplit * stem * (0.35 + abs(band - 0.5) * 2.6) + sin(t * 5.0 - tm * 1.6 + seed * 8.0) * 0.18 * stem,
      cos(seed * 12.0 + t * 4.0) * 0.75 * stem
    );

    // 3. Woven Hourglass Reactor
    float hgTwist = (t - 0.5) * (2.2 + 1.4 * smoothstep(0.48, 0.68, s));
    float hgAngle = band * 6.283185 + hgTwist;
    float hgRad = 0.14 + 1.15 * pow(abs(t - 0.5) * 2.0, 1.55) + r1 * 0.08;
    vec3 pHourglass = vec3(
      cos(hgAngle) * hgRad,
      (t - 0.5) * 3.1,
      sin(hgAngle) * hgRad
    );

    // 4. Braided Tube -> Radial Iris Reveal behind Dashboard
    float irisAngle = band * 6.283185 + r2 * 0.4;
    float irisExpand = mix(0.18, 2.25, smoothstep(0.76, 0.94, s));
    float radialR = mix(0.22, irisExpand * (0.75 + 0.45 * r1), t);
    vec3 pIris = vec3(
      cos(irisAngle) * radialR,
      sin(irisAngle) * radialR * 0.78 + 0.35 * smoothstep(0.84, 1.0, s),
      -0.4 - t * 0.8 + sin(irisAngle * 3.0 + tm) * 0.08
    );

    vec3 pos = pFan * wFan + pBrush * wBrush + pHourglass * wHourglass + pIris * wIris;
    pos.xy += uMouse * (0.14 * (0.4 + r1));
    return pos;
  }

  void main() {
    vAlong = aAlong;
    vEnergy = 0.55 + 0.45 * fract(aStrandSeed * 31.7);
    vec3 pos = sampleFibre(aAlong, aStrandSeed, aBand, uScroll, uTime);

    // Ragged wall dimming left of the hero curtain
    float wallFade = 1.0;
    if (uScroll < 0.28) {
      float wallX = -0.35 + 0.25 * fract(aStrandSeed * 19.3);
      wallFade = mix(0.28, 1.0, smoothstep(wallX - 0.25, wallX + 0.35, pos.x));
    }
    float edgeFade = smoothstep(0.0, 0.08, aAlong) * (1.0 - smoothstep(0.86, 1.0, aAlong));
    float dashDim = 1.0 - 0.35 * smoothstep(0.86, 1.0, uScroll);
    vAlpha = edgeFade * wallFade * dashDim * (0.42 + 0.58 * vEnergy);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,he=`
  varying float vAlong;
  varying float vEnergy;
  varying float vAlpha;

  uniform float uTime;

  void main() {
    vec3 deepGold = vec3(0.647, 0.431, 0.212);
    vec3 bodyGold = vec3(0.906, 0.741, 0.392);
    vec3 coreWhite = vec3(0.969, 0.902, 0.769);

    float pulse = 0.75 + 0.25 * sin(vAlong * 18.0 - uTime * 2.4 + vEnergy * 6.0);
    vec3 col = mix(deepGold, bodyGold, smoothstep(0.0, 0.55, vAlong));
    col = mix(col, coreWhite, pow(pulse * vEnergy, 2.2) * 0.65);

    gl_FragColor = vec4(col * 1.15, vAlpha * 0.62);
  }
`,fe=({smoothProgress:N,reducedMotion:i})=>{const S=h.useRef(null),f=h.useRef(N),c=h.useRef(i);return f.current=N,c.current=i,h.useEffect(()=>{const s=S.current;if(!s)return;const d=V(s,{clearColor:919812,fallbackVariant:"lumina"});if(!d)return Z(s,"lumina");const b=new K,r=new q(34,s.clientWidth/Math.max(1,s.clientHeight),.1,40);r.position.set(0,0,5.4);const l=240,o=48,g=new Float32Array(l*o*3),m=new Float32Array(l*o),A=new Float32Array(l*o),a=new Float32Array(l*o),v=[];for(let t=0;t<l;t++){const n=(t+.5)/l,p=t%12/11+t*.6180339%1*.06,C=t*o;for(let w=0;w<o;w++){const j=C+w;m[j]=n,A[j]=w/(o-1),a[j]=p%1,w<o-1&&v.push(j,j+1)}}const u=new I;u.setAttribute("position",new y(g,3)),u.setAttribute("aStrandSeed",new y(m,1)),u.setAttribute("aAlong",new y(A,1)),u.setAttribute("aBand",new y(a,1)),u.setIndex(v);const x={uTime:{value:0},uScroll:{value:0},uMouse:{value:new P(0,0)},uReduced:{value:c.current?1:0}},L=new Y({vertexShader:pe,fragmentShader:he,uniforms:x,transparent:!0,depthWrite:!1,blending:_}),$=new U(u,L);b.add($);const W=220,M=new Float32Array(W*3);for(let t=0;t<W;t++){const n=t*2.39996%(Math.PI*2),p=.6+t*.618%1*2.6;M[t*3]=Math.cos(n)*p,M[t*3+1]=Math.sin(n)*p*.62,M[t*3+2]=(t*.37%1-.5)*2.2}const k=new I;k.setAttribute("position",new y(M,3));const F=new J({color:16246468,size:.036,transparent:!0,opacity:.72,blending:_,depthWrite:!1}),R=new Q(k,F);b.add(R);const T=new P(0,0),B=t=>{T.set((t.clientX/window.innerWidth-.5)*2,-(t.clientY/window.innerHeight-.5)*2)};window.addEventListener("pointermove",B,{passive:!0});const H=()=>{if(!s)return;const t=s.clientWidth,n=Math.max(1,s.clientHeight);r.aspect=t/n,r.updateProjectionMatrix(),d.setSize(t,n)};window.addEventListener("resize",H);let E=0;const X=new te,D=()=>{const t=X.getElapsedTime(),n=f.current;x.uTime.value=t,x.uScroll.value=n,x.uReduced.value=c.current?1:0,x.uMouse.value.lerp(T,.06);const p=5.4-Math.sin(n*Math.PI)*1.15-n*.35,C=(n-.5)*.25;r.position.set(x.uMouse.value.x*.16,C+x.uMouse.value.y*.12,p),r.lookAt(0,0,0),R.rotation.z=c.current?0:t*.04+n*1.4,R.rotation.y=n*.8,d.render(b,r),E=requestAnimationFrame(D)};return E=requestAnimationFrame(D),()=>{cancelAnimationFrame(E),window.removeEventListener("pointermove",B),window.removeEventListener("resize",H),u.dispose(),L.dispose(),k.dispose(),F.dispose(),d.dispose(),ee(s),d.domElement.parentNode===s&&s.removeChild(d.domElement)}},[]),e.jsx("div",{ref:S,"aria-hidden":"true",className:"fixed inset-0 z-0 pointer-events-none bg-[#0e0904]"})},G=[{id:"nordic",label:"Nordic Wind",output:"19,270 MWh",stored:"284 MWh",peak:"1,140 MW",credits:"12.45K",bars:[86,58,36,24,14]},{id:"mojave",label:"Mojave Solar",output:"24,810 MWh",stored:"412 MWh",peak:"1,580 MW",credits:"16.80K",bars:[92,74,52,31,18]},{id:"tidal",label:"Celtic Hydro",output:"14,620 MWh",stored:"198 MWh",peak:"890 MW",credits:"9.10K",bars:[78,64,49,28,12]}],be=()=>{const{progress:N,smoothProgress:i,reducedMotion:S,isAutoTour:f,toggleAutoTour:c,scrollToProgress:s}=se(24e3),[d,b]=h.useState("nordic"),r=G.find(a=>a.id===d)??G[0],l=Math.max(0,1-i/.16),o=Math.max(0,Math.min(1,(i-.18)/.08))*Math.max(0,1-(i-.42)/.08),g=Math.max(0,Math.min(1,(i-.48)/.08))*Math.max(0,1-(i-.72)/.08),m=Math.max(0,Math.min(1,(i-.76)/.18)),A=(1-m)*44;return e.jsxs("div",{style:{fontFamily:"'Space Grotesk', 'Inter', system-ui, sans-serif"},className:"relative bg-[#0e0904] text-[#f5f4f7] selection:bg-[#e7bd64] selection:text-[#0e0904]",children:[e.jsx(ae,{fallbackTitle:"Lumina Grid WebGL2 Stage",children:e.jsx(fe,{smoothProgress:i,reducedMotion:S})}),e.jsx("div",{className:"h-[540vh]","aria-hidden":"true"}),e.jsxs("div",{className:"fixed inset-0 z-10 pointer-events-none",children:[e.jsxs("header",{className:"pointer-events-auto flex items-center justify-between px-6 md:px-14 h-20 border-b border-white/5 bg-[#0e0904]/35 backdrop-blur-md",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsxs("svg",{width:"24",height:"20",viewBox:"0 0 24 20",fill:"none","aria-hidden":"true",children:[e.jsx("defs",{children:e.jsxs("linearGradient",{id:"luminaGold",x1:"0",y1:"0",x2:"24",y2:"20",children:[e.jsx("stop",{offset:"0%",stopColor:"#f4d898"}),e.jsx("stop",{offset:"100%",stopColor:"#c8913f"})]})}),e.jsx("path",{d:"M4 18L10 2H14L8 18H4Z",fill:"url(#luminaGold)"}),e.jsx("path",{d:"M11 18L17 2H21L15 18H11Z",fill:"url(#luminaGold)",opacity:"0.7"})]}),e.jsxs("span",{className:"font-semibold tracking-tight text-lg",children:["Lumina Grid ",e.jsx("span",{className:"text-xs font-normal text-[#e7bd64]/80 ml-1",children:"by SD"})]})]}),e.jsxs("nav",{"aria-label":"Story Sections",className:"hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-[0.12em] text-[#f5f4f7]/75",children:[e.jsx("button",{type:"button",onClick:()=>s(0),className:"hover:text-[#e7bd64] transition-colors cursor-pointer",children:"Overview"}),e.jsx("button",{type:"button",onClick:()=>s(.3),className:"hover:text-[#e7bd64] transition-colors cursor-pointer",children:"Routing"}),e.jsx("button",{type:"button",onClick:()=>s(.6),className:"hover:text-[#e7bd64] transition-colors cursor-pointer",children:"Reactor"}),e.jsx("button",{type:"button",onClick:()=>s(.95),className:"hover:text-[#e7bd64] transition-colors cursor-pointer",children:"Console"})]}),e.jsx("button",{type:"button",onClick:()=>s(.96),className:"rounded-full bg-[#282420]/90 border border-[#e7bd64]/35 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#f7e6c4] hover:bg-[#e7bd64] hover:text-[#0e0904] transition-colors cursor-pointer",children:"Live Console"})]}),e.jsxs("section",{"aria-label":"Hero Overview",style:{opacity:l,transform:`translate3d(0, ${(1-l)*-60}px, 0)`,pointerEvents:l>.25?"auto":"none"},className:"absolute left-6 right-6 md:left-14 md:right-auto md:max-w-xl top-1/2 -translate-y-1/2 transition-opacity duration-150",children:[e.jsxs("div",{className:"inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.24em] text-[#e7bd64] font-medium mb-5",children:[e.jsx("span",{className:"w-3.5 h-3.5 rounded-full border-2 border-[#e7bd64]","aria-hidden":"true"}),e.jsx("span",{children:"Grid Intelligence · Concept Demo"})]}),e.jsxs("h1",{className:"text-4xl sm:text-6xl font-normal tracking-[-0.025em] leading-[1.06] text-[#f5f4f7] mb-5",children:["Next-Generation ",e.jsx("br",{}),e.jsx("span",{className:"text-[#f7e6c4]",children:"Energy Networks"})]}),e.jsx("p",{className:"text-base sm:text-lg text-[#f5f4f7]/70 leading-relaxed mb-8 max-w-md",children:"Scroll to weave 240 live WebGL2 light fibres through storage orchestration, load-balancing matrices, and clean power routing in real time."}),e.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[e.jsxs("button",{type:"button",onClick:()=>s(.32),className:"inline-flex items-center gap-2.5 rounded-full bg-[#f5f4f7] text-[#0e0904] pl-5 pr-3 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-[#f7e6c4] transition-colors cursor-pointer",children:[e.jsx("span",{children:"Explore Matrix"}),e.jsx("span",{className:"w-6 h-6 rounded-full bg-gradient-to-br from-[#f7e6c4] to-[#c8913f] flex items-center justify-center",children:e.jsx(oe,{className:"w-3.5 h-3.5 text-[#0e0904]","aria-hidden":"true"})})]}),e.jsx("button",{type:"button",onClick:c,className:"rounded-full bg-[#282420]/80 border border-white/15 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#f5f4f7] hover:border-[#e7bd64]/60 transition-colors cursor-pointer",children:f?"Pause Scroll Film":"Play Scroll Story"})]})]}),e.jsxs("section",{"aria-label":"Platform Architecture",style:{opacity:o,transform:`translate3d(0, ${(1-o)*35}px, 0)`,pointerEvents:o>.35?"auto":"none"},className:"absolute left-6 right-6 md:left-14 md:max-w-lg bottom-28 md:bottom-auto md:top-1/2 md:-translate-y-1/2",children:[e.jsxs("div",{className:"inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.24em] text-[#e7bd64] font-medium mb-4",children:[e.jsx("span",{className:"w-3.5 h-3.5 rounded-full border-2 border-[#e7bd64]","aria-hidden":"true"}),e.jsx("span",{children:"Dynamic Load Mesh"})]}),e.jsxs("h2",{className:"text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.1] mb-4",children:["One Platform. ",e.jsx("br",{}),"Endless Clean Dispatch."]}),e.jsx("p",{className:"text-sm sm:text-base text-[#f5f4f7]/70 leading-relaxed",children:"Sub-second routing splits surplus generation across regional transmission corridors before curtailment occurs."})]}),e.jsxs("section",{"aria-label":"Hourglass Synthesis",style:{opacity:g,transform:`translate3d(-50%, ${(1-g)*30}px, 0)`,pointerEvents:g>.35?"auto":"none"},className:"absolute left-1/2 bottom-24 w-[90%] max-w-2xl text-center",children:[e.jsxs("div",{className:"inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.24em] text-[#e7bd64] font-medium mb-3",children:[e.jsx("span",{className:"w-3.5 h-3.5 rounded-full border-2 border-[#e7bd64]","aria-hidden":"true"}),e.jsx("span",{children:"Synchronous Storage"})]}),e.jsx("h2",{className:"text-3xl sm:text-4xl font-normal tracking-[-0.02em]",children:"The Future of Grid Stability Starts Here"})]}),e.jsxs("section",{"aria-label":"Simulated Energy Command Console",style:{opacity:m,transform:`translate3d(-50%, ${(1-m)*140}px, 0) perspective(1400px) rotateX(${A}deg)`,pointerEvents:m>.55?"auto":"none"},className:"absolute left-1/2 top-24 bottom-20 w-[94%] max-w-5xl rounded-2xl border border-[#e7bd64]/25 bg-[#151210]/90 backdrop-blur-xl shadow-2xl p-4 sm:p-7 overflow-y-auto origin-top",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[11px] uppercase tracking-[0.22em] text-[#e7bd64] font-semibold",children:"Grid Command Surface · Synthetic Demo Data"}),e.jsxs("h2",{className:"text-xl sm:text-2xl font-medium mt-1",children:[r.label," Sector Telemetry"]})]}),e.jsx("div",{className:"flex flex-wrap gap-2",role:"group","aria-label":"Select regional simulation",children:G.map(a=>e.jsx("button",{type:"button",onClick:()=>b(a.id),className:`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${a.id===r.id?"bg-gradient-to-r from-[#f7e6c4] to-[#c8913f] text-[#0e0904] font-semibold":"bg-white/5 text-neutral-300 hover:bg-white/10"}`,children:a.label},a.id))})]}),e.jsx("div",{className:"grid grid-cols-2 lg:grid-cols-4 gap-3 my-5",children:[{label:"Total Output",val:r.output,icon:de},{label:"Battery Reserve",val:r.stored,icon:O},{label:"Peak Load",val:r.peak,icon:ue},{label:"Carbon Offset",val:r.credits,icon:ce}].map(a=>e.jsxs("div",{className:"rounded-xl border border-white/10 bg-black/35 p-4",children:[e.jsxs("div",{className:"flex items-center justify-between text-xs text-neutral-400 mb-2",children:[e.jsx("span",{children:a.label}),e.jsx(a.icon,{className:"w-4 h-4 text-[#e7bd64]","aria-hidden":"true"})]}),e.jsx("p",{className:"text-lg sm:text-xl font-semibold text-[#f7e6c4] tabular-nums",children:a.val})]},a.label))}),e.jsxs("div",{className:"grid md:grid-cols-3 gap-4",children:[e.jsxs("div",{className:"md:col-span-2 rounded-xl border border-white/10 bg-black/35 p-5",children:[e.jsxs("div",{className:"flex items-center justify-between mb-4",children:[e.jsx("h3",{className:"text-sm font-medium text-neutral-200",children:"5-Day Dispatch Curve (Simulated)"}),e.jsx("span",{className:"text-xs text-[#e7bd64] rounded-full bg-[#e7bd64]/15 px-2.5 py-0.5",children:"Live Demo"})]}),e.jsx("div",{className:"grid grid-cols-5 items-end gap-3 h-36 pt-4",children:r.bars.map((a,v)=>e.jsxs("div",{className:"flex flex-col items-center gap-2 h-full justify-end",children:[e.jsx("div",{style:{height:`${a}%`},className:"w-full max-w-[44px] rounded-t-lg bg-gradient-to-b from-[#f7e6c4] via-[#e7bd64] to-[#a56e36] transition-all duration-500 shadow-[0_0_24px_rgba(231,189,100,0.28)]"}),e.jsxs("span",{className:"text-[11px] text-neutral-400",children:["D",v+1]})]},v))})]}),e.jsxs("div",{className:"rounded-xl border border-white/10 bg-black/35 p-5 flex flex-col justify-between gap-3",children:[e.jsx("h3",{className:"text-sm font-medium text-neutral-200",children:"Active Concept Nodes"}),e.jsxs("div",{className:"space-y-2.5 text-xs",children:[e.jsxs("div",{className:"flex items-center justify-between p-2.5 rounded-lg bg-white/5",children:[e.jsxs("span",{className:"inline-flex items-center gap-2",children:[e.jsx(ie,{className:"w-3.5 h-3.5 text-[#e7bd64]","aria-hidden":"true"})," Offshore Array"]}),e.jsx("span",{className:"text-[#f7e6c4]",children:"12.5 MW"})]}),e.jsxs("div",{className:"flex items-center justify-between p-2.5 rounded-lg bg-white/5",children:[e.jsxs("span",{className:"inline-flex items-center gap-2",children:[e.jsx(le,{className:"w-3.5 h-3.5 text-[#e7bd64]","aria-hidden":"true"})," Solar Concentrator"]}),e.jsx("span",{className:"text-[#f7e6c4]",children:"24.0 MW"})]}),e.jsxs("div",{className:"flex items-center justify-between p-2.5 rounded-lg bg-white/5",children:[e.jsxs("span",{className:"inline-flex items-center gap-2",children:[e.jsx(O,{className:"w-3.5 h-3.5 text-[#e7bd64]","aria-hidden":"true"})," Solid-State Bank"]}),e.jsx("span",{className:"text-[#f7e6c4]",children:"40.0 MWh"})]})]}),e.jsx("p",{className:"text-[11px] text-neutral-500",children:"Illustrative concept simulation — Crafted by SD."})]})]})]})]}),e.jsx(ne,{siteName:"Lumina Grid",niche:"Clean Energy WebGL2 SaaS",progress:N,isAutoTour:f,onToggleAutoTour:c})]})};re.createRoot(document.getElementById("root")).render(e.jsx(h.StrictMode,{children:e.jsx(be,{})}));
