'use strict';
const http=require('http'); const fs=require('fs');const path=require('path');const crypto=require('crypto');
const PORT=Number(process.env.PORT||3000);const rooms=new Map();
const money=[0,100,200,300,500,1000,2000,3000,5000,10000,20000,50000,100000];
const questions=[
 ['น้ำแข็งเปลี่ยนเป็นน้ำเรียกว่ากระบวนการใด',['การหลอมเหลว','การแข็งตัว','การควบแน่น','การระเหิด'],0],
 ['น้ำเปลี่ยนเป็นน้ำแข็งเรียกว่าอะไร',['การระเหิดกลับ','การกลายเป็นไอ','การแข็งตัว','การหลอมเหลว'],2],
 ['ไอน้ำเปลี่ยนเป็นหยดน้ำเรียกว่าอะไร',['การหลอมเหลว','การควบแน่น','การระเหิด','การเดือด'],1],
 ['น้ำกลายเป็นไอจัดเป็นการเปลี่ยนสถานะจากอะไรเป็นอะไร',['แก๊สเป็นของเหลว','ของแข็งเป็นแก๊ส','ของเหลวเป็นแก๊ส','ของเหลวเป็นของแข็ง'],2],
 ['ลูกเหม็นเปลี่ยนจากของแข็งเป็นแก๊สโดยตรง เรียกว่าอะไร',['การระเหิด','การหลอมเหลว','การแข็งตัว','การควบแน่น'],0],
 ['ไอน้ำเปลี่ยนเป็นผลึกน้ำแข็งโดยตรง เรียกว่าอะไร',['การกลายเป็นไอ','การระเหิดกลับ','การระเหิด','การหลอมเหลว'],1],
 ['กระบวนการใดเป็นการดูดความร้อน',['การแข็งตัว','การควบแน่น','การหลอมเหลว','การระเหิดกลับ'],2],
 ['กระบวนการใดเป็นการคายความร้อน',['การระเหิด','การกลายเป็นไอ','การหลอมเหลว','การควบแน่น'],3],
 ['ขณะน้ำแข็งบริสุทธิ์กำลังหลอมเหลวที่ความดันคงที่ อุณหภูมิเป็นอย่างไร',['เพิ่มขึ้นตลอดเวลา','ลดลงตลอดเวลา','คงที่ในช่วงหลอมเหลว','สูงกว่า 100 °C'],2],
 ['ความร้อนแฝงจำเพาะในหน่วย SI มีหน่วยใด',['จูลต่อกิโลกรัม (J/kg)','จูลต่อเคลวิน (J/K)','กิโลกรัมต่อจูล (kg/J)','จูลต่อกิโลกรัมเคลวิน (J/kg·K)'],0],
 ['สมการคำนวณปริมาณความร้อนในช่วงเปลี่ยนสถานะคือข้อใด',['Q = mcΔT','Q = mL','Q = m/L','Q = L/m'],1],
 ['ในสมการ Q = mL สัญลักษณ์ L หมายถึงอะไร',['ความยาว','มวล','ความร้อนแฝงจำเพาะ','ความร้อนจำเพาะ'],2],
 ['ถ้ามวลของสารเพิ่มเป็น 2 เท่า โดย L คงที่ ปริมาณความร้อนสำหรับเปลี่ยนสถานะจะเป็นอย่างไร',['ลดลงครึ่งหนึ่ง','เพิ่มเป็น 2 เท่า','คงเดิม','เพิ่มเป็น 4 เท่า'],1],
 ['สารมวล 2 kg มีความร้อนแฝงจำเพาะ 50 J/kg ต้องใช้ความร้อนเท่าไร',['25 J','50 J','100 J','200 J'],2],
 ['สารมวล 0.5 kg มี L = 200 J/kg ต้องใช้ Q เท่าใด',['100 J','400 J','200 J','50 J'],0],
 ['ถ้า Q = 600 J และ L = 300 J/kg มวลสารมีค่าเท่าใด',['0.5 kg','2 kg','3 kg','900 kg'],1],
 ['หากของเหลวระเหยจากผิวหน้าที่อุณหภูมิต่ำกว่าจุดเดือดได้ เรียกกระบวนการนี้ว่าอะไร',['การแข็งตัว','การควบแน่น','การระเหย','การระเหิดกลับ'],2],
 ['เมื่อไอน้ำควบแน่นเป็นน้ำ ความร้อนมีทิศทางอย่างไร',['ไอน้ำคายความร้อนออก','ไอน้ำรับความร้อนเข้า','ไม่มีความร้อนถ่ายโอน','ไอน้ำดูดความร้อนเสมอ'],0],
 ['ขณะสสารบริสุทธิ์เปลี่ยนสถานะที่ความดันคงที่ ความร้อนที่ถ่ายโอนเกี่ยวข้องกับอะไรเป็นหลัก',['เปลี่ยนชนิดของสสาร','เปลี่ยนการจัดเรียงและแรงยึดเหนี่ยวระหว่างอนุภาค','เพิ่มจำนวนโปรตอน','สร้างอะตอมใหม่'],1],
 ['น้ำแข็งมวล 0.2 kg มี L หลอมเหลว = 300,000 J/kg ต้องใช้ Q เท่าใด',['60,000 J','1,500,000 J','300,000 J','6,000 J'],0],
 ['ความร้อนที่ทำให้อุณหภูมิเปลี่ยนโดยไม่เปลี่ยนสถานะคำนวณจากสมการใด',['Q=mL','Q=m/c','Q=mcΔT','Q=L/m'],2],
 ['ถ้าน้ำแข็งเริ่มที่อุณหภูมิต่ำกว่า 0 °C แล้วได้รับความร้อนจนละลายหมด ต้องคำนวณอย่างไร',['ใช้ Q=mL เพียงช่วงเดียว','ใช้ Q=mcΔT ช่วงเพิ่มอุณหภูมิ และ Q=mL ช่วงหลอมเหลว','ใช้ Q=mcΔT เพียงอย่างเดียว','ไม่ต้องใช้ความร้อน'],1],
 ['การเดือดของน้ำที่ความดันบรรยากาศมาตรฐานเกิดที่อุณหภูมิประมาณเท่าใด',['0 °C','25 °C','50 °C','100 °C'],3],
 ['ข้อใดอธิบายการกลายเป็นไอได้ถูกต้อง',['ต้องเกิดที่จุดเดือดเท่านั้น','เกิดได้จากทั้งการระเหยและการเดือด','เป็นการเปลี่ยนจากแก๊สเป็นของเหลว','เป็นการคายความร้อนเสมอ'],1]
];
const token=()=>crypto.randomBytes(18).toString('hex');const code=()=>String(crypto.randomInt(100000,1000000));
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':'same-origin'});res.end(JSON.stringify(data));}
function readBody(req){return new Promise((resolve,reject)=>{let s='';req.on('data',c=>{s+=c;if(s.length>20000)req.destroy()});req.on('end',()=>{try{resolve(JSON.parse(s||'{}'))}catch{reject(Error('JSON ไม่ถูกต้อง'))}});req.on('error',reject)})}
function scrub(s){return String(s||'').trim().slice(0,26).replace(/[<>]/g,'')}
function createTeam(name){return {name,token:token(),level:0,falls:0,history:[],question:null,deadline:null,correct:0}}
function pickQuestion(room,team){if(team.level>=12)return;const ix=(room.seed+(team.level*7)+(team.falls*5)+(team.correct*3)+(room.teams.indexOf(team)*11))%questions.length;team.question={ix,nonce:token().slice(0,10)};team.deadline=Date.now()+25000}
function fall(team,reason){team.falls++;const previous=team.level;team.level=Math.floor(team.level/4)*4;team.history.unshift({kind:'fall',text:`${reason} ตกจากขั้น ${previous} ไปขั้น ${team.level}`,at:Date.now()});team.history=team.history.slice(0,8);team.question=null;team.deadline=null}
function tick(room){if(room.status!=='playing')return;for(const t of room.teams){if(t.question&&t.deadline&&Date.now()>t.deadline){fall(t,'หมดเวลา');pickQuestion(room,t)}}room.updated=Date.now()}
function role(room,tok){if(tok===room.host)return {kind:'host'};const t=room.teams.find(t=>t.token===tok);return t?{kind:'team',team:t}:null}
function view(room,who){tick(room);return {room:room.code,status:room.status,winning:room.winner||null,money,teams:room.teams.map(t=>({name:t.name,level:t.level,amount:money[t.level],falls:t.falls,correct:t.correct,history:t.history.slice(0,4),joined:t.joined||false,deadline:t.deadline,question:t.question?{id:t.question.nonce,text:questions[t.question.ix][0],options:questions[t.question.ix][1]}:null})),role:who.kind,teamName:who.team?.name||null,updated:room.updated}}
function replyError(res,e){send(res,400,{error:e.message||'เกิดข้อผิดพลาด'})}
async function api(req,res,pathname){try{const b=req.method==='POST'?await readBody(req):{};
 if(pathname==='/api/create'&&req.method==='POST'){let c=code();while(rooms.has(c))c=code();const host=token();const room={code:c,host,teams:[createTeam(scrub(b.a)||'ทีมสายฟ้า'),createTeam(scrub(b.b)||'ทีมพายุ')],seed:crypto.randomInt(10000),status:'lobby',winner:null,updated:Date.now()};rooms.set(c,room);return send(res,200,{room:c,token:host,role:'host'})}
 const rc=String(b.room||new URL(req.url,'http://localhost').searchParams.get('room')||'');const room=rooms.get(rc);if(!room)throw Error('ไม่พบห้องแข่งขัน');const tok=String(b.token||new URL(req.url,'http://localhost').searchParams.get('token')||'');
 if(pathname==='/api/public'&&req.method==='GET')return send(res,200,{teams:room.teams.map(t=>({name:t.name,joined:!!t.joined}))});
 if(pathname==='/api/join'&&req.method==='POST'){if(room.status==='finished')throw Error('ห้องแข่งขันจบแล้ว');const t=room.teams.find(t=>t.name===scrub(b.team));if(!t)throw Error('ไม่พบทีม');if(t.joined)throw Error('ทีมนี้มีผู้เล่นแล้ว');t.joined=true;room.updated=Date.now();return send(res,200,{room:room.code,token:t.token,role:'team',teamName:t.name})}
 const who=role(room,tok);if(!who)throw Error('สิทธิ์เข้าห้องไม่ถูกต้อง');
 if(pathname==='/api/state'&&req.method==='GET')return send(res,200,view(room,who));
 if(pathname==='/api/control'&&req.method==='POST'){if(who.kind!=='host')throw Error('เฉพาะครูเท่านั้น');if(b.action==='start'){if(room.status==='lobby'){room.status='playing';room.teams.forEach(t=>pickQuestion(room,t))}else if(room.status==='paused'){room.status='playing';room.teams.forEach(t=>{if(t.deadline)t.deadline+=Date.now()-room.pauseAt})}}
 else if(b.action==='pause'&&room.status==='playing'){tick(room);room.status='paused';room.pauseAt=Date.now()}
 else if(b.action==='reset'){room.teams.forEach(t=>{t.level=0;t.falls=0;t.correct=0;t.history=[];t.question=null;t.deadline=null});room.status='lobby';room.winner=null}
 else if(b.action==='next'&&room.status==='playing'){const t=room.teams.find(t=>t.name===b.team);if(t&&!t.question)pickQuestion(room,t)}
 else throw Error('คำสั่งไม่ถูกต้อง');room.updated=Date.now();return send(res,200,view(room,who))}
 if(pathname==='/api/answer'&&req.method==='POST'){if(who.kind!=='team')throw Error('เฉพาะทีมเท่านั้น');tick(room);if(room.status!=='playing')throw Error('การแข่งขันยังไม่เริ่มหรือถูกพัก');const t=who.team;if(!t.question)throw Error('ยังไม่มีคำถาม');if(t.question.nonce!==b.questionId)throw Error('คำถามนี้สิ้นสุดแล้ว');const q=questions[t.question.ix];const right=Number(b.choice)===q[2];const correctText=q[1][q[2]];if(right){t.level++;t.correct++;t.history.unshift({kind:'up',text:`ตอบถูก! ขึ้นขั้น ${t.level}`,at:Date.now()});t.question=null;t.deadline=null;if(t.level>=12){room.status='finished';room.winner=t.name;room.teams.forEach(u=>{u.question=null;u.deadline=null})}else pickQuestion(room,t)}else fall(t,'ตอบผิด');if(room.status==='playing')pickQuestion(room,t);t.history=t.history.slice(0,8);room.updated=Date.now();return send(res,200,{right,correctText,level:t.level,amount:money[t.level],finished:room.status==='finished'})}
 throw Error('ไม่พบคำสั่ง')
 }catch(e){replyError(res,e)}}
const types={'html':'text/html; charset=utf-8','css':'text/css; charset=utf-8','js':'text/javascript; charset=utf-8','svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(p.startsWith('/api/'))return api(req,res,p);const safe=p==='/'?'/index.html':p;if(safe.includes('..'))return res.writeHead(403).end();const file=path.join(__dirname,'public',safe);if(!file.startsWith(path.join(__dirname,'public')))return res.writeHead(403).end();fs.readFile(file,(err,bytes)=>{if(err)return res.writeHead(404).end('Not found');res.writeHead(200,{'Content-Type':types[path.extname(file).slice(1)]||'text/plain; charset=utf-8','Cache-Control':'no-cache'});res.end(bytes)})});
server.listen(PORT,'0.0.0.0',()=>console.log(`Heat Race running on http://localhost:${PORT}`));
