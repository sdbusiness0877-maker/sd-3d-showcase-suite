import{c as me,r as M,j as e,a as je,m as Ee,S as Ne,P as Ce,b as Ae,H as Re,D as Pe,d as ve,C as ge,e as Te,f as Le,g as De,M as le,G as Ie,O as he,h as ze,i as Fe,I as _e,k as ye,l as Be,n as Oe,o as Ge,V as Ve,p as He,q as be,u as We,W as Ue,s as Xe,t as qe}from"./safeRenderer-BXovBmrZ.js";import{S as $e,B as Ye}from"./BlurText-CqSyYx_4.js";import{S as de}from"./SpotlightCard-CePcPG4S.js";import{D as Ke}from"./DemoComplianceBar-DbperBFB.js";import{R as Ze}from"./RoomEnvironment-Dk2GfCbg.js";import{C as Qe}from"./cpu-0naT5vAZ.js";/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Je=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]],et=me("circle-check",Je);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tt=[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",key:"1s6t7t"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor",key:"w0ekpg"}]],ot=me("key-round",tt);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rt=[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]],st=me("lock",rt);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const at=[["rect",{x:"16",y:"16",width:"6",height:"6",rx:"1",key:"4q2zg0"}],["rect",{x:"2",y:"16",width:"6",height:"6",rx:"1",key:"8cvhb9"}],["rect",{x:"9",y:"2",width:"6",height:"6",rx:"1",key:"1egb70"}],["path",{d:"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3",key:"1jsf9p"}],["path",{d:"M12 12V8",key:"2874zd"}]],nt=me("network",at),xe=5,Me=3,it=2.4,ct=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,lt=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uStops[${xe}];
uniform int uStopCount;
uniform float uAmplitude;
uniform float uBlend;
uniform float uHeight;
uniform float uScale;
uniform float uGlow;
uniform float uBrightness;
uniform int uLayers;
uniform float uFlip;
uniform vec3 uPointer;
uniform float uReveal;
uniform float uOpacity;
uniform float uLightMode;
out vec4 outColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float smootherstep(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 oklabToLinear(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * float(uStopCount - 1);
  int i = int(min(floor(x), float(uStopCount - 2)));
  float f = x - float(i);
  f = f * f * (3.0 - 2.0 * f);
  vec3 lch = mix(uStops[i], uStops[i + 1], f);
  lch.x = mix(lch.x, min(lch.x, 0.7), uLightMode);
  return toSrgb(oklabToLinear(vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z))));
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float y = 1.0 - frag.y / uResolution.y;
  y = mix(y, 1.0 - y, uFlip);
  float u = frag.x / uResolution.x;
  float X = (frag.x - uResolution.x * 0.5) / uResolution.y;
  float t = uTime;
  float reach = uPointer.z * exp(-pow((X - uPointer.x) / 0.38, 2.0));

  vec3 glow = vec3(0.0);
  float cover = 0.0;
  for (int k = 0; k < ${Me}; k++) {
    if (k >= uLayers) break;
    float layer = float(k);
    float seed = layer * 13.7;
    float pace = t * (1.0 - layer * 0.18);
    float warp = snoise(vec2(X * 0.45 * uScale + pace * 0.02 + seed, pace * 0.05 + seed));
    float wave = snoise(vec2(X * 0.75 * uScale + warp * 0.35 - pace * 0.03 + seed, pace * 0.07 - seed)) * 0.72
      + snoise(vec2(X * 1.6 * uScale + warp * 0.5 + pace * 0.04 - seed, pace * 0.1 + seed * 0.5)) * 0.28;
    float hem = uHeight + layer * 0.07 + wave * 0.15 * uAmplitude;
    hem += reach * 0.08 * (layer < 0.5 ? 1.0 : 0.4);
    hem = mix(-0.25, hem, uReveal);

    float soft = (0.04 + uBlend * 0.16) * (1.0 + layer * 0.9);
    float rise = hem - y;
    float low = -soft - uGlow * 0.14;
    float high = 0.26 + soft * 0.6;
    float body = pow(smootherstep(low, high, rise), 1.5 + uGlow * 0.6);
    float lobes = 0.86 + 0.14 * snoise(vec2(X * 0.9 * uScale - pace * 0.025 + seed, y * 0.3 + pace * 0.04));
    float alpha = body * lobes * (layer < 0.5 ? 1.0 : 0.32 / layer);
    alpha = clamp(alpha * (1.0 + reach * 0.25 * smootherstep(0.9, 0.0, abs(y - hem))), 0.0, 1.0);

    vec3 tint = ramp(u + 0.05 * sin(pace * 0.08 + layer * 2.3) + layer * 0.1 + max(rise, 0.0) * 0.05);
    glow = 1.0 - (1.0 - glow) * (1.0 - tint * alpha);
    cover = 1.0 - (1.0 - cover) * (1.0 - alpha);
  }

  float fade = smootherstep(0.0, 0.7, uReveal) * uOpacity;
  float strength = clamp(uBrightness, 0.0, 2.0);
  glow *= fade * min(strength, 1.0);
  cover *= fade * min(strength, 1.0);
  glow = 1.0 - pow(1.0 - glow, vec3(max(strength, 1.0)));
  float dither = (hash(frag) - 0.5) / 255.0;

  if (uLightMode > 0.5) {
    vec3 tint = cover > 0.0001 ? glow / cover : vec3(0.0);
    cover *= smootherstep(0.0, 0.25, cover);
    float alpha = cover * 0.7;
    outColor = vec4(tint * alpha + dither, clamp(alpha + dither, 0.0, 1.0));
    return;
  }
  outColor = vec4(glow + dither, clamp(cover + dither, 0.0, 1.0));
}`,re=(t,n,x)=>Math.min(x,Math.max(n,t)),dt=t=>{const[n,x,s]=t.map(u=>u<=.04045?u/12.92:Math.pow((u+.055)/1.055,2.4)),h=Math.cbrt(.4122214708*n+.5363325363*x+.0514459929*s),c=Math.cbrt(.2119034982*n+.6806995451*x+.1073969566*s),m=Math.cbrt(.0883024619*n+.2817188376*x+.6299787005*s),a=[.2104542553*h+.793617785*c-.0040720468*m,1.9779984951*h-2.428592205*c+.4505937099*m,.0259040371*h+.7827717662*c-.808675766*m];return[a[0],Math.hypot(a[1],a[2]),Math.atan2(a[2],a[1])]},mt=t=>{const n=t.findIndex(h=>h[1]>.02);let s=n===-1?0:t[n][2];return t.map(h=>{let c=h[1]>.02?h[2]:s;for(;c-s>Math.PI;)c-=Math.PI*2;for(;c-s<-Math.PI;)c+=Math.PI*2;return s=c,[h[0],h[1],c]})},we=(t,n,x)=>{const s=t.createShader(n);return s?(t.shaderSource(s,x),t.compileShader(s),t.getShaderParameter(s,t.COMPILE_STATUS)?s:(t.deleteShader(s),null)):null},ut=t=>{const n=we(t,t.VERTEX_SHADER,ct),x=we(t,t.FRAGMENT_SHADER,lt),s=t.createProgram();if(!n||!x||!s)return null;if(t.attachShader(s,n),t.attachShader(s,x),t.bindAttribLocation(s,0,"aPosition"),t.linkProgram(s),t.deleteShader(n),t.deleteShader(x),!t.getProgramParameter(s,t.LINK_STATUS))return t.deleteProgram(s),null;const h={},c=t.getProgramParameter(s,t.ACTIVE_UNIFORMS);for(let m=0;m<c;m++){const a=t.getActiveUniform(s,m);a&&(h[a.name.replace("[0]","")]=t.getUniformLocation(s,a.name))}return{program:s,uniforms:h}},ht=({colorStops:t=["#5227FF","#7cff67","#5227FF"],amplitude:n=1,blend:x=.5,speed:s=1,time:h,height:c=.45,scale:m=1,glow:a=.6,brightness:u=1,layers:b=1,direction:z="top",mouseInteraction:F=!0,intro:w=!0,opacity:V=1,lightMode:se=!1,paused:ue=!1,dpr:ae,className:Z="",style:ne})=>{const H=M.useRef(null),Q=M.useRef(null),_=M.useRef(null),A=(Array.isArray(t)?t:[]).filter(Boolean).map(String).slice(0,xe),R={stops:A.length>=2?A:A.length===1?[A[0],A[0]]:["#5227FF","#7cff67"],amplitude:Math.max(0,n),blend:re(x,0,1),speed:s,time:h,height:re(c,0,1),scale:Math.max(.1,m),glow:Math.max(0,a),brightness:Math.max(0,u),layers:re(Math.round(b),1,Me),flip:z==="bottom"?1:0,mouseInteraction:F,intro:w,opacity:re(V,0,1),lightMode:se,paused:ue,dpr:ae},S=M.useRef(R);return S.current=R,M.useEffect(()=>{var fe;const k=H.current,y=Q.current,o=y==null?void 0:y.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!k||!y||!o)return;const P=ut(o);if(!P)return;const p=P.uniforms,J=o.createBuffer(),W=o.createVertexArray();o.bindVertexArray(W),o.bindBuffer(o.ARRAY_BUFFER,J),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,2,o.FLOAT,!1,0,0);const E=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),T=((fe=window.matchMedia)==null?void 0:fe.call(window,"(prefers-reduced-motion: reduce)").matches)??!1,ee=new Map,te=r=>{const d=ee.get(r);if(d)return d;let g=[1,1,1];if(E){E.clearRect(0,0,1,1),E.fillStyle="#ffffff",E.fillStyle=r,E.fillRect(0,0,1,1);const[C,oe,ce]=E.getImageData(0,0,1,1).data;g=[C/255,oe/255,ce/255]}return ee.set(r,g),g},Y=new Float32Array(xe*3),B={width:1,height:1},l={x:0,y:0,inside:!1},i={clock:0,px:0,py:.5,reach:0,reveal:S.current.intro&&!T?0:1};let L=0,D=0,K=!0;const O=()=>{const r=S.current;mt(r.stops.map(g=>dt(te(g)))).forEach((g,C)=>Y.set(g,C*3));const d=i.reveal;o.viewport(0,0,y.width,y.height),o.useProgram(P.program),o.bindVertexArray(W),o.uniform2f(p.uResolution,y.width,y.height),o.uniform1f(p.uTime,r.time!==void 0?r.time*r.speed*.1:i.clock),o.uniform3fv(p.uStops,Y),o.uniform1i(p.uStopCount,r.stops.length),o.uniform1f(p.uAmplitude,r.amplitude),o.uniform1f(p.uBlend,r.blend),o.uniform1f(p.uHeight,r.height),o.uniform1f(p.uScale,r.scale),o.uniform1f(p.uGlow,r.glow),o.uniform1f(p.uBrightness,r.brightness),o.uniform1i(p.uLayers,r.layers),o.uniform1f(p.uFlip,r.flip),o.uniform3f(p.uPointer,i.px,i.py,i.reach),o.uniform1f(p.uReveal,1-Math.pow(1-d,3)),o.uniform1f(p.uOpacity,r.opacity),o.uniform1f(p.uLightMode,r.lightMode?1:0),o.drawArrays(o.TRIANGLES,0,3)},N=r=>{if(L=0,!K||document.hidden)return;const d=S.current,g=D?re((r-D)/1e3,5e-4,.05):1/60;if(D=r,d.paused){i.reveal=1,O(),D=0;return}const C=T?0:1;i.clock+=g*d.speed*C;const oe=d.mouseInteraction&&l.inside&&!T,ce=1-Math.exp(-g/.6);if(oe){const Se=(l.x-B.width/2)/B.height,ke=d.flip?1-l.y/B.height:l.y/B.height;i.px+=(Se-i.px)*ce,i.py+=(ke-i.py)*ce}i.reach+=((oe?1:0)-i.reach)*(1-Math.exp(-g/(oe?.9:1.4))),!d.intro||T?i.reveal=1:i.reveal<1&&(i.reveal=Math.min(1,i.reveal+g/it)),O(),L=requestAnimationFrame(N)},I=()=>{!L&&K&&!document.hidden&&(L=requestAnimationFrame(N))},U=()=>{const r=S.current,d=Math.max(1,k.clientWidth),g=Math.max(1,k.clientHeight),C=Math.min(r.dpr||window.devicePixelRatio||1,2);B.width=d,B.height=g,y.width=Math.max(1,Math.round(d*C)),y.height=Math.max(1,Math.round(g*C)),O(),I()},X=r=>{const d=k.getBoundingClientRect();l.x=r.clientX-d.left,l.y=r.clientY-d.top;const g=l.inside;if(l.inside=l.x>=0&&l.y>=0&&l.x<=d.width&&l.y<=d.height,l.inside&&!g){const C=S.current;i.px=(l.x-d.width/2)/Math.max(1,d.height),i.py=C.flip?1-l.y/Math.max(1,d.height):l.y/Math.max(1,d.height)}S.current.paused||I()},f=r=>{r.pointerType!=="mouse"&&(l.inside=!1)},v=()=>{l.inside=!1},ie=()=>{D=0,I()},j=new ResizeObserver(U);j.observe(k);const G=new IntersectionObserver(r=>{K=r.some(d=>d.isIntersecting),K&&(D=0,I())});G.observe(k),window.addEventListener("pointermove",X,{passive:!0}),window.addEventListener("pointerdown",X,{passive:!0}),window.addEventListener("pointerup",f,{passive:!0}),window.addEventListener("pointercancel",f,{passive:!0}),document.documentElement.addEventListener("pointerleave",v),document.addEventListener("visibilitychange",ie),U();let q=S.current.dpr;return _.current=()=>{const r=S.current;if(r.dpr!==q){q=r.dpr,U();return}L||O(),I()},()=>{var r;cancelAnimationFrame(L),_.current=null,j.disconnect(),G.disconnect(),window.removeEventListener("pointermove",X),window.removeEventListener("pointerdown",X),window.removeEventListener("pointerup",f),window.removeEventListener("pointercancel",f),document.documentElement.removeEventListener("pointerleave",v),document.removeEventListener("visibilitychange",ie),o.deleteProgram(P.program),o.deleteBuffer(J),o.deleteVertexArray(W),y.isConnected||(r=o.getExtension("WEBGL_lose_context"))==null||r.loseContext()}},[]),M.useEffect(()=>{var k;(k=_.current)==null||k.call(_)}),e.jsx("div",{ref:H,className:["relative h-full w-full overflow-hidden",Z].filter(Boolean).join(" "),style:ne,children:e.jsx("canvas",{ref:Q,className:"absolute inset-0 block h-full w-full","aria-hidden":"true"})})},$={enclave:8096990,mesh:3462041,pqc:10980346},pt=`
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalDir;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float waveA = sin(pos.x * 0.42 + uTime * 0.72 + uProgress * 2.5) * 0.42;
    float waveB = cos(pos.y * 0.36 - uTime * 0.55) * 0.34;
    float ripple = sin(length(pos.xy) * 0.55 - uTime * 0.9) * 0.18;
    float elev = waveA + waveB + ripple;
    pos.z += elev;

    float dx = cos(pos.x * 0.42 + uTime * 0.72 + uProgress * 2.5) * 0.18;
    float dy = -sin(pos.y * 0.36 - uTime * 0.55) * 0.12;
    vElevation = elev;
    vNormalDir = normalize(normalMatrix * vec3(-dx, -dy, 1.0));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,xt=`
  uniform vec3 uAccentColor;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalDir;
  void main() {
    float ridge = smoothstep(-0.25, 0.78, vElevation);
    float fres = pow(1.0 - max(0.0, abs(vNormalDir.z)), 2.2);
    float distEdge = smoothstep(0.55, 0.08, length(vUv - vec2(0.5)));

    vec3 obsidian = vec3(0.03, 0.035, 0.075);
    vec3 silkGlow = mix(obsidian, uAccentColor, ridge * 0.42 + fres * 0.48);
    float contour = smoothstep(0.03, 0.0, abs(fract(vElevation * 4.0) - 0.5));
    vec3 color = silkGlow + uAccentColor * contour * 0.16;

    gl_FragColor = vec4(color, distEdge * 0.88);
  }
`,ft=({smoothProgress:t,reducedMotion:n,defenseMode:x})=>{const s=M.useRef(null),h=M.useRef(t),c=M.useRef(n),m=M.useRef(x);return h.current=t,c.current=n,m.current=x,M.useEffect(()=>{const a=s.current;if(!a)return;const u=je(a,{clearColor:460818,toneMappingExposure:1.18,fallbackVariant:"aegis"});if(!u)return Ee(a,"aegis");const b=new Ne,z=new Ce(u),F=new Ze,w=z.fromScene(F,.04);b.environment=w.texture,F.dispose(),z.dispose();const V=new Ae(40,a.clientWidth/Math.max(1,a.clientHeight),.1,60);let se=a.clientWidth<768;const ue=new Re(15659775,724510,.65);b.add(ue);const ae=new Pe(16777215,2.2);ae.position.set(4,6,4),b.add(ae);const Z=new ve($[m.current],4.8,18);Z.position.set(-3.2,-1.2,2.8),b.add(Z);const ne=new ve(3462041,3,14);ne.position.set(2.8,2,-2.2),b.add(ne);const H={uTime:{value:0},uProgress:{value:0},uAccentColor:{value:new ge($[m.current])}},Q=new Te(24,24,80,80),_=new Le({vertexShader:pt,fragmentShader:xt,uniforms:H,transparent:!0,depthWrite:!1,side:De}),A=new le(Q,_);A.position.set(0,-1.35,-1.8),A.rotation.x=-Math.PI*.38,b.add(A);const R=new Ie;b.add(R);const S=new he(1.18,0),k=new ze({color:15659775,transmission:.78,ior:1.48,thickness:1.25,roughness:.06,metalness:.04,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.35}),y=new le(S,k);y.scale.set(.95,1.24,.95),R.add(y);const o=new he(.58,0),P=new Fe({color:$[m.current],emissive:$[m.current],emissiveIntensity:.85,roughness:.2,metalness:.72}),p=new le(o,P);p.scale.set(.9,1.18,.9),R.add(p);const J=new _e(1.42,0),W=new ye({color:$[m.current],wireframe:!0,transparent:!0,opacity:.24}),E=new le(J,W);R.add(E);const T=36,ee=new he(.032,0),te=new ye({color:13095678,transparent:!0,opacity:.75}),Y=new Be(ee,te,T);R.add(Y);const B=Array.from({length:T},(f,v)=>({radius:1.65+v%5*.22,speed:.3+v%4*.08,phase:v/T*Math.PI*2,tilt:(v%7-3)*.22})),l=new Oe,i=new Ve(0,0),L=f=>{i.set((f.clientX/window.innerWidth-.5)*2,-(f.clientY/window.innerHeight-.5)*2)};window.addEventListener("pointermove",L,{passive:!0});const D=()=>{a&&(se=a.clientWidth<768,V.aspect=a.clientWidth/Math.max(1,a.clientHeight),V.updateProjectionMatrix(),u.setSize(a.clientWidth,a.clientHeight))};window.addEventListener("resize",D);const K=new He;let O=0;const N=new ge($[m.current]),I=new be,U=new be,X=()=>{const f=c.current?0:K.getElapsedTime(),v=h.current;N.setHex($[m.current]),H.uTime.value=f,H.uProgress.value=v,H.uAccentColor.value.lerp(N,.08),P.color.lerp(N,.08),P.emissive.lerp(N,.08),W.color.lerp(N,.08),Z.color.lerp(N,.08),te.color.lerp(N,.08);const ie=c.current?0:Math.sin(f*1.1)*.08;R.position.y=ie,y.rotation.y=f*.22+v*3.1,y.rotation.x=Math.sin(f*.35)*.14,p.rotation.y=-f*.45-v*4.2,E.rotation.y=f*.14+v*1.8,E.scale.setScalar(1+Math.sin(Math.min(1,v*1.15)*Math.PI)*.18);for(let j=0;j<T;j++){const G=B[j],q=G.phase+f*G.speed+v*2.2;l.position.set(Math.cos(q)*G.radius,Math.sin(q*.8+G.tilt)*.95,Math.sin(q)*G.radius*.65),l.rotation.set(f*.6+j,q,0),l.scale.setScalar(.8+.3*Math.sin(f*1.8+j)),l.updateMatrix(),Y.setMatrixAt(j,l.matrix)}if(Y.instanceMatrix.needsUpdate=!0,se)I.set(i.x*.14,.35+i.y*.1,6.8-v*1.9),U.set(0,-.78,0);else{const j=v<.35?-.68*(1-v/.35):0;I.set(i.x*.2,.28+i.y*.14,5.8-v*1.85),U.set(j,0,0)}V.position.lerp(I,.12),V.lookAt(U),u.render(b,V),O=requestAnimationFrame(X)};return O=requestAnimationFrame(X),()=>{cancelAnimationFrame(O),window.removeEventListener("pointermove",L),window.removeEventListener("resize",D),w.dispose(),Q.dispose(),_.dispose(),S.dispose(),k.dispose(),o.dispose(),P.dispose(),J.dispose(),W.dispose(),ee.dispose(),te.dispose(),u.dispose(),Ge(a),u.domElement.parentNode===a&&a.removeChild(u.domElement)}},[]),e.jsx("div",{ref:s,"aria-hidden":"true",className:"fixed inset-0 z-0 pointer-events-none bg-[#070812]"})},pe=[{id:"enclave",label:"Hardware Enclave",accent:"#7b8cde",protocol:"TEE · Execution Boundary 01",headline:"Isolated Execution Keys",description:"Cryptographic identities remain sealed inside hardware-attested memory spaces rather than residing on disk or application bundles.",controls:["Short-lived signed capability tokens","Zero plaintext secrets shipped to browser bundles","Deterministic server-side authorization gates"],metricTitle:"Attested Memory Enclave",metricDetail:"Cryptographic key derivation isolated within non-exportable enclave memory regions."},{id:"mesh",label:"Mesh TLS",accent:"#34d399",protocol:"mTLS · Inspection Layer 02",headline:"Authenticated East-West Traffic",description:"Every internal workload boundary enforces mutually verified certificates with automatic fail-closed policy enforcement.",controls:["Narrow origin allowlists and strict CSP rules","Parameterized state mutations across services","Replay-window and nonce verification guards"],metricTitle:"Mutual Identity Routing",metricDetail:"Zero implicit network trust across cluster boundaries—every hop presents ephemeral identity."},{id:"pqc",label:"Post-Quantum KEM",accent:"#a78bfa",protocol:"Lattice KEM · Perimeter 03",headline:"Forward-Secret Tunneling",description:"Hybrid lattice-elliptic key encapsulation defends long-horizon archives against future decryption attacks.",controls:["Hybrid PQ/ECC session establishment","Automated short-interval key rotation","Immutable cryptographic event logs"],metricTitle:"Hybrid Key Exchange",metricDetail:"Dual classical and post-quantum handshake negotiated per transport session."}],vt=()=>{const{progress:t,smoothProgress:n,reducedMotion:x,isAutoTour:s,toggleAutoTour:h,scrollToProgress:c}=We(24e3),[m,a]=M.useState("enclave"),u=pe.find(w=>w.id===m)??pe[0],b=Math.max(0,1-n/.22),z=Math.max(0,Math.min(1,(n-.24)/.1))*Math.max(0,1-(n-.6)/.1),F=Math.max(0,Math.min(1,(n-.64)/.16));return e.jsxs("div",{style:{fontFamily:"'Inter', system-ui, sans-serif"},className:"relative bg-[#070812] text-slate-100",children:[e.jsx(ht,{colorStops:["#1e1b4b","#4338ca","#10b981"],amplitude:.75,blend:.55,speed:.45,height:.45,opacity:.35,className:"pointer-events-none fixed inset-x-0 top-0 z-0"}),e.jsx(Ue,{fallbackTitle:"Aegis Vault 3D Cryptographic Stage by SD",children:e.jsx(ft,{smoothProgress:n,reducedMotion:x,defenseMode:m})}),e.jsx("div",{className:"h-[500vh]","aria-hidden":"true"}),e.jsxs("div",{className:"fixed inset-0 z-10 pointer-events-none",children:[e.jsxs("header",{className:"pointer-events-auto flex items-center justify-between px-4 sm:px-6 md:px-14 h-16 sm:h-20 border-b border-indigo-300/10 bg-[#070812]/65 backdrop-blur-md",children:[e.jsxs("div",{className:"flex items-center gap-2.5 sm:gap-3",children:[e.jsx("span",{className:"w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center",children:e.jsx($e,{className:"w-4 h-4 text-[#7b8cde]","aria-hidden":"true"})}),e.jsxs("div",{children:[e.jsx("span",{className:"font-semibold tracking-tight text-sm sm:text-base",children:"Aegis Vault"}),e.jsx("span",{className:"ml-2 text-[10px] font-mono uppercase tracking-[0.18em] text-indigo-300/80",children:"by SD"})]})]}),e.jsxs("nav",{"aria-label":"Vault Chapters",className:"hidden md:flex items-center gap-7 text-xs font-medium text-slate-300",children:[e.jsx("button",{type:"button",onClick:()=>c(0),className:"hover:text-white cursor-pointer",children:"Perimeter"}),e.jsx("button",{type:"button",onClick:()=>c(.45),className:"hover:text-white cursor-pointer",children:"Core Refraction"}),e.jsx("button",{type:"button",onClick:()=>c(.9),className:"hover:text-white cursor-pointer",children:"Defense Matrix"})]}),e.jsx("button",{type:"button",onClick:()=>c(.92),className:"rounded-full bg-[#7b8cde] text-[#070812] px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold hover:bg-indigo-300 transition-colors cursor-pointer",children:"Inspect Layers"})]}),e.jsxs("section",{"aria-label":"Hero Statement",style:{opacity:b,transform:`translate3d(0, ${(1-b)*-36}px, 0)`,pointerEvents:b>.25?"auto":"none"},className:"absolute left-4 right-4 sm:left-6 md:left-14 md:max-w-lg bottom-20 md:bottom-auto md:top-1/2 md:-translate-y-1/2 rounded-3xl border border-indigo-200/15 bg-[#0e1124]/80 backdrop-blur-xl p-5 sm:p-8 shadow-2xl max-h-[54vh] md:max-h-none overflow-y-auto",children:[e.jsx("p",{className:"font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#7b8cde] mb-2 sm:mb-3",children:"Zero-Trust Infrastructure · Crafted by SD"}),e.jsx("div",{role:"heading","aria-level":1,className:"mb-3 sm:mb-4",children:e.jsx(Ye,{text:"Calm Defence for Modern Systems.",delay:45,animateBy:"words",direction:"top",effect:"blur",trigger:"load",className:"text-2xl sm:text-5xl font-semibold tracking-tight leading-[1.06] text-white"})}),e.jsx("p",{className:"text-xs sm:text-base text-slate-300 leading-relaxed mb-5 sm:mb-7",children:"Gliding silk-obsidian field waves surround a refractive cryptographic prism. Scroll to inspect isolation layers and switch security boundaries live."}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx("button",{type:"button",onClick:()=>c(.45),className:"rounded-full bg-white text-[#070812] px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold hover:bg-indigo-100 transition-colors cursor-pointer",children:"Inspect Core"}),e.jsx("button",{type:"button",onClick:h,className:"rounded-full border border-indigo-300/30 px-4 py-2 sm:py-2.5 text-xs font-medium text-indigo-100 hover:bg-white/10 transition-colors cursor-pointer",children:s?"Pause Tour":"Cinema Tour"})]})]}),e.jsx("section",{"aria-label":"Layered Perimeter",style:{opacity:z,transform:`translate3d(-50%, ${(1-z)*28}px, 0)`,pointerEvents:z>.35?"auto":"none"},className:"absolute left-1/2 bottom-20 w-[92%] max-w-2xl",children:e.jsxs(de,{spotlightColor:u.accent,intensity:.26,className:"rounded-2xl border border-indigo-300/20 bg-[#0d1020]/85 backdrop-blur-xl p-5 sm:p-6 text-center shadow-2xl",children:[e.jsx("p",{className:"font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400 mb-2",children:"Defense-in-Depth Architecture · by SD"}),e.jsx("h2",{className:"text-xl sm:text-3xl font-semibold text-white mb-2",children:"Three Independent Cryptographic Boundaries"}),e.jsx("p",{className:"text-xs sm:text-sm text-slate-300 max-w-xl mx-auto",children:"Switch hardware isolation, mutual TLS routing, and post-quantum key exchange below as the camera zooms into the refractive shield monolith."})]})}),e.jsxs("section",{"aria-label":"Defense Layer Inspector",style:{opacity:F,transform:`translate3d(-50%, ${(1-F)*50}px, 0)`,pointerEvents:F>.5?"auto":"none"},className:"absolute left-1/2 top-20 bottom-20 w-[94%] max-w-4xl rounded-3xl border border-indigo-200/15 bg-[#0d1022]/90 backdrop-blur-2xl p-5 sm:p-8 shadow-2xl overflow-y-auto",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10",children:[e.jsxs("div",{children:[e.jsx("p",{className:"font-mono text-[11px] uppercase tracking-[0.2em] text-[#7b8cde]",children:"Interactive Defense Matrix · Concept by SD"}),e.jsx("h2",{className:"text-lg sm:text-2xl font-semibold mt-1 text-white",children:"Security Layer Inspector"})]}),e.jsx("div",{className:"flex flex-wrap gap-2",role:"group","aria-label":"Select defense boundary",children:pe.map(w=>e.jsx("button",{type:"button",onClick:()=>a(w.id),className:`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${w.id===m?"bg-[#7b8cde] text-[#070812] font-semibold shadow-lg":"bg-white/5 text-slate-300 hover:bg-white/10"}`,children:w.label},w.id))})]}),e.jsxs("div",{className:"grid md:grid-cols-5 gap-4 sm:gap-5 mt-5",children:[e.jsxs(de,{spotlightColor:u.accent,intensity:.24,className:"md:col-span-3 rounded-2xl border border-white/10 bg-black/35 p-5 sm:p-6",children:[e.jsxs("div",{className:"inline-flex items-center gap-2 font-mono text-xs text-emerald-400 mb-2.5",children:[e.jsx(ot,{className:"w-4 h-4","aria-hidden":"true"}),e.jsx("span",{children:u.protocol})]}),e.jsx("h3",{className:"text-xl sm:text-2xl font-semibold text-white mb-2.5",children:u.headline}),e.jsx("p",{className:"text-xs sm:text-sm text-slate-300 leading-relaxed mb-4",children:u.description}),e.jsx("ul",{className:"space-y-2 text-xs sm:text-sm text-slate-200",children:u.controls.map(w=>e.jsxs("li",{className:"flex items-start gap-2",children:[e.jsx(et,{className:"w-4 h-4 text-emerald-400 shrink-0 mt-0.5","aria-hidden":"true"}),e.jsx("span",{children:w})]},w))})]}),e.jsxs("div",{className:"md:col-span-2 space-y-3.5",children:[e.jsxs(de,{spotlightColor:"#34d399",intensity:.2,className:"rounded-2xl border border-white/10 bg-black/35 p-4 sm:p-5",children:[e.jsxs("div",{className:"flex items-center gap-2 text-sm font-semibold text-white mb-1.5",children:[e.jsx(Qe,{className:"w-4 h-4 text-[#7b8cde]","aria-hidden":"true"}),e.jsx("span",{children:u.metricTitle})]}),e.jsx("p",{className:"text-xs text-slate-400 leading-relaxed",children:u.metricDetail})]}),e.jsxs(de,{spotlightColor:"#a78bfa",intensity:.2,className:"rounded-2xl border border-white/10 bg-black/35 p-4 sm:p-5",children:[e.jsxs("div",{className:"flex items-center gap-2 text-sm font-semibold text-white mb-1.5",children:[e.jsx(nt,{className:"w-4 h-4 text-emerald-400","aria-hidden":"true"}),e.jsx("span",{children:"Zero-Trust Boundary Separation"})]}),e.jsx("p",{className:"text-xs text-slate-400 leading-relaxed",children:"Decoupled authentication, encrypted workload transport, and minimal attack surface per boundary."})]}),e.jsxs("div",{className:"rounded-2xl border border-white/10 bg-black/35 p-3.5 flex items-center justify-between text-xs",children:[e.jsxs("span",{className:"inline-flex items-center gap-2 text-slate-300",children:[e.jsx(st,{className:"w-3.5 h-3.5 text-emerald-400","aria-hidden":"true"})," Concept Enclave State"]}),e.jsxs("span",{className:"inline-flex items-center gap-1 font-mono text-emerald-400",children:[e.jsx(Xe,{className:"w-3.5 h-3.5","aria-hidden":"true"})," VERIFIED DEMO"]})]})]})]})]})]}),e.jsx(Ke,{siteName:"Aegis Vault · by SD",niche:"Zero-Trust 3D Security",progress:t,isAutoTour:s,onToggleAutoTour:h})]})};qe.createRoot(document.getElementById("root")).render(e.jsx(M.StrictMode,{children:e.jsx(vt,{})}));
