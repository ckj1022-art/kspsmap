import * as THREE from 'three';import{TYPES,turned}from'./plan.js';
// 地圖模式：選棟 → 視角移過去；選樓層 → 上面的樓層掀開，顯示格局與教室名稱
const F1=3.8,F2=7.6,FY={B1:.8,'1F':F1,'2F':F2,'3F':7.33},FM={'1F':-.91,'2F':3.04,'3F':7.33},fy=r=>(r[0]==='M'?FM:FY)[r[1]],CUT={B1:3.05,'1F':F1+2.35,'2F':F2+2.35,'3F':99};
export const BLD=[
 {k:'mid',n:'中高年級教室',z:'A',b:[-42,-26,-57,3],h:12,f:['1F','2F']},
 {k:'low',n:'低年級教室',z:'BC',b:[-14,5,-48,13],h:12,f:['1F','2F']},
 {k:'lib',n:'圖書室與穿堂',z:'C',b:[-60,-26,-4,19],h:12,f:['B1','1F','2F']},
 {k:'adm',n:'教師辦公室',z:'C',b:[-14,30,2,22],h:12,f:['1F','2F']},
 {k:'kin',n:'幼兒園',z:'D',b:[20,45,-52,16],h:13,f:['1F','2F']},
 {k:'hall',n:'禮堂',z:'E',b:[34,62,15,48],h:15,f:['1F','2F']},
 {k:'main',n:'中棟大樓',z:'M',b:[-52.5,14.5,39,59],h:13,f:['1F','2F','3F']},
 {k:'act',n:'舊活動中心',b:[-99.5,-73.5,57,77.5],h:10},
 {k:'field',n:'操場與球場',b:[-150,-56,-58,25],h:8},
 {k:'front',n:'前庭與大門',b:[-52,30,60,130],h:2},
 {k:'camp',n:'露營區',b:[-110,-76,84,136],h:2}];
// 教室位置（遊戲座標 x,z）；名稱照竣工圖
const R=[['A','1F','三年級一班',-33.4,-1.2],['A','1F','共同學習教室',-33.4,-6.8],['A','1F','三年級二班',-33.4,-12.4],['A','1F','四年級一班',-33.4,-24.8],['A','1F','共同學習教室',-33.4,-30.4],['A','1F','四年級二班',-33.4,-36],['A','1F','自然教室',-33.4,-51.2],['A','1F','樓梯',-35,-43],
 ['A','2F','五年級一班',-33.4,-1.2],['A','2F','共同學習教室',-33.4,-6.8],['A','2F','五年級二班',-33.4,-12.4],['A','2F','六年級一班',-33.4,-24.8],['A','2F','共同學習教室',-33.4,-30.4],['A','2F','六年級二班',-33.4,-36],['A','2F','電腦教室',-33.4,-51.2],
 ['B','1F','一年級一班',-4,-1.5],['B','1F','一年級二班',-4,-9.5],['B','1F','二年級一班',-3,-23.1],['B','1F','二年級二班',-1,-30.8],['B','1F','廁所',-1.5,-38],['B','1F','樓梯',-.4,-43],['C','1F','保健室',-3.6,4.4],['B','1F','生態池',-14.6,-30,1],['B','1F','生態池',-14.6,-14.6,1],
 ['B','2F','音樂教室',-4,-4],['B','2F','視聽教室',-2.2,-26.3],['C','2F','展覽室',-4.4,4.8],['B','2F','廁所',-1.5,-38],
 ['C','B1','地下避難室',-47,6.5],['C','1F','圖書室',-50.5,7],['C','1F','廁所',-41,7.6],['C','1F','樓梯',-36,6.8],['C','1F','穿堂',-21,13.4],['C','1F','教師辦公室',7.5,8.8],['C','1F','哺乳室',1.2,4.6],['C','1F','廁所',18.7,10.4],['C','1F','電梯',23.4,8.7],['C','1F','樓梯',22.2,12],
 ['C','2F','英語情境教室',-49,7],['C','2F','廁所',-41,7.6],['C','2F','樓梯',-36,6.8],['C','2F','美勞教室',7,7.4],['C','2F','廁所',18.7,10.4],['C','2F','電梯',23.4,8.7],
 ['D','1F','幼兒園教室',36,10],['D','1F','幼兒園教室',36.8,.4],['D','1F','準備室',38,5.2],['D','1F','幼兒園教室',36.3,-14],['D','1F','幼兒園教室',34.8,-23.5],['D','1F','準備室',35.5,-18.6],['D','1F','準備室',29.1,-39.3],['D','1F','廁所',39.5,5.5],['D','1F','廁所',39.9,-18.8],['D','1F','廁所',31.4,-41.2],['D','1F','幼兒園教室',30.4,-37],['D','1F','幼兒園教室',26.4,-46],['D','1F','室內走廊',31,-1.2],['D','1F','木樓梯',24,-28],
 ['D','2F','多功能教室',37.6,5.2],['D','2F','多功能教室',36.6,-18.6],['D','2F','多功能教室',29.4,-41.5],['D','2F','挑空',29.4,-15,1],
 ['E','1F','飯廳',47,36],['E','1F','幼兒園辦公室',47,23],['E','1F','廚房',57.5,31],['E','2F','活動中心',51,31],
 ...['1F','2F'].flatMap(f=>[-38.3,-31.5,-8.6,-1.8].map((x,i)=>['M',f,'教室 '+(i+1),x,48.6])),...['1F','2F'].flatMap(f=>[['M',f,'男廁',-43.9,45.4],['M',f,'女廁',-44.6,48],['M',f,'樓梯',-46.7,51],['M',f,'無障礙廁所',3.2,45.6],['M',f,'女廁',4.5,48],['M',f,'樓梯',6.6,51],['M',f,'電梯',-20.05,53.6,f==='2F'?1:0]]),
 ['M','1F','中央教室',-20.05,46.2],['M','2F','中央大教室',-20.05,46.2],['M','1F','拱門通道',-26.3,46.5],['M','1F','拱門通道',-13.8,46.5],['M','2F','廁所',-10.3,45.1],
 ['M','3F','中央大空間',-20.05,45.8],['M','3F','無障礙廁所',-23.5,51.5],['M','3F','電梯',-20.05,51.5,1],['M','3F','小房間',-16.5,51.5],['M','3F','露臺',-37,49,1],['M','3F','露臺',-3,49,1],['M','3F','樓梯',-46.7,51],['M','3F','樓梯',6.6,51]];
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,sv=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICO={turn:sv('<path d="M19.2 12a7.2 7.2 0 1 1-2.4-5.4M19.4 4.2v4h-4"/>'),desk:sv('<path d="M4 9.5h16M6 9.5v8M18 9.5v8M9 13.5h6"/>'),show:sv('<rect x="3.8" y="5" width="16.4" height="11" rx="2"/><path d="M12 16v3.4M8.6 19.4h6.8"/>'),mul:sv('<rect x="4" y="4" width="11" height="11" rx="2.6"/><path d="M19.6 9v7.4a3.2 3.2 0 0 1-3.2 3.2H9M7.2 9.6l1.8 1.8 3.1-3.6"/>'),leaf:sv('<path d="M5 19C4 10 9.5 4.5 19.5 4.5 20 14 14.5 19.5 7.5 17.5M5 19.5c1.5-4 4.5-7 8.5-8.8"/>'),bolt:sv('<path d="M13 3.5 5.8 13.2h5L10.6 20.5 18.2 10.6h-5.1z"/>'),top:sv('<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><path d="M4.5 10.5h7v9M11.5 14.5h8"/>'),cube:sv('<path d="M12 3.8 19.4 8v8L12 20.2 4.6 16V8zM4.8 8.1 12 12.2l7.2-4.1M12 12.2v7.8"/>')};
const GC={e:'#f0a23a',t:'#f0824a',s:'#ef8e78',l:'#e6cf74',d:'#5b9dff',w:'#a78cf0'};
function fade(d){const f=()=>{d.style.setProperty('--l',d.scrollLeft>4?'22px':'0px');d.style.setProperty('--r',d.scrollLeft+d.clientWidth<d.scrollWidth-4?'30px':'0px')};d.addEventListener('scroll',f,{passive:true});f()}
const S0=m=>m.S;
export class CampusMap{
 constructor(o){Object.assign(this,o);this.on=false;this.S=[];this.multi=false;this.fl=null;this.c={x:-20,y:3,z:28,yaw:0,p:.95,d:200};this.t={...this.c};this.lab=[];this.pick=null;
  const L=this.box;for(const b of BLD){const e=document.createElement('button');e.className='lb';e.textContent=b.n;e.onclick=()=>this.choose(b);L.append(e);this.lab.push({e,b,p:new THREE.Vector3((b.b[0]+b.b[1])/2,b.h+1,(b.b[2]+b.b[3])/2),pr:1})}
  for(const r of R){const e=document.createElement('button');e.className='lr';e.textContent=r[2];e.onclick=()=>this.room(r,e);L.append(e);this.lab.push({e,r,p:new THREE.Vector3(r[3],fy(r)+1.4,r[4]),pr:/教室|班|圖書|飯廳|中心|辦公/.test(r[2])?2:1})}
  this.pn=false;this.pm=false;for(const g of o.plants.groups()){const e=document.createElement('span');e.className='lp';e.textContent=g.k+(g.n>1?' '+g.n:'');L.append(e);this.lab.push({e,g,p:new THREE.Vector3(g.x,g.y,g.z),pr:g.tree?.6:.5})}
  for(const[n,x,y,z]of[['伯玉路',-166,3,30],['經武路',105,4,30],['瓊義路',84,-3,143.7]]){const e=document.createElement('span');e.className='rd';e.textContent=n;L.append(e);this.lab.push({e,rd:1,p:new THREE.Vector3(x,y,z),pr:1.5})}
  this.hn=false;this.plan=false;this.mm=false;for(const g of o.mep.labels()){const e=document.createElement('span');e.className='lm';e.textContent=g.n;L.append(e);this.lab.push({e,m:g,p:new THREE.Vector3(g.p[0],g.p[1]+.4,g.p[2]),pr:2})}
  this.bind();this.ui()}
 fit(b,p,yaw){if(this.plan)p=Math.PI/2;if(!this.plan&&innerWidth<innerHeight&&b[1]-b[0]>200)b=[-160,110,-84,b[3]];const cx=(b[0]+b[1])/2,cz=(b[2]+b[3])/2,hx=(b[1]-b[0])/2,hz=(b[3]-b[2])/2,a=innerWidth/innerHeight,v=Math.tan(this.cam.fov*Math.PI/360),s=Math.abs(Math.sin(yaw)),c=Math.abs(Math.cos(yaw)),w=hx*c+hz*s,h=(hx*s+hz*c)*Math.sin(p)+5*Math.cos(p);return{x:cx,z:cz,d:Math.max(w/(v*a),h/v/(this.plan?(innerWidth>innerHeight?.86:.74):this.S.length?.78:.66))*(this.S.length||innerWidth>innerHeight?1.16:1.02)+6}}
 // 一打開：校園放到最大（維持斜看的角度，四邊可以留一點空白）；按「全校」才縮小看整塊底板
 fill(){const t=this.t,W=innerWidth,H=innerHeight,q=new THREE.PerspectiveCamera(this.cam.fov,W/H,1,3000),v=new THREE.Vector3(),L=W>H,B=L?[-139,74,-62,140]:[-98,60,-62,140],pb=Math.max(90,this.panel.getBoundingClientRect().height+16),r=[8,W-8,L?14:104,H-pb],f=Math.cos(t.p);
  for(let d=110;d<460;d+=5){let b=null,bd=1e9;for(let z=-40;z<=110;z+=5){const x=(B[0]+B[1])/2;q.position.set(x+Math.sin(t.yaw)*f*d,Math.sin(t.p)*d,z+Math.cos(t.yaw)*f*d);q.lookAt(x,0,z);q.setViewOffset(W,H,0,H*.115,W,H);q.updateMatrixWorld();let a=9e9,c=-9e9,e=9e9,g=-9e9;for(const px of[B[0],B[1]])for(const pz of[B[2],B[3]]){v.set(px,3,pz).project(q);const sx=(v.x+1)/2*W,sy=(1-v.y)/2*H;a=Math.min(a,sx);c=Math.max(c,sx);e=Math.min(e,sy);g=Math.max(g,sy)}
    const m=Math.abs((e-r[2])-(r[3]-g));if(m<bd){bd=m;b=[x,z,a>=r[0]&&c<=r[1]&&e>=r[2]-6&&g<=r[3]+6]}}
   if(b&&b[2]){Object.assign(t,{d,x:b[0],z:b[1],y:0});return true}}return false}
 // 選棟、選樓層都只平移遠近，不轉角度
 union(){const S=this.S;if(!S.length)return[-172,126,-92,156];const q=i=>S.map(b=>b.b[i]);return[Math.min(...q(0)),Math.max(...q(1)),Math.min(...q(2)),Math.max(...q(3))]}
 go2(){const t=this.t;if(this.plan){const b=turned({fl:this.fl,sel:S0(this)},t.yaw),v=Math.tan(this.cam.fov*Math.PI/360),L=innerWidth>innerHeight;t.x=b[4];t.z=b[5];t.d=Math.max((b[1]-b[0])/2/(v*innerWidth/innerHeight)*1.08,(b[3]-b[2])/2/v/(L?.8:.74))+3;t.y=2;return}const f=this.fit(this.union(),t.p,t.yaw);Object.assign(t,f,{y:this.fl?this.yf():this.S.length?Math.max(...this.S.map(b=>b.h))*.35:2})}
 yf(){return(this.S.length===1&&this.S[0].z==='M'?FM:FY)[this.fl]}
 fls(){const L=this.S.length?this.S:BLD;return['B1','1F','2F','3F'].filter(f=>L.some(b=>b.f&&b.f.includes(f))&&(!/B1|3F/.test(f)||this.S.length))}
 choose(b,add=this.multi){this.pick=null;if(!b){this.S=[];this.fl=null}else if(add){this.S=this.S.includes(b)?this.S.filter(x=>x!==b):[...this.S,b]}else this.S=[b];if(this.plan&&!this.fl&&this.S.length)this.fl=this.fls()[0]==='B1'?'1F':this.fls()[0]||null;if(this.fl&&!this.fls().includes(this.fl))this.fl=null;if(!add||this.S.length)this.go2();this.apply();this.ui()}
 floor(f){this.fl=f;this.pick=null;if(this.plan)this.go2();this.t.y=f?this.yf():this.S.length?Math.max(...this.S.map(b=>b.h))*.35:2;this.apply();this.ui()}
 zs(){return(this.S.length?this.S:BLD).map(b=>b.f&&b.f.includes(this.fl)?b.z:'').join('')}
 // 平面圖一次轉 90 度，轉完重新放滿畫面；north＝北方朝上
 turn(north){const q=Math.PI/2,t=this.t;if(north){const k=Math.round((t.yaw-q)/(4*q))*4*q+q;t.yaw=Math.abs(t.yaw-k)<.02?k-q:k}else t.yaw=(Math.floor(t.yaw/q+.02)+1)*q;this.go2()}
 room(r,e){this.pick=r;this.ui()}
 apply(){if(!this.bp){this.bp=new THREE.Mesh(new THREE.PlaneGeometry(130,78),new THREE.MeshBasicMaterial({color:'#8d9a97'}));this.bp.rotation.x=-Math.PI/2;this.bp.position.set(0,.45,-22);this.scene.add(this.bp)}this.bp.visible=this.on&&this.fl==='B1';this.setCut(this.on&&this.fl?this.zs():null,this.fl?CUT[this.fl]:99)}
 // 水電：開啟時校舍變灰色透明，樓層掀開先關掉
 setMep(v){this.mm=v;if(v){this.fl=null;this.pick=null}this.ghost(v&&this.on);this.apply();this.ui()}
 // 底部選單：第一排選棟（文字分頁），第二排左邊樓層滑塊、右邊工具，點工具才展開細項
 ui(){const P=this.panel,sx=P.querySelector('.bl')?.scrollLeft||0,lx=P.querySelector('.lg')?.scrollLeft||0,fo=P.contains(document.activeElement)?document.activeElement.textContent:null,first=!P.childElementCount;P.replaceChildren();
  const E=(t,c,...a)=>{const d=document.createElement(t);if(c)d.className=c;d.append(...a);return d},B=(t,f,on,c='',ic)=>{const b=E('button',c+(on?' on':''));if(ic)b.innerHTML=ICO[ic];b.append(E('span','',t));if(on!==undefined)b.setAttribute('aria-pressed',!!on);b.onclick=f;return b},add=(c,...a)=>{const d=E('div',c,...a);P.append(d);return d};
  if(this.pick&&!this.plan){const r=this.pick,d=add('pk',E('b','',r[2]));if(!r[5])d.append(B('走進去看',()=>this.go(r[3],fy(r),r[4]),undefined,'go'))}
  const bl=add('bl',B('全校',()=>this.choose(null),!this.S.length),...BLD.map(b=>B(b.n,()=>this.choose(b),this.S.includes(b))));bl.setAttribute('role','group');bl.setAttribute('aria-label','選擇建築');
  const n={B1:'地下室','1F':'一樓','2F':'二樓','3F':'三樓'},f=this.fls(),r2=add('r2');
  if(f.length&&!this.mm){const g=E('div','sg',B(this.plan?'全區':'外觀',()=>this.floor(null),!this.fl),...f.map(f=>B(n[f],()=>this.floor(f),this.fl===f)));g.setAttribute('role','group');g.setAttribute('aria-label','選擇樓層');r2.append(g)}else r2.append(E('span','hint',this.mm?'水電配線':this.plan?'全區配置':'這裡只看外觀'));
  if(this.fl&&this.fl!=='B1'&&!this.mm&&!this.plan)r2.append(E('span','key',...(this.sty===2?[['室內','#efe2c6'],['走廊','#bcc1e0']]:[['室內','#ecdcc0'],['走廊','#a3bcc4']]).map(([t,c])=>{const i=E('i');i.style.background=c;return E('span','',i,t)})));
  r2.append(E('div','tl',B('多選',()=>{this.multi=!this.multi;this.ui()},this.multi,'','mul'),...(this.plan?[B('旋轉',()=>this.turn(),undefined,'','turn'),...(this.fl?[B('桌椅',()=>{this.furn(!this.furn());this.ui()},this.furn(),'','desk')]:[]),B('簡報畫面',()=>this.sheet(),undefined,'','show')]:[...(this.mm?[]:[B('植栽',()=>{this.pm=!this.pm;this.ui()},this.pm,'','leaf')]),B('水電',()=>this.setMep(!this.mm),this.mm,'','bolt'),B(this.t.p>1.4?'斜看':'俯視',()=>{this.t.p=this.t.p>1.4?.95:1.5;this.ui()},undefined,'',this.t.p>1.4?'cube':'top')])));
  if(this.plan&&this.fl){const l=add('lg sq',...TYPES.map(([t,c])=>{const i=E('i');i.style.background=c;return E('span','',i,t)}));fade(l)}
  if(this.mm){const M=this.mep,d=add('dr');for(const[g,t]of M.GR){const b=B(t,()=>{M.toggle(g);this.ui()},M.on.has(g),'ch'),i=E('i');i.style.setProperty('--c',GC[g]);b.prepend(i);d.append(b)}
   const l=add('lg',...M.legend().map(([t,c])=>{const i=E('i');i.style.background=c;return E('span','',i,t)}));l.scrollLeft=lx;fade(l);add('nt','依竣工圖 E0-1、E2-1、A5-1、A8-15 描繪。二樓、給水、弱電、消防的圖還沒有收到。')}
  if(this.pm&&!this.mm&&!this.plan){const sw=(t,on,f)=>{const b=B(t,f,on,'sw');b.setAttribute('role','switch');b.removeAttribute('aria-pressed');b.setAttribute('aria-checked',!!on);b.append(E('i'));return b};add('dr',sw('顯示植物',this.plants.on,()=>{this.plants.set(!this.plants.on);if(!this.plants.on)this.pn=false;this.ui()}),sw('標示植物名稱',this.pn,()=>{this.pn=!this.pn;if(this.pn&&!this.plants.on)this.plants.set(true);this.ui()}))}
  bl.scrollLeft=sx;const a=bl.querySelector('.on');if(a&&(a.offsetLeft<bl.scrollLeft+20||a.offsetLeft+a.offsetWidth>bl.scrollLeft+bl.clientWidth-20))bl.scrollTo({left:a.offsetLeft-(bl.clientWidth-a.offsetWidth)/2,behavior:first||CALM?'auto':'smooth'});fade(bl);
  const g=r2.querySelector('.sg');if(g)this.glide(g,'sg');else this.th.sg=null;
  if(fo!==null)for(const b of P.querySelectorAll('button'))if(b.textContent===fo){b.focus({preventScroll:true});break}}
 // 選取的底色滑過去（多選時各自上色）
 glide(box,k){const L=box.querySelectorAll('.on');this.th??={};if(L.length!==1){this.th[k]=null;return}const a=L[0],t=document.createElement('i'),w=a.offsetWidth;if(!w)return;t.className='th';t.style.cssText=`left:${a.offsetLeft}px;top:${a.offsetTop}px;width:${w}px;height:${a.offsetHeight}px`;box.classList.add('gl');box.prepend(t);const o=this.th[k];this.th[k]=[a.offsetLeft,w];if(o&&!CALM&&(o[0]!==a.offsetLeft||o[1]!==w))t.animate([{left:o[0]+'px',width:o[1]+'px'},{left:a.offsetLeft+'px',width:w+'px'}],{duration:320,easing:'cubic-bezier(.3,.9,.3,1)'})}
 open(){this.on=true;if(this.mm)this.ghost(true);if(this.S.length||this.fl||this.plan||this.mm||!this.fill())this.go2();const d=this.t;Object.assign(this.c,d,{d:d.d*(this.S.length||this.plan?1.3:1.08)});this.apply();this.ui()}
 close(){this.on=false;this.ghost(false);this.apply();for(const l of this.lab)l.e.hidden=true}
 bind(){const el=this.el,A=new Map();let mv=0,g=null,tw=0,rot=false;const pan=(dx,dy)=>{const k=this.t.d*Math.tan(this.cam.fov*Math.PI/360)*2/innerHeight,s=Math.sin(this.c.yaw),c=Math.cos(this.c.yaw),v=this.plan?dy:dy/Math.max(.45,Math.sin(this.c.p));this.t.x-=(dx*c+v*s)*k;this.t.z-=(-dx*s+v*c)*k;this.t.x=Math.max(-185,Math.min(150,this.t.x));this.t.z=Math.max(-130,Math.min(150,this.t.z))};
  const lim=()=>{this.t.d=Math.max(12,Math.min(innerWidth<innerHeight?760:430,this.t.d));this.t.p=Math.max(.25,Math.min(1.5,this.t.p))};
  el.addEventListener('pointerdown',e=>{if(!this.on)return;A.set(e.pointerId,[e.clientX,e.clientY,e.button||(e.shiftKey?2:0)]);mv=A.size>1?99:0;g=null;tw=0;rot=false});
  el.addEventListener('pointermove',e=>{if(!this.on)return;const a=A.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];a[0]=e.clientX;a[1]=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);
   if(A.size===1){if(a[2]===2){if(this.plan){const w=innerWidth/2,h=innerHeight*.45,q=Math.atan2(e.clientY-h,e.clientX-w)-Math.atan2(e.clientY-dy-h,e.clientX-dx-w);this.t.yaw+=Math.atan2(Math.sin(q),Math.cos(q));this.c.yaw=this.t.yaw}else{this.t.yaw-=dx*.006;this.t.p+=dy*.005}}else pan(dx,dy)}else if(A.size===2){const[p,q]=[...A.values()],D=Math.hypot(p[0]-q[0],p[1]-q[1]),an=Math.atan2(q[1]-p[1],q[0]-p[0]),my=(p[1]+q[1])/2,mx=(p[0]+q[0])/2;if(g){this.t.d*=g.D/Math.max(20,D);let da=an-g.an;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;if(this.plan){tw+=da;if(Math.abs(tw)>.14)rot=true;if(rot){this.t.yaw+=da;this.c.yaw=this.t.yaw}pan(mx-g.mx,my-g.my)}else{this.t.yaw+=da;this.t.p+=(my-g.my)*.004;pan(mx-g.mx,0)}}g={D,an,mx,my}}lim()});
  const up=e=>{const had=A.delete(e.pointerId);g=null;if(this.plan&&this.on){const r=Math.round(this.t.yaw/(Math.PI/2))*Math.PI/2;if(Math.abs(this.t.yaw-r)<.09)this.t.yaw=r}if(!this.on||!had||mv>9||e.type==='pointercancel')return;this.tap(e.clientX,e.clientY)};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('wheel',e=>{if(!this.on)return;this.t.d*=Math.exp(e.deltaY*.0011);lim()},{passive:true})}
 tap(x,y){const c=this.c,k=2*c.d*Math.tan(this.cam.fov*Math.PI/360)/innerHeight,u=(x-innerWidth/2)*k,w=(y-innerHeight*(.5-(this.S.length?.09:.115)*.6))*k,cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),h=this.plan?{x:c.x+u*cy+w*sy,z:c.z-u*sy+w*cy}:this.ray(x/innerWidth*2-1,1-y/innerHeight*2);if(!h)return;const near=BLD.filter(b=>b.k!=='front').find(b=>h.x>b.b[0]-1&&h.x<b.b[1]+1&&h.z>b.b[2]-1&&h.z<b.b[3]+1);if(near&&(this.multi||!this.S.includes(near))&&!(this.fl&&!this.S.length))this.choose(near)}
 update(dt){const c=this.c,t=this.t,k=1-Math.exp(-dt*4.2);let m=0;for(const q of['x','y','z','yaw','p','d']){const d=t[q]-c[q];m+=Math.abs(d)/(q==='d'?c.d:q==='yaw'||q==='p'?1:20);c[q]+=d*k}
  const cam=this.cam,f=Math.cos(c.p)*c.d,off=0;cam.position.set(c.x+Math.sin(c.yaw)*f,c.y+Math.sin(c.p)*c.d,c.z+Math.cos(c.yaw)*f);cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z);
  const sh=innerHeight*(this.mm?.13:this.S.length?.09:.115);cam.setViewOffset(innerWidth,innerHeight,0,sh,innerWidth,innerHeight);cam.updateMatrixWorld();this.labels();return m>.002}
 labels(){if(this.plan){for(const l of this.lab)if(!l.e.hidden)l.e.hidden=true;return}const v=new THREE.Vector3(),used=[];const L=this.lab.map(l=>{let ok=false;if(l.rd)ok=!this.fl&&this.c.d>90;else if(l.m)ok=this.mm&&this.mep.on.has(l.m.g);else if(this.mm)ok=!!l.b&&!this.S.includes(l.b)&&this.c.d>150;else if(l.g)ok=this.pn&&this.c.d<(l.g.tree?260:120);else if(l.b)ok=!this.fl&&(!this.S.length||!this.S.includes(l.b)||this.S.length>1);else ok=this.fl===l.r[1]&&(this.S.length?this.S:BLD).some(s=>s.z&&s.z.includes(l.r[0])&&l.r[3]>s.b[0]-5&&l.r[3]<s.b[1]+5&&l.r[4]>s.b[2]-5&&l.r[4]<s.b[3]+5);return{l,ok}}).sort((a,b)=>b.l.pr-a.l.pr);
  for(const{l,ok}of L){let show=ok&&!this.hn;if(show){v.copy(l.p).project(this.cam);const x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;l.w??=0;if(!l.w){l.e.hidden=false;l.w=l.e.offsetWidth;l.h=l.e.offsetHeight}const w=l.w/2+3,h=l.h/2+2;show=v.z<1&&x>w&&x<innerWidth-w&&y>58&&y<innerHeight-120&&!used.some(u=>Math.abs(u[0]-x)<u[2]+w&&Math.abs(u[1]-y)<u[3]+h);if(show){used.push([x,y,w,h]);l.e.style.transform=`translate(${(x-l.w/2).toFixed(1)}px,${(y-l.h/2).toFixed(1)}px)`}}if(l.e.hidden===show)l.e.hidden=!show}}
}
