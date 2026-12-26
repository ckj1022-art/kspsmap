import{glb as PK}from'./pack.js';
import * as THREE from 'three';
import place from './place.json';
import pot from './potted.json';
// 植物：每種一個近景、一個遠景模型，用實例大量擺放；seen=false 時畫面、影子、碰撞一起關掉
const TREE=new Set(place.t.map(a=>a[0]));
export const U={t:{value:0},eye:{value:3},dim:{value:0},flat:{value:0},far:1,wind:{value:matchMedia('(prefers-reduced-motion:reduce)').matches?0:1}};
export let seen=true;const G=new THREE.Group(),kinds=[],trunks=[];
function mat(){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.uniforms.uEye=U.eye;s.uniforms.uWd=U.wind;s.uniforms.uDim=U.dim;s.uniforms.uFl=U.flat;
 s.vertexShader='uniform float uT,uWd;varying float vUp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 io=instanceMatrix[3].xyz;float ph=io.x*.35+io.z*.27,sw=color.a*uWd;vUp=color.a;
 transformed.x+=sw*(sin(uT*1.1+ph)*.055+sin(uT*3.1+ph*2.+position.y*2.3+position.z*3.)*.018);transformed.z+=sw*(cos(uT*.9+ph*1.3)*.045+sin(uT*2.7+position.x*3.1+ph)*.018);`);
 s.fragmentShader='uniform float uEye,uDim,uFl;varying float vUp;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 {float d=length(vViewPosition),k=smoothstep(uEye*.62,uEye*1.02,d);vec2 q=mod(floor(gl_FragCoord.xy),4.);float b=mod(q.x*2.+q.y*3.+floor(q.y*.5)*5.+floor(q.x*.5)*7.,16.)/16.+.03;if(k<b)discard;}`)
 .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vUp*.16;if(uFl>.5){vec3 pc=mix(diffuseColor.rgb,vec3(.33),-.10);outgoingLight=(pc*1.5+.035)*mix(vec3(.66,.68,.80),vec3(1.05),smoothstep(-.5,.9,dot(inverseTransformDirection(normalize(vNormal),viewMatrix),vec3(.56,.72,.40))));}\n#include <opaque_fragment>').replace('#include <dithering_fragment>','#include <dithering_fragment>\n {float dg=dot(gl_FragColor.rgb,vec3(.3,.59,.11));vec3 dc=mix(vec3(dg),vec3(.66,.74,.76),.45)*.80;gl_FragColor.rgb=mix(gl_FragColor.rgb,uFl>.5?vec3(.66,.69,.86):dc,uDim*(uFl>.5?.66:1.));}')};return m}
export async function load(L,S,coarse){const g=await PK(L,'plants.glb');g.scene.updateMatrixWorld(true);const src={};g.scene.traverse(o=>{if(o.isMesh)src[o.name]=o});
 const M=mat(),by={};let sd=5;const rn=()=>(sd=sd*16807%2147483647)/2147483647;for(const[k,x,z,h,y=3.5]of[...place.t,...place.s,...pot])(by[k]??=[]).push([x,z,h,y]);
 for(const k in by){const tree=TREE.has(k),n=by[k].length,I=by[k].map(([x,z,h,y])=>{const s=h*(tree?.86+rn()*.3:.85+rn()*.35),m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),rn()*6.283),new THREE.Vector3(s,s*(.93+rn()*.16),s));if(tree)trunks.push([x,z,(k==='檸檬桉'?.42:.17)*s,y]);
   const c=new THREE.Color().setHSL(0,0,1);c.setRGB(.93+rn()*.12,.93+rn()*.12,.9+rn()*.12);return{x,z,y,m,c}});
  const lod=[0,1].map(l=>{const o=src[k+'_'+l],q=new THREE.InstancedMesh(o.geometry,M,n);q.frustumCulled=false;q.castShadow=l===0||tree;q.receiveShadow=true;q.count=0;q.setColorAt(0,I[0].c);G.add(q);return{q,b:o.matrixWorld.clone()}});
  kinds.push({I,lod,tree,tall:k==='檸檬桉',near:(k==='檸檬桉'?75:tree?30:15)*(coarse?.6:1),far:(k==='檸檬桉'?420:tree?170:55)*(coarse?.65:1)})}
 G.visible=seen;S.add(G);G.userData.ok=1}
const last=new THREE.Vector4(1e9),fr=new THREE.Frustum(),pm=new THREE.Matrix4(),sp=new THREE.Sphere(),t=new THREE.Matrix4();
export function update(cam,P,yaw,force){if(!seen||!G.userData.ok)return false;const c=cam.position;if(!force&&Math.hypot(c.x-last.x,c.z-last.y)<1&&Math.abs(yaw-last.z)<.12)return false;last.set(c.x,c.z,yaw,0);
 cam.updateMatrixWorld();fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 for(const k of kinds){const n=[0,0];for(const i of k.I){const d=Math.hypot(i.x-c.x,i.z-c.z);if(d>k.far*U.far)continue;sp.center.set(i.x,i.y+(k.tall?11:k.tree?2.5:.4),i.z);sp.radius=(k.tall?15:k.tree?4.2:.8)+d*.06;const nearP=Math.hypot(i.x-P.x,i.z-P.z)<(k.tree?24:10);if(!nearP&&!fr.intersectsSphere(sp))continue;const l=d<k.near?0:1,o=k.lod[l];o.q.setMatrixAt(n[l],t.multiplyMatrices(i.m,o.b));o.q.setColorAt(n[l],i.c);n[l]++}
  k.lod.forEach((o,l)=>{o.q.count=n[l];o.q.instanceMatrix.needsUpdate=true;o.q.instanceColor.needsUpdate=true})}return true}
export function push(P,rad){if(!seen)return;for(const[x,z,r,y]of trunks){if(P.y>y+.9||P.y<y-.6)continue;const dx=P.x-x,dz=P.z-z,m=r+rad;if(dx>m||dx<-m||dz>m||dz<-m)continue;const d=Math.hypot(dx,dz);if(d<m&&d>1e-4){P.x=x+dx/d*m;P.z=z+dz/d*m}}}
export function show(v){seen=v;G.visible=v;last.x=1e9}
// 同種、靠在一起的植物併成一個名牌
const old=[['榕樹',-42.4,64.2,1,2.5],['榕樹',1.2,64.2,1,2.5],['榕樹',-42.4,80.2,1,2.5],['榕樹',1.2,80.9,1,2.5],['櫻花',-97.5,36.5,1,3.5],['櫻花',-96.5,45.8,1,3.5],['櫻花',-88,40.5,1,3.5],['櫻花',-79.5,35.5,1,3.5],['櫻花',-79.5,46,1,3.5],['櫻花',-72,40,1,3.5]];TREE.add('榕樹').add('櫻花');
export function groups(){const out=[],by={};for(const[k,x,z,h,y=3.5]of[...place.t,...place.s,...old])(by[k]??=[]).push([x,y,z]);
 for(const k in by){const tree=TREE.has(k),r=tree?15:11,L=by[k].slice();while(L.length){const c=L.shift(),g=[c];for(let i=L.length-1;i>=0;i--)if(Math.hypot(L[i][0]-c[0],L[i][2]-c[2])<r)g.push(L.splice(i,1)[0]);const m=[0,1,2].map(j=>g.reduce((a,p)=>a+p[j],0)/g.length);let b=g[0],bd=1e9;for(const p of g){const d=Math.hypot(p[0]-m[0],p[2]-m[2]);if(d<bd){bd=d;b=p}}out.push({k,n:g.length,x:b[0],y:b[1]+(k==='檸檬桉'?20:tree?4.4:.9),z:b[2],tree})}}return out}
