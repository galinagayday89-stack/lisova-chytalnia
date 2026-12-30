// Вхід за кодом: один код – один пристрій. Без коду вміст сайту зашифрований.
{
const LS='lisova-dostup',$=i=>document.getElementById(i);let st={};
try{st=JSON.parse(localStorage.getItem(LS))||{}}catch{}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(st));return true}catch{return false}};
if(!st.dev){st.dev=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');save()}
const url=()=>{const u=String(window.API_URL||'').trim();return/^https:\/\/script\.google\.com\/.+\/exec$/.test(u)||/^http:\/\/localhost/.test(u)?u:''};
const ask=async(a,c)=>{const t=new AbortController,h=setTimeout(()=>t.abort(),25000);try{const r=await fetch(url()+'?action='+a+'&code='+encodeURIComponent(c)+'&device='+encodeURIComponent(st.dev)+'&t='+Date.now(),{signal:t.signal});return await r.json()}finally{clearTimeout(h)}};
const T={nocode:'Такого коду немає. Перевірте літери й цифри.',used:'Цей код уже активовано на іншому пристрої. Якщо ви змінили пристрій, напишіть авторці.',blocked:'Цей код вимкнено. Напишіть авторці.',busy:'Забагато звернень одночасно. Спробуйте за хвилину.'};
const show=t=>{$('gate').hidden=false;$('gM').textContent=t||''};
async function openSite(key){
  const r=await fetch('vmist.bin',{cache:'no-cache'});if(!r.ok)throw Error('net');const b=await r.arrayBuffer();
  const k=await crypto.subtle.importKey('raw',Uint8Array.from(atob(key),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
  const d=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));
  const s=document.createElement('script');s.textContent=new TextDecoder().decode(d);$('gate').hidden=true;document.body.append(s)}
async function activate(){
  const c=$('gI').value.toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^LC(?=.{8}$)/,''),m=$('gM'),b=$('gB');
  if(!/^[A-Z0-9]{8}$/.test(c)){m.textContent='Код має вигляд LC-XXXX-XXXX.';return}
  if(!url()){m.textContent='Сайт ще не під’єднано до таблиці кодів.';return}
  const code='LC-'+c.slice(0,4)+'-'+c.slice(4);b.disabled=true;m.textContent='Перевіряємо код…';
  try{const r=await ask('activate',code);if(r.ok&&r.key){st.code=code;st.key=r.key;st.at=Date.now();const kept=save();await openSite(r.key);if(!kept){const n=$('toast');n.textContent='Браузер не зберігає дані. Вимкніть режим інкогніто, щоб не вводити код щоразу.';setTimeout(()=>n.textContent='',7000)}}
    else m.textContent=T[r.error]||'Не вдалося активувати код. Спробуйте ще раз.'}
  catch{m.textContent='Немає зв’язку. Перевірте інтернет і спробуйте ще раз.'}
  b.disabled=false}
// раз на тиждень тихо перевіряємо, чи код ще дійсний; без інтернету доступ лишається
async function check(force){if(!url()||(!force&&Date.now()-(st.at||0)<6048e5))return null;const r=await ask('check',st.code);
  if(r.ok){st.at=Date.now();if(r.key)st.key=r.key;save();return true}
  if(T[r.error]&&r.error!=='busy'){delete st.key;save();return r.error}return null}
$('gF').addEventListener('submit',e=>{e.preventDefault();activate()});
(async()=>{if(!st.key){show();return}
  try{await openSite(st.key)}catch{try{const r=await check(true);if(r===true)return await openSite(st.key);show(T[r]||'Не вдалося відкрити сайт. Перевірте інтернет і оновіть сторінку.')}catch{show('Не вдалося відкрити сайт. Перевірте інтернет і оновіть сторінку.')}return}
  check().then(r=>{if(typeof r==='string')location.reload()}).catch(()=>{})})();
}
