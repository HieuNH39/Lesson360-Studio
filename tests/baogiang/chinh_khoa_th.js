// Quy tắc báo giảng: chính khoá trước, TH sau; tính bù theo bảng phân chia số tiết. Chạy: node tests/baogiang/chinh_khoa_th.js
const fs=require('fs'),vm=require('vm'),path=require('path'),goc=path.join(__dirname,'../..')+'/';
const u={vals:o=>o&&typeof o==='object'?Object.values(o):[],entries:o=>o?Object.entries(o):[],pad:(n,w=2)=>String(n).padStart(w,'0'),loadScript:async()=>{}};
const w={L360:{u,store:{}}};vm.runInNewContext(fs.readFileSync(goc+'js/core/baogiang.js','utf8'),{window:w,console,Date,Set,Map,Math,JSON,Object,String,Number,Array,RegExp,Error});
const BG=w.L360.BaoGiang;
const syl={};for(const k of [6,7,8,9,10,11,12])syl[k]=JSON.parse(fs.readFileSync(goc+'data/baogiang/2026-2027/K'+k+'.json','utf8'));
const st=JSON.parse(fs.readFileSync(goc+'data/baogiang/2026-2027/sotiet.json','utf8'));
let dat=0,tong=0;const kt=(t,a,b)=>{tong++;const ok=JSON.stringify(a)===JSON.stringify(b);dat+=ok;console.log((ok?'ĐẠT   ':'TRƯỢT ')+t+(ok?'':'\n        có : '+JSON.stringify(a)+'\n        cần: '+JSON.stringify(b)))};
let R=0;const tiet=(ds,mon,lop,them)=>ds.map(([thu,buoi,tkb,ppct])=>Object.assign({r:++R,thu:String(thu),buoi,tkb:String(tkb),kieu:'Lên lớp',mon,lop,ppct:ppct||'',note:''},them||{}));
const tuan=(w,rows)=>({tuan:w,from:new Date(2026,8,7+7*(w-1)),rows});
const so=(o)=>Object.fromEntries(Object.entries(o).map(([w,rows])=>[w,{src:'tep',rows}]));
const ra=(r,lop,mon)=>r.rows.filter(x=>x.lop===lop&&(!mon||x.mon===mon)).map(x=>x.out);
const F=(t,o)=>BG.fill(t,Object.assign({syl,sotiet:st},o));
const N5=[[2,'SANG',1],[3,'SANG',4],[4,'CHIEU',2],[5,'SANG',3],[6,'SANG',5]];
// 1. Ví dụ: Văn 5 tiết → 3 chính khoá rồi TH1, TH2
let r=F(tuan(1,tiet(N5,'Ngữ Văn','10A1')),{});kt('Văn 10 tuần 1, 5 tiết: 1 2 3 TH1 TH2',ra(r,'10A1'),['1','2','3','TH1','TH2']);
// 2. Mất một tiết: 3 chính khoá + TH1, tuần sau 4 5 6 TH2 TH3
r=F(tuan(1,tiet(N5.slice(0,4),'Ngữ Văn','10A1')),{});kt('  còn 4 tiết: 1 2 3 TH1',ra(r,'10A1'),['1','2','3','TH1']);
let s1=so({1:tiet([[2,'SANG',1,'1'],[3,'SANG',4,'2'],[4,'CHIEU',2,'3'],[5,'SANG',3,'TH1']],'Ngữ Văn','10A1')});
r=F(tuan(2,tiet(N5,'Ngữ Văn','10A1')),{ledger:s1});kt('  tuần sau: 4 5 6 TH2 TH3',ra(r,'10A1'),['4','5','6','TH2','TH3']);
// 3. Tệp xáo thứ tự dòng: vẫn theo thời gian
const xao=tiet([[6,'SANG',5],[2,'SANG',1],[5,'SANG',3],[3,'SANG',4],[4,'CHIEU',2]],'Ngữ Văn','10A1');r=F(tuan(1,xao),{});kt('  tệp xáo dòng vẫn theo thời gian',r.rows.map(x=>x.out),['TH2','1','TH1','2','3']);
// 4. Tuần chỉ còn 2 tiết: dãy số lùi sang tuần sau, không báo dồn
let s2=so({1:tiet([[2,'SANG',1,'1'],[3,'SANG',4,'2'],[4,'CHIEU',2,'3'],[5,'SANG',3,'TH1'],[6,'SANG',5,'TH2']],'Ngữ Văn','10A1'),2:tiet([[2,'SANG',1,'4'],[3,'SANG',4,'5']],'Ngữ Văn','10A1')});
r=F(tuan(3,tiet(N5,'Ngữ Văn','10A1')),{ledger:s2});kt('  tuần 2 chỉ có 2 tiết: tuần 3 vẫn 3 chính khoá rồi TH, 6 7 8 TH3 TH4',ra(r,'10A1'),['6','7','8','TH3','TH4']);
{ // Tuần thi giữa kì lớp chỉ còn một tiết chính khoá: hai tuần sau vẫn phải có TH, không coi là nợ tiết
  const T=[[2,'SANG',2],[3,'CHIEU',1],[4,'SANG',4],[6,'SANG',1]],ke=(m)=>T.map((t,i)=>[...t,m[i]]).filter(t=>t[3]);
  const l=so({6:tiet(ke(['16','17','18']),'Ngữ Văn','11A2'),7:tiet(ke(['19','20','21']),'Ngữ Văn','11A2'),8:tiet(ke(['22']),'Ngữ Văn','11A2')});
  const can={9:['23','24','25','TH1'],10:['26','27','28','TH2'],11:['29','30','31','TH3']};
  for(const w of [9,10,11]){r=F(tuan(w,tiet(T,'Ngữ Văn','11A2')),{ledger:l});kt('  sau tuần thi giữa kì, tuần '+w+': '+can[w].join(' '),ra(r,'11A2'),can[w]);l[w]={src:'web',rows:r.rows.map(x=>Object.assign({},x,{ppct:x.out}))};}
  r=F(tuan(9,tiet(T,'Ngữ Văn','11A2')),{ledger:Object.assign({},l,{9:undefined,8:so({8:tiet([[2,'SANG',2,'22'],[3,'CHIEU',1,'TH7']],'Ngữ Văn','11A2')})[8]})});kt('  đã báo đến TH7 thì tuần 9 là 23 24 25 TH8',ra(r,'11A2'),['23','24','25','TH8']);
  // Chậm quá nhiều, theo nhịp 3 tiết không kịp hết học kì I thì mới báo thêm chính khoá và nói rõ
  r=F(tuan(17,tiet(T,'Ngữ Văn','11A2')),{ledger:so({16:tiet(ke(['40','41','42','TH9']),'Ngữ Văn','11A2')})});kt('  tuần 17 còn 8 tiết chính khoá: 43 44 45 46, ghi rõ báo thêm',[ra(r,'11A2'),r.info['11|Ngữ Văn|11A2'].them],[['43','44','45','46'],1]);
}
// 5. Toán: HK1 3+1, HK2 3+2
const T4=N5.slice(0,4);r=F(tuan(1,tiet(T4,'Toán','10A1')),{});kt('Toán 10 học kì I, 4 tiết: 3 chính khoá + 1 TH',ra(r,'10A1'),['1','2','3','TH1']);
r=F(tuan(19,tiet(N5,'Toán','10A1')),{last:{'10|Toán|10A1':'KTCHK1.2'},lastTH:{'10|Toán|10A1':'TH18'}});kt('Toán 10 học kì II, 5 tiết: 3 + 2 TH',ra(r,'10A1'),['45','46','47','TH19','TH20']);kt('  không báo nhầm học kì',r.rows.map(x=>x.lv),['','','','','']);
// THCS: Toán 4 + TH theo kì
const N6=[...N5,[6,'CHIEU',1]];r=F(tuan(1,tiet(N6,'Toán','7A1')),{});kt('Toán 7 học kì I, 6 tiết: 4 + 2 TH',ra(r,'7A1'),['1','2','3','4','TH1','TH2']);
r=F(tuan(1,tiet(N5,'Toán','6A1')),{});kt('Toán 6 học kì I, 5 tiết: 4 + 1 TH',ra(r,'6A1'),['1','2','3','4','TH1']);
r=F(tuan(1,tiet(N5.slice(0,4),'Toán','6E1')),{});kt('Toán 6E1 (năng khiếu Anh) không có TH: 1 2 3 4',ra(r,'6E1'),['1','2','3','4']);
// 6. Lớp 12 tự chọn
r=F(tuan(9,tiet([[2,'CHIEU',1],[4,'SANG',4]],'Lịch sử','12A1')),{last:{'12|Lịch sử|12A1':'15'}});kt('Lịch sử 12, 2 tiết: 16 17 như đã báo',ra(r,'12A1'),['16','17']);
r=F(tuan(9,tiet([[2,'CHIEU',1],[4,'SANG',4],[5,'SANG',1],[6,'SANG',2]],'Lịch sử','12A1')),{last:{'12|Lịch sử|12A1':'15'}});kt('  4 tiết: 16 17 TH1 TH2',ra(r,'12A1'),['16','17','TH1','TH2']);
// 7. Giáo viên Văn báo theo cách cũ, mọi tiết là chính khoá
const W=(a)=>a;const ha=so({15:tiet([[2,'CHIEU',2,'47'],[3,'SANG',5,'48'],[4,'CHIEU',3,'49'],[6,'SANG',2,'OTCHK1']],'Ngữ Văn','11A2'),16:tiet([[2,'CHIEU',2,'50'],[3,'SANG',5,'51'],[4,'CHIEU',3,'52'],[6,'SANG',2,'53']],'Ngữ Văn','11A2')});
r=F(tuan(17,tiet([[3,'CHIEU',1],[4,'SANG',3],[5,'SANG',2]],'Ngữ Văn','11A2')),{ledger:ha});kt('Giáo viên Văn 11A2 tuần 17, sổ cũ đã báo lấn sang học kì II: còn lại là TH',ra(r,'11A2'),['TH1','TH2','TH3']);kt('  đang nhanh 6 tiết',r.info['11|Ngữ Văn|11A2'].khoach.lech,6);
r=F(tuan(17,tiet([[3,'CHIEU',1],[4,'SANG',3],[5,'SANG',2]],'Ngữ Văn','11A2')),{ledger:ha,cq:{'11|Ngữ Văn|11A2':3}});kt('  đặt tay 3 tiết chính khoá: 54 55 56',ra(r,'11A2'),['54','55','56']);
r=F(tuan(17,tiet([[3,'CHIEU',1],[4,'SANG',3],[5,'SANG',2]],'Ngữ Văn','11A2')),{ledger:ha,cq:{'11|Ngữ Văn|11A2':0}});kt('  đặt 0 tiết chính khoá: TH1 TH2 TH3',ra(r,'11A2'),['TH1','TH2','TH3']);
// 8. Giáo viên Địa: sổ có tuần 11, thiếu 12–16, tính bù theo bảng số tiết
const toi=so({11:[...tiet([[2,'SANG',2,'14'],[4,'CHIEU',2,'15']],'Địa lí','6A1'),...tiet([[2,'CHIEU',1,'14']],'Địa lí','7A1'),...tiet([[2,'CHIEU',3,'14']],'Địa lí','9A3'),...tiet([[6,'SANG',4,'10']],'GDĐP','7A1')]});
const t17=[...tiet([[4,'CHIEU',2]],'Địa lí','6A1'),...tiet([[2,'CHIEU',1],[4,'SANG',2]],'Địa lí','7A1'),...tiet([[2,'CHIEU',3],[5,'SANG',1]],'Địa lí','9A3'),...tiet([[5,'SANG',4]],'GDĐP','7A1')];
r=F(tuan(17,t17),{ledger:toi});kt('Giáo viên Địa tuần 17, thiếu tuần 12–16: Địa 6 = OTCHK1',ra(r,'6A1','Địa lí'),['OTCHK1']);kt('  Địa 7 = 22 23',ra(r,'7A1','Địa lí'),['22','23']);kt('  Địa 9 = 22 23',ra(r,'9A3','Địa lí'),['22','23']);kt('  GDĐP 7 = 16',ra(r,'7A1','GDĐP'),['16']);kt('  tuần phải xử lí',r.chan,[12,13,14,15,16]);
r=F(tuan(17,t17.map(x=>({...x}))),{ledger:Object.assign({},toi,so({16:[...tiet([[4,'CHIEU',2,'23']],'Địa lí','6A1'),...tiet([[2,'CHIEU',1,'20'],[4,'SANG',2,'21']],'Địa lí','7A1'),...tiet([[2,'CHIEU',3,'20'],[5,'SANG',1,'21']],'Địa lí','9A3'),...tiet([[5,'SANG',4,'15']],'GDĐP','7A1')]}))});kt('  có tệp tuần 16: không còn bắt xử lí tuần 12–15',[r.chan,ra(r,'7A1','Địa lí'),ra(r,'7A1','GDĐP')],[[],['22','23'],['16']]);
r=F(tuan(17,t17.map(x=>({...x}))),{});kt('  chưa có sổ: gợi ý theo bảng số tiết',r.rows.map(x=>x.alt),['OTCHK1','22','23','22','23','16']);
r=F(tuan(17,t17.map(x=>({...x}))),{theoKH:Object.fromEntries(['6|Địa lí|6A1','7|Địa lí|7A1','9|Địa lí|9A3','7|GDĐP|7A1'].map(k=>[k,1]))});kt('  bấm dùng theo bảng số tiết',r.rows.map(x=>x.out),['OTCHK1','22','23','22','23','16']);
// 9. Tiết kiểm tra, dạy thay, chọn tay
r=F(tuan(18,tiet([[2,'SANG',1],[3,'SANG',2]],'Toán','10A1')),{last:{'10|Toán|10A1':'OTCHK1'},kt:{'10|Toán|10A1':'khong'}});kt('Toán: chọn không báo tiết kiểm tra',ra(r,'10A1'),['45','46']);
r=F(tuan(2,tiet(N5,'Ngữ Văn','10A1')),{ledger:s1,fix:{}});const f={};f[r.rows[1].r]='TH2';r=F(tuan(2,r.rows.map(x=>({...x,ppct:''}))),{ledger:s1,fix:f});kt('Chọn tay TH2 ở tiết thứ hai: các tiết còn lại 4 5 6 rồi TH3',ra(r,'10A1'),['4','TH2','5','6','TH3']);
r=F(tuan(1,tiet(N5,'Ngữ Văn','10A1')),{th:{'10|Ngữ Văn|10A1':'khong'}});kt('Chọn không báo TH: 1 2 3 4 5',ra(r,'10A1'),['1','2','3','4','5']);
r=F(tuan(20,tiet(N5,'Ngữ văn','6A1')),{last:{'6|Ngữ văn|6A1':'65'},lastTH:{'6|Ngữ văn|6A1':'TH36'}});kt('Văn 6 học kì II: Syllabus hết mã TH thì báo rõ, không điền bừa',[ra(r,'6A1'),r.rows[4].lv],[['66','67','68','69',''],'bad']);console.log('        ',r.rows[4].flag);
// 10. Kiểm tra tại lớp (sáu môn) và kiểm tra tập trung (các môn còn lại)
const lopKT=['GDĐP','HĐTN','Mĩ thuật','Âm nhạc','Giáo dục thể chất','Tin học'],moi=[...new Set(Object.values(syl).flatMap(d=>Object.keys(d.mon)))];
kt('Chỉ sáu môn kiểm tra tại lớp',moi.filter(m=>!BG.skipKT(m)).sort(),lopKT.slice().sort());
const mot=(w,mon,lop,n,o)=>{const k=BG.khoiOf(lop),key=BG.keyOf(k,BG.monList(syl[k],mon).name,lop),l={};if(o.last!=null)l.last={[key]:o.last};if(o.th!=null)l.lastTH={[key]:o.th};r=F(tuan(w,tiet([...N5,[6,'CHIEU',1],[7,'SANG',1]].slice(0,n),mon,lop)),Object.assign(l,o.them||{}));return ra(r,lop)};
kt('Toán 10 bỏ qua KTGHK1',mot(9,'Toán','10A1',3,{last:'OTGHK1',th:'TH7'}),['25','26','27']);
kt('KHTN 7, GDQP 10 bỏ qua tiết kiểm tra',[mot(9,'Khoa học Tự nhiên','7A1',1,{last:'OTGHK1'})[0].startsWith('KT'),mot(9,'GDQP-AN','10A1',1,{last:'8'})[0].startsWith('KT')],[false,false]);
kt('Công nghệ 6: tiết 9 là kiểm tra giữa kì, tập trung nên sang tiết 10',mot(9,'Công nghệ','6A1',1,{last:'8'}),['10']);
kt('Tin học 6, 10 báo tiết kiểm tra',[mot(9,'Tin học','6A1',1,{last:'8'}),mot(18,'Tin học','10A1',1,{last:'OTCHK1'})],[['9'],['KTCHK1']]);
kt('GDĐP 12, Thể chất 10 báo tiết kiểm tra',[mot(16,'GDĐP','12A1',1,{last:'14'}),mot(17,'Giáo dục thể chất','10A1',1,{last:'31'})],[['KTCHK1'],['KTCHK1']]);
kt('Tiếng Anh 6: bỏ 1ST-TERM TEST (47, 48)',mot(16,'Tiếng Anh','6A1',2,{last:'46'}),['49','50']);
// 11. Học kì I: hết tiết chính khoá thì các tiết còn lại là TH, sang tuần 19 mới tới tiết của học kì II
kt('Văn 11 tuần 17: 49, OTCHK1 rồi TH5',mot(17,'Ngữ Văn','11A2',3,{last:'48',th:'TH4'}),['49','OTCHK1','TH5']);
kt('  tuần 18: toàn TH',mot(18,'Ngữ Văn','11A2',4,{last:'OTCHK1',th:'TH5'}),['TH6','TH7','TH8','TH9']);
kt('  tuần 19: 50 51 52 TH10',mot(19,'Ngữ Văn','11A2',4,{last:'OTCHK1',th:'TH9'}),['50','51','52','TH10']);
kt('Địa lí 6 tuần 18 còn một tiết: báo tiếp, có ghi rõ là tiết học kì II',[mot(18,'Địa lí','6A1',1,{last:'OTCHK1'}),r.rows[0].lv],[['24'],'info']);
{ // Dạy đủ 18 tuần theo bảng số tiết (tuần kiểm tra bớt đúng số tiết kiểm tra) thì vừa hết chính khoá và TH của học kì I
  const sai=[];
  for(const [mon,k,ck,th] of [['Toán',10,'44','TH18'],['Ngữ Văn',10,'','TH36'],['Ngữ Văn',11,'OTCHK1','TH36'],['Toán',6,'','TH18'],['Toán',12,'','TH36']]){
    const lop=k+'A1',key=BG.keyOf(k,BG.monList(syl[k],mon).name,lop),led={},rows=syl[k].mon[BG.monList(syl[k],mon).name],c=rows.filter(x=>!BG.isTH(x));let cuoi;
    let truoc=0;for(let w=1;w<=18;w++){const q=BG.soTiet(st,k,BG.monList(syl[k],mon).name,lop,w),n=q.c+q.th-c.slice(truoc,truoc+q.c).filter(BG.isKT).length;truoc+=q.c;
      const R0=F(tuan(w,tiet([...N5,[6,'CHIEU',1],[7,'SANG',1]].slice(0,n),mon,lop)),{ledger:led});led[w]={src:'web',rows:R0.rows.map(x=>Object.assign({},x,{ppct:x.out}))};cuoi=R0;if(R0.rows.some(x=>!x.out||x.lv))sai.push([mon,k,w,R0.rows.map(x=>x.out+' '+x.flag)]);}
    const da=Object.values(led).flatMap(x=>x.rows.map(y=>y.ppct)),hk1=c.slice(0,truoc).filter(x=>!BG.isKT(x)).map(x=>x[0]);
    if(da.filter(x=>!/^TH/.test(x)).join()!==hk1.join()||cuoi.lastTH[key]!==th)sai.push([mon,k,'thiếu',hk1.filter(x=>!da.includes(x)),cuoi.lastTH[key]]);
    const kh=F(tuan(19,tiet(N5,mon,lop)),{ledger:led}).info[key].khoach;if(kh.lech||kh.th!==th)sai.push([mon,k,'lệch kế hoạch',kh]);
  }
  kt('Toán, Văn dạy đủ 18 tuần: vừa hết chính khoá và TH của học kì I, khớp bảng số tiết',sai,[]);
}
// 12. Làm lại tuần cũ từ tệp đã điền sẵn, sổ chưa có tuần nào trước đó
const cu11=()=>tuan(11,[...tiet([[2,'CHIEU',2,'31'],[3,'SANG',5,'32'],[4,'CHIEU',3,'33'],[6,'SANG',2,'34']],'Ngữ Văn','11A2'),...tiet([[5,'SANG',1,'20']],'Ngữ Văn','11A3',{kieu:'Dạy thay'}),...tiet([[5,'SANG',4,'11']],'Chuyên đề Ngữ văn','11A3')]);
r=F(cu11(),{redo:true});kt('Làm lại tuần 11 đã điền sẵn 31 32 33 34: 31 32 33 TH1',ra(r,'11A2'),['31','32','33','TH1']);kt('  giữ mã tiết dạy thay, chuyên đề không đổi',[ra(r,'11A3','Ngữ Văn'),ra(r,'11A3','Chuyên đề Ngữ văn'),r.need.length],[['20'],['11'],0]);
r=F(cu11(),{redo:true,lastTH:{'11|Ngữ Văn|11A2':'TH20'}});kt('  chọn TH đã báo đến TH20: 31 32 33 TH21',ra(r,'11A2'),['31','32','33','TH21']);
{const l12=so({12:tiet([[2,'CHIEU',2,'35'],[3,'SANG',5,'33']],'Ngữ Văn','11A2')});r=F(cu11(),{redo:true,ledger:l12});const a=r.rows.some(x=>/làm lại tuần 12/.test(x.flag));r=F(cu11(),{redo:true,ledger:l12,khac:[{tuan:12,rows:[]}]});kt('  tuần sau trùng mã thì nhắc, đang chờ làm lại thì không nhắc',[a,r.rows.some(x=>/làm lại tuần 12/.test(x.flag))],[true,false]);}
// 13. Sổ không có tiết TH nào và cũng không đủ từ tuần 1: phải hỏi đã báo TH đến số mấy, không tự đánh lại từ TH1
{const key='11|Ngữ Văn|11A2',V=(...c)=>tiet(c.map((x,i)=>[2+i,'SANG',1,x]),'Ngữ Văn','11A2'),t9=(...c)=>tuan(9,V(...(c.length?c:['','','','']))),hoi=(o,t)=>F(t||t9(),o).info[key].moTH;
 const s78=so({7:V('19','20','21'),8:V('22')}),s7=so({7:V('19','20','21','TH7'),8:V('22')}),s1=so({1:V('1','2','3'),7:V('19','20','21'),8:V('22')});
 kt('Sổ tuần 7, 8 không có tiết TH: hỏi số TH',hoi({ledger:s78}),true);
 kt('  sổ có TH7, sổ có từ tuần 1, đã chọn số TH, chọn không báo TH: không hỏi',[hoi({ledger:s7}),hoi({ledger:s1}),hoi({ledger:s78,lastTH:{[key]:''}}),hoi({ledger:s78,lastTH:{[key]:'TH7'}}),hoi({ledger:s78,th:{[key]:'khong'}})],[false,false,false,false,false]);
 kt('  sổ có TH7: báo tiếp TH8',ra(F(t9(),{ledger:s7}),'11A2'),['23','24','25','TH8']);
 kt('  chọn TH7 trên trang: báo tiếp TH8',ra(F(t9(),{ledger:s78,lastTH:{[key]:'TH7'}}),'11A2'),['23','24','25','TH8']);
 kt('  chọn tay tiết chính khoá đã báo đến: vẫn hỏi số TH',hoi({last:{[key]:'22'}}),true);
 kt('  tệp điền sẵn chỉ có chính khoá thì hỏi, tệp đã có mã TH thì không',[hoi({redo:true},t9('23','24','25','26')),hoi({redo:true},t9('23','24','25','TH8')),ra(F(t9('23','24','25','TH8'),{redo:true}),'11A2')],[true,false,['23','24','25','TH8']]);
 kt('  tiến độ lưu có số TH: không hỏi, báo tiếp',[hoi({prev:{[key]:{code:'22',th:'TH7',tuan:8}}}),ra(F(t9(),{prev:{[key]:{code:'22',th:'TH7',tuan:8}}}),'11A2')],[false,['23','24','25','TH8']]);
 kt('  môn không có tiết TH, và tuần 1: không hỏi',[F(tuan(9,tiet([[5,'SANG',4,'']],'Chuyên đề Ngữ văn','11A3')),{last:{'11|Chuyên đề Ngữ văn|11A3':'8'}}).info['11|Chuyên đề Ngữ văn|11A3'].moTH,F(tuan(1,V('','','','')),{}).info[key].moTH],[false,false]);
}
// 14. Chỉ đúng tuần đã báo theo cách cũ (toàn chính khoá) ở mọi môn có tiết TH; tuần báo đúng quy tắc thì không nhắc
{const NG=[[2,'SANG'],[3,'SANG'],[4,'SANG'],[5,'SANG'],[6,'SANG'],[7,'SANG'],[2,'CHIEU'],[3,'CHIEU']],cu=[],dung=[];let mon=0;
 for(const k of [6,7,8,9,10,11,12])for(const ten of Object.keys(syl[k].mon).filter(t=>syl[k].mon[t].some(BG.isTH))){mon++;
  const lop=k+'A1',key=BG.keyOf(k,ten,lop),c=syl[k].mon[ten].filter(x=>!BG.isTH(x)&&!BG.isKT(x)).map(x=>x[0]),n=w=>{const q=BG.soTiet(st,k,ten,lop,w);return q.c+q.th},dong=(m)=>tiet(m.map((x,i)=>[...NG[i],2,x]),ten,lop);
  let p=0;const l1={};for(const w of [9,10,11])l1[w]={src:'web',rows:dong(Array.from({length:n(w)},()=>c[p++]))};
  const a=BG.tuanThieuTH(syl,st,l1);if(JSON.stringify(a[key])!=='[9,10,11]')cu.push([k,ten,a]);
  const l2={};for(let w=1;w<=18;w++)l2[w]={src:'tep',rows:F(tuan(w,dong(Array(n(w)).fill(''))),{ledger:l2}).rows.map(x=>Object.assign({},x,{ppct:x.out}))};
  const b=BG.tuanThieuTH(syl,st,l2);if(Object.keys(b).length)dung.push([k,ten,b]);}
 kt(`${mon} môn–khối có TH: tuần báo toàn chính khoá được chỉ đúng`,cu,[]);kt('  18 tuần báo đúng quy tắc: không nhắc tuần nào',dung,[]);
 const V=(m,o)=>({9:Object.assign({src:'web',rows:tiet(m.map((x,i)=>[...NG[i],2,x]),'Ngữ Văn','11A2')},o)}),T=(l,th)=>Object.values(BG.tuanThieuTH(syl,st,l,th)).flat();
 kt('  tuần chỉ còn 3 tiết, tuần tính bằng bản mới, lớp chọn không báo TH, tiết dạy thay: không nhắc',[T(V(['23','24','25'])),T(V(['23','24','25','26'],{ban:'x'})),T(V(['23','24','25','26']),{'11|Ngữ Văn|11A2':'khong'}),T({9:{rows:[...V(['23','24','25'])[9].rows,...tiet([[6,'SANG',2,'26']],'Ngữ Văn','11A2',{kieu:'Dạy thay'})]}})],[[],[],[],[]]);
}
console.log(`${dat}/${tong} đạt`);process.exit(dat===tong?0:1);
