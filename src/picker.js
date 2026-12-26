// 選角畫面：沿用原版小宇宙 yuzu/picker.js，只改匯入與樣式
import * as T from 'three'
import CSS_ from './picker.css'

const options=[
 ['hair','髮型',['側分短髮','柔順長髮','雙丸子','雙馬尾','呆毛鍋蓋頭','斜梳短髮','蓬鬆捲髮','中分短髮']],
 ['face','表情',['微笑','開懷','眨眼','驚喜','生氣','害羞','睏倦']],
 ['shirt','穿搭',['海松圓領','海風條紋','柚花短袖','森林開衫','莓果格紋','櫻桃娃娃領','海鹽水手服','紫藤吊帶褲','雛菊針織衫']],
 ['left','鞋子',['休閒鞋','雨靴','蝴蝶結鞋']]]
const colors=['#392734','#693427','#aa5837','#cd874d','#684461','#334862']
export async function chooseResident({loadHero,mount=document.body,initial={},title='開瑄小宇宙',confirm='出發去小島',heading='選擇你的角色',lead='',name=null,skip=''}={}){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
 mount.append(host)
 root.innerHTML=`<style>${CSS_}</style>
 <main><div class="cloud"></div><div class="cloud small"></div><div class="water"></div>
 <section><div class="stage"><div class="brand"><i></i><b></b></div>
 <div class="pod"></div><canvas aria-label="角色預覽，拖曳可旋轉"></canvas>
 <div class="turn"><button aria-label="向左轉" data-turn="-1">↶</button><span>轉個身</span><button aria-label="向右轉" data-turn="1">↷</button></div></div>
 <article><header><div><h1></h1><p class="lead"></p></div><button id="random">⚄ 隨機搭配</button></header>
 <div class="who"><label for="nm">暱稱</label><input id="nm" maxlength="8" autocomplete="off" placeholder="取個名字（最多 8 字）"></div>
 <div id="rows"></div><button id="go" disabled>正在準備角色…</button><button id="skip" hidden></button></article></section></main>`
 const $=s=>root.querySelector(s),canvas=$('canvas'),go=$('#go')
 $('.brand b').textContent=title;$('h1').textContent=heading;$('.lead').textContent=lead;$('.lead').hidden=!lead
 const nm=$('#nm');if(name===null)$('.who').hidden=true;else nm.value=name||''
 nm.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!go.disabled)go.click()});nm.addEventListener('keyup',e=>e.stopPropagation())
 let quit=null;const sk=$('#skip');if(skip){sk.hidden=false;sk.textContent=skip;sk.onclick=()=>quit&&quit()}
 const state={hair:4,face:0,shirt:5,left:0,color:1}
 for(let [key,,items] of [...options,['color','',colors]])if(Number.isInteger(initial[key])&&items[initial[key]])state[key]=initial[key]
 let model
 function apply(){
 for(let [key,,items] of options){
 $('#'+key).textContent=items[state[key]]
 if(model)for(let i=0;i<items.length;i++)for(let prefix of [key,({face:'mouth',shirt:'pants',left:'right'})[key]].filter(Boolean)){
 let node=model.getObjectByName(prefix+i);node.visible=i===state[key]
 if(node.visible&&key==='hair')node.traverse(o=>{if(o.isMesh)o.material.color.set(colors[state.color])})
 }
 }
 root.querySelectorAll('[data-color]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.color)))
 }
 for(let [key,name,items] of options){
 let row=document.createElement('div');row.className='row'
 row.innerHTML=`<label>${name}</label><div><button aria-label="上一個${name}">‹</button><strong id="${key}" aria-live="polite"></strong><button aria-label="下一個${name}">›</button></div>`
 row.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{state[key]=(state[key]+items.length+(i?1:-1))%items.length;apply()})
 $('#rows').append(row)
 if(key==='hair'){
 let palette=document.createElement('div');palette.className='palette';palette.innerHTML='<label>髮色</label>'
 colors.forEach((c,i)=>{let b=document.createElement('button');b.dataset.color=i;b.style.background=c;b.setAttribute('aria-label',['深栗','咖啡','赤褐','蜂蜜','莓紫','藍黑'][i]);b.onclick=()=>{state.color=i;apply()};palette.append(b)})
 $('#rows').append(palette)
 }
 }
 $('#random').onclick=()=>{for(let [key,,items] of [...options,['color','',colors]])state[key]=(state[key]+1+Math.floor(Math.random()*(items.length-1)))%items.length;apply()}
 apply()
 let g,r
 try{
 r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 g=await loadHero()
 }catch(e){go.textContent='載入失敗，點此重試';go.disabled=false;go.onclick=()=>location.reload();throw e}
 model=g.scene;model.traverse(o=>{if(o.isMesh)o.frustumCulled=false});apply()
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,20),light=new T.DirectionalLight(0xfff2de,2)
 light.position.set(-3,6,5);scene.add(model,light,new T.HemisphereLight(0xfffdff,0xffdfbb,1.8));cam.position.set(0,.64,5)
 const mixer=new T.AnimationMixer(model),clock=new T.Clock()
 let angle=0
 function resize(){
 let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
 r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(w,h,false)
 cam.top=Math.max(.755,.57*h/w);cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))angle+=e.movementX*.018}
 root.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>angle+=Number(b.dataset.turn)*Math.PI/4)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!reduced)mixer.clipAction(g.animations.find(a=>a.name==='Idle_9')).play()
 r.setAnimationLoop(()=>{mixer.update(Math.min(clock.getDelta(),.06));model.rotation.y+=(angle-model.rotation.y)*(reduced?1:.2);r.render(scene,cam)})
 go.textContent=confirm+'　→';go.disabled=false
 return new Promise(resolve=>{const end=skipped=>{
 observer.disconnect();r.setAnimationLoop(null);mixer.stopAllAction();mixer.uncacheRoot(model);model.rotation.y=0;model.removeFromParent()
 r.dispose();host.remove()
 resolve({model,animations:g.animations,selection:{...state},name:nm.value.trim().slice(0,8),skipped})
 };go.onclick=()=>end(false);quit=()=>end(true)})
}
