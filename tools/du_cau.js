// node tools/du_cau.js [môn hoặc môn-lớp…]: chạy đúng cách chọn câu của trang Tạo đề, xem ngân hàng đủ câu cho mẫu mặc định chưa.
const fs=require('fs'),vm=require('vm'),R=require('path').join(__dirname,'..')+'/';
const ctx={console,setTimeout,clearTimeout,crypto:globalThis.crypto,URLSearchParams,location:{search:'',href:'',pathname:'/taode.html',protocol:'file:'},navigator:{},document:{querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,createElement:()=>({style:{}}),addEventListener(){}},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},sessionStorage:{getItem:()=>null},addEventListener(){},fetch:async()=>({ok:false})};ctx.window=ctx;vm.createContext(ctx);
for(const f of ['js/core/util.js','js/core/nh.js','js/core/nhxuat.js','js/core/nhde.js']) vm.runInContext(fs.readFileSync(R+f,'utf8'),ctx,{filename:f});
const L=ctx.L360,NH=L.NH,DE=L.NHDE,T=JSON.parse(fs.readFileSync(R+'data/nh/taxonomy.json'));
const by=(a)=>Object.fromEntries((a||[]).map(x=>[x.id,x]));T.by={subj:by(T.subjects),dang:by(T.dang),md:by(T.md),scheme:by(T.mdSchemes),tpl:by(T.matrixTemplates),status:by(T.status)};
NH.T=T;try{Object.defineProperty(NH,'T',{value:T,configurable:true})}catch(e){}
function mt(sh,hk,tplId){const tpl=T.by.tpl[tplId];const main=sh.cd.filter(c=>!/^(CĐ|Chuyên đề)/.test(c.ten));let c=main.filter(c=>!hk||c.hk===hk).map(c=>c.id);if(!c.length)c=main.slice(0,hk===2?main.length:Math.max(1,Math.ceil(main.length/2))).map(c=>c.id).slice(hk===2?Math.floor(main.length/2):0);
 if(c.length>8){const co=id=>sh.q.filter(q=>q.cd===id).length;const g=new Set(c.slice().sort((a,b)=>co(b)-co(a)).slice(0,8));c=c.filter(i=>g.has(i))}
 const m=DE.fromTemplate(tpl,sh,c);return DE.autoDistribute(m,DE.availability(sh,m,{draft:true}))}
const ds=process.argv.slice(2),all=fs.readdirSync(R+'data/nh/q').map(f=>f.replace('.json','')).filter(k=>!ds.length||ds.some(d=>k===d||k.startsWith(d+'-')&&/^\d+$/.test(k.slice(d.length+1))));
let ok=0,tot=0;
for(const k of all){const j=JSON.parse(fs.readFileSync(R+`data/nh/q/${k}.json`));const sh={mon:j.mon,lop:j.lop,cd:j.cd,tl:{},q:j.q.map(q=>Object.assign({mon:j.mon,lop:j.lop,_st:'ai',nguon:j.nguon},q))};
 const o=[];for(const hk of [1,2,0]){const m=mt(sh,hk,j.mon==='ngu-van'?'tu-luan':'cv7991'),p=DE.autoPick(sh,m,{}, {draft:true});let can=0,co=0;const th={};m.rows.forEach((r,ri)=>m.parts.forEach((pt,pi)=>DE.levels(m.scheme).forEach(l=>{const n=+(r.cells[`${pi}|${l.id}`]||0),c=(p[DE.cellKey(ri,pi,l.id)]||[]).length;can+=n;co+=c;if(c<n){const kk=pt.dang+' '+l.id;th[kk]=(th[kk]||0)+n-c}})));tot++;if(co>=can)ok++;o.push(`${hk===0?'cả năm':'HK'+hk} ${co}/${can}${co<can?' thiếu '+Object.entries(th).map(x=>x.join(':')).join(' '):''}`)}
 console.log(k.padEnd(15),o.join(' | '))}
console.log('đủ',ok,'/',tot);
