// 平面圖：從模型切出來的向量平面（plan.json，單位公分），畫在 2D 畫布上；同一支程式畫螢幕、簡報畫面、輸出圖
export const TYPES=[['一般教室','#fbd77f'],['專科教室','#a9d3ee'],['幼兒園','#f8bfa6'],['行政','#cdbdea'],['公共空間','#acdcb4'],['廁所','#bfcad3'],['樓梯電梯','#dcd3c4'],['走廊','#eae7df']];
const INK='#253341',WALL='#2c3947',GLASS='#4b9ccf',F='"PingFang TC","Noto Sans TC","Noto Sans CJK TC",system-ui,sans-serif';
const FN={B1:'地下室','1F':'一樓','2F':'二樓','3F':'三樓'};
let D=null,L0=null;
export const ready=()=>!!D;
export async function load(u='plan.json'){return L0??=(async()=>D=prep(await(await fetch(u)).json()))().catch(e=>{L0=null;throw e})}
function path(G){const p=new Path2D();for(const g of G)for(const r of g){for(let i=0;i<r.length;i+=2)i?p.lineTo(r[i],r[i+1]):p.moveTo(r[0],r[1]);p.closePath()}return p}
function prep(d){for(const f of Object.values(d.f)){f.P={fl:path(f.fl),w:path(f.w),rl:path(f.rl),fu:path(f.fu),st:path(f.st.map(s=>[s]))};const g=new Path2D();for(const a of f.gl){g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3])}f.P.gl=g;f.R=f.r.map(r=>({n:r[0],t:r[1],A:r[2],x:r[2][0]/100,z:r[2][1]/100,p:r[3].length?path(r[3]):null}))}
 const s=d.s;s.pts=[];for(const g of s.slab)for(let i=0;i<g[0].length;i+=2)s.pts.push([g[0][i]/100,g[0][i+1]/100]);s.pts.push([-192,-212],[104,-212]);s.fld=(s.fld||[]).map(([g,k])=>[path([[g]]),k]);s.rx=(s.rx||[]).map(g=>path([[g]]));for(const k of['ext','slab','pave','road','track','field','water','tree','o'])s[k]=path(s[k]);s.b=s.b.map(([k,g])=>[k,path(g)]);return d}
function text(c,L,x,y,px,col,halo){c.font=`600 ${px}px ${F}`;c.textAlign='center';c.textBaseline='middle';L.forEach((t,i)=>{const yy=y+(i-(L.length-1)/2)*px*1.2;if(halo){c.lineWidth=px*.28;c.lineJoin='round';c.strokeStyle=halo;c.strokeText(t,x,yy)}c.fillStyle=col;c.fillText(t,x,yy)})}
// 房間名：位置、拆行、最大字級先在建圖時算好（公尺）；同類房間用同一個字級，太小就不寫（顏色和圖例會說明）
function rooms(c,Rs,Q,s,cap,min,yaw){const ix=a=>((Math.round(a/Math.PI*12)%12)+12)%12*4,go=(i,R,rot,last)=>{const g={},z=[],no=[];
  for(const r of R){const L=r.n[r.A[i+3]],nm=r.n[0][0],u=r.t===5||r.t===6?cap*.74:r.t===7?cap*.8:cap,m=Math.min(r.A[i+2]/100*s*.94,u),k=r.t===0||r.t===2||/^共同/.test(nm)?r.t+'/'+L.length:null;z.push([r,m,k,L,nm]);if(k)g[k]=Math.min(g[k]??1e9,m)}
  // 斜角度：同一類房間只要有一間正放不下，整類一起改成順著房間寫
  const bad=new Set(last?z.filter(q=>q[2]&&g[q[2]]<min).map(q=>q[0].t):[]);for(const[r,m,k,L,nm]of z){if(r.t===7&&!/穿堂|挑空|露臺/.test(nm))continue;if(m<min||k&&(bad.has(r.t)||g[k]<min*.93)){no.push(r);continue}const p=Q(r.A[i]/100,r.A[i+1]/100),w=k?Math.min(m,g[k]*1.12):m,col=r.t===7?'#6f6a5e':INK;if(rot){c.save();c.translate(...p);c.rotate(rot);text(c,L,0,0,w,col);c.restore()}else text(c,L,...p,w,col)}return no};
 // 先試正放；斜角度放不下的，改成順著房間的方向寫
 const q=Math.round(yaw/(Math.PI/2))*Math.PI/2,d=yaw-q,no=go(ix(yaw),Rs,0,Math.abs(d)>.06);if(no.length&&Math.abs(d)>.06)go(ix(q),no,d)}
const NM=[['操場',-103.5,-31,1.5],['櫻花園',-81.7,41.7,.9],['停車場',-88,85.5,.9],['露營區',-93,124,1],['籃球場',-44.6,122,1],['噴水池',-20.5,74.5,.8,7.6],['遊樂場',19,77,.9],['警衛室',-1.4,103.3,.8,-5.8],['停車場',4,119.4,.9],['半圓劇場',-18.3,29,1],['候車亭',37.4,58.5,.75]],
 RD=[['伯玉路',-161.6,30,-1.4,1.05],['經武路',95.8,34,1.33,1.05],['瓊義路',84,143.6,0,1.05],['瓊徑路',-40,-167,-.17,1.05],['U 型車道',45.9,100,-Math.PI/2,.8],['景觀階梯',35.8,102,-Math.PI/2,.8]],
 // 最後一欄 1＝直書（南北向的長條校舍）
 BN=[['光電球場',-106.7,13.4,2],['中高年級教室',-33.6,-23,1],['低年級教室',-3.6,-18.5,1],['圖書室',-49.6,7,0],['穿堂',-20,8.2,0],['教師辦公室',8.5,8.8,0],['幼兒園',36.6,-15,1],['禮堂',52,32,0],['中棟大樓',-20,49.5,2],['舊活動中心',-86.7,66.2,0]];
// 選棟時的裁切範圍（公尺）：沿著牆切，不會把隔壁的房間切一半
const CL={mid:[[-41.4,-57],[-26,-57],[-26,2.75],[-41.4,2.75]],low:[[-17.5,-51],[5.4,-51],[5.4,2.5],[-17.5,2.5]],lib:[[-61,-5],[-41.4,-5],[-41.4,2.6],[-26,2.6],[-26,19.5],[-61,19.5]],adm:[[-11.6,2.4],[28.9,2.4],[28.9,19.5],[-11.6,19.5]],kin:[[17.4,-53],[46,-53],[46,15.6],[28.9,15.6],[28.9,-3],[17.4,-12]],hall:[[37.6,15.9],[67,15.9],[67,48],[37.6,48]],main:[[-54,38],[14,38],[14,58],[-54,58]]};
const clip=b=>CL[b.k]||[[b.b[0],b.b[2]],[b.b[1],b.b[2]],[b.b[1],b.b[3]],[b.b[0],b.b[3]]],ins=(p,x,z)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r};
// v：{x,z 中心（公尺）, s 每公尺像素, ox,oy 畫面中心}
export function draw(c,W,H,v,o){const{x,z,s,ox=W/2,oy=H/2,yaw=0}=v,co=Math.cos(yaw),si=Math.sin(yaw),Q=(a,b)=>[ox+((a-x)*co-(b-z)*si)*s,oy+((a-x)*si+(b-z)*co)*s],up=a=>{a%=Math.PI;if(a>Math.PI/2+.02)a-=Math.PI;if(a<=-Math.PI/2+.02)a+=Math.PI;return a},k=s/100,q=o.dpr||1;const T=()=>c.setTransform(k*co,k*si,-k*si,k*co,ox-(x*co-z*si)*s,oy-(x*si+z*co)*s),I=()=>c.setTransform(1,0,0,1,0,0),px=n=>n*q/k;
 I();c.globalAlpha=1;c.fillStyle='#fff';if(!o.keep)c.fillRect(0,0,W,H);if(!D)return;
 if(!o.fl){const S=D.s;T();c.fillStyle='#eaf2df';c.fill(S.ext);for(const[g,k]of S.fld){c.fillStyle=k;c.fill(g)}c.fillStyle='#eaf2df';c.fill(S.slab,'evenodd');c.fillStyle='#f2ece0';c.fill(S.pave,'evenodd');c.fillStyle='#cfd5da';c.fill(S.road,'evenodd');for(const g of S.rx)c.fill(g);c.fillStyle='#e8a78f';c.fill(S.track,'evenodd');c.fillStyle='#cbe5ae';c.fill(S.field,'evenodd');c.fillStyle='#bcd9a2';c.fill(S.tree,'evenodd');c.fillStyle='#93cfe8';c.fill(S.water,'evenodd');c.fillStyle='#6d8296';c.fill(S.o,'evenodd');
  const on=o.sel||[];for(const[n,p]of S.b){c.fillStyle=n==='court'?'#5a86b4':'#4b6076';c.fill(p,'evenodd')}
  if(o.names!==false){I();const u=o.cap||26*q,mn=o.min||10*q,fs=m=>Math.min(u,4.6*s)*m;for(const[n,a,b,m,dy=0]of NM){const w=fs(m);if(w<mn*.8)continue;const p=Q(a,b);text(c,[n],p[0],p[1]+dy*s,w,'#3f5245')}
   for(const[n,a,b,r,m]of RD){const w=fs(m);if(w<mn*.8)continue;c.save();c.translate(...Q(a,b));c.rotate(up(r+yaw));text(c,[n],0,0,w,/階梯/.test(n)?'#6a5c45':'#55616c');c.restore()}
   for(const[n,a,b,v]of BN){const w=fs(n==='光電球場'?1.4:n==='舊活動中心'?1:1.08);if(w<mn*.7)continue;const ax=v?up((v===1?Math.PI/2:0)+yaw):0,p=Q(a,b);if(v&&Math.abs(ax)>1.2)text(c,[...n],...p,w,'#fff');else if(v&&Math.abs(ax)>.03){c.save();c.translate(...p);c.rotate(ax);text(c,[n],0,0,w,'#fff');c.restore()}else text(c,n==='教師辦公室'?['教師','辦公室']:n==='舊活動中心'?['舊活動','中心']:[n],...p,n==='教師辦公室'?w*.86:w,'#fff')}}
  I();return}
 const Fs=[o.fl,'M'+o.fl].filter(f=>D.f[f]).map(f=>D.f[f]),B=(o.sel||[]).map(clip);
 const body=()=>{T();for(const f of Fs){const P=f.P;c.fillStyle=TYPES[7][1];c.fill(P.fl,'evenodd');for(const r of f.R)if(r.p){c.fillStyle=TYPES[r.t][1];c.fill(r.p,'evenodd')}c.strokeStyle='#a39a88';c.lineWidth=Math.max(3,px(.6));c.stroke(P.st);if(o.furn){c.fillStyle='rgba(255,255,255,.62)';c.fill(P.fu,'evenodd');c.strokeStyle='rgba(70,84,98,.42)';c.lineWidth=Math.max(2,px(.5));c.stroke(P.fu)}
   c.fillStyle='#9aa5ae';c.fill(P.rl,'evenodd');c.fillStyle=c.strokeStyle=WALL;c.lineWidth=Math.max(4,px(.55));c.lineJoin='miter';c.stroke(P.w);c.fill(P.w,'evenodd');c.strokeStyle='#fff';c.lineWidth=Math.max(13,px(1.9));c.stroke(P.gl);c.strokeStyle=GLASS;c.lineWidth=Math.max(7,px(1.1));c.stroke(P.gl)}
  if(o.names!==false){I();for(const f of Fs)rooms(c,f.R,Q,s,o.cap||Math.min(26*q,2.4*s),o.min||8.6*q,yaw)}I()};
 if(B.length){c.save();c.globalAlpha=.14;const nm=o.names;o.names=false;body();o.names=nm;c.restore();I();c.save();c.beginPath();for(const b of B){b.forEach((p,i)=>i?c.lineTo(...Q(p[0],p[1])):c.moveTo(...Q(p[0],p[1])));c.closePath()}c.clip();c.fillStyle='#fff';if(!o.keep)c.fillRect(0,0,W,H);body();c.restore()}else body()}
// 範圍：依內容自動取景
export function bounds(o){if(!o.fl)return[-172,122,-92,156];if(o.sel&&o.sel.length){const q=o.sel.flatMap(clip),a=q.map(p=>p[0]),z=q.map(p=>p[1]);return[Math.min(...a),Math.max(...a),Math.min(...z),Math.max(...z)]}if(o.fl==='3F')return[-53,13,40,57];if(o.fl==='B1')return[-60,-26,-4,19];return[-62,67,-58,57]}
// 轉了角度之後的寬高與中心：[左,右,上,下,中心x,中心z]
export function turned(o,yaw){const b=bounds(o),pt=o.fl&&o.sel&&o.sel.length?o.sel.flatMap(clip):o.fl&&!/3F|B1/.test(o.fl)?[[-62,2],[-36,-58],[-26,-58],[-4,-50],[33,-54],[46,-10],[46,15],[67,16],[67,48],[37,48],[13,57],[-53,57],[-53,40]]:[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]]],pz=!o.fl&&D?D.s.pts:pt,c=Math.cos(yaw),s=Math.sin(yaw),u=pz.map(p=>p[0]*c-p[1]*s),v=pz.map(p=>p[0]*s+p[1]*c),a=Math.min(...u),d=Math.max(...u),e=Math.min(...v),f=Math.max(...v),m=(a+d)/2,n=(e+f)/2;return[a,d,e,f,m*c+n*s,-m*s+n*c]}
// 16:9 簡報版面：左欄標題、圖例、比例尺、指北；右側放圖
export function sheet(c,W,H,o){const u=H/1080,ph=W<H;c.setTransform(1,0,0,1,0,0);c.fillStyle='#fff';c.fillRect(0,0,W,H);
 const L=ph?28*u:64*u,cw=ph?0:372*u,yaw=o.yaw||0,b=turned(o,yaw),pad=ph?20*u:48*u,ax=ph?pad:L+cw,ay=ph?H*.2:pad,aw=W-ax-pad,ah=ph?H*.56:H-2*pad;const s=Math.min(aw/(b[1]-b[0]+3),ah/(b[3]-b[2]+3));
 c.save();c.beginPath();c.rect(ax-pad*.4,ay-pad*.5,aw+pad*.9,ah+pad);c.clip();draw(c,W,H,{x:b[4],z:b[5],s,yaw,ox:ax+aw/2,oy:ay+ah/2},{...o,keep:true,cap:o.fl?(o.sel?.length?40:27)*u:27*u,min:(o.fl?11.4:13)*u,dpr:u*1.4});c.restore();
 c.setTransform(1,0,0,1,0,0);c.textAlign='left';c.textBaseline='alphabetic';const nm=o.sel?.length?o.sel.map(b=>b.n).join('、'):o.fl==='3F'?'中棟大樓':o.fl==='B1'?'圖書室':'全校',t1=o.fl?nm:'全區配置圖',t2=o.fl?FN[o.fl]+'平面圖':'';let y=ph?64*u:L+44*u;c.fillStyle='#6b7a87';c.font=`500 ${22*u}px ${F}`;c.fillText('開瑄國小',L,y);c.fillStyle=INK;
 const wrap=(t,m,z)=>{c.font=`700 ${z}px ${F}`;const r=[];let q='';for(const h of t){if(c.measureText(q+h).width>m){r.push(q);q=''}q+=h}r.push(q);return r};const fz=ph?40*u:46*u;y+=fz*1.35;for(const q of wrap(t1,ph?W-2*L:cw-30*u,fz)){c.fillText(q,L,y);y+=fz*1.2}if(t2){c.font=`700 ${fz}px ${F}`;c.fillText(t2,L,y);y+=fz*1.2}
 if(o.fl){let hx=L;const Fs=[o.fl,'M'+o.fl].filter(f=>D.f[f]),B=(o.sel||[]).map(clip),use=new Set([7]);for(const f of Fs)for(const r of D.f[f].R)if(!B.length||B.some(b=>ins(b,r.x,r.z)))use.add(r.t);y=ph?H*.8:y+20*u;for(const i of[...use].sort()){c.fillStyle=TYPES[i][1];c.beginPath();c.roundRect(hx,y,30*u,30*u,7*u);c.fill();c.fillStyle=INK;c.font=`500 ${23*u}px ${F}`;c.fillText(TYPES[i][0],hx+44*u,y+24*u);if(ph){hx+=W/3-10*u;if(hx>W-W/4){hx=L;y+=44*u}}else y+=46*u}}
 // 比例尺、指北（校園圖面左方為北）
 const n=[5,10,20,50].find(m=>m*s>90*u)||50,by=H-(ph?40:64)*u;c.fillStyle=INK;c.fillRect(L,by-7*u,n*s/2,7*u);c.fillStyle='#b9c2ca';c.fillRect(L+n*s/2,by-7*u,n*s/2,7*u);c.fillStyle='#6b7a87';c.font=`500 ${18*u}px ${F}`;c.fillText('0',L,by-15*u);const e=n+' 公尺';c.fillText(e,L+n*s-c.measureText(String(n)).width,by-15*u);
 const nx=ph?W-L-34*u:L+34*u,ny=(ph?by-26*u:by-104*u);c.save();c.translate(nx,ny);c.rotate(yaw);c.fillStyle=INK;c.beginPath();c.moveTo(-30*u,0);c.lineTo(8*u,-12*u);c.lineTo(0,0);c.lineTo(8*u,12*u);c.fill();c.restore();c.font=`700 ${21*u}px ${F}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=INK;c.fillText('北',nx+Math.cos(yaw)*24*u,ny+Math.sin(yaw)*24*u)}
