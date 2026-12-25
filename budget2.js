// پیش‌بینی بودجه — ساختار جدید: نیروی انسانی ← سود و زیان / نقدینگی ← بررسی (نمونه نمایشی)
(function(){
const clone=o=>JSON.parse(JSON.stringify(o));
const blank=()=>Array(12).fill(null),zero=()=>Array(12).fill(0);
const nn=v=>v!=null&&v!==''&&Number.isFinite(Number(v));
const N=v=>nn(v)?Number(v):0;
const uid=p=>p+'-'+Math.random().toString(36).slice(2,7);
const D2E=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬,،]/g,'').replace('٫','.');
const parseVal=s=>{s=D2E(s).trim();if(s==='')return null;const x=Number(s);return Number.isFinite(x)?x:NaN};
const Rn=n=>num(Math.round(n));
const SG=' · درآمد خدمات به شرکت‌های گروه',SO=' · درآمد خدمات خارج از گروه';
const STATUSES=['شروع‌نشده','پیش‌نویس','نیازمند اصلاح','تکمیل‌شده'];
const GRADES=['مدیر ارشد','مدیر میانی','کارشناس ارشد','کارشناس','کارمند','نیروی کارگری و خدماتی'];
const GK=['s','o'],GL={s:'ستاد',o:'عملیات'};

/* ---------- تعریف ردیف‌ها ---------- */
const PL=[
 {k:'cogs',l:'بهای تمام‌شده کالا و خدمات (اقلام)',sec:'oc',fv:1,multi:1},
 {k:'opsHR',l:'حقوق و مزایای پرسنل عملیات',sec:'oc',fv:1},
 {k:'opsSev',l:'ذخیره سنوات پرسنل عملیات',sec:'oc',fv:1},
 {k:'opsGA',l:'هزینه‌های عمومی و اداری عملیات',sec:'oc',fv:1,subs:1},
 {k:'opsRent',l:'اجاره عملیات',sec:'oc',fv:1},
 {k:'opsFrt',l:'حمل مرسولات',sec:'oc',fv:1},
 {k:'opsDet',l:'سایر هزینه‌های تفصیلی عملیات',sec:'oc',fv:1,multi:1},
 {k:'opsDep',l:'استهلاک عملیات',sec:'oc',fv:1},
 {k:'opsOth',l:'سایر هزینه‌های عملیات',sec:'oc',fv:1},
 {k:'opsInc',l:'سایر درآمدهای عملیاتی (کاهنده هزینه)',sec:'oc',fv:1},
 {k:'sHR',l:'حقوق و مزایای پرسنل ستاد',sec:'sg'},
 {k:'sSev',l:'ذخیره سنوات پرسنل ستاد',sec:'sg'},
 {k:'sGA',l:'هزینه‌های عمومی و اداری ستاد',sec:'sg',subs:1},
 {k:'sDet',l:'سایر هزینه‌های تفصیلی ستاد (شامل اجاره ستاد)',sec:'sg',multi:1},
 {k:'sDep',l:'استهلاک ستاد',sec:'sg'},
 {k:'sMkt',l:'بازاریابی',sec:'sg'},
 {k:'fin',l:'هزینه‌های مالی',sec:'fn'},
 {k:'nonOp',l:'سایر درآمدهای غیرعملیاتی',sec:'fn'}];
const PLSEC={oc:'بهای تمام‌شده و هزینه‌های عملیات',sg:'هزینه‌های عمومی و اداری ستاد',fn:'اقلام مالی و غیرعملیاتی'};
const CS=[
 ['grpRec','src','دریافت نقدی از شرکت‌های گروه'],['othRec','src','دریافت نقدی از سایر شرکت‌ها'],['opInc','src','دریافت بابت سایر درآمدهای عملیاتی'],['nonOpInc','src','دریافت بابت سایر درآمدهای غیرعملیاتی'],['assetSale','src','وجوه حاصل از فروش دارایی‌ها'],['capInc','src','افزایش سرمایه'],['recv','src','وصول مطالبات'],['fac','src','تسهیلات دریافتی (منابع عادی)'],
 ['purch','use','خرید کالا و خدمات'],['staffPay','use','حقوق و مزایای پرسنل'],['opsPay','use','حقوق و مزایای پرسنل انتقال به بهای تمام‌شده'],['ga','use','هزینه‌های عمومی و اداری'],['gaT','use','هزینه‌های عمومی و اداری انتقال به بهای تمام‌شده'],['rent','use','اجاره'],['rentT','use','اجاره انتقال به بهای تمام‌شده'],['mkt','use','بازاریابی'],['oth','use','سایر هزینه‌های عملیاتی'],['othT','use','سایر هزینه‌های عملیاتی انتقال به بهای تمام‌شده'],['finC','use','هزینه‌های مالی'],['debt','use','بازپرداخت بدهی‌ها'],['dep','use','سپرده‌ها و پیش‌پرداخت‌ها'],['facP','use','بازپرداخت اصل تسهیلات'],['facI','use','پرداخت سود تسهیلات'],['tang','use','خرید دارایی‌های بلندمدت مشهود'],['intang','use','خرید دارایی‌های بلندمدت نامشهود'],['proj','use','هزینه تکمیل پروژه‌ها'],['invest','use','سرمایه‌گذاری در سهام و اوراق'],['div','use','پرداخت سود یا علی‌الحساب سود سهام به سهامداران'],
 ['shFac','fin','تسهیلات سهامداران برای کسری'],['bkFac','fin','تسهیلات بانکی برای کسری'],['shFund','fin','تأمین کسری توسط سهامداران (غیر وام)']]
 .map(a=>({k:a[0],t:a[1],l:a[2],auto:!!a[3]}));
const CST={src:'منبع',use:'مصرف',fin:'تأمین کسری'};

/* ---------- مدل ---------- */
const newItem=t=>({id:uid('it'),title:t||'',sub:'',code:'',ref:'',note:'',na:false,f:blank(),v:blank()});
const newGrade=(n,custom)=>({id:uid('g'),name:n,custom:!!custom,cmp:{sc:null,oc:null,sr:null,or:null},bud:{sc:null,oc:null,sr:null,or:null}});
function newBp(){
  const rows={};PL.forEach(d=>{if(d.auto)return;rows[d.k]={items:d.multi?[]:[newItem(d.l)],subs:[]}});
  const cr={};CS.forEach(c=>{if(!c.auto)cr[c.k]={v:blank(),det:'',note:'',na:false,rev:false,why:''}});
    return {hdr:{company:'دانا',year:1406,comp:1405,version:'نسخه ۱',status:'شروع‌نشده',unit:'میلیون ریال',incA:'',expA:'',tax:null},
    hr:{grades:GRADES.map(n=>newGrade(n)),rateDesc:'',avg:false},
    pl:{inc:{g:[],o:[]},rows},cash:{open0:null,rows:cr}};
}
S.bp=S.bp||newBp();
const B=()=>S.bp;
const UF=()=>B().hdr.unit==='ریال'?1e6:1;   // ضریب تبدیل به میلیون ریال

/* ---------- محاسبات نیروی انسانی ---------- */
const gradeOk=g=>['sc','oc','sr','or'].every(k=>nn(g.bud[k])&&Number(g.bud[k])>=0)&&['sc','oc'].every(k=>Number.isInteger(Number(g.bud[k])))&&(N(g.bud.sc)===0||N(g.bud.sr)>0)&&(N(g.bud.oc)===0||N(g.bud.or)>0);
const sumPct=a=>a.reduce((x,y)=>x+N(y),0);
function hrReady(b){const h=b.hr;return h.grades.length>0&&h.grades.every(gradeOk)}
function hrCalc(b){
  const h=b.hr,o={ready:hrReady(b),ann:{}};
  GK.forEach(k=>{o.ann[k]=h.grades.reduce((a,g)=>a+N(g.bud[k+'c'])*N(g.bud[k+'r']),0)});
  const t=f=>h.grades.reduce((a,g)=>a+f(g),0);
  o.tot={cmpS:t(g=>N(g.cmp.sc)),cmpO:t(g=>N(g.cmp.oc)),budS:t(g=>N(g.bud.sc)),budO:t(g=>N(g.bud.oc))};
  return o;
}

/* ---------- محاسبات سود و زیان ---------- */
const itDone=(it,fv)=>it.na||(it.v.every(nn)&&(!fv||it.f.every(nn)));
function rowFV(b,d,hr){
  const r=b.pl.rows[d.k],list=d.subs&&r.subs.length?r.subs:(d.multi?r.items:r.items.slice(0,1));
  const f=zero(),v=zero();list.forEach(it=>{if(it.na)return;for(let i=0;i<12;i++){f[i]+=d.fv?N(it.f[i]):0;v[i]+=N(it.v[i])}});
  return {f,v,t:f.map((x,i)=>x+v[i])};
}
function plDone(b,d){if(d.auto)return true;const r=b.pl.rows[d.k];
  const list=d.subs&&r.subs.length?r.subs:(d.multi?r.items:r.items.slice(0,1));return list.every(it=>itDone(it,d.fv))}
function plCalc(b){
  const hr=hrCalc(b),o={hr,rows:{}};
  PL.forEach(d=>o.rows[d.k]=rowFV(b,d,hr));
  const incS=l=>{const a=zero();l.forEach(it=>{if(!it.na)for(let i=0;i<12;i++)a[i]+=N(it.v[i])});return a};
  o.incG=incS(b.pl.inc.g);o.incO=incS(b.pl.inc.o);o.rev=o.incG.map((x,i)=>x+o.incO[i]);
  const T=k=>o.rows[k].t;
  o.cogsNet=months.map((_,i)=>T('cogs')[i]+T('opsHR')[i]+T('opsSev')[i]+T('opsGA')[i]+T('opsRent')[i]+T('opsFrt')[i]+T('opsDet')[i]+T('opsDep')[i]+T('opsOth')[i]-T('opsInc')[i]);
  o.gross=o.rev.map((x,i)=>x-o.cogsNet[i]);
  o.sga=months.map((_,i)=>['sHR','sSev','sGA','sDet','sDep','sMkt'].reduce((a,k)=>a+T(k)[i],0));
  o.oper=o.gross.map((x,i)=>x-o.sga[i]);
  o.pre=o.oper.map((x,i)=>x-T('fin')[i]+T('nonOp')[i]);
  const tx=b.hdr.tax;o.taxOk=nn(tx);
  o.tax=o.pre.map(x=>o.taxOk?Math.max(x,0)*Number(tx)/100:null);
  o.after=o.pre.map((x,i)=>o.taxOk?x-o.tax[i]:null);
  o.done=PL.every(d=>plDone(b,d))&&(b.pl.inc.g.length+b.pl.inc.o.length>0)&&[...b.pl.inc.g,...b.pl.inc.o].every(it=>itDone(it,false));
  o.ready=o.done;
  return o;
}

/* ---------- محاسبات نقدینگی ---------- */
function cashArr(b,hr,k){const c=CS.find(x=>x.k===k);const r=b.cash.rows[k];return r.na?zero():r.v.map(N)}
function cashCalc(b){
  const hr=hrCalc(b),o={hr,rows:{}};CS.forEach(c=>o.rows[c.k]=cashArr(b,hr,c.k));
  const S_=t=>months.map((_,i)=>CS.filter(c=>c.t===t).reduce((a,c)=>a+o.rows[c.k][i],0));
  o.rec=S_('src');o.uses=S_('use');o.fin=S_('fin');
  o.open=[];o.avail=[];o.pre=[];o.close=[];let op=N(b.cash.open0);
  months.forEach((_,i)=>{o.open.push(op);const av=op+o.rec[i];o.avail.push(av);const pre=av-o.uses[i];o.pre.push(pre);const cl=pre+o.fin[i];o.close.push(cl);op=cl});
  o.deficit=o.close.map(x=>x<-1e-9);
  o.done=nn(b.cash.open0)&&CS.every(c=>c.auto||b.cash.rows[c.k].na||b.cash.rows[c.k].v.every(nn));
  o.ready=o.done;
  return o;
}

/* ---------- کنترل‌ها ---------- */
function checks(b){
  const L=[],E=(s,m)=>L.push({sev:'error',sec:s,msg:m}),W=(s,m)=>L.push({sev:'warn',sec:s,msg:m});
  const h=b.hr,hc=hrCalc(b);
  if(!h.grades.length)E('hr','حداقل یک گروه شغلی لازم است.');
  h.grades.forEach(g=>{const n=g.name||'بدون نام';
    ['sc','oc','sr','or'].forEach(k=>{const v=g.bud[k];if(!nn(v))E('hr',`«${n}»: ${k[1]==='c'?'تعداد':'نرخ'} ${GL[k[0]]} سال بودجه خالی است.`);else if(v<0)E('hr',`«${n}»: مقدار منفی مجاز نیست.`)});
    ['sc','oc'].forEach(k=>{if(nn(g.bud[k])&&!Number.isInteger(Number(g.bud[k])))E('hr',`«${n}»: تعداد باید عدد صحیح باشد.`)});
    GK.forEach(k=>{if(N(g.bud[k+'c'])>0&&!(N(g.bud[k+'r'])>0))E('hr',`«${n}»: تعداد ${GL[k]} مثبت است ولی نرخ ثبت نشده است.`)});
    if(!['sc','oc','sr','or'].every(k=>nn(g.cmp[k])))W('hr',`«${n}»: اطلاعات سال مقایسه کامل نیست؛ تغییر تعداد «نامشخص» است.`)});
  const pc=plCalc(b);
  if(!nn(b.hdr.tax)||b.hdr.tax<0||b.hdr.tax>100)E('pl','نرخ مالیات (۰ تا ۱۰۰) ثبت نشده است.');
  if(!b.pl.inc.g.length&&!b.pl.inc.o.length)E('pl','حداقل یک قلم درآمد لازم است.');
  const lbl=(it,d)=>`«${it.title||d.l}»`;
  ['g','o'].forEach(g=>b.pl.inc[g].forEach(it=>{if(!it.title.trim())E('pl','عنوان یک قلم درآمد خالی است.');if(!itDone(it,false))E('pl',`${lbl(it,{l:'درآمد'})}: ماه‌های خالی؛ همه ۱۲ ماه (صفر مجاز) یا «کاربرد ندارد».`);if(it.v.some(x=>nn(x)&&x<0))E('pl',`${lbl(it,{l:'درآمد'})}: مقدار منفی مجاز نیست.`)}));
  PL.forEach(d=>{if(d.auto)return;const r=b.pl.rows[d.k];
    const list=d.subs&&r.subs.length?r.subs:(d.multi?r.items:r.items.slice(0,1));
    list.forEach(it=>{if(!itDone(it,d.fv))E('pl',`${d.l}${d.multi||d.subs&&r.subs.length?' · '+(it.title||'بدون عنوان'):''}: همه ۱۲ ماه (صفر مجاز) یا «کاربرد ندارد» لازم است.`);
      if([...it.v,...(it.f||[])].some(x=>nn(x)&&x<0))E('pl',`${d.l}: مقدار منفی مجاز نیست.`);
      if((d.multi||d.subs&&r.subs.length)&&!it.title.trim())E('pl',`${d.l}: عنوان یک قلم خالی است.`)})});
  if(!nn(b.cash.open0))E('cash','مانده افتتاحیه فروردین ثبت نشده است.');
  CS.forEach(c=>{if(c.auto)return;const r=b.cash.rows[c.k];
    if(!r.na&&!r.v.every(nn))E('cash',`${c.l}: همه ۱۲ ماه (صفر مجاز) یا «کاربرد ندارد» لازم است.`);
    if(r.v.some(x=>nn(x)&&x<0)&&!r.rev)E('cash',`${c.l}: مقدار منفی فقط با علامت «برگشتی» مجاز است.`);
    if(r.rev&&!(r.why||'').trim())E('cash',`${c.l}: برای برگشتی توضیح لازم است.`);
    if(c.k==='shFund'&&r.v.some(x=>N(x)!==0)&&!(r.det||'').trim())E('cash','تأمین کسری توسط سهامداران: شرح لازم است.')});
  const cc=cashCalc(b);
  if(cc.done&&cc.deficit.some(Boolean))W('cash','در برخی ماه‌ها «کسری تأمین‌نشده» وجود دارد (مانده منفی).');
  return L;
}
const errCount=b=>checks(b).filter(x=>x.sev==='error').length;

/* ---------- مشتق‌سازی داده‌های قدیمی (برای داشبورد، مقایسه، قواعد و گردش تصویب) ---------- */
function derive(){
  const b=B(),k=UF(),r={'درآمد':[],'هزینه':[],'نقدینگی':[]};
  if(b.hdr.status==='شروع‌نشده'){S.rows=r;S.entries={};return}
  const pl=plCalc(b),cc=cashCalc(b),T=x=>pl.rows[x].t,sm=(...ks)=>months.map((_,i)=>ks.reduce((a,x)=>a+T(x)[i],0));
  const names=new Set();
  [['g',SG],['o',SO]].forEach(([g,suf])=>b.pl.inc[g].forEach(it=>{if(it.na)return;let n=(it.title||'درآمد')+suf;while(names.has(n))n+=' ';names.add(n);r['درآمد'].push({name:n,values:it.v.map(x=>nn(x)?Number(x)/k:null)})}));
  const hrv=sm('opsHR','sHR','opsSev','sSev');
  const ga=months.map((_,i)=>T('opsGA')[i]+T('opsRent')[i]+T('opsFrt')[i]+T('opsDet')[i]+T('opsDep')[i]+T('opsOth')[i]-T('opsInc')[i]+T('sGA')[i]+T('sDet')[i]+T('sDep')[i]+T('sMkt')[i]);
  const add=(f,n,a)=>{if(a.some(x=>Math.abs(x)>1e-9))r[f].push({name:n,values:a.map(x=>x/k)})};
  add('هزینه','حقوق و مزایای پرسنل',hrv);add('هزینه','هزینه عمومی و اداری',ga);add('هزینه','بهای تمام‌شده خدمات',T('cogs'));
  add('نقدینگی','دریافت نقدی از مشتریان',cc.rec);add('نقدینگی','پرداخت نقدی حقوق و هزینه‌ها',cc.uses);
  S.rows=r;S.entries={};
}
const touch=()=>{derive();save()};

/* ---------- ویرایش ---------- */
window.bpSet=(p,raw,kind)=>{
  const ks=p.split('.'),last=ks.pop(),o=ks.reduce((a,x)=>a[x],B());let v=raw;
  if(kind==='n'){v=parseVal(raw);if(Number.isNaN(v)){render();return}}else if(kind==='b')v=!!raw;
  o[last]=v;
  const h=B().hdr;if(h.status==='تکمیل‌شده'||h.status==='شروع‌نشده'||h.status==='نیازمند اصلاح')h.status='پیش‌نویس';
  touch();render();
};
window.bpNew=(p)=>{const o=p.split('.').reduce((a,x)=>a[x],B());o.push(newItem(''));touch();render()};
window.bpDel=(p,i)=>{const o=p.split('.').reduce((a,x)=>a[x],B());o.splice(i,1);B().hdr.status='پیش‌نویس';touch();render()};
window.bpAddSub=(k)=>{
  const r=B().pl.rows[k],direct=r.items[0];
  const has=direct&&[...direct.v,...direct.f].some(x=>nn(x)&&x!==0);
  const go=()=>{r.subs.push(newItem(''));if(direct){direct.f=blank();direct.v=blank()}touch();closeModal();render()};
  if(!r.subs.length&&has){modal('تعریف زیرمجموعه','<p>این ردیف مبلغ مستقیم دارد. با تعریف زیرمجموعه، مبلغ مستقیم حذف می‌شود و ردیف اصلی فقط جمع زیرمجموعه‌ها خواهد بود. ادامه می‌دهید؟</p>','<button class="btn" onclick="closeModal()">انصراف</button><button class="btn primary" id="subOk">ادامه</button>');$('subOk').onclick=go}
  else go();
};
window.bpAddGrade=()=>{B().hr.grades.push(newGrade('',true));touch();render()};
window.bpTab=t=>{TAB=t;render()};
window.bpPer=p=>{PER=p;render()};
window.bpToggle=id=>{OPEN[id]=!OPEN[id];render()};
window.bpStatusSet=s=>{B().hdr.status=s;touch();render()};
window.bpUnit=u=>{
  const b=B();if(u===b.hdr.unit)return;
  const f=u==='ریال'?1e6:1e-6;
  const has=b.hdr.status!=='شروع‌نشده';
  const apply=()=>{convAmts(b,f);b.hdr.unit=u;touch();closeModal();render()};
  if(!has){b.hdr.unit=u;touch();render();return}
  modal('تغییر واحد مبلغ',`<p>همه مبالغ ثبت‌شده از «${esc(b.hdr.unit)}» به «${esc(u)}» تبدیل می‌شود (${u==='ریال'?'ضرب در':'تقسیم بر'} ۱٬۰۰۰٬۰۰۰). تعداد نفرات و درصدها تغییر نمی‌کنند. ادامه می‌دهید؟</p>`,'<button class="btn" onclick="closeModal()">انصراف</button><button class="btn primary" id="unitOk">تبدیل و ادامه</button>');
  $('unitOk').onclick=apply;
};
function convAmts(b,f){
  const c=x=>nn(x)?Math.round(Number(x)*f*1e6)/1e6:x,ca=a=>a.map(c);
  b.hr.grades.forEach(g=>{['sr','or'].forEach(k=>{g.cmp[k]=c(g.cmp[k]);g.bud[k]=c(g.bud[k])})});
  const it=i=>{i.v=ca(i.v);i.f=ca(i.f)};
  b.pl.inc.g.forEach(it);b.pl.inc.o.forEach(it);Object.values(b.pl.rows).forEach(r=>{r.items.forEach(it);r.subs.forEach(it)});
  Object.values(b.cash.rows).forEach(r=>r.v=ca(r.v));b.cash.open0=c(b.cash.open0);
}

/* ---------- نمایش ---------- */
let TAB='hr',PER='m';const OPEN={};
const PERS={m:'ماهانه',q:'فصلی',y:'سالانه'};
const per=()=>PER==='m'?months.map((_,i)=>[i]):PER==='q'?[[0,1,2],[3,4,5],[6,7,8],[9,10,11]]:[[...Array(12).keys()]];
const perH=()=>PER==='m'?months:PER==='q'?['بهار','تابستان','پاییز','زمستان']:['سال'];
const agg=(a,kind)=>per().map(ix=>kind==='open'?a[ix[0]]:kind==='close'?a[ix[ix.length-1]]:ix.reduce((s,i)=>s+a[i],0));
const TAGS={in:['ورودی کاربر',''],calc:['محاسبه‌شده','warn'],ext:['دریافت‌شده از فرم دیگر','good']};
const tag=(t,link)=>`<span class="badge ${TAGS[t][1]}">${TAGS[t][0]}</span>${link?` <a href="#" class="small" onclick="bpTab('${link}');return false">مشاهده فرم مبدأ</a>`:''}`;
const NEED='<span class="muted small">نیازمند تکمیل اطلاعات</span>';
const inp=(p,v,w)=>`<input class="b2i" ${w?`style="width:${w}px"`:''} inputmode="decimal" value="${v==null?'':esc(v)}" onchange="bpSet('${p}',this.value,'n')">`;
const txt=(p,v,ph,w)=>`<input class="b2x" ${w?`style="width:${w}px"`:''} placeholder="${esc(ph||'')}" value="${esc(v||'')}" onchange="bpSet('${p}',this.value)">`;
const cell=v=>v==null?'<td class="muted">—</td>':`<td>${Rn(v)}</td>`;
const mhead=(first,tot=true)=>`<thead><tr><th>${first}</th>${months.map(m=>`<th>${m}</th>`).join('')}${tot?'<th>جمع سال</th>':''}</tr></thead>`;
const inRow=(label,p,arr,extra='')=>`<tr><td>${label}</td>${arr.map((v,i)=>`<td>${inp(p+'.'+i,v)}</td>`).join('')}<td><b>${Rn(arr.reduce((a,x)=>a+N(x),0))}</b></td></tr>`;
const roRow=(label,arr,cls='')=>`<tr class="${cls}"><td>${label}</td>${arr.map(cell).join('')}${cell(arr.every(x=>x==null)?null:arr.reduce((a,x)=>a+N(x),0))}</tr>`;
const tw=h=>`<div class="tablewrap"><table class="b2t">${h}</table></div>`;
const unitL=()=>B().hdr.unit;

function headerCard(){const h=B().hdr,st=h.status;
  const cls={'شروع‌نشده':'','پیش‌نویس':'warn','نیازمند اصلاح':'bad','تکمیل‌شده':'good'}[st];
  return `<div class="card"><div class="spread"><h2>پرونده بودجه</h2><span class="badge ${cls}">وضعیت تکمیل: ${esc(st)}</span></div>
  <div class="entry-grid">
   <div class="field"><label>شرکت</label><input value="${esc(h.company)}" disabled></div>
   <div class="field"><label>سال بودجه</label><input value="${h.year}" disabled></div>
   <div class="field"><label>سال مقایسه</label><input value="${h.comp}" disabled></div>
   <div class="field"><label>نسخه پیش‌بینی</label>${txt('hdr.version',h.version)}</div>
   <div class="field"><label>واحد مبلغ (برای کل پرونده)</label><select onchange="bpUnit(this.value)">${['میلیون ریال','ریال'].map(u=>`<option ${u===h.unit?'selected':''}>${u}</option>`).join('')}</select></div>
   <div class="field"><label>وضعیت تکمیل</label><input value="${esc(st)}" disabled></div>
  </div>
  <div class="entry-grid" style="grid-template-columns:1fr 1fr"><div class="field"><label>مفروضات درآمد</label><textarea rows="2" onchange="bpSet('hdr.incA',this.value)">${esc(h.incA)}</textarea></div><div class="field"><label>مفروضات هزینه</label><textarea rows="2" onchange="bpSet('hdr.expA',this.value)">${esc(h.expA)}</textarea></div></div>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" onclick="bpSample()">پر کردن با داده نمونه</button><button class="btn" onclick="bpReset()">شروع مجدد (خالی)</button><button class="btn" onclick="b2Excel()">اکسل: قالب و ورود</button><button class="btn" onclick="saveDraftModal()">ذخیره پیش‌نویس</button><button class="btn primary" onclick="bpFinalize()">تکمیل نهایی</button><button class="btn" onclick="checkBudget()">ارسال به گردش تصویب</button></div></div>`}

function stepper(){const items=[['hr','۱. نیروی انسانی'],['pl','۲. سود و زیان'],['cash','۳. نقدینگی'],['rev','۴. بررسی و خروجی‌ها']];
  return `<div class="tabs" style="margin:14px 0">${items.map(([k,l,lock])=>`<button class="${TAB===k?'active':''}" onclick="bpTab('${k}')">${l}${lock?' <span class="muted small">(پس از تکمیل نیروی انسانی)</span>':''}</button>`).join('')}</div>`}

/* --- نیروی انسانی --- */
function hrPage(){
  const b=B(),h=b.hr,c=hrCalc(b),u=unitL();
  const gr=h.grades.map((g,i)=>{const P=`hr.grades.${i}`,gs=N(g.bud.sc)*N(g.bud.sr),go=N(g.bud.oc)*N(g.bud.or),okc=['sc','oc'].every(k=>nn(g.cmp[k]));
    const ch=k=>nn(g.cmp[k])&&nn(g.bud[k])?Rn(g.bud[k]-g.cmp[k]):'نامشخص';
    return `<tr><td>${g.custom?txt(P+'.name',g.name,'نام گروه',130)+` <button class="btn link" onclick="bpDel('hr.grades',${i})">حذف</button>`:esc(g.name)}</td>
    ${['sc','oc','sr','or'].map(k=>`<td>${inp(P+'.cmp.'+k,g.cmp[k],70)}</td>`).join('')}${['sc','oc','sr','or'].map(k=>`<td>${inp(P+'.bud.'+k,g.bud[k],70)}</td>`).join('')}
    <td>${gradeOk(g)?Rn(gs):'—'}</td><td>${gradeOk(g)?Rn(go):'—'}</td><td>${gradeOk(g)?Rn(gs+go):'—'}</td><td>${ch('sc')}</td><td>${ch('oc')}</td></tr>`}).join('');
  const totS=h.grades.reduce((a,g)=>a+N(g.bud.sc)*N(g.bud.sr),0),totO=h.grades.reduce((a,g)=>a+N(g.bud.oc)*N(g.bud.or),0),cnt=c.tot.budS+c.tot.budO;
  const cmpAmt=h.grades.reduce((a,g)=>a+N(g.cmp.sc)*N(g.cmp.sr)+N(g.cmp.oc)*N(g.cmp.or),0);
  return `<div class="card"><h2>نیروی انسانی به تفکیک گروه شغلی</h2><p class="muted small">واحد مبالغ: ${u} · نرخ‌ها سالانه و برای هر نفر (ناخالص) هستند. ستون‌های «سال مقایسه» اختیاری‌اند.</p>
  ${tw(`<thead><tr><th rowspan="2">گروه شغلی</th><th colspan="4">سال مقایسه (${B().hdr.comp})</th><th colspan="4">سال بودجه (${B().hdr.year})</th><th colspan="3">حقوق ناخالص سال بودجه</th><th colspan="2">تغییر تعداد</th></tr><tr><th>تعداد ستاد</th><th>تعداد عملیات</th><th>نرخ ستاد</th><th>نرخ عملیات</th><th>تعداد ستاد</th><th>تعداد عملیات</th><th>نرخ ستاد</th><th>نرخ عملیات</th><th>ستاد ${tag('calc')}</th><th>عملیات ${tag('calc')}</th><th>کل ${tag('calc')}</th><th>ستاد</th><th>عملیات</th></tr></thead><tbody>${gr}<tr class="stsum"><td>جمع (نرخ‌ها جمع نمی‌شوند)</td><td>${Rn(N(0)+h.grades.reduce((a,g)=>a+N(g.cmp.sc),0))}</td><td>${Rn(c.tot.cmpO)}</td><td></td><td></td><td>${Rn(c.tot.budS)}</td><td>${Rn(c.tot.budO)}</td><td></td><td></td><td>${Rn(totS)}</td><td>${Rn(totO)}</td><td>${Rn(totS+totO)}</td><td>${Rn(c.tot.budS-h.grades.reduce((a,g)=>a+N(g.cmp.sc),0))}</td><td>${Rn(c.tot.budO-c.tot.cmpO)}</td></tr></tbody>`)}
  <div class="row" style="gap:12px;margin-top:10px;align-items:center"><button class="btn" onclick="bpAddGrade()">+ گروه شغلی جدید</button><label><input type="checkbox" ${h.avg?'checked':''} onchange="bpSet('hr.avg',this.checked,'b')"> نمایش میانگین کل</label>${h.avg?`<span>میانگین کل حقوق هر نفر: <b>${cnt>0?Rn((totS+totO)/cnt)+' '+u:'قابل محاسبه نیست'}</b></span>`:''}</div>
  <div class="field" style="margin-top:12px"><label>شرح اقلام مشمول نرخ (مثلاً حقوق پایه، مزایا، بیمه سهم کارفرما؛ ذخیره سنوات پرداخت‌نشده جداگانه در سود و زیان ثبت می‌شود)</label><textarea rows="2" onchange="bpSet('hr.rateDesc',this.value)">${esc(h.rateDesc)}</textarea></div></div>
  <p class="muted small" style="margin-top:12px">فرم نیروی انسانی مستقل است و ماهانه نیست؛ به سود و زیان و نقدینگی متصل نمی‌شود. هزینه و پرداخت پرسنل در آن فرم‌ها جداگانه وارد می‌شود.</p>`;
}

/* --- سود و زیان --- */
function itemBlock(path,it,opt){ // opt: fv, label, canDel, delPath, idx, refs
  const id=it.id,open=OPEN[id],f=opt.fv;
  const tot=months.map((_,i)=>(f?N(it.f[i]):0)+N(it.v[i]));
  const head=`<td rowspan="${f?3:1}"><div>${opt.titled?txt(path+'.title',it.title,'عنوان',150):`<b>${esc(opt.label)}</b>`}</div><div class="small">${tag('in')}</div>
   <div><button class="btn link" onclick="bpToggle('${id}')">${open?'بستن جزئیات':'جزئیات'}</button>${opt.del?` <button class="btn link" onclick="${opt.del}">حذف</button>`:''}</div></td>`;
  const rows=f?`<tr>${head}<td class="small">ثابت</td>${it.f.map((v,i)=>`<td>${it.na?'—':inp(`${path}.f.${i}`,v)}</td>`).join('')}<td></td></tr><tr><td class="small">متغیر</td>${it.v.map((v,i)=>`<td>${it.na?'—':inp(`${path}.v.${i}`,v)}</td>`).join('')}<td></td></tr><tr class="stsum"><td class="small">جمع</td>${tot.map(cell).join('')}<td><b>${Rn(tot.reduce((a,x)=>a+x,0))}</b></td></tr>`
   :`<tr>${head}${it.v.map((v,i)=>`<td>${it.na?'—':inp(`${path}.v.${i}`,v)}</td>`).join('')}<td><b>${Rn(tot.reduce((a,x)=>a+x,0))}</b></td></tr>`;
  const det=open?`<tr><td colspan="${f?15:14}" style="background:#faf7ef"><div class="filters">
    <div class="field"><label>شرح حساب معین</label>${txt(path+'.sub',it.sub,'',160)}</div><div class="field"><label>ردیف بودجه</label>${txt(path+'.code',it.code,'',90)}</div>
    <div class="field"><label>عطف</label><select onchange="bpSet('${path}.ref',this.value)"><option value="">—</option>${opt.refs.filter(r=>r!==id).map(r=>`<option ${r===it.ref?'selected':''}>${r}</option>`).join('')}</select></div>
    <div class="field"><label>توضیح</label>${txt(path+'.note',it.note,'',200)}</div>
    <label><input type="checkbox" ${it.na?'checked':''} onchange="bpSet('${path}.na',this.checked,'b')"> کاربرد ندارد</label><span class="muted small">شناسه: ${id}</span></div></td></tr>`:'';
  return rows+det;
}
const allIds=b=>{const a=[];['g','o'].forEach(g=>b.pl.inc[g].forEach(i=>a.push(i.id)));Object.values(b.pl.rows).forEach(r=>{r.items.forEach(i=>a.push(i.id));r.subs.forEach(i=>a.push(i.id))});return a};
function plPage(){
  const b=B(),pc=plCalc(b),refs=allIds(b),u=unitL();
  const th=`${mhead('ردیف / نوع')}`;
  const incSec=(g,t)=>`<h3>${t}</h3>${tw(`${th.replace('ردیف / نوع','قلم درآمد').replace('<th>جمع سال</th>','<th>جمع سال</th>')}<tbody>${b.pl.inc[g].map((it,i)=>itemBlock(`pl.inc.${g}.${i}`,it,{titled:1,fv:0,del:`bpDel('pl.inc.${g}',${i})`,refs})).join('')||'<tr><td colspan="14" class="empty">قلمی ثبت نشده است.</td></tr>'}${roRow('جمع '+t+' '+'(محاسبه‌شده)',g==='g'?pc.incG:pc.incO,'stsum')}</tbody>`)}<button class="btn" onclick="bpNew('pl.inc.${g}')">+ قلم درآمد</button>`;
  const secs=Object.keys(PLSEC).map(sec=>`<div class="card" style="margin-top:16px"><h2>${PLSEC[sec]}</h2>${PL.filter(d=>d.sec===sec).map(d=>{
    const r=b.pl.rows[d.k],tv=pc.rows[d.k];
    if(d.auto)return `<h3>${d.l} ${tag('ext','hr')}</h3>${tw(`${th}<tbody>${d.fv?roRow('ثابت',tv.f)+roRow('متغیر',tv.v):''}${roRow('جمع',tv.t,'stsum')}</tbody>`)}${pc.hr.ready?'':'<p class="small">'+NEED+'</p>'}`;
    const hasSubs=d.subs&&r.subs.length;
    const list=hasSubs?r.subs:(d.multi?r.items:r.items.slice(0,1)),basep=hasSubs?`pl.rows.${d.k}.subs`:`pl.rows.${d.k}.items`;
    return `<h3>${d.l}${hasSubs?' '+tag('calc'):''}</h3>${tw(`${th}<tbody>${list.map((it,i)=>itemBlock(`${basep}.${i}`,it,{titled:d.multi||hasSubs,label:d.l,fv:d.fv,refs,del:(d.multi||hasSubs)?`bpDel('${basep}',${i})`:''})).join('')||'<tr><td colspan="14" class="empty">قلمی ثبت نشده است (اختیاری).</td></tr>'}${(d.multi||hasSubs)?roRow('جمع ردیف',tv.t,'stsum'):''}</tbody>`)}${d.multi?`<button class="btn" onclick="bpNew('pl.rows.${d.k}.items')">+ قلم جدید</button>`:''}${d.subs?`<button class="btn" onclick="${hasSubs?`bpNew('pl.rows.${d.k}.subs')`:`bpAddSub('${d.k}')`}">+ زیرمجموعه</button>`:''}`}).join('')}</div>`).join('');
  return `<div class="card f-inc"><div class="spread"><h2>پارامتر مالیات</h2>${tag('in')}</div><div class="filters"><div class="field"><label>نرخ مالیات (٪) — صفر مجاز است</label>${inp('hdr.tax',b.hdr.tax,90)}</div></div><p class="muted small">مالیات هر ماه = حداکثر(سود قبل از مالیات، ۰) × نرخ؛ مالیات فصل و سال جمع ماه‌هاست. تا ثبت نرخ، سود پس از مالیات «نیازمند تکمیل نرخ» می‌ماند.</p></div>
  <div class="card f-inc" style="margin-top:16px"><h2>درآمد فروش</h2><p class="muted small">واحد: ${u}</p>${incSec('g','درآمد هم‌گروه')}${incSec('o','درآمد خارج از گروه')}${tw(`${th}<tbody>${roRow('جمع کل درآمد فروش (محاسبه‌شده)',pc.rev,'stres')}</tbody>`)}</div>${secs}`;
}

/* --- نقدینگی --- */
function cashRow(c,cc,b,hr){
  if(c.auto)return `<tr><td>${c.l}<div class="small">${tag('ext','hr')}</div></td>${cc.rows[c.k].map(cell).join('')}${cell(cc.rows[c.k].reduce((a,x)=>a+x,0))}</tr>`;
  const r=b.cash.rows[c.k],id='c-'+c.k,p=`cash.rows.${c.k}`,open=OPEN[id];
  return `<tr><td>${c.l}${c.k==='fac'?'<div class="small muted">اگر برای پوشش کسری است، در بخش «تأمین کسری» ثبت شود؛ یک دریافت در هر دو جا ثبت نشود.</div>':''}${c.k==='shFac'||c.k==='bkFac'?'<div class="small muted">فقط تسهیلات مخصوص پوشش کسری؛ تسهیلات عادی در منابع ثبت می‌شود.</div>':''}<div class="small">${tag('in')} <button class="btn link" onclick="bpToggle('${id}')">${open?'بستن':'جزئیات'}</button>${r.rev?' <span class="badge bad">برگشتی</span>':''}${r.na?' <span class="badge">کاربرد ندارد</span>':''}</div></td>
  ${r.v.map((v,i)=>`<td>${r.na?'—':inp(`${p}.v.${i}`,v)}</td>`).join('')}<td><b>${Rn(r.v.reduce((a,x)=>a+N(x),0))}</b></td></tr>
  ${open?`<tr><td colspan="14" style="background:#f0f6fc"><div class="filters"><div class="field"><label>شرح${c.k==='shFund'?' (الزامی)':''}</label>${txt(p+'.det',r.det,'',200)}</div><div class="field"><label>توضیح</label>${txt(p+'.note',r.note,'',200)}</div>
  <label><input type="checkbox" ${r.na?'checked':''} onchange="bpSet('${p}.na',this.checked,'b')"> کاربرد ندارد</label>${c.t!=='fin'?`<label><input type="checkbox" ${r.rev?'checked':''} onchange="bpSet('${p}.rev',this.checked,'b')"> برگشتی (اجازه مقدار منفی)</label>`:''}${r.rev?`<div class="field"><label>دلیل برگشتی</label>${txt(p+'.why',r.why,'',200)}</div>`:''}</div></td></tr>`:''}`;
}
function cashPage(){
  const b=B(),cc=cashCalc(b),hr=cc.hr,u=unitL();
  const grp=t=>CS.filter(c=>c.t===t).map(c=>cashRow(c,cc,b,hr)).join('');
  return `<div class="card f-cash"><h2>منابع و مصارف نقدی</h2><p class="muted small">واحد: ${u} · «کسری» با هیچ مبلغی پنهان یا صفر نمی‌شود. ردیف‌های «انتقال به بهای تمام‌شده» سهم جداگانه‌ای از همان پرداخت هستند و با ردیف عادی تکرار نمی‌شوند؛ مجموع مصارف هر ردیف یک بار شمرده می‌شود.</p>
  <div class="filters"><div class="field"><label>مانده افتتاحیه فروردین</label>${inp('cash.open0',b.cash.open0,110)}</div></div>
  ${tw(`${mhead('منابع')}<tbody>${roRow('مانده ابتدای ماه '+'(فروردین ورودی؛ بعد از آن خودکار)',cc.open)}${grp('src')}${roRow('جمع دریافت‌ها (بدون مانده افتتاحیه)',cc.rec,'stsum')}${roRow('منابع در دسترس',cc.avail,'stsum')}</tbody>`)}
  ${tw(`${mhead('مصارف')}<tbody>${grp('use')}${roRow('جمع مصارف',cc.uses,'stsum')}${roRow('مازاد / کسری قبل از تأمین',cc.pre,'stres')}</tbody>`)}
  ${tw(`${mhead('تأمین کسری')}<tbody>${grp('fin')}${roRow('جمع تأمین کسری',cc.fin,'stsum')}${roRow('مانده انتقالی به ماه بعد',cc.close,'stres')}${`<tr><td>وضعیت</td>${cc.deficit.map(d=>`<td>${d?'<span class="badge bad">کسری تأمین‌نشده</span>':''}</td>`).join('')}<td></td></tr>`}</tbody>`)}</div>`;
}

/* --- بررسی --- */
function revPage(){
  const b=B(),pl=plCalc(b),cc=cashCalc(b),ck=checks(b),H=perH();
  const fl=a=>agg(a,'flow'),R_=(l,a,cls)=>`<tr class="${cls||''}"><td>${l}</td>${a.map(cell).join('')}</tr>`;
  const NR=(l)=>`<tr><td>${l}</td><td colspan="${H.length}">${NEED}</td></tr>`;
  const th=`<thead><tr><th>شاخص</th>${H.map(x=>`<th>${x}</th>`).join('')}</tr></thead>`;
  const P=pl.ready?`${R_('جمع درآمد فروش',fl(pl.rev))}${R_('خالص بهای تمام‌شده و هزینه‌های عملیات',fl(pl.cogsNet))}${R_('سود ناخالص',fl(pl.gross),'stsum')}${R_('جمع هزینه‌های عمومی و اداری ستاد',fl(pl.sga))}${R_('سود عملیاتی',fl(pl.oper),'stsum')}${R_('هزینه‌های مالی',fl(pl.rows.fin.t))}${R_('سایر درآمدهای غیرعملیاتی',fl(pl.rows.nonOp.t))}${R_('سود قبل از مالیات',fl(pl.pre),'stsum')}${pl.taxOk?R_('مالیات',fl(pl.tax))+R_('سود پس از مالیات',fl(pl.after),'stres'):`<tr><td>مالیات / سود پس از مالیات</td><td colspan="${H.length}"><span class="muted small">نیازمند تکمیل نرخ</span></td></tr>`}`:NR('خروجی سود و زیان');
  const C=cc.ready?`${R_('مانده ابتدای دوره',agg(cc.open,'open'))}${R_('جمع دریافت‌ها',fl(cc.rec))}${R_('منابع در دسترس دوره (ابتدا + دریافت‌ها)',agg(cc.open,'open').map((o,i)=>o+fl(cc.rec)[i]),'stsum')}${R_('جمع پرداخت‌ها',fl(cc.uses))}${R_('مازاد / کسری دوره',agg(cc.open,'open').map((o,i)=>o+fl(cc.rec)[i]-fl(cc.uses)[i]),'stsum')}${R_('جمع تأمین کسری',fl(cc.fin))}${R_('مانده پایان دوره',agg(cc.close,'close'),'stres')}`:NR('خروجی نقدینگی');
  const rd=pl.ready?(()=>{const a=Math.round(pl.after.reduce((x,y)=>x+(y||0),0)||0),s=pl.pre.map(x=>Math.round(x)).reduce((x,y)=>x+y,0),t=Math.round(pl.pre.reduce((x,y)=>x+y,0));return `<p class="muted small">گرد کردن فقط برای نمایش است. اختلاف گرد‌کردن سود قبل از مالیات (جمع ماه‌های گردشده − جمع گردشده): ${s-t}</p>`})():'';
  const hrOut=hrCalc(b);
  return `<div class="card f-rev"><div class="spread"><h2>بررسی و خروجی‌ها</h2><div class="segments">${Object.entries(PERS).map(([k,l])=>`<button class="${PER===k?'active':''}" onclick="bpPer('${k}')">${l}</button>`).join('')}</div></div>
  <p class="muted small">واحد: ${unitL()} · فصل‌ها جمع ماه‌ها هستند؛ تعداد نفرات، نرخ میانگین و مانده‌ها جمع نمی‌شوند.</p>
  <h3>سود و زیان</h3>${tw(th+'<tbody>'+P+'</tbody>')}${rd}<h3>نقدینگی</h3>${tw(th+'<tbody>'+C+'</tbody>')}
  <h3>نیروی انسانی</h3><p class="small">تعداد نفرات سال بودجه: ستاد ${Rn(hrOut.tot.budS)}، عملیات ${Rn(hrOut.tot.budO)} · هزینه سالانه ستاد ${Rn(hrOut.ann.s)}، عملیات ${Rn(hrOut.ann.o)}</p></div>
  <div class="card" style="margin-top:16px"><h2>کنترل‌ها</h2>${ck.length?ck.map(x=>`<div class="task"><div><b>${{hr:'نیروی انسانی',pl:'سود و زیان',cash:'نقدینگی'}[x.sec]}</b><p>${esc(x.msg)}</p></div><span class="badge ${x.sev==='error'?'bad':'warn'}">${x.sev==='error'?'مانع تکمیل':'هشدار'}</span></div>`).join(''):'<p class="t-good">مورد بازی وجود ندارد.</p>'}</div>`;
}

pages.budget=()=>{
  derive();
  return `<div class="bud2">${heading('پیش‌بینی بودجه دانا',`سال مالی ${B().hdr.year} · ${esc(B().hdr.version)} · واحد: ${esc(B().hdr.unit)}`)}${headerCard()}${stepper()}${TAB==='hr'?hrPage():TAB==='pl'?plPage():TAB==='cash'?cashPage():revPage()}</div>`;
};

/* ---------- تکمیل، نمونه، شروع مجدد ---------- */
window.bpFinalize=()=>{
  const ck=checks(B()).filter(x=>x.sev==='error');
  if(ck.length){B().hdr.status='نیازمند اصلاح';touch();TAB='rev';render();return}
  B().hdr.status='تکمیل‌شده';touch();render();
};
window.bpReset=()=>{modal('شروع مجدد','<p>همه اطلاعات فعلی پرونده بودجه پاک می‌شود. ادامه می‌دهید؟</p>','<button class="btn" onclick="closeModal()">انصراف</button><button class="btn primary" id="rsOk">پاک‌سازی</button>');$('rsOk').onclick=()=>{S.bp=newBp();touch();closeModal();TAB='hr';render()}};
function sample(){
  const b=newBp(),h=b.hr,r=b.pl.rows,k=b.hdr.unit==='ریال'?1e6:1;
  const cmp=[[1,0,900,0],[2,0,600,0],[3,2,420,300],[8,6,300,220],[6,10,200,150],[0,12,0,100]],bud=[[1,0,1000,0],[2,0,650,0],[3,3,460,320],[9,8,330,240],[6,12,220,160],[0,14,0,110]];
  h.grades.forEach((g,i)=>{[g.cmp.sc,g.cmp.oc,g.cmp.sr,g.cmp.or]=cmp[i];[g.bud.sc,g.bud.oc,g.bud.sr,g.bud.or]=bud[i];['sr','or'].forEach(q=>{g.cmp[q]/=2;g.bud[q]/=2});});
  h.rateDesc='حقوق پایه، مزایای ثابت و سهم بیمه کارفرما';
  const f=(a,x)=>a.map(()=>x),s=x=>Array(12).fill(x);
  const inc=(t,vals)=>{const it=newItem(t);it.v=vals;return it};
  b.pl.inc.g.push(inc('خدمات پشتیبانی',[900,1100,1300,1400,1500,1600,1700,1800,1900,2000,2100,2200]));
  b.pl.inc.o.push(inc('خدمات مشاوره',[250,300,400,450,500,550,600,650,700,750,800,850]));
  const setv=(key,fx,vr)=>{const it=r[key].items[0];it.f=s(fx);it.v=s(vr)};
  const setn=(key,v)=>{r[key].items[0].v=s(v)};
  r.opsHR.items[0].f=s(300);r.opsHR.items[0].v=s(130);r.sHR.items[0].v=s(170);
  const c=newItem('خرید خدمات پیمانکاری');c.f=s(60);c.v=s(140);r.cogs.items.push(c);
  ['opsSev','opsRent','opsFrt','opsDep','opsOth','opsInc'].forEach(x=>setv(x,0,0));r.opsRent.items[0].f=s(20);
  r.opsGA.items[0].f=s(10);r.opsGA.items[0].v=s(5);
  ['sSev','sGA','sDep','sMkt','fin','nonOp'].forEach(x=>setn(x,0));setn('sGA',100);setn('sMkt',20);setn('sDep',10);setn('fin',15);
  r.sDet.items.push(Object.assign(newItem('اجاره ستاد'),{v:s(30)}));
  b.hdr.tax=25;b.cash.open0=500;
  const cr=b.cash.rows;Object.values(cr).forEach(x=>x.v=s(0));
  cr.staffPay.v=s(170);cr.opsPay.v=s(430);cr.grpRec.v=s(900);cr.othRec.v=s(500);cr.purch.v=s(150);cr.ga.v=s(80);cr.rent.v=s(30);cr.mkt.v=s(20);cr.finC.v=s(15);
  b.hdr.incA='رشد ماهانه تقریبی ۴٪';b.hdr.expA='تورم حقوق ۲۵٪';
  return b;
}
window.bpSample=()=>{S.bp=sample();S.bp.hdr.status='پیش‌نویس';touch();render()};
window.bpNewBp=newBp;

/* ---------- یکپارچگی با پیش‌نویس‌ها و گردش تصویب ---------- */
window.clearForms=()=>{S.bp=newBp();TAB='hr';touch()};
window.saveDraftModal=()=>{
  if(B().hdr.status==='شروع‌نشده'){modal('ذخیره پیش‌نویس','<p>پرونده بودجه هنوز اطلاعاتی ندارد.</p>','<button class="btn" onclick="closeModal()">بستن</button>');return}
  modal('ذخیره پیش‌نویس',`<p class="muted">هر پیش‌نویس یک نسخه بودجه (شرکت، سال، نسخه) است. پس از ذخیره، پرونده فعلی خالی می‌شود و پیش‌نویس در «پیش‌نویس‌ها» می‌ماند.</p><div class="field"><label>نام پیش‌نویس *</label><input id="dName" value="${esc(B().hdr.version)} · ${num(S.drafts.length+1)}"></div><p id="dErr" class="error"></p>`,`<button class="btn" onclick="closeModal()">انصراف</button><button class="btn primary" onclick="saveDraft()">ذخیره</button>`);
};
window.saveDraft=()=>{const n=$('dName').value.trim();if(!n){$('dErr').textContent='نام پیش‌نویس الزامی است.';return}
  derive();createDraft(n,'فرم‌ها',S.rows,{});S.drafts[0].bp=clone(B());S.drafts[0].completion=B().hdr.status;clearForms();closeModal();render()};
const openDraft=i=>{const d=S.drafts[i];if(!d||!d.bp)return false;S.bp=clone(d.bp);TAB='hr';touch();return true};
window.draftOpenModal=i=>{const d=S.drafts[i];if(!d)return;modal('بازکردن پیش‌نویس',`<p>پرونده بودجه فعلی با «${esc(d.name)}» جایگزین می‌شود. اگر اطلاعات فعلی را می‌خواهید، ابتدا «ذخیره پیش‌نویس» بزنید.</p>`,`<button class="btn" onclick="closeModal()">انصراف</button><button class="btn primary" onclick="draftOpen(${i})">بازکردن</button>`)};
window.draftOpen=i=>{if(openDraft(i)){closeModal();go('budget')}else{closeModal();alert('این پیش‌نویس با ساختار قدیمی ساخته شده و در ساختار جدید قابل بازکردن نیست.')}};
window.draftView=i=>{const d=S.drafts[i];if(!d)return;
  const bp=d.bp;modal(esc(d.name),bp?`<p>${esc(bp.hdr.company)} · سال ${bp.hdr.year} · ${esc(bp.hdr.version)} · واحد ${esc(bp.hdr.unit)}</p><p>وضعیت تکمیل: <b>${esc(bp.hdr.status)}</b></p>`:'<p class="muted">پیش‌نویس با ساختار قدیمی.</p>','<button class="btn" onclick="closeModal()">بستن</button>'+(bp?`<button class="btn primary" onclick="draftOpen(${i})">بازکردن در فرم‌ها</button>`:''))};
function sendBlocked(bp){return !bp||bp.hdr.status!=='تکمیل‌شده'}
const blockedModal=()=>modal('ارسال ممکن نیست','<p>فقط نسخه‌ای که وضعیت تکمیل آن «تکمیل‌شده» است به گردش تصویب ارسال می‌شود. ابتدا موارد بخش «بررسی» را رفع و «تکمیل نهایی» را بزنید.</p>','<button class="btn" onclick="closeModal()">بستن</button>');
window.checkBudget=()=>{if(sendBlocked(B())){blockedModal();return}derive();sendCheckModal(S.rows,{name:`بودجه ${B().hdr.year} · ${B().hdr.version}`,source:'فرم‌ها',note:'ایجاد از پیش‌بینی بودجه',clearForms:true,bp:clone(B())})};
window.draftSend=i=>{const d=S.drafts[i];if(!d)return;if(sendBlocked(d.bp)){blockedModal();return}sendCheckModal(d.rows,{name:d.name,source:d.source,note:`ایجاد از پیش‌نویس «${d.name}»`,bp:clone(d.bp)})};
const _cs=window.createSubmission;
window.createSubmission=(rows,meta)=>{const s=_cs(rows,meta);if(meta&&meta.bp)s.bp=clone(meta.bp);save();return s};
const _bc=window.budgetCheck;
window.budgetCheck=rows=>{
  const c=_bc(rows),t=c.tasks.filter(x=>x.t!=='مقادیر عددی و غیرمنفی');
  const ck=checks(B()).filter(x=>x.sev==='error'),neg=ck.filter(x=>/منفی/.test(x.msg));
  t.unshift({t:'مقادیر عددی و غیرمنفی (به‌جز ردیف‌های برگشتی)',m:neg.length?neg[0].msg:'موردی یافت نشد.',sev:neg.length?'error':null});
  return {tasks:t,errors:t.filter(x=>x.sev==='error').length,warnings:t.filter(x=>x.sev==='warning').length};
};

/* ---------- اکسل ---------- */
const FN=n=>String(n);
const SH={hr:'نیروی انسانی',pl:'سود و زیان',cash:'نقدینگی'};
const HRH=['بخش','شناسه','عنوان','سال','مشخصه','ماه','ستاد','عملیات','توضیح'];
const PLH=['بخش','شناسه ردیف','کلید','عنوان','شرح حساب معین','ردیف بودجه','عطف','توضیح','کاربرد ندارد','ماه','ثابت','متغیر','مبلغ'];
const CH=['شناسه','نوع','عنوان','ماه','مبلغ','شرح','توضیح','کاربرد ندارد','برگشتی','دلیل برگشتی'];
const e=v=>v==null?'':v;
function sheetHead(b,title){return [['شرکت',b.hdr.company,'سال بودجه',b.hdr.year,'نسخه',b.hdr.version,'واحد',b.hdr.unit],[title]]}
function buildSheets(b){
  const h=b.hr,hy=[...sheetHead(b,'فرم نیروی انسانی (مستقل از سایر فرم‌ها): سال، مشخصه (تعداد / نرخ سالانه) و مقادیر ستاد و عملیات.'),HRH];
  h.grades.forEach(g=>[['cmp',b.hdr.comp],['bud',b.hdr.year]].forEach(([k,y])=>{hy.push(['گروه شغلی',g.id,g.name,y,'تعداد','',e(g[k].sc),e(g[k].oc),'']);hy.push(['گروه شغلی',g.id,g.name,y,'نرخ سالانه','',e(g[k].sr),e(g[k].or),''])}));
  hy.push(['عمومی','','','','شرح اقلام مشمول نرخ','','','',h.rateDesc]);
  const py=[...sheetHead(b,'فرم سود و زیان: برای ردیف‌های ثابت/متغیر، ستون‌های ثابت و متغیر؛ برای سایر ردیف‌ها ستون مبلغ. شناسه خالی = قلم جدید.'),PLH];
  py.push(['پارامتر','','نرخ مالیات (درصد)','','','','','','','','','',e(b.hdr.tax)]);
  const itRows=(sec,key,label,it,fv)=>months.forEach((m,i)=>py.push([sec,it.id,key,it.title||label,it.sub,it.code,it.ref,it.note,it.na?'بله':'',m,fv?e(it.f[i]):'',fv?e(it.v[i]):'',fv?'':e(it.v[i])]));
  b.pl.inc.g.forEach(it=>itRows('درآمد هم‌گروه','',it.title,it,0));b.pl.inc.o.forEach(it=>itRows('درآمد خارج از گروه','',it.title,it,0));
  PL.forEach(d=>{if(d.auto)return;const r=b.pl.rows[d.k];(d.subs&&r.subs.length?r.subs:r.items).forEach(it=>itRows('هزینه',d.l+(d.subs&&r.subs.length?' / زیرمجموعه':''),d.l,it,!!d.fv))});
  PL.filter(d=>d.auto).forEach(d=>months.forEach((m,i)=>py.push(['هزینه','',d.l,d.l+' (خودکار از نیروی انسانی؛ در ورود نادیده/مقایسه می‌شود)','','','','','',m,'','',''])));
  const cy=[...sheetHead(b,'فرم نقدینگی: شناسه خالی = بر اساس عنوان ردیف. ردیف‌های خودکار از نیروی انسانی بازمحاسبه می‌شوند.'),CH];
  cy.push(['cash-open','مانده افتتاحیه','مانده افتتاحیه فروردین',months[0],e(b.cash.open0),'','','','','']);
  CS.forEach(c=>months.forEach((m,i)=>{const r=b.cash.rows[c.k];cy.push(['cash-'+c.k,CST[c.t],c.l,m,c.auto?'':e(r.v[i]),r?r.det:'',r?r.note:'',r&&r.na?'بله':'',r&&r.rev?'بله':'',r?r.why:''])}));
  return {[SH.hr]:hy,[SH.pl]:py,[SH.cash]:cy};
}
window.b2Excel=()=>modal('اکسل پیش‌بینی بودجه',`<p class="muted">قالب اکسل از سه برگه ساخته شده است: «${SH.hr}»، «${SH.pl}» و «${SH.cash}». شرکت، سال، نسخه و واحد در سطر اول هر برگه است. ترتیب پردازش: نیروی انسانی، سپس سود و زیان و نقدینگی.</p>
 <div class="row" style="gap:8px;flex-wrap:wrap;margin:12px 0"><button class="btn" onclick="b2Dl(true)">دانلود قالب خالی</button><button class="btn" onclick="b2Dl(false)">دانلود با داده فعلی</button></div>
 <div class="field"><label>ورود از فایل (xlsx یا csv)</label><input type="file" id="b2f" accept=".xlsx,.xls,.csv" onchange="b2Read(this.files[0])"></div><div id="b2prev"></div>`,'<button class="btn" onclick="closeModal()">بستن</button>');
window.b2Dl=async empty=>{
  const b=empty?newBp():B();if(empty){b.hdr.version=B().hdr.version;b.hdr.unit=B().hdr.unit}
  const sh=buildSheets(b),name=`فرم-بودجه-${b.hdr.year}${empty?'-قالب':''}`;
  try{await XL.loadXLSX();const wb=XLSX.utils.book_new();Object.entries(sh).forEach(([n,a])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a),n));wb.Workbook={Views:[{RTL:true}]};XLSX.writeFile(wb,name+'.xlsx')}
  catch(err){const csv='\uFEFF'+Object.entries(sh).flatMap(([n,a])=>a.map(r=>[n,...r])).map(r=>r.map(c=>`"${String(c==null?'':c).replace(/"/g,'""')}"`).join(',')).join('\r\n');XL.saveBlob(new Blob([csv],{type:'text/csv;charset=utf-8'}),name+'.csv')}
};
function parseCSV(t){const rows=[];let r=[],c='',q=false;t=t.replace(/^\uFEFF/,'');
  for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);rows.push(r);r=[];c=''}else c+=ch}
  if(c!==''||r.length){r.push(c);rows.push(r)}return rows}
window.b2Read=async f=>{
  if(!f)return;const out={};
  try{
    if(/\.csv$/i.test(f.name)){parseCSV(await f.text()).forEach(r=>{const n=r[0];if(!n)return;(out[n]=out[n]||[]).push(r.slice(1))})}
    else{await XL.loadXLSX();const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});wb.SheetNames.forEach(n=>out[n]=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:'',raw:true}))}
  }catch(err){$('b2prev').innerHTML='<p class="error">خواندن فایل انجام نشد. فایل xlsx نیاز به اینترنت (کتابخانه) دارد؛ از csv هم می‌توانید استفاده کنید.</p>';return}
  window.b2Parse(out);
};
const moIdx=m=>{const s=String(m).trim();const i=months.indexOf(s);if(i>=0)return i;const n=Number(D2E(s));return n>=1&&n<=12?n-1:-1};
const cv=(v,f)=>{if(v===''||v==null)return null;const x=Number(D2E(v));return Number.isFinite(x)?x*f:NaN};
const yes=v=>/^(بله|true|1|yes)$/i.test(String(v).trim());
window.b2Parse=function(sheets){
  const base=clone(B()),cand=clone(base),errs=[],diffs=[],sec=[],hdr={};
  const err=(sheet,row,field,month,why)=>errs.push({sheet,row,field,month,why});
  const dataRows=(n,hn)=>{const a=sheets[n];if(!a)return null;const hi=a.findIndex(r=>String(r[0]).trim()===hn[0]&&String(r[1]).trim()===hn[1]);if(hi<0){err(n,'—','سرستون','','ساختار برگه با قالب مطابقت ندارد.');return null}
    const rs=[];a.slice(hi+1).forEach((r,i)=>{if(r.some(c=>String(c).trim()!==''))rs.push({r,line:hi+i+2})});return {rs,top:a[0]||[]}};
  const sheetList=[];
  [['hr',HRH],['pl',PLH],['cash',CH]].forEach(([k,hd])=>{const d=dataRows(SH[k],hd);if(d&&d.rs.length){sheetList.push([k,d]);const t=d.top;const g=l=>{const i=t.findIndex(c=>String(c).trim()===l);return i>=0?t[i+1]:''};
    const H={company:g('شرکت'),year:g('سال بودجه'),version:g('نسخه'),unit:g('واحد')};
    if(String(H.company).trim()&&H.company!==base.hdr.company)err(SH[k],1,'شرکت','',`شرکت فایل «${H.company}» با پرونده فعلی «${base.hdr.company}» یکی نیست.`);
    if(String(H.year).trim()&&Number(D2E(H.year))!==base.hdr.year)err(SH[k],1,'سال بودجه','',`سال فایل ${H.year} است ولی پرونده برای ${base.hdr.year} است.`);
    if(String(H.version).trim()&&H.version!==base.hdr.version)err(SH[k],1,'نسخه','',`نسخه فایل «${H.version}» با نسخه فعلی «${base.hdr.version}» یکی نیست.`);
    if(H.unit&&!['ریال','میلیون ریال'].includes(String(H.unit).trim()))err(SH[k],1,'واحد','',`واحد «${H.unit}» نامعتبر است.`);
    hdr[k]=String(H.unit).trim()||base.hdr.unit}});
  const factor=k=>{const fu=hdr[k]||base.hdr.unit,tu=base.hdr.unit;if(fu===tu)return 1;return fu==='ریال'?1e-6:1e6};
  const unitNote=[...new Set(sheetList.map(([k])=>hdr[k]).filter(u=>u&&u!==base.hdr.unit))];
  let nNew=0,nChg=0;
  sheetList.forEach(([k,d])=>{sec.push(SH[k]);const f=factor(k),sn=SH[k];
    if(k==='hr'){
      const h=cand.hr,seen={};
      const GRD=new Set();
      d.rs.forEach(({r,line})=>{const [bx,id,title,year,ch,mo,s,o,tx]=r.map(c=>typeof c==='string'?c.trim():c);
        if(bx==='گروه شغلی'){
          let g=h.grades.find(x=>x.id===id);
          if(!id){g=seen[title];if(!g){g=newGrade(title,true);h.grades.push(g);seen[title]=g;nNew++}}
          else if(!g){err(sn,line,'شناسه',mo,`شناسه «${id}» ناشناس است.`);return}
          else if(!GRD.has(id)){GRD.add(id);nChg++}
          if(title)g.name=title;
          const tgt=Number(D2E(year))===base.hdr.comp?g.cmp:Number(D2E(year))===base.hdr.year?g.bud:null;
          if(!tgt){err(sn,line,'سال','',`سال ${year} نه سال مقایسه است و نه سال بودجه.`);return}
          const isC=ch==='تعداد',isR=/نرخ/.test(ch);if(!isC&&!isR){err(sn,line,'مشخصه','',`مشخصه «${ch}» نامعتبر است.`);return}
          [[s,'s'],[o,'o']].forEach(([v,gk])=>{const x=cv(v,isR?f:1);if(Number.isNaN(x)){err(sn,line,GL[gk],'',`مقدار «${v}» عددی نیست.`);return}if(x!=null&&x<0)err(sn,line,GL[gk],'','مقدار منفی مجاز نیست.');tgt[gk+(isC?'c':'r')]=x});
        }else if(bx==='عمومی'){h.rateDesc=String(tx||'')}
        else err(sn,line,'بخش','',`بخش «${bx}» نامعتبر است.`);
      });
    }
    if(k==='pl'){
      const byId={};const reg=it=>byId[it.id]=it;
      ['g','o'].forEach(g=>cand.pl.inc[g].forEach(reg));Object.values(cand.pl.rows).forEach(r=>{r.items.forEach(reg);r.subs.forEach(reg)});
      const created={},touched=new Set();
      d.rs.forEach(({r,line})=>{const [bx,id,key,title,sub,code,ref,note,na,mo,fx,vr,amt]=r.map(c=>typeof c==='string'?c.trim():c);
        if(bx==='پارامتر'){const x=cv(amt,1);if(Number.isNaN(x)||(x!=null&&(x<0||x>100)))err(sn,line,'نرخ مالیات','','نرخ مالیات باید بین ۰ و ۱۰۰ باشد.');else cand.hdr.tax=x;return}
        const m=moIdx(mo);if(m<0){err(sn,line,'ماه',mo,'ماه نامعتبر است.');return}
        let it=null,def=null,list=null;
        if(bx==='درآمد هم‌گروه'||bx==='درآمد خارج از گروه')list=cand.pl.inc[bx==='درآمد هم‌گروه'?'g':'o'];
        else if(bx==='هزینه'){const lab=key.replace(' / زیرمجموعه','');def=PL.find(x=>x.l===lab);if(!def){err(sn,line,'کلید','',`ردیف «${key}» شناخته نشد.`);return}
          if(def.auto)return
          const rr=cand.pl.rows[def.k];list=/زیرمجموعه/.test(key)?rr.subs:rr.items}
        else{err(sn,line,'بخش','',`بخش «${bx}» نامعتبر است.`);return}
        if(id){it=byId[id];if(!it){err(sn,line,'شناسه ردیف','',`شناسه «${id}» ناشناس است.`);return}}
        else{const ck=bx+'|'+key+'|'+title;
          if(def&&!def.multi&&!/زیرمجموعه/.test(key))it=list[0];
          else{it=created[ck];if(!it){it=newItem(title);list.push(it);created[ck]=it;byId[it.id]=it;nNew++}}}
        if(id&&!touched.has(id)){touched.add(id);nChg++}
        if(title&&!(def&&!def.multi&&!/زیرمجموعه/.test(key)&&title===def.l))it.title=title;it.sub=sub;it.code=code;it.ref=ref;it.note=note;it.na=yes(na);
        if(ref&&!byId[ref])err(sn,line,'عطف','',`عطف «${ref}» به شناسه‌ای ناشناس اشاره می‌کند.`);
        const fvRow=def?def.fv:false;
        const put=(v,arr,fld)=>{const x=cv(v,f);if(Number.isNaN(x)){err(sn,line,fld,mo,`مقدار «${v}» عددی نیست.`);return}if(x!=null&&x<0)err(sn,line,fld,mo,'مقدار منفی مجاز نیست.');arr[m]=x};
        if(fvRow){put(fx,it.f,'ثابت');put(vr,it.v,'متغیر')}else put(amt!==''?amt:vr,it.v,'مبلغ');
      });
    }
    if(k==='cash'){
      d.rs.forEach(({r,line})=>{const [id,typ,title,mo,amt,det,note,na,rev,why]=r.map(c=>typeof c==='string'?c.trim():c);
        const m=moIdx(mo);if(m<0){err(sn,line,'ماه',mo,'ماه نامعتبر است.');return}
        if(id==='cash-open'||title==='مانده افتتاحیه فروردین'){if(m!==0){err(sn,line,'ماه',mo,'مانده افتتاحیه فقط برای فروردین است.');return}const x=cv(amt,f);if(Number.isNaN(x))err(sn,line,'مبلغ',mo,'مقدار عددی نیست.');else cand.cash.open0=x;return}
        let c=id?CS.find(x=>'cash-'+x.k===id):CS.find(x=>x.l===title);
        if(!c){err(sn,line,id?'شناسه':'عنوان','',id?`شناسه «${id}» ناشناس است.`:`ردیف «${title}» شناخته نشد.`);return}
        if(c.auto)return;
        const rr=cand.cash.rows[c.k],x=cv(amt,f);
        if(Number.isNaN(x)){err(sn,line,'مبلغ',mo,`مقدار «${amt}» عددی نیست.`);return}
        rr.v[m]=x;rr.det=det;rr.note=note;rr.na=yes(na);rr.rev=yes(rev);rr.why=why;
        if(x!=null&&x<0&&!rr.rev)err(sn,line,'مبلغ',mo,'مقدار منفی فقط با علامت «برگشتی» مجاز است.');
      });
      nChg+=CS.filter(c=>!c.auto&&JSON.stringify(cand.cash.rows[c.k])!==JSON.stringify(base.cash.rows[c.k])).length;
    }
  });
  // گزارش تفاوت‌های محاسبه‌شده: مقایسه ردیف‌های خودکار فایل با مقدار بازمحاسبه‌شده
  sheetList.forEach(([k,d])=>{if(k==='pl'){const calc=plCalc(cand);d.rs.forEach(({r,line})=>{const [bx,,key,,,,,,,mo,fx,vr,amt]=r;if(bx!=='هزینه')return;const def=PL.find(x=>x.l===String(key).trim());if(!def||!def.auto)return;const m=moIdx(mo);if(m<0)return;const got=cv(amt!==''?amt:vr,factor('pl'));if(got!=null&&!Number.isNaN(got)&&Math.abs(got-calc.rows[def.k].t[m])>0.5)diffs.push(`${def.l} · ${months[m]}: فایل ${Rn(got)} ≠ محاسبه سامانه ${Rn(calc.rows[def.k].t[m])}`)})}
    if(k==='cash'){const calc=cashCalc(cand);d.rs.forEach(({r,line})=>{const c=CS.find(x=>x.auto&&('cash-'+x.k===r[0]||x.l===String(r[2]).trim()));if(!c)return;const m=moIdx(r[3]);const got=cv(r[4],factor('cash'));if(m>=0&&got!=null&&!Number.isNaN(got)&&Math.abs(got-calc.rows[c.k][m])>0.5)diffs.push(`${c.l} · ${months[m]}: فایل ${Rn(got)} ≠ محاسبه سامانه ${Rn(calc.rows[c.k][m])}`)})}});
  window.B2IMP={cand,errs,sec};
  const prev=$('b2prev');
  prev.innerHTML=`<div class="card" style="margin-top:12px"><h3>پیش‌نمایش ورود</h3>
   <p>برگه‌های دارای داده: <b>${sec.join('، ')||'هیچ'}</b> — اقلام جدید: <b>${num(nNew)}</b> · اقلام تغییرکرده/به‌روزشده: <b>${num(nChg)}</b> · خطا: <b class="${errs.length?'t-bad':'t-good'}">${num(errs.length)}</b></p>
   ${unitNote.length?`<div class="notice">واحد فایل («${esc(unitNote.join('، '))}») با واحد پرونده («${esc(base.hdr.unit)}») فرق دارد؛ مبالغ پس از تأیید خودکار تبدیل می‌شوند.</div>`:''}
   ${errs.length?`<div class="tablewrap" style="max-height:220px"><table><thead><tr><th>برگه</th><th>سطر</th><th>فیلد</th><th>ماه</th><th>دلیل</th></tr></thead><tbody>${errs.slice(0,80).map(x=>`<tr><td>${esc(x.sheet)}</td><td>${esc(x.row)}</td><td>${esc(x.field)}</td><td>${esc(x.month)}</td><td>${esc(x.why)}</td></tr>`).join('')}</tbody></table></div>`:''}
   ${diffs.length?`<details><summary>تفاوت مقادیر محاسبه‌شده (${num(diffs.length)}) — مقدار سامانه جایگزین فایل می‌شود</summary><ul>${diffs.slice(0,60).map(x=>`<li class="small">${esc(x)}</li>`).join('')}</ul></details>`:''}
   <button class="btn primary" id="b2ok" ${errs.length||!sec.length?'disabled':''} onclick="b2Apply()">اعمال ورود</button><p class="muted small">اگر فقط بخشی از برگه‌ها در فایل باشد، داده‌های معتبر قبلی سایر بخش‌ها حفظ می‌شود. با وجود خطا، هیچ تغییری اعمال نمی‌شود.</p></div>`;
};
window.b2Apply=()=>{const x=window.B2IMP;if(!x||x.errs.length)return;
  S.bp=x.cand;const h=S.bp.hdr;h.status='پیش‌نویس';
  if(x.sec.includes(SH.hr)&&!hrReady(S.bp)){/* ورود ناقص نیروی انسانی؛ در کنترل‌ها می‌آید */}
  S.impLog=S.impLog||[];S.impLog.unshift({id:Date.now(),kind:'budget-v2',time:new Date().toLocaleString('fa-IR'),sections:x.sec});
  touch();window.B2IMP=null;closeModal();TAB='rev';render()};

/* ---------- عملکرد واقعی: فقط نمایش از انبار داده همکاران سیستم ---------- */
S.wh=S.wh||{state:'sample',at:null};
const WH_STATES={ok:['متصل','good'],busy:['در حال دریافت','warn'],err:['خطا در دریافت','bad'],sample:['داده نمونه','']};
const WH=[
 {id:'wh-1',title:'درآمد خدمات پشتیبانی',acct:'pl-income-g',period:'فروردین ۱۴۰۵',amount:1180,src:'انبار داده همکاران سیستم'},
 {id:'wh-2',title:'درآمد خدمات مشاوره',acct:'pl-income-o',period:'فروردین ۱۴۰۵',amount:310,src:'انبار داده همکاران سیستم'},
 {id:'wh-3',title:'حقوق و مزایای پرسنل عملیات',acct:'pl-opsHR',period:'فروردین ۱۴۰۵',amount:420,src:'انبار داده همکاران سیستم'},
 {id:'wh-4',title:'هزینه‌های عمومی و اداری ستاد',acct:'pl-sGA',period:'فروردین ۱۴۰۵',amount:95,src:'انبار داده همکاران سیستم'},
 {id:'wh-5',title:'حساب موقت دریافتنی',acct:'',period:'فروردین ۱۴۰۵',amount:60,src:'انبار داده همکاران سیستم'},
 {id:'wh-6',title:'سایر درآمدهای متفرقه',acct:'',period:'فروردین ۱۴۰۵',amount:12,src:'انبار داده همکاران سیستم'}];
const BUDGET_IDS={'pl-income-g':'درآمد هم‌گروه','pl-income-o':'درآمد خارج از گروه','pl-opsHR':'حقوق و مزایای پرسنل عملیات','pl-sGA':'هزینه‌های عمومی و اداری ستاد'};
window.whState=s=>{S.wh.state=s;if(s==='ok'||s==='sample')S.wh.at=new Date().toLocaleString('fa-IR');save();render()};
pages.actual=()=>{
  const st=WH_STATES[S.wh.state]||WH_STATES.sample;
  return `${heading('عملکرد واقعی','نمایش فقط‌خواندنی داده‌های عملکرد از انبار داده همکاران سیستم · قابل ویرایش دستی و جایگزین پیش‌بینی نیست')}
  <div class="card"><div class="spread"><h2>وضعیت اتصال</h2><span class="badge ${st[1]}">${st[0]}</span></div>
  <p class="small">منبع: انبار داده همکاران سیستم · آخرین دریافت موفق: ${S.wh.at?esc(S.wh.at):'—'}${S.wh.state==='sample'?' · <b>اتصال واقعی برقرار نیست؛ ارقام زیر «داده نمونه» است.</b>':''}</p>
  <div class="row" style="gap:8px;flex-wrap:wrap"><span class="muted small">نمایش وضعیت‌ها (نمایشی):</span>${Object.entries(WH_STATES).map(([k,v])=>`<button class="btn" onclick="whState('${k}')">${v[0]}</button>`).join('')}</div>
  ${S.wh.state==='err'?'<p class="t-bad small">دریافت داده با خطا مواجه شد؛ داده قبلی تغییری نکرده است.</p>':''}${S.wh.state==='busy'?'<p class="small muted">در حال دریافت از انبار داده…</p>':''}</div>
  <div class="card" style="margin-top:16px"><h2>اقلام عملکرد</h2><div class="tablewrap"><table><thead><tr><th>شرکت</th><th>دوره</th><th>عنوان شاخص / حساب</th><th>مبلغ</th><th>واحد</th><th>منبع</th><th>تطبیق با بودجه</th></tr></thead><tbody>${WH.map(x=>`<tr><td>دانا</td><td>${x.period}</td><td>${x.title}${S.wh.state==='sample'?' <span class="badge">داده نمونه</span>':''}</td><td>${Rn(x.amount)}</td><td>میلیون ریال</td><td>${x.src}</td><td>${x.acct&&BUDGET_IDS[x.acct]?`${esc(BUDGET_IDS[x.acct])}`:'<span class="badge warn">نیازمند نگاشت</span>'}</td></tr>`).join('')}</tbody></table></div>
  <p class="muted small" style="margin-top:12px">تطبیق بر اساس شرکت، دوره و شناسه حساب/شاخص انجام می‌شود. اقلام بدون تطبیق، «نیازمند نگاشت» می‌مانند و خودکار به ردیفی نسبت داده نمی‌شوند. هیچ ورود دستی یا ورود از اکسل برای عملکرد واقعی وجود ندارد.</p></div>`;
};
window.syncModal=()=>{};
window.hyImport=()=>{};
const _hy=pages.history;
pages.history=()=>{let h=_hy();h=h.replace(/<div class="card"><h2>ورود عملکرد از اکسل<\/h2>[\s\S]*?(?=<div class="card" style="margin-top:18px">)/,'<div class="card"><h2>تاریخچه عملکرد</h2><p class="muted small">ورود عملکرد از اکسل یا فرم در این نسخه وجود ندارد؛ عملکرد واقعی فقط از انبار داده همکاران سیستم نمایش داده می‌شود.</p></div>');return h.replace('ورود عملکرد محقق‌شده‌ی سال‌های مالی تمام‌شده (قبل از ۱۴۰۵) فقط از طریق اکسل','مشاهده عملکرد سال‌های مالی تمام‌شده (قبل از ۱۴۰۵) · فقط‌خواندنی')};
const _im=window.importModal;
window.importModal=(kind,arg)=>{if(kind==='budget'){b2Excel();return}if(kind==='actual')return;return _im&&_im(kind,arg)};

window.b2={checks,hrCalc,plCalc,cashCalc,derive,buildSheets,newBp};derive();save();
render();
})();
