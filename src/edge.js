import * as THREE from 'three';
import P from './edge.json';
// 地圖模式的收邊：校園切成一塊底板——側邊有厚度、邊緣一圈米色線、底下淡格線與柔影
const DAY={bg:'#e1ecf6',ln:'#cbdaea',sh:'#a3b8cd',s:.62},PAPER={bg:'#0e3160',ln:'#2c5c95',sh:'#071f3f',s:.55},FLAT={bg:'#8d96cf',ln:'#8d96cf',sh:'#565d9c',s:.55},NIGHT={bg:'#07090b',ln:'#11161a',sh:'#000000',s:.5};
export const grp=new THREE.Group();grp.visible=false;const BOT=-14;let wall,rim,floor;
const wallC=n=>{const a=new THREE.Color(n?'#2a3136':pap===2?'#a3a4bd':pap?'#8a8a8a':'#8a9c79'),b=new THREE.Color(n?'#0d1113':pap===2?'#8586a2':pap?'#4a4a4a':'#5f7a69');return[a,b]};
function paint(n){const c=wall.geometry.attributes.color,[a,b]=wallC(n),t=new THREE.Color(),N=P.length;for(let i=0;i<N;i++){const s=wall.userData.s[i];for(let k=0;k<6;k++){const u=[0,1,1,0,1,0][k];t.copy(u?b:a).multiplyScalar(s);c.setXYZ(i*6+k,t.r,t.g,t.b)}}c.needsUpdate=true;rim.material.color.set(n?'#59656c':pap===2?'#dfe0ea':pap?'#ffffff':'#f3e7bf')}
export function build(S){const N=P.length,q=new Float32Array(N*18),r=[],sh=[];
 const ar=P.reduce((s,a,i)=>{const b=P[(i+1)%N];return s+a[0]*b[2]-b[0]*a[2]},0)>0?1:-1,nm=P.map((a,i)=>{const b=P[(i+1)%N],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;return[dz/l*ar,-dx/l*ar]});
 for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N],n=nm[i];sh.push(.94+.14*(n[0]*.35+n[1]*.94));q.set([a[0],a[1],a[2],a[0],BOT,a[2],b[0],BOT,b[2],a[0],a[1],a[2],b[0],BOT,b[2],b[0],b[1],b[2]],i*18);
  const m=nm[(i+N-1)%N],k=nm[(i+1)%N],I=(p,u,v,w)=>{const x=u[0]+v[0],z=u[1]+v[1],l=Math.hypot(x,z)||1;return[p[0]-x/l*w,p[1]+.16,p[2]-z/l*w]},a0=I(a,m,n,-.12),a1=I(a,m,n,.85),b0=I(b,n,k,-.12),b1=I(b,n,k,.85);r.push(...a0,...a1,...b1,...a0,...b1,...b0)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(q,3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*18),3));wall=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:2,toneMapped:false}));wall.userData.s=sh;
 const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(r,3));rim=new THREE.Mesh(h,new THREE.MeshBasicMaterial({side:2,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-30}));
 // 柔影：把外形錯位疊很多次，不用 canvas 濾鏡（Safari 不支援）
 const W=600,c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);x.globalCompositeOperation='lighter';const M=40;x.fillStyle=`rgb(${Math.ceil(255/M)},0,0)`;for(let i=0;i<M;i++){const a=i*2.4,d=Math.sqrt(i/M)*20;x.beginPath();for(const p of P)x.lineTo((p[0]+12+Math.cos(a)*d+W/2)/W*256,(p[2]-30+14+Math.sin(a)*d+W/2)/W*256);x.fill()}
 const t=new THREE.CanvasTexture(c);t.flipY=false;floor=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000).rotateX(-Math.PI/2),new THREE.ShaderMaterial({depthWrite:false,uniforms:{m:{value:t},bg:{value:new THREE.Vector3()},ln:{value:new THREE.Vector3()},sh:{value:new THREE.Vector3()},s:{value:1}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:'varying vec3 w;uniform sampler2D m;uniform vec3 bg,ln,sh;uniform float s;void main(){vec2 u=w.xz/40.,g=abs(fract(u-.5)-.5)/fwidth(u);float r=length(w.xz)/700.,k=(1.-min(min(g.x,g.y),1.))*(1.-smoothstep(.35,1.,r));vec2 q=(w.xz-vec2(0.,30.))/600.+.5;float a=(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)?texture2D(m,q).r:0.;gl_FragColor=vec4(mix(mix(bg,ln,k*.8),sh,min(a,1.)*s),1.);}'}));floor.position.y=BOT-.3;floor.renderOrder=-9;
 grp.add(floor,wall,rim);grp.traverse(o=>{o.frustumCulled=false;o.raycast=()=>{}});S.add(grp);night(false)}
const v3=h=>new THREE.Vector3(...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
export let bg=new THREE.Color(DAY.bg);
let pap=0;export function paper(v){pap=v;night(false)}
export function night(n){const k=n?NIGHT:pap===2?FLAT:pap?PAPER:DAY,u=floor.material.uniforms;u.bg.value.copy(v3(k.bg));u.ln.value.copy(v3(k.ln));u.sh.value.copy(v3(k.sh));u.s.value=k.s;bg.set(k.bg);paint(n)}
