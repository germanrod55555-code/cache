(()=>{
const Core=(()=>{const module={exports:{}};const globalThis={};
/* ARC: Megiddo & Modha, FAST 2003, fig. 4. Ordered maps: LRU at left. */
(function(root){
const oldest=m=>m.keys().next().value;
class Cache{
 constructor(policy,c){if(!Number.isInteger(c)||c<0)throw Error('Некорректная ёмкость');this.policy=policy;this.c=c;this.items=new Map();this.freq=new Map();this.clock=0;this.p=0;this.t1=new Map();this.t2=new Map();this.b1=new Map();this.b2=new Map();}
 replace(k){if(this.t1.size&&(this.t1.size>this.p||(this.b2.has(k)&&this.t1.size===this.p))){const v=oldest(this.t1);this.t1.delete(v);this.b1.set(v,null);}else if(this.t2.size){const v=oldest(this.t2);this.t2.delete(v);this.b2.set(v,null);}}
 access(k){this.clock++;if(!this.c)return false;
  if(this.policy==='ARC'){
   if(this.t1.has(k)||this.t2.has(k)){this.t1.delete(k);this.t2.delete(k);this.t2.set(k,k);return true;}
   if(this.b1.has(k)){this.p=Math.min(this.c,this.p+Math.max(1,this.b2.size/this.b1.size));this.replace(k);this.b1.delete(k);this.t2.set(k,k);}
   else if(this.b2.has(k)){this.p=Math.max(0,this.p-Math.max(1,this.b1.size/this.b2.size));this.replace(k);this.b2.delete(k);this.t2.set(k,k);}
   else{if(this.t1.size+this.b1.size===this.c){if(this.t1.size<this.c){this.b1.delete(oldest(this.b1));this.replace(k);}else this.t1.delete(oldest(this.t1));}else if(this.t1.size+this.b1.size<this.c){const total=this.t1.size+this.t2.size+this.b1.size+this.b2.size;if(total>=this.c){if(total===2*this.c)this.b2.delete(oldest(this.b2));this.replace(k);}}this.t1.set(k,k);}return false;
  }
  if(this.items.has(k)){this.items.delete(k);this.items.set(k,k);const f=this.freq.get(k);this.freq.set(k,{n:f.n+1,t:this.clock});return true;}
  if(this.items.size===this.c){let v=oldest(this.items);if(this.policy==='LFU')for(const key of this.items.keys()){const a=this.freq.get(key),b=this.freq.get(v);if(a.n<b.n||(a.n===b.n&&a.t<b.t))v=key;}this.items.delete(v);this.freq.delete(v);}
  this.items.set(k,k);this.freq.set(k,{n:1,t:this.clock});return false;
 }
 state(){if(this.policy==='ARC')return {T1:[...this.t1.keys()],T2:[...this.t2.keys()],B1:[...this.b1.keys()],B2:[...this.b2.keys()],p:this.p};return {resident:[...this.items.keys()],frequencies:Object.fromEntries([...this.freq].map(([k,v])=>[k,v.n]))};}
}
function simulate(trace,c,hit=5,miss=800){return ['LRU','LFU','ARC'].map(policy=>{const cache=new Cache(policy,c);let hits=0;const steps=trace.map(key=>{const found=cache.access(key);hits+=+found;return {key,hit:found,...cache.state()};});return {policy,hits,misses:trace.length-hits,hit_ratio:trace.length?hits/trace.length:0,modeled_ms:hits*hit+(trace.length-hits)*miss,steps};});}
root.CacheCore={Cache,simulate};if(typeof module!=='undefined')module.exports=root.CacheCore;
})(typeof globalThis!=='undefined'?globalThis:this);

return module.exports;})();
function number(v){if(!String(v).trim()||!Number.isFinite(Number(v)))throw Error('Введите конечное число.');return Number(v);}function integer(v,a,b){const n=number(v);if(!Number.isInteger(n)||n<a||n>b)throw Error('Нужно целое число от '+a+' до '+b+'.');return n;}
function compute(v){const trace=v.trace.trim().split(/\s+/).filter(Boolean);if(!trace.length||trace.length>100||trace.some(k=>k.length>40))throw Error('Введите от 1 до 100 запросов длиной до 40 символов.');const c=integer(v.capacity,0,16),all=Core.simulate(trace,c),r=all.find(x=>x.policy===v.policy);if(!r)throw Error('Неизвестная политика.');return {metrics:{'Попаданий':r.hits,'Промахов':r.misses,'Доля попаданий, %':r.hit_ratio*100,'Ёмкость':c},tables:[{title:'Сравнение политик',columns:['Политика','Попадания','Промахи','Модельное время, мс'],rows:all.map(x=>[x.policy,x.hits,x.misses,x.modeled_ms])},{title:'Состояние после каждого запроса · '+r.policy,columns:r.policy==='ARC'?['Шаг','Запрос','Результат','T1','T2','B1','B2','p']:['Шаг','Запрос','Результат','Резидентные ключи','Частоты'],rows:r.steps.map((s,i)=>r.policy==='ARC'?[i+1,s.key,s.hit?'попадание':'промах',s.T1.join(' '),s.T2.join(' '),s.B1.join(' '),s.B2.join(' '),s.p]:[i+1,s.key,s.hit?'попадание':'промах',s.resident.join(' '),JSON.stringify(s.frequencies)])}],note:'Слева в списках находится самый давно использованный ключ. B1 и B2 хранят только историю, не ответы. Время модельное: попадание 5 мс, промах 800 мс; запросы к языковой модели не отправляются.'};}
const spec={"title": "Пошаговая работа кэша", "description": "Каждое обращение меняет состояние выбранной политики. Сравните попадания, вытеснения и адаптацию ARC на одной последовательности.", "fields": [{"name": "trace", "label": "Запросы · через пробел", "value": "A B A C A B D A B C D A", "type": "text"}, {"name": "capacity", "label": "Ёмкость · 0–16", "value": "3", "type": "number"}, {"name": "policy", "label": "Политика", "value": "ARC", "type": "text", "options": [["LRU", "LRU"], ["LFU", "LFU"], ["ARC", "ARC"]]}], "filename": "Результат — Пошаговая работа кэша"};
if(typeof document==="undefined"){module.exports={compute,spec};return;}
const root=document.querySelector('[data-code-lab]');
if(root){
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const form=root.querySelector('form'),fields=root.querySelector('.cl-fields'),out=root.querySelector('.cl-output'),status=root.querySelector('.cl-status');let last=null;
 for(const f of spec.fields){const label=el('label',f.label),input=el(f.options?'select':f.type==='textarea'?'textarea':'input');input.name=f.name;input.id='cl-'+f.name;
  if(f.options)for(const [v,t] of f.options){const o=el('option',t);o.value=v;input.append(o);}else if(f.type!=='textarea'){input.type=f.type||'text';if(f.type==='number')input.step='any';}
  input.value=f.value; if(f.type==='textarea'){input.rows=7;input.spellcheck=false;label.className='cl-wide';}label.htmlFor=input.id;label.append(input);fields.append(label);
 }
 const fmt=v=>v===null?'—':typeof v==='number'?Number.isInteger(v)?String(v):Number(v.toPrecision(7)).toLocaleString('ru-RU',{maximumFractionDigits:7}):String(v);
 function draw(result){out.replaceChildren();const metrics=el('div',undefined,'cl-metrics');for(const [k,v] of Object.entries(result.metrics||{})){const n=el('div');n.append(el('span',k),el('strong',fmt(v)));metrics.append(n);}out.append(metrics);
  for(const t of result.tables||[]){out.append(el('h4',t.title));const wrap=el('div',undefined,'cl-scroll'),table=el('table'),head=el('thead'),hr=el('tr');for(const c of t.columns)hr.append(el('th',c));head.append(hr);table.append(head);const body=el('tbody');for(const row of t.rows.slice(0,300)){const tr=el('tr');for(const c of row)tr.append(el('td',fmt(c)));body.append(tr);}table.append(body);wrap.append(table);out.append(wrap);if(t.rows.length>300)out.append(el('p','Показаны первые 300 строк; полный результат доступен в JSON.'));}
  if(result.note)out.append(el('p',result.note,'cl-note'));
 }
 function run(){try{const values=Object.fromEntries(spec.fields.map(f=>[f.name,form.elements.namedItem(f.name).value]));last=compute(values);draw(last);status.textContent='Расчёт выполнен. Измените данные и запустите снова.';status.dataset.state='success';root.querySelector('[data-cl-download]').disabled=false;}catch(e){last=null;out.replaceChildren();status.textContent=e.message;status.dataset.state='error';root.querySelector('[data-cl-download]').disabled=true;}}
 form.addEventListener('submit',e=>{e.preventDefault();run();});root.querySelector('[data-cl-reset]').onclick=()=>{for(const f of spec.fields)form.elements.namedItem(f.name).value=f.value;run();};
 root.querySelector('[data-cl-download]').onclick=()=>{if(!last)return;const blob=new Blob([JSON.stringify(last,null,2)],{type:'text/plain;charset=utf-8'}),u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download=spec.filename+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);};run();
}

})();