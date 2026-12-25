// برنامه پروژه‌ها: شرکت ← نونا (رفت و برگشت) ← مشاهده هلدینگ (نمونه نمایشی)
(function(){
const COMPANY='دانا';
const ST={wait:'در انتظار بررسی نونا',ret:'بازگشت به شرکت برای اصلاح',ok:'تأیید شده توسط نونا'};
const stCls=s=>s===ST.ok?'good':s===ST.ret?'bad':'warn';
const now=()=>new Date().toLocaleString('fa-IR');
const ago=d=>new Date(Date.now()-d*864e5).toLocaleString('fa-IR');
const clone=o=>JSON.parse(JSON.stringify(o));
const fa=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const D2E=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬,،\s]/g,'').replace('٫','.');
const norm=s=>String(s==null?'':s).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/g,'');
const pc=v=>v==null?'—':num(Math.round(v*100))+'٪';

/* ---------- تعریف فیلدهای جدول ---------- */
const SRC=[['own','از محل منابع شرکت'],['shl','از محل تسهیلات سهامداران'],['bank','از محل تسهیلات بانکی'],['cap','از محل افزایش سرمایه'],['inv','از محل جذب سرمایه‌گذار جدید'],['oth','سایر منابع']];
const SRCL=Object.fromEntries(SRC);
const KEYS=['name','start','end','budget','spent','progress','need','months',...SRC.map(x=>x[0])];
const HEAD=['نام پروژه','تاریخ شروع (شمسی)','تاریخ اولیه تعیین‌شده برای خاتمه (شمسی)','بودجه برآورد شده اولیه (۱)','جمع مبالغ هزینه‌شده تاکنون (۲)','درصد پیشرفت پروژه تاکنون (۰ تا ۱۰۰)','منابع مورد نیاز برای تکمیل پروژه','زمان مورد انتظار برای تکمیل (ماه)',...SRC.map(x=>x[1])];
// الگوی تشخیص عنوان ستون در فایل اکسل (بعد از حذف فاصله و نیم‌فاصله)؛ ترتیب مهم است
const HPAT=[['own',/منابعشرکت/],['shl',/سهامدار/],['bank',/بانک/],['cap',/افزایشسرمایه/],['inv',/سرمایهگذار|جذب/],['oth',/سایر/],['need',/منابعموردنیاز/],['months',/زمان/],['progress',/پیشرفت/],['spent',/هزینهشده|مبالغ/],['budget',/بودجه/],['end',/خاتمه|پایان/],['start',/شروع/],['name',/نامپروژه/]];
const REQCOL=['name','start','end','budget','spent','progress','need','months'];

/* ---------- پیوست‌ها ---------- */
const REQ=[['d1','۱. کسب‌وکاری که اجرای پروژه ورود به آن را برای شرکت ممکن می‌سازد'],['d2','۲. مزیت‌های رقابتی کسب‌وکار مورد نظر نسبت به رقبا'],['d3','۳. نحوه اجرا: نیروی انسانی شرکت یا افراد و شرکت‌های بیرونی (توضیح کامل)'],['d4','۴. افق متصور مدیریت برای کسب‌وکار آتی']];
const OPT=[['d41','۴-۱. برنامه بازپرداخت تسهیلات سهامداران','shl'],['d42','۴-۲. توجیه نحوه بازگشت سرمایه از محل سودآوری پروژه (در صورت درخواست افزایش سرمایه)','cap'],['d43','۴-۳. توضیح سایر منابع (تسهیلات بانکی، صندوق‌های نوآوری و کارآفرینی و نظایر آن)','oth']];
const DOCL=Object.fromEntries([...REQ,...OPT].map(x=>[x[0],x[1]]));

/* ---------- تبدیل و اعتبارسنجی ---------- */
function pn(v){
  if(v===''||v==null)return {blank:true};
  if(typeof v==='number')return Number.isFinite(v)?{n:v}:{bad:true};
  const s=D2E(v).replace(/[%٪]$/,'');if(!s)return {blank:true};
  return /^-?\d+(\.\d+)?$/.test(s)?{n:Number(s)}:{bad:true};
}
function pd(v){
  if(v===''||v==null)return {blank:true};
  let s=D2E(typeof v==='number'?String(v):v).replace(/[-.]/g,'/');
  if(/^\d{8}$/.test(s))s=s.slice(0,4)+'/'+s.slice(4,6)+'/'+s.slice(6);
  const m=s.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);if(!m)return {bad:true};
  const y=+m[1],mo=+m[2],da=+m[3];
  if(y<1300||y>1500||mo<1||mo>12||da<1||da>(mo<=6?31:30))return {bad:true};
  return {s:`${y}/${String(mo).padStart(2,'0')}/${String(da).padStart(2,'0')}`};
}
const sumSrc=t=>SRC.reduce((a,[k])=>a+(Number(t[k])||0),0);
function check(raw){
  const errors=[],warnings=[],t={};
  t.name=String(raw.name==null?'':raw.name).trim();if(!t.name)errors.push('نام پروژه الزامی است.');
  [['start','تاریخ شروع'],['end','تاریخ اولیه تعیین‌شده برای خاتمه']].forEach(([k,l])=>{
    const r=pd(raw[k]);
    if(r.blank)errors.push(l+' الزامی است.');else if(r.bad)errors.push(l+' نامعتبر است؛ تاریخ شمسی را مثل ۱۴۰۵/۰۳/۱۵ وارد کنید.');else t[k]=r.s;
  });
  if(t.start&&t.end&&t.end<t.start)errors.push('تاریخ خاتمه نمی‌تواند قبل از تاریخ شروع باشد.');
  [['budget','بودجه برآورد شده اولیه'],['spent','جمع مبالغ هزینه‌شده تاکنون'],['need','منابع مورد نیاز برای تکمیل پروژه'],['months','زمان مورد انتظار برای تکمیل (ماه)']].forEach(([k,l])=>{
    const r=pn(raw[k]);
    if(r.blank)errors.push(l+' الزامی است.');else if(r.bad||r.n<0)errors.push(l+' باید عددی و غیرمنفی باشد.');else t[k]=r.n;
  });
  const g=pn(raw.progress);
  if(g.blank)errors.push('درصد پیشرفت پروژه الزامی است.');else if(g.bad||g.n<0||g.n>100)errors.push('درصد پیشرفت باید عددی بین ۰ تا ۱۰۰ باشد.');else t.progress=g.n;
  SRC.forEach(([k,l])=>{const r=pn(raw[k]);if(r.blank)t[k]=0;else if(r.bad||r.n<0)errors.push('مبلغ «'+l+'» باید عددی و غیرمنفی باشد.');else t[k]=r.n});
  if(!errors.length){
    if(t.spent>t.budget)warnings.push('جمع هزینه‌شده از بودجه برآورد شده اولیه بیشتر است (نسبت ۲ به ۱ بیش از ۱۰۰٪).');
    if(Math.abs(sumSrc(t)-t.need)>0.5)warnings.push(`جمع منابع مالی (${num(sumSrc(t))}) با منابع مورد نیاز برای تکمیل پروژه (${num(t.need)}) برابر نیست.`);
  }
  return {errors,warnings,t};
}
const ratio=t=>t&&t.budget>0?t.spent/t.budget:null;

/* ---------- داده و داده نمونه ---------- */
S.prj=S.prj||[];S.pf=S.pf||{co:'همه',st:'همه'};S.prjSeq=S.prjSeq||1000;
const nid=()=>++S.prjSeq;
function seed(){
  const T=(name,start,end,budget,spent,progress,need,months,src)=>({name,start,end,budget,spent,progress,need,months,own:0,shl:0,bank:0,cap:0,inv:0,oth:0,...src});
  const D=(...ks)=>Object.fromEntries(ks.map(k=>[k,{name:({d1:'کسب‌وکار-هدف',d2:'مزیت-رقابتی',d3:'نحوه-اجرا',d4:'افق-مدیریت',d41:'برنامه-بازپرداخت',d42:'توجیه-بازگشت-سرمایه',d43:'سایر-منابع'})[k]+'.pdf',size:'۲۴۰ کیلوبایت',time:ago(30)}]));
  const E=(type,actor,d,note,ver)=>({type,actor,time:ago(d),note:note||'',ver,d});
  const send=(co,d,v)=>E(v>1?'ارسال مجدد پس از اصلاح':'ارسال پروژه به نونا','شرکت '+co,d,v>1?'موارد خواسته‌شده اصلاح و مستندات تکمیل شد.':'',v);
  const mk=(co,t,docs,status,ver,evs)=>{const ts=Date.now()-Math.min(...evs.map(e=>e.d))*864e5;evs.forEach(e=>delete e.d);S.prj.push({id:nid(),company:co,name:t.name,ver,status,created:evs[0].time,t,docs,events:evs,ts})};
  mk('دانا',T('ارتقای زیرساخت ذخیره‌سازی ابری','1404/11/01','1405/06/31',9000,6200,70,2800,5,{own:1800,bank:1000}),D('d1','d2','d3','d4'),ST.ok,1,[send('دانا',40,1),E('تأیید پروژه','نونا',33,'مدارک کامل است و پروژه تأیید می‌شود.',1)]);
  mk('دانا',T('سامانه مانیتورینگ یکپارچه','1405/01/15','1406/03/31',6000,1200,20,4800,14,{own:1500,shl:2000,cap:800}),D('d1','d2','d3','d4'),ST.ret,1,[send('دانا',6,1),E('بازگشت برای اصلاح','نونا',4,'برنامه بازپرداخت تسهیلات سهامداران (بند ۴-۱) ضمیمه نشده و جمع منابع مالی با منابع مورد نیاز برابر نیست؛ اصلاح و دوباره ارسال شود.',1)]);
  mk('تی‌نکست',T('توسعه پلتفرم ابری داخلی','1405/02/01','1406/02/31',15000,3000,15,12000,16,{own:4000,bank:5000,inv:3000}),D('d1','d2','d3','d4','d43'),ST.wait,1,[send('تی‌نکست',2,1)]);
  mk('تیپاکس',T('راه‌اندازی مرکز توزیع منطقه‌ای شرق','1404/09/01','1405/12/29',11000,7800,65,3200,8,{own:2200,bank:1000}),D('d1','d2','d3','d4'),ST.wait,2,[send('تیپاکس',20,1),E('بازگشت برای اصلاح','نونا',17,'توضیح نحوه اجرا (بند ۳) درباره پیمانکاران بیرونی کامل نیست.',1),send('تیپاکس',1,2)]);
  mk('جابار',T('اپلیکیشن سفارش و رهگیری','1404/07/01','1405/05/31',5000,4600,90,400,2,{own:400}),D('d1','d2','d3','d4'),ST.ok,2,[send('جابار',55,1),E('بازگشت برای اصلاح','نونا',50,'مزیت‌های رقابتی (بند ۲) با ذکر رقبای مشخص تکمیل شود.',1),send('جابار',44,2),E('تأیید پروژه','نونا',41,'',2)]);
  mk('اکتیران',T('نوسازی ناوگان سبک','1405/03/01','1406/01/31',8000,500,5,7500,11,{own:2000,shl:3500,cap:2000}),D('d1','d2','d3','d4'),ST.ret,1,[send('اکتیران',9,1),E('بازگشت برای اصلاح','نونا',7,'با توجه به درخواست افزایش سرمایه، توجیه بازگشت سرمایه (بند ۴-۲) پیوست شود.',1)]);
  S.prjSeed=1;save();
}
if(!S.prjSeed&&!S.prj.length)seed();

/* ---------- وضعیت فرم «پروژه جدید» (فقط در حافظه؛ پیش‌نویس ندارد) ---------- */
const blankT=()=>Object.fromEntries(KEYS.map(k=>[k,'']));
let NP={editId:null,t:blankT(),docs:{}};
const byId=id=>S.prj.find(p=>p.id===id);
const mineP=()=>S.prj.filter(p=>p.company===COMPANY);
const sortP=l=>l.slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
window.prjSync=()=>{KEYS.forEach(k=>{const el=document.getElementById('pf_'+k);if(el)NP.t[k]=el.value})};

/* ---------- گارد صفحه‌ها، منو و اعلان‌ها ---------- */
nav.push(['prjnew','＋','ایجاد پروژه جدید'],['prjhist','▤','تاریخچه پروژه‌ها'],['prjall','▦','برنامه پروژه‌های شرکت‌ها'],['prjnona','◉','پروژه‌های ارسالی شرکت‌ها']);
const OKP={company:['prjnew','prjhist'],holding:['prjall'],nona:['prjnona']};
const guard=()=>{
  if(S.scope==='nona'){if(S.page!=='prjnona')S.page='prjnona';return}
  if(['prjnew','prjhist','prjall','prjnona'].includes(S.page)&&!(OKP[S.scope]||[]).includes(S.page))S.page='dashboard';
};
const origRender=window.render;
window.render=function(){if(logged)guard();origRender();if(logged&&S.page==='prjnew')prjCalc()};
const origNav=window.navHtml;
const item=k=>{const n=nav.find(x=>x[0]===k);return `<button class="${S.page===k?'active':''}" onclick="go('${k}')"><span>${n[1]}</span>${n[2]}</button>`};
window.navHtml=()=>S.scope==='nona'
  ?`<div class="navlabel" style="display:block">مدیریت پروژه</div>${item('prjnona')}`
  :origNav()+`<div class="navlabel" style="display:block">برنامه پروژه‌ها</div>`+(S.scope==='holding'?item('prjall'):item('prjnew')+item('prjhist'));
window.prjNotifs=()=>{
  const l=[];
  if(S.scope==='company')mineP().filter(p=>p.status===ST.ret).forEach(p=>{const e=[...p.events].reverse().find(v=>v.actor==='نونا');l.push({id:`p-ret:${p.id}:${p.ver}`,tone:'bad',title:'پروژه برای اصلاح بازگشت داده شد',text:`شرکت نونا پروژه «${p.name}» را برای اصلاح بازگرداند.${e&&e.note?' توضیح: '+e.note:''}`,time:e?e.time:'امروز',action:['تاریخچه پروژه‌ها','prjhist']})});
  if(S.scope==='nona')S.prj.filter(p=>p.status===ST.wait).forEach(p=>{l.push({id:`p-wait:${p.id}:${p.ver}`,tone:'warn',title:'پروژه جدید برای بررسی',text:`شرکت ${p.company} پروژه «${p.name}» (نسخه ${num(p.ver)}) را برای بررسی ارسال کرده است.`,time:p.events[p.events.length-1].time,action:['بررسی پروژه‌ها','prjnona']})});
  return l;
};

/* ---------- اجزای نمایشی ---------- */
const kpi=(t,v,s)=>`<div class="card kpi"><span class="muted">${t}</span><div class="value">${v}</div><span class="small muted">${s}</span></div>`;
const kpis=l=>`<div class="grid kpis">${kpi('کل پروژه‌ها',num(l.length),'همه نسخه‌ها و وضعیت‌ها')}${kpi('در انتظار بررسی نونا',num(l.filter(p=>p.status===ST.wait).length),'نیازمند واکنش نونا')}${kpi('بازگشت‌شده به شرکت',num(l.filter(p=>p.status===ST.ret).length),'منتظر اصلاح شرکت')}${kpi('تأییدشده',num(l.filter(p=>p.status===ST.ok).length),'مجموع بودجه اولیه: '+num(sum(l.filter(p=>p.status===ST.ok).map(p=>p.t.budget)))+' م.ر')}</div>`;
const last=p=>p.events[p.events.length-1];
function table(l,o){
  const cols=o.co?'<th>شرکت</th>':'';
  return `<div class="tablewrap"><table><thead><tr>${cols}<th>پروژه</th><th>نسخه</th>${o.fin?'<th>بودجه اولیه (م.ر)</th><th>پیشرفت</th>':''}<th>آخرین اقدام</th><th>وضعیت</th><th></th></tr></thead><tbody>${l.length?sortP(l).map(p=>`<tr>${o.co?`<td><b>${esc(p.company)}</b></td>`:''}<td style="white-space:normal">${esc(p.name)}</td><td>${num(p.ver)}</td>${o.fin?`<td>${num(p.t.budget)}</td><td>${num(p.t.progress)}٪</td>`:''}<td style="white-space:normal">${esc(last(p).type)}<br><span class="muted small">${esc(last(p).time)}</span></td><td><span class="badge ${stCls(p.status)}">${esc(p.status)}</span></td><td><button class="btn ${o.primary&&p.status===ST.wait?'primary':''}" onclick="prjOpen(${p.id})">${o.primary&&p.status===ST.wait?'بررسی و واکنش':'مشاهده'}</button></td></tr>`).join(''):`<tr><td colspan="9" class="empty">پروژه‌ای ثبت نشده است.</td></tr>`}</tbody></table></div>`;
}
const filters=(l,withCo)=>{
  const cos=[...new Set(S.prj.map(p=>p.company))];
  return `<div class="filters" style="align-items:flex-end;margin:10px 0">${withCo?`<div class="field" style="margin:0"><label>شرکت</label><select onchange="prjF('co',this.value)"><option>همه</option>${cos.map(c=>`<option ${S.pf.co===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div>`:''}<div class="field" style="margin:0"><label>وضعیت</label><select onchange="prjF('st',this.value)"><option>همه</option>${Object.values(ST).map(c=>`<option ${S.pf.st===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div></div>`;
};
const applyF=(l,withCo)=>l.filter(p=>(!withCo||S.pf.co==='همه'||p.company===S.pf.co)&&(S.pf.st==='همه'||p.status===S.pf.st));
window.prjF=(k,v)=>{S.pf[k]=v;save();render()};

/* ---------- صفحه‌ها ---------- */
pages.prjall=()=>{
  const all=S.prj;
  return `${heading('برنامه پروژه‌های شرکت‌ها','پروژه‌هایی که شرکت‌ها برای بررسی نونا ارسال کرده‌اند و واکنش‌های نونا · مبالغ به میلیون ریال')}
  <div class="notice" style="margin-bottom:18px">این بخش <b>فقط مشاهده</b> است. بررسی و واکنش به پروژه‌ها بر عهده شرکت نونا و اصلاح آن‌ها بر عهده شرکت‌هاست؛ هلدینگ امکان اقدام ندارد.</div>
  ${kpis(all)}
  <div class="card"><h2>همه پروژه‌ها</h2><p class="muted small">برای دیدن اطلاعات، پیوست‌ها و تاریخچه رفت و برگشت بین شرکت و نونا، «مشاهده» را بزنید.</p>${filters(all,true)}${table(applyF(all,true),{co:true,fin:true})}</div>`;
};
pages.prjnona=()=>{
  const all=S.prj,todo=all.filter(p=>p.status===ST.wait);
  return `${heading('پنل مدیریت پروژه · شرکت نونا','بررسی پروژه‌های ارسالی شرکت‌ها و ثبت واکنش: تأیید یا بازگشت برای اصلاح · مبالغ به میلیون ریال')}
  ${kpis(all)}
  <div class="card"><div class="spread"><div><h2>نیازمند واکنش شما</h2><p class="muted small">پروژه‌هایی که شرکت‌ها ارسال یا پس از اصلاح دوباره ارسال کرده‌اند</p></div><span class="badge ${todo.length?'warn':'good'}">${num(todo.length)} مورد</span></div>${table(todo,{co:true,fin:true,primary:true})}</div>
  <div class="card" style="margin-top:18px"><h2>همه پروژه‌ها</h2><p class="muted small">با هر وضعیتی؛ هلدینگ همین فهرست و واکنش‌های شما را فقط مشاهده می‌کند.</p>${filters(all,true)}${table(applyF(all,true),{co:true,fin:true})}</div>`;
};
pages.prjhist=()=>{
  const all=mineP();
  return `${heading('تاریخچه پروژه‌ها','پروژه‌های ارسال‌شده شرکت دانا به نونا و وضعیت هر کدام',`<button class="btn primary" onclick="go('prjnew')">＋ ایجاد پروژه جدید</button>`)}
  <div class="card">${all.some(p=>p.status===ST.ret)?`<div class="notice" style="margin-bottom:12px;background:#fcebea;color:#b43d37">پروژه‌های «بازگشت به شرکت» منتظر اصلاح شما هستند؛ آن را باز کرده و «اصلاح و ارسال مجدد» را بزنید.</div>`:''}${filters(all,false)}${table(applyF(all,false),{fin:true})}</div>`;
};
pages.prjnew=()=>{
  const e=NP.editId?byId(NP.editId):null,ret=e&&[...e.events].reverse().find(v=>v.actor==='نونا');
  const fld=(k,l,o={})=>`<div class="field"><label>${l} *</label><input id="pf_${k}" class="${o.ltr?'number':''}" ${o.num?`type="number" min="0" step="any"${o.max?` max="${o.max}"`:''}`:''} value="${esc(NP.t[k])}" placeholder="${o.ph||''}" oninput="prjCalc()"></div>`;
  const srcF=([k,l])=>`<div class="field"><label>${l}</label><input id="pf_${k}" type="number" min="0" step="any" value="${esc(NP.t[k])}" placeholder="۰" oninput="prjCalc()"></div>`;
  const dRow=(k,l,opt,src)=>{
    const d=NP.docs[k],need=opt&&src&&Number(D2E(NP.t[src]||0))>0&&!d;
    return `<div class="pfile"><div style="flex:1"><b style="font-weight:600">${l}</b> ${opt?'<span class="badge">اختیاری</span>':'<span class="badge warn">الزامی</span>'}${need?`<p class="small" style="color:#9a6a15">برای «${SRCL[src]}» مبلغ ثبت کرده‌اید؛ پیوست این بند توصیه می‌شود.</p>`:''}${d?`<div class="fn">✓ ${esc(d.name)} · ${esc(d.size)}</div>`:''}</div><div class="row">${d?`<button class="btn link" onclick="prjDocDel('${k}')">حذف</button>`:''}<label class="btn" style="margin:0;cursor:pointer">${d?'جایگزینی':'انتخاب فایل'}<input type="file" hidden onchange="prjAttach('${k}',this)"></label></div></div>`;
  };
  return `${heading(e?`اصلاح پروژه «${esc(e.name)}»`:'ایجاد پروژه جدید',`شرکت ${COMPANY} · مبالغ به میلیون ریال · ${e?`ارسال مجدد به‌عنوان نسخه ${num(e.ver+1)}`:'پس از ارسال، پروژه برای بررسی به شرکت نونا می‌رود'}`,`<div class="row">${e?`<button class="btn" onclick="prjCancelEdit()">انصراف از اصلاح</button>`:''}<button class="btn" onclick="go('prjhist')">تاریخچه پروژه‌ها</button></div>`)}
  ${ret?`<div class="notice" style="margin-bottom:18px;background:#fcebea;color:#b43d37"><b>توضیح نونا (${esc(ret.time)}):</b> ${esc(ret.note||'—')}</div>`:''}
  <div class="card" style="margin-bottom:18px"><div class="spread"><div><h2>۱. جدول اطلاعات پروژه</h2><p class="muted small">اطلاعات را در فرم وارد کنید یا با اکسل بخوانید؛ نسبت ۲ به ۱ خودکار محاسبه می‌شود.</p></div><div class="row"><button class="btn" style="margin:0" onclick="prjTpl()">دانلود قالب اکسل</button><button class="btn" style="margin:0" onclick="prjImportModal()">ورود از اکسل</button></div></div>
    <div class="entry-grid">${fld('name','نام پروژه')}${fld('start','تاریخ شروع',{ltr:1,ph:'۱۴۰۵/۰۳/۱۵'})}${fld('end','تاریخ اولیه تعیین‌شده برای خاتمه',{ltr:1,ph:'۱۴۰۶/۰۶/۳۱'})}
    ${fld('budget','بودجه برآورد شده اولیه (۱)',{num:1})}${fld('spent','جمع مبالغ هزینه‌شده تاکنون (۲)',{num:1})}<div class="field"><label>نسبت ۲ به ۱ (محاسبه خودکار)</label><div class="notice" id="pf_ratio" style="padding:9px 12px">—</div></div>
    ${fld('progress','درصد پیشرفت پروژه تاکنون',{num:1,max:100})}${fld('need','منابع مورد نیاز برای تکمیل پروژه',{num:1})}${fld('months','زمان مورد انتظار برای تکمیل (ماه)',{num:1})}</div>
    <h3 style="margin:12px 0 0">منابع مالی اجرای پروژه</h3><p class="muted small">مبلغ هر منبع را به میلیون ریال وارد کنید؛ منبع بدون مبلغ، صفر حساب می‌شود.</p>
    <div class="entry-grid">${SRC.map(srcF).join('')}<div class="field"><label>جمع منابع مالی (محاسبه خودکار)</label><div class="notice" id="pf_sum" style="padding:9px 12px">—</div></div></div><div id="pf_warn"></div></div>
  <div class="card" style="margin-bottom:18px"><h2>۲. پیوست‌های الزامی (بخش‌های ۱ تا ۴)</h2><p class="muted small">برای هر بخش یک فایل پیوست کنید. بدون هر چهار پیوست، ارسال ممکن نیست. فایل‌ها در این نمونه فقط به‌صورت نام و حجم ثبت می‌شوند.</p>${REQ.map(([k,l])=>dRow(k,l,false)).join('')}</div>
  <div class="card" style="margin-bottom:18px"><h2>۳. پیوست‌های اختیاری (بندهای ۴-۱ تا ۴-۳)</h2><p class="muted small">توضیحات مربوط به منابع مالی؛ در صورت استفاده از آن منبع پیوست می‌شود.</p>${OPT.map(([k,l,s])=>dRow(k,l,true,s)).join('')}</div>
  <div class="card"><div class="spread"><div><h2>ارسال به نونا</h2><p class="muted small">پیش‌نویس وجود ندارد؛ فرم تا زمان ارسال فقط در همین صفحه نگه داشته می‌شود و با رفرش مرورگر پاک می‌شود.</p></div><button class="btn primary" style="margin:0" onclick="prjSubmit()">${e?'بررسی و ارسال مجدد':'بررسی و ارسال به نونا'}</button></div></div>
`;
};
window.prjCalc=()=>{
  prjSync();
  const rt=document.getElementById('pf_ratio'),sm=document.getElementById('pf_sum'),w=document.getElementById('pf_warn');
  const b=pn(NP.t.budget),s=pn(NP.t.spent);
  if(rt)rt.textContent=(b.n>0&&s.n!=null&&s.n>=0)?pc(s.n/b.n):'—';
  const tot=SRC.reduce((a,[k])=>{const v=pn(NP.t[k]);return a+(v.n>0?v.n:0)},0);
  if(sm)sm.textContent=num(tot)+' میلیون ریال';
  if(w){const need=pn(NP.t.need),msgs=[];
    if(b.n!=null&&s.n!=null&&s.n>b.n)msgs.push('هزینه‌شده از بودجه اولیه بیشتر است.');
    if(need.n!=null&&Math.abs(tot-need.n)>0.5)msgs.push(`جمع منابع مالی (${num(tot)}) با منابع مورد نیاز (${num(need.n)}) برابر نیست.`);
    w.innerHTML=msgs.map(m=>`<div class="notice" style="background:#fff4da;color:#9a6a15;margin-top:8px">⚠ ${esc(m)}</div>`).join('');}
};
window.prjAttach=(k,el)=>{
  const f=el.files&&el.files[0];if(!f)return;prjSync();
  const kb=f.size/1024;NP.docs[k]={name:f.name,size:kb>=1024?fa((kb/1024).toFixed(1))+' مگابایت':num(Math.max(1,Math.round(kb)))+' کیلوبایت',time:now()};
  render();
};
window.prjDocDel=k=>{prjSync();delete NP.docs[k];render()};
window.prjCancelEdit=()=>{NP={editId:null,t:blankT(),docs:{}};go('prjhist')};

/* ---------- ارسال ---------- */
window.prjSubmit=()=>{
  prjSync();
  const c=check(NP.t),errs=[...c.errors],warns=[...c.warnings];
  REQ.forEach(([k,l])=>{if(!NP.docs[k])errs.push('پیوست الزامی «'+l+'» ثبت نشده است.')});
  if(!errs.length)OPT.forEach(([k,l,s])=>{if(c.t[s]>0&&!NP.docs[k])warns.push(`برای «${SRCL[s]}» مبلغ ثبت شده اما پیوست «${l.replace(/^[^\s]+\s/,'')}» ندارد (اختیاری).`)});
  const e=NP.editId&&byId(NP.editId);
  modal('کنترل پیش از ارسال',`<p class="muted">${e?`ارسال مجدد «${esc(NP.t.name)}» به‌عنوان نسخه ${num(e.ver+1)}`:`ارسال «${esc(NP.t.name||'—')}» به شرکت نونا`}</p>
  ${errs.length?errs.map(m=>`<div class="task"><div><b>خطا</b><p>${esc(m)}</p></div><span class="badge bad">مانع ارسال</span></div>`).join(''):'<div class="task"><div><b>اطلاعات جدول و پیوست‌های الزامی</b><p>کامل است.</p></div><span class="badge good">تأیید</span></div>'}
  ${warns.map(m=>`<div class="task"><div><b>هشدار</b><p>${esc(m)}</p></div><span class="badge warn">هشدار</span></div>`).join('')}
  ${errs.length?'':`<div class="field"><label>${e?'توضیح اصلاحات برای نونا':'پیام برای نونا'} (اختیاری)</label><textarea id="pjMsg" rows="3"></textarea></div>${warns.length?`<label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pjOk" onchange="document.getElementById('pjGo').disabled=!this.checked"> هشدارها را بررسی کرده‌ام و ارسال را تأیید می‌کنم.</label>`:''}`}`,
  `<button class="btn" onclick="closeModal()">بازگشت</button>${errs.length?'':`<button class="btn primary" id="pjGo" ${warns.length?'disabled':''} onclick="prjSend()">${e?'ارسال مجدد به نونا':'ارسال به نونا'}</button>`}`);
};
window.prjSend=()=>{
  const c=check(NP.t);if(c.errors.length||REQ.some(([k])=>!NP.docs[k]))return;
  const msg=((document.getElementById('pjMsg')||{}).value||'').trim(),e=NP.editId&&byId(NP.editId),t=now();
  if(e){e.t=c.t;e.name=c.t.name;e.docs=clone(NP.docs);e.ver++;e.status=ST.wait;e.ts=Date.now();e.events.push({type:'ارسال مجدد پس از اصلاح',actor:'شرکت '+COMPANY,time:t,note:msg,ver:e.ver})}
  else S.prj.unshift({id:nid(),company:COMPANY,name:c.t.name,ver:1,status:ST.wait,created:t,t:c.t,docs:clone(NP.docs),events:[{type:'ارسال پروژه به نونا',actor:'شرکت '+COMPANY,time:t,note:msg,ver:1}],ts:Date.now()});
  NP={editId:null,t:blankT(),docs:{}};save();closeModal();go('prjhist');
};
window.prjEdit=id=>{
  const p=byId(id);if(!p||S.scope!=='company'||p.company!==COMPANY||p.status!==ST.ret)return;
  NP={editId:id,t:Object.fromEntries(KEYS.map(k=>[k,p.t[k]==null?'':String(p.t[k])])),docs:clone(p.docs)};
  closeModal();go('prjnew');
};

/* ---------- نمایش جزئیات و واکنش ---------- */
window.prjOpen=id=>{
  const p=byId(id);if(!p)return;const t=p.t,r=ratio(t),sc=S.scope;
  const kv=(a,b)=>`<tr><td class="muted" style="width:46%">${a}</td><td><b style="font-weight:600">${b}</b></td></tr>`;
  const docs=[...REQ.map(x=>[...x,false]),...OPT.map(x=>[x[0],x[1],true])].map(([k,l,o])=>`<tr><td style="white-space:normal">${l}</td><td>${p.docs[k]?`✓ ${esc(p.docs[k].name)} <span class="muted small">· ${esc(p.docs[k].size)}</span>`:`<span class="muted">${o?'پیوست نشده (اختیاری)':'—'}</span>`}</td></tr>`).join('');
  const acts=sc==='nona'&&p.status===ST.wait?`<button class="btn" onclick="prjReactModal(${p.id},'ret')">بازگشت به شرکت برای اصلاح</button><button class="btn primary" onclick="prjReactModal(${p.id},'ok')">تأیید پروژه</button>`
    :sc==='company'&&p.company===COMPANY&&p.status===ST.ret?`<button class="btn primary" onclick="prjEdit(${p.id})">اصلاح و ارسال مجدد</button>`:'';
  modal(`${esc(p.company)} · ${esc(p.name)}`,`<div class="spread"><span class="muted small">نسخه ${num(p.ver)} · ارسال اولیه: ${esc(p.created)}</span><span class="badge ${stCls(p.status)}">${esc(p.status)}</span></div>
  ${sc==='holding'?'<div class="notice" style="margin:12px 0">حالت مشاهده: پنل هلدینگ امکان تأیید، بازگشت یا ویرایش پروژه را ندارد.</div>':''}
  <h3 style="margin-top:14px">جدول اطلاعات پروژه <span class="muted small">(میلیون ریال)</span></h3>
  <div class="tablewrap"><table><tbody>${kv('تاریخ شروع',fa(t.start))}${kv('تاریخ اولیه تعیین‌شده برای خاتمه',fa(t.end))}${kv('بودجه برآورد شده اولیه (۱)',num(t.budget))}${kv('جمع مبالغ هزینه‌شده تاکنون (۲)',num(t.spent))}${kv('نسبت ۲ به ۱',pc(r))}${kv('درصد پیشرفت پروژه تاکنون',num(t.progress)+'٪')}${kv('منابع مورد نیاز برای تکمیل پروژه',num(t.need))}${kv('زمان مورد انتظار برای تکمیل',num(t.months)+' ماه')}</tbody></table></div>
  <h3 style="margin-top:14px">منابع مالی اجرای پروژه</h3>
  <div class="tablewrap"><table><thead><tr><th>منبع</th><th>مبلغ</th><th>سهم</th></tr></thead><tbody>${SRC.map(([k,l])=>`<tr><td>${l}</td><td>${num(t[k])}</td><td>${sumSrc(t)?num(Math.round(t[k]/sumSrc(t)*100))+'٪':'—'}</td></tr>`).join('')}<tr style="font-weight:bold"><td>جمع</td><td>${num(sumSrc(t))}</td><td></td></tr></tbody></table></div>
  <h3 style="margin-top:14px">پیوست‌ها</h3><div class="tablewrap"><table><tbody>${docs}</tbody></table></div>
  <h3 style="margin-top:14px">گفت‌وگو و تاریخچه (شرکت ⇄ نونا)</h3>${p.events.map(v=>`<div class="pmsg ${v.actor==='نونا'?'nona':''}"><div class="mh"><b>${esc(v.actor)} · ${esc(v.type)}${v.ver?` · نسخه ${num(v.ver)}`:''}</b><span>${esc(v.time)}</span></div>${v.note?`<div>${esc(v.note)}</div>`:'<div class="muted small">بدون توضیح</div>'}</div>`).join('')}`,
  `<button class="btn" onclick="prjDl(${p.id})">خروجی اکسل</button><button class="btn" onclick="closeModal()">بستن</button>${acts}`);
  document.querySelector('#modal .modal').style.width='min(880px,100%)';
};
window.prjReactModal=(id,kind)=>{
  const p=byId(id);if(!p||S.scope!=='nona'||p.status!==ST.wait)return;
  modal(kind==='ok'?'تأیید پروژه':'بازگشت پروژه برای اصلاح',`<p class="muted">${esc(p.company)} · ${esc(p.name)} · نسخه ${num(p.ver)}</p><div class="field"><label>${kind==='ok'?'توضیح (اختیاری)':'توضیح اصلاح *'}</label><textarea id="prN" rows="4" placeholder="${kind==='ok'?'':'مشخص کنید شرکت چه چیزی را باید اصلاح یا تکمیل کند'}"></textarea></div><p id="prE" class="error"></p>`,
  `<button class="btn" onclick="prjOpen(${p.id})">بازگشت</button><button class="btn primary" onclick="prjReact(${p.id},'${kind}')">${kind==='ok'?'ثبت تأیید':'ثبت و بازگشت به شرکت'}</button>`);
};
window.prjReact=(id,kind)=>{
  const p=byId(id);if(!p||S.scope!=='nona'||p.status!==ST.wait)return;
  const note=(document.getElementById('prN').value||'').trim();
  if(kind==='ret'&&!note){document.getElementById('prE').textContent='توضیح اصلاح الزامی است.';return}
  p.status=kind==='ok'?ST.ok:ST.ret;p.ts=Date.now();
  p.events.push({type:kind==='ok'?'تأیید پروژه':'بازگشت برای اصلاح',actor:'نونا',time:now(),note,ver:p.ver});
  save();closeModal();render();
};

/* ---------- اکسل: قالب، خروجی و ورود ---------- */
const GUIDE=[['راهنمای فایل پروژه'],['۱. در شیت «پروژه» سطر اول عنوان ستون‌هاست و از سطر دوم هر سطر یک پروژه است.'],['۲. تاریخ‌ها شمسی و به‌صورت ۱۴۰۵/۰۳/۱۵ (متنی) وارد شوند.'],['۳. مبالغ به میلیون ریال، عددی و غیرمنفی باشند. منبع مالی بدون مبلغ صفر حساب می‌شود.'],['۴. درصد پیشرفت عددی بین ۰ تا ۱۰۰ باشد (مثلاً ۳۵ برای ۳۵٪).'],['۵. نسبت ۲ به ۱ در سامانه خودکار محاسبه می‌شود و نباید وارد شود.'],['۶. اگر فایل چند پروژه دارد، هنگام ورود می‌توانید یکی را برای این فرم انتخاب کنید.'],['۷. پیوست‌های بخش‌های ۱ تا ۴ از طریق اکسل وارد نمی‌شوند و باید در فرم پیوست شوند.']];
const rowOf=t=>KEYS.map(k=>t[k]==null?'':(k==='start'||k==='end'?fa(t[k]):t[k]));
async function dlBook(rows,name){
  try{
    await XL.loadXLSX();
    const wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet([HEAD,...rows]);ws['!cols']=HEAD.map((h,i)=>({wch:i===0?30:20}));
    XLSX.utils.book_append_sheet(wb,ws,'پروژه');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(GUIDE),'راهنما');wb.Workbook={Views:[{RTL:true}]};
    XL.saveBlob(new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/octet-stream'}),name+'.xlsx');
  }catch(e){
    const q=c=>'"'+String(c).replace(/"/g,'""')+'"';
    XL.saveBlob(new Blob(['\ufeff'+[HEAD,...rows].map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}),name+'.csv');
    alert('کتابخانه xlsx بارگذاری نشد (نیاز به اینترنت)؛ فایل به‌صورت csv دانلود شد.');
  }
}
window.prjTpl=()=>dlBook([['نمونه: توسعه مرکز داده ثانویه','1405/03/01','1406/06/31',12000,4500,35,7500,14,3000,1500,2000,1000,0,0]],'قالب-پروژه');
window.prjDl=id=>{const p=byId(id);if(p)dlBook([rowOf(p.t)],'پروژه-'+p.company+'-'+p.name.replace(/[\\/:*?"<>|]/g,'-'))};
let IM=null;
window.prjImportModal=()=>{
  prjSync();IM={items:[],sel:-1};
  modal('ورود جدول پروژه از اکسل',`<p class="muted">فایل xlsx یا csv مطابق قالب را انتخاب کنید؛ اطلاعات خوانده‌شده پس از بررسی در فرم قرار می‌گیرد و چیزی ارسال نمی‌شود. خواندن xlsx به اینترنت نیاز دارد و بدون آن فقط csv کار می‌کند.</p><div class="field"><label>فایل</label><input type="file" accept=".xlsx,.xls,.csv" onchange="prjImpFile(this)"></div><div id="imOut"></div>`,
  `<button class="btn" onclick="prjTpl()">دانلود قالب</button><button class="btn" onclick="closeModal()">انصراف</button><button class="btn primary" id="imGo" disabled onclick="prjImpApply()">اعمال در فرم</button>`);
};
window.prjImpFile=async el=>{
  const f=el.files&&el.files[0],out=document.getElementById('imOut');if(!f)return;
  out.innerHTML='<p class="muted">در حال خواندن…</p>';IM.items=[];IM.sel=-1;document.getElementById('imGo').disabled=true;
  let rows;
  try{rows=await XL.readRows(f)}catch(e){out.innerHTML='<p class="error">خواندن فایل ممکن نشد؛ اگر xlsx است اتصال اینترنت لازم است، یا فایل را به csv تبدیل کنید.</p>';return}
  let hi=-1,map={};
  for(let i=0;i<rows.length&&hi<0;i++){const m={};(rows[i]||[]).forEach((c,j)=>{const h=norm(c);if(!h)return;const hit=HPAT.find(([k,re])=>!(k in m)&&re.test(h));if(hit)m[hit[0]]=j});if(REQCOL.filter(k=>k in m).length>=4){hi=i;map=m}}
  if(hi<0){out.innerHTML='<p class="error">سطر عنوان ستون‌ها پیدا نشد؛ از «دانلود قالب» استفاده کنید.</p>';return}
  const miss=REQCOL.filter(k=>!(k in map));
  if(miss.length){out.innerHTML=`<p class="error">ستون‌های الزامی در فایل نیست: ${miss.map(k=>HEAD[KEYS.indexOf(k)]).join('، ')}</p>`;return}
  rows.slice(hi+1).forEach((r,i)=>{
    if(!r||!r.some(c=>String(c==null?'':c).trim()!==''))return;
    const raw={};KEYS.forEach(k=>{raw[k]=k in map?r[map[k]]:''});
    const c=check(raw);IM.items.push({line:hi+i+2,raw,errors:c.errors,warnings:c.warnings,t:c.t});
  });
  if(!IM.items.length){out.innerHTML='<p class="error">هیچ سطر داده‌ای در فایل پیدا نشد.</p>';return}
  const ok=IM.items.filter(x=>!x.errors.length);IM.sel=ok.length?IM.items.indexOf(ok[0]):-1;
  out.innerHTML=`<div class="tablewrap"><table><thead><tr><th></th><th>سطر</th><th>پروژه</th><th>نتیجه</th></tr></thead><tbody>${IM.items.map((x,i)=>`<tr><td>${x.errors.length?'':`<input type="radio" name="imSel" ${i===IM.sel?'checked':''} onchange="prjImpSel(${i})">`}</td><td>${num(x.line)}</td><td style="white-space:normal">${esc(x.t.name||'—')}</td><td style="white-space:normal">${x.errors.length?`<span class="badge bad">خطا</span><ul class="small error" style="margin:6px 0;padding-right:18px">${x.errors.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:`<span class="badge ${x.warnings.length?'warn':'good'}">${x.warnings.length?'با هشدار':'معتبر'}</span>${x.warnings.map(m=>`<div class="small muted">${esc(m)}</div>`).join('')}`}</td></tr>`).join('')}</tbody></table></div>${ok.length?`<p class="muted small" style="margin-top:8px">${ok.length>1?'یکی از سطرهای معتبر را برای این فرم انتخاب کنید.':'سطر معتبر آماده اعمال است.'}</p>`:'<p class="error">سطر معتبری وجود ندارد؛ خطاها را در فایل اصلاح و دوباره بارگذاری کنید.</p>'}`;
  document.getElementById('imGo').disabled=IM.sel<0;
};
window.prjImpSel=i=>{IM.sel=i;document.getElementById('imGo').disabled=false};
window.prjImpApply=()=>{
  const x=IM&&IM.items[IM.sel];if(!x||x.errors.length)return;
  NP.t=Object.fromEntries(KEYS.map(k=>[k,x.t[k]==null?'':String(x.t[k])]));
  IM=null;closeModal();render();
};
render();
})();
