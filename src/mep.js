import * as THREE from 'three';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import D from './mep.json';import RD from './roads.json';
// 水電圖層：深色底、細線，主幹粗支線細，轉彎磨圓；線寬以螢幕像素計，遠看也清楚
export const GR=[['e','電力幹線'],['t','一樓線槽'],['s','插座與配電箱'],['l','戶外照明'],['d','雨水排水'],['w','污水處理']];
const CM={'#2f6fd6':'#5b9dff','#2f9e57':'#5cd3a0','#a24fb8':'#bd92f5','#e8a26a':'#b89f86','#e0922e':'#e3b06c','#e0473c':'#ff8b79','#5fbf7c':'#a9dfb5','#ef8f86':'#dfa3b4','#35a9e6':'#7accec','#c4453a':'#dd8a70','#f2b530':'#ffd569','#f08c1f':'#ffab45','#ffd86b':'#ffe9a8','#f7e08a':'#fff1bd','#ff9f43':'#ff9b5e','#d8433a':'#ff8b79','#fff1b0':'#fff6d2','#ffb347':'#ffc66b','#ff6b57':'#ffa996','#8a6fd1':'#b7a1f2'},col=c=>CM[c]||c;
const WD=[[/電源幹線|新校區幹線/,2.3],[/受電箱/,1.5],[/深 40/,1.9],[/線槽/,1.6],[/暗溝|深 30|既有明溝/,1.4],[/8＋12/,1.2],[/內圈/,1.1],[/軟管/,.75]],width=n=>(WD.find(a=>a[0].test(n))||[0,1])[1];
export const on=new Set(['e','t','d']);const root=new THREE.Group(),G={},mats=[],pts=[];root.visible=false;
const PX={sock:3.4,panel:6.5,box:4,lamp:4.5,pole:5.5,tank:10,big:11,tag:0};
// 轉角改成圓弧
function soft(p,r){const o=[p[0]],V=a=>new THREE.Vector3(...a);for(let i=1;i<p.length-1;i++){const a=V(p[i-1]),b=V(p[i]),c=V(p[i+1]),u=a.clone().sub(b),v=c.clone().sub(b),lu=u.length(),lv=v.length();if(lu<.02||lv<.02)continue;u.divideScalar(lu);v.divideScalar(lv);if(u.dot(v)<-.9995){o.push(p[i]);continue}const k=Math.min(r,lu*.5,lv*.5),s=b.clone().addScaledVector(u,k),e=b.clone().addScaledVector(v,k),n=8;for(let j=0;j<=n;j++){const t=j/n;o.push([0,1,2].map(q=>(1-t)*(1-t)*s.getComponent(q)+2*t*(1-t)*b.getComponent(q)+t*t*e.getComponent(q)))}}o.push(p.at(-1));return o}
function dot(sq){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,8,32,32,31);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='#fff';x.beginPath();sq?x.roundRect(17,17,30,30,6):x.arc(32,32,15,0,7);x.fill();return new THREE.CanvasTexture(c)}
function strokes(L,o,ord){const B={};for(const l of L)(B[l.w+(l.d?'d':'')]??=[]).push(l);for(const k in B){const P=[],C=[],w=B[k][0].w,ds=!!B[k][0].d;for(const l of B[k]){const c=new THREE.Color(l.c);for(let i=1;i<l.p.length;i++){P.push(...l.p[i-1],...l.p[i]);C.push(c.r,c.g,c.b,c.r,c.g,c.b)}}
  for(const[add,op]of o.gl?[[2.2,.24],[0,1]]:[[0,o.op]]){const q=new LineSegmentsGeometry();q.setPositions(P);q.setColors(add?C.map((v,i)=>v*op+[.012,.015,.018][i%3]):C);const m=new LineMaterial({linewidth:w+add,vertexColors:true,depthTest:false,depthWrite:false,transparent:true,opacity:add?1:op,dashed:ds,dashSize:2.2,gapSize:1.6});m.toneMapped=false;m.userData.w=w+add;mats.push(m);const e=new LineSegments2(q,m);e.computeLineDistances();e.renderOrder=ord+(add?0:1);e.frustumCulled=false;o.g.add(e)}}}
export function build(S){const TX=[dot(0),dot(1)],base=new THREE.Group();root.add(base);
 strokes(RD.filter(l=>l.n==='b').map(l=>({w:.8,c:'#8d9aa1',p:l.p})),{g:base,op:.75},16);strokes(RD.filter(l=>l.n!=='b').map(l=>({w:l.w,c:l.w>2?'#e6ecef':'#9aa6ac',p:soft(l.p,5)})),{g:base,op:.85},17);
 for(const[g]of GR){const o=G[g]=new THREE.Group();root.add(o);o.visible=on.has(g);
  strokes(D.L.filter(l=>l.g===g).map(l=>({w:width(l.n),c:col(l.c),d:l.d,p:soft(l.p,g==='t'?1.6:g==='e'?5:4)})),{g:o,gl:1},20);
  const N={};for(const n of D.N)if(n.g===g&&PX[n.k])(N[n.k]??=[]).push(n);
  for(const k in N){const q=new THREE.BufferGeometry(),P=[],C=[];for(const n of N[k]){P.push(...n.p);const c=new THREE.Color(col(n.c));C.push(c.r,c.g,c.b)}q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.PointsMaterial({map:TX[k==='sock'||k==='lamp'||k==='pole'||k==='box'?0:1],vertexColors:true,size:PX[k],sizeAttenuation:false,transparent:true,depthTest:false,depthWrite:false});m.toneMapped=false;m.userData.s=PX[k]*2;pts.push(m);const e=new THREE.Points(q,m);e.renderOrder=24;e.frustumCulled=false;o.add(e)}}
 S.add(root);root.traverse(o=>o.raycast=()=>{})}
export const labels=()=>D.N.filter(n=>n.l);
export const legend=()=>{const m=new Map();for(const l of D.L)if(on.has(l.g)&&!m.has(l.n))m.set(l.n,col(l.c));if(on.has('s')){m.set('插座／出線口','#ffa996');m.set('教室配電箱','#ffc66b')}if(on.has('d'))m.set('陰井','#ff8b79');if(on.has('w'))m.set('污水處理設施位置（圖上沒有管線）','#b7a1f2');return[...m]};
export function toggle(g){on.has(g)?on.delete(g):on.add(g);G[g].visible=on.has(g)}
export function show(v){root.visible=v}
export function frame(d){const z=Math.min(1.15,Math.max(innerWidth<innerHeight?.55:.66,190/d));for(const m of mats){m.resolution.set(innerWidth,innerHeight);m.linewidth=m.userData.w*z}const k=(Math.min(1.7,Math.max(.62,170/d))*Math.min(devicePixelRatio,2));for(const m of pts)m.size=m.userData.s*k}
// 灰色透明的校舍、近黑的地面
const V='varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
export const xray=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,vertexShader:V,fragmentShader:'varying vec3 w;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w))),v=normalize(cameraPosition-w);float f=1.-abs(dot(n,v));gl_FragColor=vec4(.66,.73,.78,.022+.085*f*f);}'});
export const land=new THREE.ShaderMaterial({vertexShader:V,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,fragmentShader:'varying vec3 w;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float s=1.-abs(n.y),h=w.y;float g=abs(fract(h-.5)-.5)/max(fwidth(h),1e-4),k=(1.-min(g,1.))*smoothstep(.02,.10,s);vec3 c=vec3(.043,.053,.060)+vec3(.05,.06,.066)*min(s*1.6,1.);gl_FragColor=vec4(c+vec3(.055,.065,.07)*k,1.);}'});
