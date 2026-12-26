// 模型檔用 gzip 壓過（檔名不變）：下載後看開頭兩個位元組，壓過的就解開再交給 GLTFLoader
import{gunzipSync}from'three/examples/jsm/libs/fflate.module.js';
export async function glb(L,url,onp){
 const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);
 const tot=+r.headers.get('content-length')||0,rd=r.body?.getReader();let u;
 if(rd){const a=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);n+=value.length;onp?.({loaded:n,total:tot>=n?tot:0})}u=new Uint8Array(n);let o=0;for(const c of a){u.set(c,o);o+=c.length}}else u=new Uint8Array(await r.arrayBuffer());
 if(u[0]===31&&u[1]===139){let v=null;if(self.DecompressionStream)try{v=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch{}u=v||gunzipSync(u)}
 return L.parseAsync(u.byteOffset||u.byteLength!==u.buffer.byteLength?u.slice().buffer:u.buffer,'')}
