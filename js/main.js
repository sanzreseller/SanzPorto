/* =========================================================
   Portofolio Ihsan Ramadhan — interaksi sinematik
   Tanpa library: WebGL mentah, canvas 2D, dan DOM.
   ========================================================= */
(()=>{
'use strict';
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const damp=(a,b,l,dt)=>lerp(a,b,1-Math.exp(-l*dt));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const ACC=['#e8b04a','#4cc3a8','#e8b04a','#5cc9a1','#f0c36a','#e8b04a'];
/* warna cahaya latar per bagian: [utama, sekunder] */
const LIGHT=[
  [[.80,.52,.16],[.04,.30,.30]],
  [[.10,.52,.46],[.36,.20,.05]],
  [[.82,.50,.14],[.05,.26,.30]],
  [[.12,.55,.40],[.30,.22,.06]],
  [[.85,.62,.20],[.28,.14,.05]],
  [[.80,.50,.15],[.05,.30,.30]]
];
const mouse={x:innerWidth/2,y:innerHeight/2,nx:0,ny:0,sx:innerWidth/2,sy:innerHeight/2};
let vw=innerWidth,vh=innerHeight,ready=false;
history.scrollRestoration='manual';

/* ---------- teks per huruf / kata ---------- */
function split(el){
  const mode=el.dataset.split;let i=0;
  const walk=node=>{
    [...node.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const frag=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part=>{
          if(!part)return;
          if(/^\s+$/.test(part)){frag.append(' ');return}
          if(mode==='chars'){
            const w=document.createElement('span');w.className='w';
            [...part].forEach(c=>{const s=document.createElement('span');s.className='ch';s.textContent=c;s.style.setProperty('--i',i++);s.setAttribute('aria-hidden','true');w.append(s)});
            frag.append(w);
          }else{
            const s=document.createElement('span');s.className='wd';s.textContent=part;s.style.setProperty('--i',i++);s.setAttribute('aria-hidden','true');frag.append(s);
          }
        });
        n.replaceWith(frag);
      }else if(n.nodeType===1)walk(n);
    });
  };
  walk(el);
}
$$('[data-split]').forEach(split);
$$('.chips').forEach(c=>[...c.children].forEach((s,i)=>s.style.setProperty('--ci',i)));
/* kutipan: kata menyala saat digulir */
const quote=$('#quote');const qwords=[];
if(quote){
  const words=quote.textContent.trim().split(/\s+/);quote.textContent='';
  words.forEach((w,i)=>{const s=document.createElement('span');s.className='qw'+(i>=words.length-2?' hl':'');s.textContent=w;s.setAttribute('aria-hidden','true');quote.append(s);qwords.push(s)});
}

/* ---------- elemen & ukuran ---------- */
const secs=$$('main .page');let tops=[],hts=[];
function measure(){
  vw=innerWidth;vh=innerHeight;
  tops=secs.map(s=>s.getBoundingClientRect().top+scrollY);hts=secs.map(s=>s.offsetHeight);
  placeInd();
}
const links=$$('.nav a'),ind=$('.nav .ind');
function placeInd(){const a=$('.nav a.cur')||links[0];ind.style.left=a.offsetLeft+'px';ind.style.width=a.offsetWidth+'px'}
let curIdx=-1;
function setActive(i){
  if(i===curIdx)return;curIdx=i;
  links.forEach((a,k)=>a.classList.toggle('cur',k===i));placeInd();
  root.style.setProperty('--acc',ACC[i]);
  $('#rn').textContent=String(i+1).padStart(2,'0');
}

/* ---------- reveal saat digulir ---------- */
function startReveal(){
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');
    if(e.target.classList.contains('rv')){const d=parseFloat(getComputedStyle(e.target).getPropertyValue('--d'))||0;setTimeout(()=>e.target.classList.add('done'),(d+1.6)*1000)}
  }),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  $$('.rv,[data-split]').forEach(el=>io.observe(el));
  const co=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;co.unobserve(e.target);
    const t=+e.target.dataset.n,suf=e.target.dataset.s||'',t0=performance.now();
    (function f(now){const p=clamp((now-t0)/1500,0,1),v=1-Math.pow(1-p,4);e.target.textContent=Math.round(t*v)+suf;if(p<1)requestAnimationFrame(f)})(t0);
  }),{threshold:.6});
  $$('[data-n]').forEach(b=>co.observe(b));
}

/* ---------- kursor ---------- */
const cur=$('#cur'),ring=$('.ring',cur),dotc=$('.dot',cur),lbl=$('.lbl',cur);
const cs={x:mouse.x,y:mouse.y};
if(fine&&!reduce)root.classList.add('has-cursor');
addEventListener('pointermove',e=>{
  mouse.x=e.clientX;mouse.y=e.clientY;mouse.nx=e.clientX/vw-.5;mouse.ny=e.clientY/vh-.5;
  dotc.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
  lbl.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
},{passive:true});
document.addEventListener('pointerover',e=>{
  const t=e.target;if(!t.closest)return;
  cur.classList.toggle('off',t.tagName==='IFRAME');
  cur.classList.toggle('view',!!t.closest('.gal button,.card[data-p]:not(.wide)')&&!t.closest('a,button.btn'));
  cur.classList.toggle('drag',!!t.closest('#hung'));
  cur.classList.toggle('spotting',!!t.closest('#photo'));
  cur.classList.toggle('hov',!!t.closest('a,button,.mag')&&!t.closest('.gal button'));
  lbl.textContent=cur.classList.contains('view')?'Lihat':'';
});
addEventListener('pointerdown',()=>cur.classList.add('down'));
addEventListener('pointerup',()=>cur.classList.remove('down'));

/* ---------- tombol: magnet + riak ---------- */
const mags=$$('.mag');let magRaf=0;
addEventListener('pointermove',()=>{
  if(!fine||reduce||magRaf)return;
  magRaf=requestAnimationFrame(()=>{magRaf=0;
    mags.forEach(m=>{
      const r=m.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=mouse.x-cx,dy=mouse.y-cy;
      const near=Math.abs(dx)<r.width/2+46&&Math.abs(dy)<r.height/2+46;
      if(near){m.style.transform=`translate(${dx*.28}px,${dy*.4}px)`;const t=m.querySelector('.t');if(t)t.style.transform=`translate(${dx*.1}px,${dy*.14}px)`}
      else if(m.style.transform){m.style.transform='';const t=m.querySelector('.t');if(t)t.style.transform=''}
    });
  });
},{passive:true});
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest&&e.target.closest('.btn');if(!b)return;
  const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,sp=document.createElement('span');
  sp.className='ripple';sp.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;
  b.append(sp);setTimeout(()=>sp.remove(),750);
});
const cp=$('#cp');
cp.addEventListener('click',async()=>{const t=$('.t',cp),old=t.textContent;try{await navigator.clipboard.writeText('@sanzyessir');t.textContent='Tersalin'}catch(_){t.textContent='Salin manual: @sanzyessir'}setTimeout(()=>t.textContent=old,1800)});

/* ---------- miring 3D pada kartu kaca ---------- */
$$('[data-tilt]').forEach(el=>{
  if(!fine||reduce)return;
  el.addEventListener('pointermove',e=>{
    if(!el.classList.contains('done'))return;
    const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
    el.style.transform=`perspective(1000px) rotateX(${(.5-py)*7}deg) rotateY(${(px-.5)*9}deg) translateY(-4px)`;
  });
  el.addEventListener('pointerleave',()=>{el.style.transform=''});
});

/* ---------- foto hero: area cahaya jadi monokrom ---------- */
const photo=$('#photo'),box=$('#box'),flare=$('.flare');
const sp={r:0,tr:0,x:0,y:0,tx:0,ty:0,on:false};
if(fine){
  photo.addEventListener('pointerenter',()=>{sp.tr=Math.max(110,photo.offsetWidth*.34);sp.on=true});
  photo.addEventListener('pointerleave',()=>{sp.tr=0;sp.on=false});
  photo.addEventListener('pointermove',e=>{
    const r=photo.getBoundingClientRect();
    /* peta ke koordinat lokal walau kotak sedang miring 3D */
    sp.tx=(e.clientX-r.left)/r.width*photo.offsetWidth;sp.ty=(e.clientY-r.top)/r.height*photo.offsetHeight;
    if(!sp.init){sp.x=sp.tx;sp.y=sp.ty;sp.init=true}
  });
}
function spotTick(dt,t){
  if(!fine&&!reduce){ /* layar sentuh: cahaya bergerak sendiri */
    const w=photo.offsetWidth,h=photo.offsetHeight;
    sp.tr=Math.max(100,w*.32);sp.tx=w*(.5+.26*Math.sin(t*.00055));sp.ty=h*(.48+.28*Math.sin(t*.00041+1.2));
  }
  sp.r=damp(sp.r,sp.tr,sp.tr>sp.r?9:7,dt);
  sp.x=damp(sp.x,sp.tx,16,dt);sp.y=damp(sp.y,sp.ty,16,dt);
  photo.style.setProperty('--r',sp.r.toFixed(1)+'px');photo.style.setProperty('--px',sp.x.toFixed(1)+'px');photo.style.setProperty('--py',sp.y.toFixed(1)+'px');
}

/* ---------- distorsi saat hover gambar ---------- */
const dTurb=$('#distort-t'),dMap=$('#distort-d');const dist={cur:0,tar:0};
$$('.hd').forEach(el=>{
  el.addEventListener('pointerenter',()=>{if(reduce)return;$$('.hd.fx').forEach(o=>o.classList.remove('fx'));el.classList.add('fx');dist.tar=34});
  el.addEventListener('pointerleave',()=>{dist.tar=0});
});
function distTick(dt,t){
  if(dist.cur<.05&&dist.tar===0){if(dist.on){$$('.hd.fx').forEach(o=>o.classList.remove('fx'));dist.on=false}return}
  dist.on=true;dist.cur=damp(dist.cur,dist.tar,8,dt);
  dMap.setAttribute('scale',dist.cur.toFixed(1));
  dTurb.setAttribute('baseFrequency',(.012+Math.sin(t*.0012)*.003).toFixed(4)+' '+(.02+Math.cos(t*.001)*.004).toFixed(4));
}

/* ---------- pratinjau proyek ---------- */
const ARR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const EXTI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
/* detail teknologi: hanya yang benar-benar ada di kode tiap proyek */
const PROJ=[
 {kind:'frame',src:'karya/eternal-requiem.html',ar:'1408/768',cta:'Mainkan di tab baru',
  desc:'Game RPG buatan sendiri yang berjalan penuh di browser, dibungkus dalam satu file HTML.',
  tech:[['HTML5 dan CSS3','Layar, menu, dan tata letak yang menyesuaikan ukuran jendela.'],['JavaScript','Logika permainan dan perpindahan antar layar.'],['Canvas 2D','Menggambar grafis permainan langsung di browser.'],['Web Audio API','Suara dibuat oleh browser lewat AudioContext.'],['localStorage','Menyimpan data di perangkat pemain.'],['Pointer dan keyboard','Bisa dikontrol dengan klik, sentuhan, dan tombol keyboard.']]},
 {kind:'frame',src:'karya/pixel-race.html',ar:'16/9',cta:'Mainkan di tab baru',
  desc:'Game balap bertema neon, Neon Circuit, dengan tampilan piksel ala arcade.',
  tech:[['Canvas 2D','Lintasan dan kendaraan digambar frame demi frame.'],['JavaScript','Loop permainan dengan requestAnimationFrame.'],['Web Audio API','Efek suara lewat AudioContext.'],['localStorage','Menyimpan data di perangkat pemain.'],['Kontrol sentuh','Bisa dimainkan di ponsel.'],['Font VT323 dan Press Start 2P','Huruf bergaya piksel dari Google Fonts.']]},
 {kind:'frame',src:'karya/sanztakken.html',ar:'16/9',cta:'Mainkan di tab baru',
  desc:'Game pertarungan ala Tekken dengan layar loading, menu utama, dan pemilihan karakter.',
  tech:[['HTML dan CSS','Layar loading, judul, dan pilih karakter dibangun sebagai layar bertumpuk.'],['JavaScript','Satu skrip yang menggerakkan menu dan perpindahan layar.'],['Font Rajdhani dan Bebas Neue','Huruf dari Google Fonts untuk nuansa arena.']]},
 {kind:'pdf',src:'karya/presentasi.pdf',cover:'karya/presentasi-cover.jpg',ar:'16/10',cta:'Buka PDF',
  extra:[['karya/presentasi.pptx','Unduh PPT']],
  desc:'Pitch deck bertema Ocean Power, tersedia dalam bentuk slide yang bisa diedit dan versi PDF.',
  tech:[['PowerPoint (.pptx)','File sumber slide yang masih bisa diedit.'],['PDF','Versi baca yang tampil sama di semua perangkat.']]},
 {kind:'frame',src:'https://sanzreseller.github.io/sanz-zoldcyk-/',ar:'16/10',cta:'Buka web',
  desc:'Website jualan dengan saluran WhatsApp, banner, testimoni, dan FAQ.',
  tech:[['HTML dan CSS','Struktur dan tampilan halaman.'],['GitHub Pages','Dihosting gratis dan bisa dibuka siapa saja lewat tautan.'],['WhatsApp','Pembeli langsung terhubung lewat saluran.']]},
 {kind:'frame',src:'karya/portofolio-v1.html',ar:'16/10',cta:'Buka web',
  desc:'Versi pertama website portofolio saya, dengan latar 3D.',
  tech:[['Three.js r128','Adegan 3D untuk latar halaman.'],['WebGL','Render 3D dipercepat oleh GPU.'],['JavaScript dan Canvas 2D','Animasi dan interaksi halaman.'],['Font Outfit dan Syne','Huruf dari Google Fonts.']]},
 {kind:'frame',src:'https://6teencoffe.netlify.app',ar:'16/10',cta:'Buka web',
  desc:'Website kedai kopi dengan menu, penawaran harian, ulasan pelanggan, dan lini masa 2016 sampai 2026. Pesanan dikirim lewat WhatsApp.',
  tech:[['HTML dan CSS','Struktur dan tampilan halaman bernuansa hangat.'],['JavaScript','Keranjang dengan jumlah, pilihan panas atau dingin, dan kode promo.'],['localStorage','Ulasan pelanggan tersimpan di perangkat.'],['WhatsApp','Checkout membuka pesan WhatsApp yang sudah terisi.'],['Netlify','Dihosting dan bisa dibuka lewat tautan.']]},
 {kind:'frame',src:'https://portofolio2026sanz.netlify.app/',ar:'16/10',cta:'Buka web',
  desc:'Versi terbaru website portofolio saya, dengan tema gelap sinematik, foto yang bisa ditarik, dan pratinjau tiap karya.',
  tech:[['Three.js dan WebGL','Efek 3D yang dipercepat oleh GPU.'],['JavaScript dan Canvas 2D','Animasi dan interaksi halaman.'],['HTML dan CSS','Tata letak yang menyesuaikan ukuran layar.'],['Netlify','Dihosting dan bisa dibuka lewat tautan.']]},
 {kind:'images',ar:'4/5',cta:null,
  imgs:[['karya/desain-pahlawan.jpg','Poster Selamat Hari Pahlawan'],['karya/desain-lancelot.jpg','Banner Lancelot Kishin Denseitsu'],['karya/desain-vader.jpg','Poster Darth Vader'],['karya/desain-joki.jpg','Pricelist Joki Rank Amana Jubel']],
  desc:'Kumpulan poster, banner, dan pricelist yang saya rancang.',
  tech:[['Adobe Illustrator','Alat desain vektor yang saya kuasai.'],['Canva','Alat desain yang saya kuasai.'],['Pixellab','Alat desain di ponsel yang saya kuasai.']]}
];
const cardEls=$$('.card[data-p]');
const pv=$('#pv'),pvPanel=$('.pv-panel',pv),pvInfo=$('#pv-info'),pvStage=$('#pv-stage'),pvDots=$('#pv-dots');
const pvT={tag:$('#pv-tag'),title:$('#pv-title'),desc:$('#pv-desc'),tech:$('#pv-tech'),act:$('#pv-act'),n:$('#pv-n'),pn:$('#pv-pname'),nn:$('#pv-nname')};
let pvOpen=false,pvIdx=0,pvSlide=0,pvFrom=null,pvBusy=false;
const pvName=i=>cardEls[i].querySelector('h3').textContent;
PROJ.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Proyek '+(i+1)+': '+pvName(i));b.addEventListener('click',()=>pvGo(i));pvDots.append(b)});
const host=u=>{try{return new URL(u,location.href).host||u}catch(_){return u}};
function pvFill(i){
  const P=PROJ[i],c=cardEls[i];
  pvIdx=i;pvT.tag.textContent=c.querySelector('.tag').textContent;pvT.title.textContent=pvName(i);pvT.desc.textContent=P.desc;
  pvT.n.textContent=String(i+1).padStart(2,'0');
  pvT.tech.innerHTML=P.tech.map((t,k)=>`<li><i>${String(k+1).padStart(2,'0')}</i><b>${t[0]}</b><span>${t[1]}</span></li>`).join('');
  let act='';
  if(P.kind==='frame')act+=`<a class="btn main sm mag" href="${P.src}" target="_blank" rel="noopener"><span class="t">${P.cta}</span>${EXTI}</a>`;
  if(P.kind==='pdf')act+=`<a class="btn main sm mag" href="${P.src}" target="_blank" rel="noopener"><span class="t">${P.cta}</span>${EXTI}</a>`;
  (P.extra||[]).forEach(e=>act+=`<a class="btn sm mag" href="${e[0]}" target="_blank" rel="noopener"><span class="t">${e[1]}</span></a>`);
  pvT.act.innerHTML=act;
  const pi=(i-1+PROJ.length)%PROJ.length,ni=(i+1)%PROJ.length;pvT.pn.textContent=pvName(pi);pvT.nn.textContent=pvName(ni);
  [...pvDots.children].forEach((d,k)=>d.classList.toggle('on',k===i));
  pvStage.innerHTML='';pvStageBuild(i);
  $$('.mag',pvInfo).forEach(m=>{if(!mags.includes(m))mags.push(m)});
}
function pvStageBuild(i){
  const P=PROJ[i];
  if(P.kind==='images'){pvSlideBuild();return}
  const canEmbed=P.kind==='frame'||(P.kind==='pdf'&&fine);
  const fr=document.createElement('div');fr.className='pv-frame';fr.style.setProperty('--ar',P.ar);
  const label=P.kind==='frame'?host(P.src)+(P.src.startsWith('http')?'':'/'+P.src.split('/').pop()):P.src.split('/').pop();
  fr.innerHTML=`<div class="pv-bar"><span class="pv-url">${label}</span>${canEmbed?'<button type="button" class="pv-fs">Layar penuh</button>':''}</div><div class="pv-screen"><div class="pv-poster${P.cover?' has-img':''}">${P.cover?`<img src="${P.cover}" alt="">`:''}<span class="pt">${pvName(i)}</span>${canEmbed?`<button class="btn main mag pv-load" type="button"><span class="t">${P.kind==='pdf'?'Muat pratinjau PDF':'Muat pratinjau'}</span>${ARR}</button><small>Pratinjau dimuat saat diklik supaya halaman tetap ringan.</small>`:`<a class="btn main mag" href="${P.src}" target="_blank" rel="noopener"><span class="t">${P.cta}</span>${ARR}</a>`}</div></div>`;
  pvStage.append(fr);
  const note=document.createElement('p');note.className='pv-note';
  note.innerHTML=P.kind==='frame'?`Kalau pratinjau kosong atau kontrol kurang nyaman, <a href="${P.src}" target="_blank" rel="noopener">buka di tab baru</a>.`:'Pratinjau PDF mengikuti pembaca PDF di browser kamu.';
  pvStage.append(note);
  const load=$('.pv-load',fr);
  if(load){
    load.addEventListener('click',()=>{
      const f=document.createElement('iframe');f.title='Pratinjau '+pvName(i);f.src=P.kind==='pdf'?P.src+'#view=FitH':P.src;
      f.setAttribute('allow','fullscreen; autoplay; gamepad');if(/^https?:/.test(P.src))f.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-pointer-lock allow-modals');
      $('.pv-screen',fr).append(f);const po=$('.pv-poster',fr);po.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'});setTimeout(()=>po.remove(),420);
    });
    $('.pv-fs',fr).addEventListener('click',()=>{const f=$('iframe',fr);const t=f||$('.pv-screen',fr);(t.requestFullscreen||t.webkitRequestFullscreen||(()=>{})).call(t)});
  }
}
function pvSlideBuild(slideTo){
  const P=PROJ[pvIdx];if(slideTo!==undefined)pvSlide=slideTo;
  let g=$('.pv-gal',pvStage);
  if(!g){
    g=document.createElement('div');g.className='pv-gal';
    g.innerHTML=`<button type="button" class="pv-big" aria-label="Gambar berikutnya"><img alt=""><span class="pv-cap"></span></button><div class="pv-thumbs">${P.imgs.map((m,k)=>`<button type="button" aria-label="${m[1]}"><img src="${m[0]}" alt=""></button>`).join('')}</div>`;
    pvStage.append(g);
    $('.pv-big',g).addEventListener('click',()=>pvSlideBuild((pvSlide+1)%P.imgs.length));
    $$('.pv-thumbs button',g).forEach((b,k)=>b.addEventListener('click',()=>pvSlideBuild(k)));
    first=true;
  }
  const im=$('.pv-big img',g),cap=$('.pv-cap',g);
  im.src=P.imgs[pvSlide][0];im.alt=P.imgs[pvSlide][1];cap.textContent=P.imgs[pvSlide][1];
  $$('.pv-thumbs button',g).forEach((b,k)=>b.classList.toggle('on',k===pvSlide));
  if(!reduce)im.animate([{clipPath:'inset(0 100% 0 0)',transform:'scale(1.12)'},{clipPath:'inset(0 0 0 0)',transform:'scale(1)'}],{duration:800,easing:'cubic-bezier(.7,0,.2,1)'});
}
let first=false;
function pvOpenAt(i,slide,ev,trigger){
  if(pvOpen)return;
  pvOpen=true;pvTk++;pvFrom=trigger||document.activeElement;pvSlide=slide||0;
  const o=ev&&ev.clientX!==undefined&&(ev.clientX||ev.clientY)?[ev.clientX,ev.clientY]:(()=>{const r=(trigger||document.body).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})();
  pvFill(i);if(PROJ[i].kind==='images')pvSlideBuild(pvSlide);
  pv.hidden=false;root.classList.add('pv-open');
  if(!reduce){
    pvPanel.animate([{clipPath:`circle(0px at ${o[0]}px ${o[1]}px)`},{clipPath:`circle(160vmax at ${o[0]}px ${o[1]}px)`}],{duration:1000,easing:'cubic-bezier(.7,0,.2,1)'});
    $('.pv-shade',pv).animate([{opacity:0},{opacity:1}],{duration:600,easing:'ease-out'});
    [pvInfo,pvStage].forEach((el,k)=>el.animate([{opacity:0,transform:'translateY(24px)',filter:'blur(10px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:900,delay:420+k*90,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));
  }
  setTimeout(()=>$('.pv-x',pv).focus({preventScroll:true}),60);
}
let pvTk=0;
function pvClose(){
  if(!pvOpen)return;pvOpen=false;const tk=++pvTk;
  const done=()=>{if(tk!==pvTk||pvOpen)return;pv.hidden=true;root.classList.remove('pv-open');pvStage.innerHTML='';cur.classList.remove('off');pv.getAnimations({subtree:true}).forEach(a=>a.cancel());if(pvFrom&&pvFrom.focus)pvFrom.focus({preventScroll:true})};
  if(reduce){done();return}
  pvPanel.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'scale(.96) translateY(14px)',filter:'blur(8px)'}],{duration:420,easing:'ease-in',fill:'forwards'});
  $('.pv-shade',pv).animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'});
  setTimeout(done,460);
}
/* transisi antarproyek: info dan panggung keluar searah, lalu masuk dengan tirai */
function pvGo(i,dir){
  i=(i+PROJ.length)%PROJ.length;if(i===pvIdx||pvBusy)return;
  dir=dir||(i>pvIdx?1:-1);
  if(reduce){pvFill(i);return}
  pvBusy=true;const E='cubic-bezier(.16,1,.3,1)';
  const out=[pvInfo,pvStage].map((el,k)=>el.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:`translateX(${-dir*46}px)`,filter:'blur(10px)'}],{duration:340,delay:k*50,easing:'ease-in',fill:'forwards'}));
  Promise.all(out.map(a=>a.finished)).then(()=>{
    pvFill(i);if(PROJ[i].kind==='images')pvSlideBuild(0);
    out.forEach(a=>a.cancel());
    pvInfo.animate([{opacity:0,transform:`translateX(${dir*46}px)`,filter:'blur(10px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:800,easing:E,fill:'backwards'});
    pvStage.animate([{opacity:0,clipPath:dir>0?'inset(0 0 0 100% round 22px)':'inset(0 100% 0 0 round 22px)',transform:`translateX(${dir*30}px)`},{opacity:1,clipPath:'inset(0 0 0 0 round 22px)',transform:'none'}],{duration:950,delay:80,easing:'cubic-bezier(.7,0,.2,1)',fill:'backwards'}).finished.then(()=>pvBusy=false,()=>pvBusy=false);
    pvInfo.scrollTop=0;
  });
}
$('.pv-x',pv).addEventListener('click',pvClose);
$('.pv-shade',pv).addEventListener('click',pvClose);
$('.pv-pn.prev',pv).addEventListener('click',()=>pvGo(pvIdx-1,-1));
$('.pv-pn.next',pv).addEventListener('click',()=>pvGo(pvIdx+1,1));
addEventListener('keydown',e=>{
  if(!pvOpen)return;
  if(e.key==='Escape')pvClose();
  else if(e.key==='ArrowLeft')pvGo(pvIdx-1,-1);
  else if(e.key==='ArrowRight')pvGo(pvIdx+1,1);
  else if(e.key==='Tab'){
    const f=$$('button,a[href],iframe',pvPanel).filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;
    const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-open]');
  if(b){e.preventDefault();pvOpenAt(+b.dataset.open,+b.dataset.slide||0,e,b);return}
  const c=e.target.closest&&e.target.closest('.card[data-p]');
  if(c&&!e.target.closest('a,button')&&!pvOpen)pvOpenAt(+c.dataset.p,0,e,c);
});

/* ---------- keahlian: tab kategori ---------- */
const skTabs=$$('.sk-tab'),skPanes=$$('.pane'),skInd=$('.sk-ind'),skBox=$('#sk-tabs');
function skPlace(){
  const t=$('.sk-tab.on')||skTabs[0];if(!t||!skInd)return;
  const horiz=getComputedStyle(skBox).flexDirection==='row';
  if(horiz){skInd.style.width=t.offsetWidth+'px';skInd.style.height=t.offsetHeight+'px';skInd.style.transform=`translate(${t.offsetLeft-6}px,0)`}
  else{skInd.style.width='calc(100% - 20px)';skInd.style.height=t.offsetHeight+'px';skInd.style.transform=`translate(0,${t.offsetTop-10}px)`}
}
function skSet(k,focus){
  skTabs.forEach((t,i)=>{const on=i===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1});
  skPanes.forEach((p,i)=>{p.classList.toggle('on',i===k);p.setAttribute('aria-hidden',i===k?'false':'true')});
  skPlace();if(focus)skTabs[k].focus();
  if(skBox.scrollWidth>skBox.clientWidth)skTabs[k].scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
}
skTabs.forEach((t,k)=>{
  t.addEventListener('click',()=>skSet(k));
  t.addEventListener('keydown',e=>{
    const n=skTabs.length;let to=-1;
    if(['ArrowDown','ArrowRight'].includes(e.key))to=(k+1)%n;
    if(['ArrowUp','ArrowLeft'].includes(e.key))to=(k-1+n)%n;
    if(e.key==='Home')to=0;if(e.key==='End')to=n-1;
    if(to>=0){e.preventDefault();skSet(to,true)}
  });
});
addEventListener('load',skPlace);

/* ---------- gulir halus ---------- */
let target=scrollY,cy=scrollY,lastSet=scrollY,vel=0;
const maxScroll=()=>document.documentElement.scrollHeight-vh;
addEventListener('wheel',e=>{
  if(!ready||reduce||e.ctrlKey||pvOpen)return;
  e.preventDefault();
  target=clamp(target+e.deltaY*(e.deltaMode===1?34:e.deltaMode===2?vh:1),0,maxScroll());
},{passive:false});
function jump(y){scrollTo(0,y);target=cy=lastSet=scrollY}

/* ---------- transisi cair antarhalaman ---------- */
const liq=$('#liq'),pA=$('.a',liq),pB=$('.b',liq);let busy=false;
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function wave(y0,amp,ph,cover){
  let d='';const n=28;
  const yy=x=>y0+amp*(Math.sin(x*.07+ph)+.55*Math.sin(x*.16-ph*1.4));
  if(cover){d=`M0 110 L0 ${yy(0)}`;for(let i=1;i<=n;i++){const x=i/n*100;d+=` L${x} ${yy(x)}`}d+=' L100 110 Z'}
  else{d=`M0 -10 L100 -10 L100 ${yy(100)}`;for(let i=n-1;i>=0;i--){const x=i/n*100;d+=` L${x} ${yy(x)}`}d+=' Z'}
  return d;
}
function goTo(hash){
  const el=$(hash);if(!el)return;
  const y=el.getBoundingClientRect().top+scrollY;
  history.replaceState(null,'',hash);
  if(reduce||busy){jump(y);return}
  busy=true;liq.style.opacity=1;const T=1250,t0=performance.now();let jumped=false;
  (function f(now){
    const p=clamp((now-t0)/T,0,1),ph=now*.006;
    if(p<.5){const e=ease(p*2),y0=112-130*e;pA.setAttribute('d',wave(y0,7,ph,true));pB.setAttribute('d',wave(y0-9,10,ph+1.2,true))}
    else{
      if(!jumped){jumped=true;jump(y)}
      const e=ease((p-.5)*2),y0=112-130*e;pA.setAttribute('d',wave(y0,7,ph,false));pB.setAttribute('d',wave(y0+9,10,ph+1.2,false))}
    if(p<1)requestAnimationFrame(f);else{liq.style.opacity=0;busy=false}
  })(t0);
}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-go]');if(!a)return;e.preventDefault();goTo(a.getAttribute('href'))});

/* ---------- foto gantung (tali + fisika verlet) ---------- */
const hang=$('#hang'),rope=$('#rope'),hung=$('#hung'),rctx=rope.getContext('2d');
const H={vis:false,N:10,x:[],y:[],px:[],py:[],w:[],seg:0,rod:0,iw:0,ih:0,drag:false,gx:0,gy:0,tx:0,ty:0,sx:0,sy:0,W:0,Hh:0,dpr:1,acc:0,hook:.012};
function hangSetup(){
  const r=hang.getBoundingClientRect();H.W=r.width;H.Hh=r.height;H.dpr=Math.min(devicePixelRatio||1,2);
  rope.width=H.W*H.dpr;rope.height=H.Hh*H.dpr;
  const ropeLen=clamp(H.Hh*.2,100,180);
  let iw=clamp(H.W*.72,180,340);const maxH=H.Hh-ropeLen-70;iw=Math.min(iw,maxH*900/1408);
  H.iw=iw;H.ih=iw*1408/900;hung.style.setProperty('--hw',iw+'px');
  H.seg=ropeLen/(H.N-1);H.rod=H.ih*(.5-H.hook);
  const ax=H.W/2,ay=10;H.x=[];H.y=[];H.px=[];H.py=[];H.w=[];
  for(let i=0;i<H.N;i++){H.x.push(ax);H.y.push(ay+H.seg*i);H.w.push(i===0?0:i===H.N-1?.8:1)}
  H.x.push(ax);H.y.push(ay+ropeLen+H.rod);H.w.push(.12);
  H.px=H.x.slice();H.py=H.y.slice();H.ax=ax;H.ay=ay;
}
function hangStep(h){
  const n=H.x.length,C=n-1,E=n-2,g=2600;
  if(H.drag){H.sx+=(H.tx-H.sx)*.4;H.sy+=(H.ty-H.sy)*.4}
  for(let i=1;i<n;i++){
    if(H.drag&&i===C)continue;
    const vx=(H.x[i]-H.px[i])*(i===C?.9965:.9985),vy=(H.y[i]-H.py[i])*(i===C?.9965:.9985);
    H.px[i]=H.x[i];H.py[i]=H.y[i];H.x[i]+=vx;H.y[i]+=vy+g*h*h;
  }
  if(H.drag){H.px[C]=H.x[C];H.py[C]=H.y[C];H.x[C]=H.sx;H.y[C]=H.sy}
  for(let k=0;k<14;k++){
    for(let i=0;i<n-1;i++){
      const L=i===E?H.rod:H.seg,dx=H.x[i+1]-H.x[i],dy=H.y[i+1]-H.y[i],d=Math.hypot(dx,dy)||1e-6;
      const wa=H.w[i],wb=(H.drag&&i+1===C)?0:H.w[i+1],ws=wa+wb;if(!ws)continue;
      const diff=(d-L)/d/ws;
      H.x[i]+=dx*diff*wa;H.y[i]+=dy*diff*wa;H.x[i+1]-=dx*diff*wb;H.y[i+1]-=dy*diff*wb;
    }
    H.x[0]=H.ax;H.y[0]=H.ay;
    /* foto tidak boleh terbalik: batasi sudut engsel (~ +-73 derajat) */
    if(!(H.drag&&false)){const dy=H.y[C]-H.y[E],minY=H.rod*.3;
      if(dy<minY){const s=(H.x[C]-H.x[E])>=0?1:-1;H.x[C]=H.x[E]+s*Math.sqrt(H.rod*H.rod-minY*minY);H.y[C]=H.y[E]+minY}}
  }
  /* batasi kecepatan lempar */
  for(let i=1;i<n;i++){const vx=H.x[i]-H.px[i],vy=H.y[i]-H.py[i],m=Math.hypot(vx,vy);if(m>30){H.px[i]=H.x[i]-vx/m*30;H.py[i]=H.y[i]-vy/m*30}}
}
function hangDraw(){
  const n=H.x.length,E=n-2,C=n-1,ctx=rctx;
  ctx.setTransform(H.dpr,0,0,H.dpr,0,0);ctx.clearRect(0,0,H.W,H.Hh);
  const th=Math.atan2(-(H.x[C]-H.x[E]),H.y[C]-H.y[E]);
  hung.style.transform=`translate(${H.x[E].toFixed(2)}px,${H.y[E].toFixed(2)}px) rotate(${th.toFixed(4)}rad) translate(${-H.iw/2}px,${-H.ih*H.hook}px)`;
  const path=()=>{ctx.beginPath();ctx.moveTo(H.x[0],H.y[0]);for(let i=1;i<E;i++){const mx=(H.x[i]+H.x[i+1])/2,my=(H.y[i]+H.y[i+1])/2;ctx.quadraticCurveTo(H.x[i],H.y[i],mx,my)}ctx.lineTo(H.x[E],H.y[E])};
  ctx.lineCap='round';ctx.lineJoin='round';
  path();ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=4.2;ctx.translate(1.5,2);ctx.stroke();ctx.translate(-1.5,-2);
  path();ctx.strokeStyle='#d8d1bf';ctx.lineWidth=2.6;ctx.stroke();
  path();ctx.strokeStyle='rgba(60,50,30,.55)';ctx.lineWidth=2.6;ctx.setLineDash([2,4]);ctx.stroke();ctx.setLineDash([]);
  /* cincin penggantung di kepala */
  const ex=H.x[E],ey=H.y[E];
  ctx.beginPath();ctx.arc(ex,ey+1,8.5,0,Math.PI*2);ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=4;ctx.stroke();
  const g=ctx.createLinearGradient(ex-8,ey-8,ex+8,ey+9);g.addColorStop(0,'#f2efe6');g.addColorStop(.5,'#9d9a90');g.addColorStop(1,'#e9e5d8');
  ctx.beginPath();ctx.arc(ex,ey+1,8.5,0,Math.PI*2);ctx.strokeStyle=g;ctx.lineWidth=2.6;ctx.stroke();
}
function hangTick(dt){
  if(!H.vis)return;
  H.acc+=Math.min(dt,.05);const h=1/120;
  while(H.acc>=h){hangStep(h);H.acc-=h}
  hangDraw();
}
function hangPtr(e){const r=hang.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
hung.addEventListener('pointerdown',e=>{
  hung.setPointerCapture(e.pointerId);const[x,y]=hangPtr(e),C=H.x.length-1;
  H.drag=true;H.gx=x-H.x[C];H.gy=y-H.y[C];H.tx=H.sx=H.x[C];H.ty=H.sy=H.y[C];
});
hung.addEventListener('pointermove',e=>{if(!H.drag)return;const[x,y]=hangPtr(e);H.tx=x-H.gx;H.ty=y-H.gy});
['pointerup','pointercancel'].forEach(n=>hung.addEventListener(n,()=>{H.drag=false}));
new IntersectionObserver(es=>{
  es.forEach(e=>{
    const was=H.vis;H.vis=e.isIntersecting;
    if(H.vis&&!was&&!H.kicked){H.kicked=true;setTimeout(()=>{const C=H.x.length-1;H.px[C]-=2.6;H.py[C]-=.2},350)}
  });
},{threshold:.15}).observe(hang);
hangSetup();

/* ---------- latar WebGL: cahaya cair ---------- */
const bg=$('#bg');let gl=null,U={};
const lcur=[...LIGHT[0][0],...LIGHT[0][1]];
(function initGL(){
  try{gl=bg.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'})}catch(_){}
  if(!gl)return;
  const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs=`precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 ca;uniform vec3 cb;uniform float z;uniform float sc;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(3.1,1.7);a*=.5;}return s;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=(uv-.5)*vec2(r.x/r.y,1.)*z;p.y+=sc;
  float tt=t*.045;
  vec2 q=vec2(fbm(p+tt),fbm(p+vec2(5.2,1.3)-tt));
  vec2 w=vec2(fbm(p+2.*q+vec2(1.7,9.2)+tt*1.4),fbm(p+2.*q+vec2(8.3,2.8)-tt*1.1));
  float f=fbm(p+2.4*w);
  float d=distance(uv*vec2(r.x/r.y,1.),m*vec2(r.x/r.y,1.));
  float glow=exp(-d*d*5.5);
  vec3 col=vec3(.022,.024,.028);
  col+=ca*pow(f,1.9)*.66*(.35+1.1*w.x);
  col+=cb*pow(1.-f,2.4)*.46*(.4+w.y);
  vec2 a=(uv-vec2(.80+.05*sin(t*.07),.55+sc*.4))*vec2(r.x/r.y,1.);
  vec2 b=(uv-vec2(.10+.04*cos(t*.05),.22-sc*.3))*vec2(r.x/r.y,1.);
  col+=ca*exp(-dot(a,a)*4.2)*.30;
  col+=cb*exp(-dot(b,b)*5.)*.38;
  col+=ca*glow*.16*(.6+f);
  float v=smoothstep(1.2,.15,length(uv-vec2(.5,.52))*1.2);col*=mix(.38,1.,v);
  gl_FragColor=vec4(col,1.);
}`;
  const mk=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  try{
    const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,vs));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    ['r','t','m','ca','cb','z','sc'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  }catch(err){console.warn('WebGL latar dinonaktifkan:',err);gl=null}
})();
function sizeGL(){if(!gl)return;const s=Math.min(devicePixelRatio||1,1)*.55;bg.width=Math.max(2,vw*s|0);bg.height=Math.max(2,vh*s|0);gl.viewport(0,0,bg.width,bg.height)}
function drawGL(t,prog,dt){
  if(!gl)return;
  const i=clamp(Math.floor(prog),0,5),j=Math.min(i+1,5),b=smooth(.68,1,prog-i);
  for(let k=0;k<6;k++){const tg=lerp(LIGHT[i][k<3?0:1][k%3],LIGHT[j][k<3?0:1][k%3],b);lcur[k]=damp(lcur[k],tg,3,dt)}
  gl.uniform2f(U.r,bg.width,bg.height);gl.uniform1f(U.t,reduce?10:t*.001);
  gl.uniform2f(U.m,mouse.sx/vw,1-mouse.sy/vh);
  gl.uniform3f(U.ca,lcur[0],lcur[1],lcur[2]);gl.uniform3f(U.cb,lcur[3],lcur[4],lcur[5]);
  gl.uniform1f(U.z,1.75-.1*Math.sin(prog*.9));gl.uniform1f(U.sc,prog*.22);
  gl.drawArrays(gl.TRIANGLES,0,3);
}

/* ---------- debu cahaya & bokeh ---------- */
const dc=$('#dust'),dx=dc.getContext('2d');let motes=[],boke=[];
function initDust(){
  dc.width=vw;dc.height=vh;motes=[];boke=[];
  const N=reduce?0:Math.round(clamp(vw*vh/22000,28,80));
  for(let i=0;i<N;i++)motes.push({x:Math.random(),y:Math.random(),z:Math.random(),s:Math.random()*6.28,v:.004+Math.random()*.012});
  for(let i=0;i<(reduce?0:7);i++)boke.push({x:Math.random(),y:Math.random(),r:46+Math.random()*90,z:.4+Math.random()*.8,a:.035+Math.random()*.05,h:Math.random()<.65?'255,200,120':'120,225,205',s:Math.random()*6.28});
}
function drawDust(t,dt,sy){
  dx.clearRect(0,0,vw,vh);dx.globalCompositeOperation='lighter';
  boke.forEach(b=>{
    const x=((b.x+Math.sin(t*.00008+b.s)*.04+mouse.nx*.03*b.z)%1+1)%1*vw,y=(((b.y-sy*.00012*b.z+t*.000004*b.z)%1)+1)%1*vh;
    const g=dx.createRadialGradient(x,y,0,x,y,b.r);g.addColorStop(0,`rgba(${b.h},${b.a})`);g.addColorStop(.75,`rgba(${b.h},${b.a*.8})`);g.addColorStop(1,`rgba(${b.h},0)`);
    dx.fillStyle=g;dx.beginPath();dx.arc(x,y,b.r,0,6.283);dx.fill();
  });
  motes.forEach(m=>{
    m.y-=m.v*dt*(.4+m.z);if(m.y<-.02){m.y=1.02;m.x=Math.random()}
    const x=(m.x+Math.sin(t*.0004+m.s)*.012+mouse.nx*.02*m.z)*vw,y=((m.y-sy*.00006*m.z)%1+1)%1*vh;
    const tw=.45+.55*Math.sin(t*.0017+m.s),r=.6+m.z*1.5;
    dx.fillStyle=`rgba(255,226,180,${(.1+.5*m.z)*tw})`;dx.beginPath();dx.arc(x,y,r,0,6.283);dx.fill();
  });
  dx.globalCompositeOperation='source-over';
}

/* ---------- butiran film ---------- */
(function grain(){
  const c=document.createElement('canvas');c.width=c.height=220;const x=c.getContext('2d'),im=x.createImageData(220,220);
  for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
  x.putImageData(im,0,0);$('#grain').style.backgroundImage=`url(${c.toDataURL()})`;
})();

/* ---------- loop utama ---------- */
const pgb=$('#pg'),rf=$('#rf'),mb=$('#mb'),marq=$('#marq'),tlw=$('.tlwrap'),tlEl=$('#tl'),tlFill=$('.tl-line',tlw);
const tlItems=$$('li',tlEl),stepsEl=$('#steps'),focus=$$('.focus'),par=[[$('.about-r'),.07],[$('.step:nth-child(3)'),.04],...$$('.cards .card:nth-child(even)').map(c=>[c,.045]),[$('.sk-tabs'),.03]];
let last=performance.now(),mbLevel=0,prog=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  /* gulir halus */
  if(Math.abs(scrollY-lastSet)>2){target=cy=scrollY}
  if(ready&&!reduce&&!busy){
    const prev=cy;cy=damp(cy,target,8.5,dt);if(Math.abs(target-cy)<.1)cy=target;
    if(cy!==prev){scrollTo(0,cy);lastSet=scrollY}
    vel=(cy-prev)/Math.max(dt,.001);
  }else{cy=scrollY;target=scrollY;vel=0;lastSet=scrollY}
  const y=scrollY;
  /* bagian aktif */
  const mid=y+vh*.5;let idx=0;tops.forEach((tp,i)=>{if(tp<=mid)idx=i});
  const frac=clamp((mid-tops[idx])/(hts[idx]||1),0,1);
  prog=idx+frac;setActive(idx);
  pgb.style.transform=`scaleX(${clamp(y/Math.max(1,maxScroll()),0,1)})`;rf.style.transform=`scaleY(${clamp(y/Math.max(1,maxScroll()),0,1)})`;
  /* kursor */
  mouse.sx=damp(mouse.sx,mouse.x,6,dt);mouse.sy=damp(mouse.sy,mouse.y,6,dt);
  cs.x=damp(cs.x,mouse.x,16,dt);cs.y=damp(cs.y,mouse.y,16,dt);ring.style.transform=`translate(${cs.x}px,${cs.y}px)`;
  /* hero: kamera, foto, flare */
  const heroK=clamp(1-y/(vh*.9),0,1);
  if(heroK>0){
    if(fine&&!reduce){box.style.setProperty('--ry',(mouse.nx*10).toFixed(2)+'deg');box.style.setProperty('--rx',(-mouse.ny*8).toFixed(2)+'deg')}
    flare.style.setProperty('--fx',(-mouse.nx*90).toFixed(1)+'px');flare.style.setProperty('--fy',(-mouse.ny*60).toFixed(1)+'px');
    spotTick(dt,now);
  }
  flare.style.setProperty('--fl',(heroK*.85).toFixed(3));
  root.style.setProperty('--beam',(.35+.55*heroK).toFixed(3));
  /* motion blur saat gulir cepat */
  const lv=reduce?0:clamp(Math.floor(Math.abs(vel)/700),0,3);
  if(lv!==mbLevel){mbLevel=lv;const s=lv?`blur(${lv*.8}px)`:'none';mb.style.webkitBackdropFilter=mb.style.backdropFilter=s}
  /* teks fokus (depth blur) & parallax */
  focus.forEach(el=>{
    const r=el.getBoundingClientRect();
    if(r.bottom<-50||r.top>vh+50)return;
    const off=Math.abs(r.top+r.height/2-vh/2)/vh,b=clamp((off-.28)*16,0,9);
    el.style.filter=b>.5?`blur(${b.toFixed(1)}px)`:'';
    el.style.translate=`0 ${((r.top+r.height/2-vh/2)*-.06).toFixed(1)}px`;
  });
  par.forEach(([el,s])=>{if(!el)return;const r=el.getBoundingClientRect();if(r.bottom<-80||r.top>vh+80)return;el.style.translate=`0 ${((r.top+r.height/2-vh/2)*-s).toFixed(1)}px`});
  /* kutipan menyala */
  if(quote){
    const r=quote.getBoundingClientRect();
    if(r.top<vh&&r.bottom>0){
      const p=clamp((vh*.88-r.top)/(vh*.5+r.height),0,1),n=qwords.length;
      qwords.forEach((w,i)=>w.style.setProperty('--o',clamp(.16+(p*(n+1.5)-i),.16,1).toFixed(2)));
    }
  }
  /* garis waktu & langkah sekolah */
  {const r=tlw.getBoundingClientRect();if(r.top<vh&&r.bottom>0){
    const p=clamp((vh*.72-r.top)/(r.height*.9),0,1);tlFill.style.setProperty('--p',p.toFixed(3));
    tlItems.forEach((li,i)=>li.classList.toggle('on',p>(i+.25)/tlItems.length))}}
  {const r=stepsEl.getBoundingClientRect();if(r.top<vh&&r.bottom>0){stepsEl.style.setProperty('--p',clamp((vh*.75-r.top)/(r.height*.8),0,1).toFixed(3))}}
  /* papan teks bergerak mengikuti gulir */
  if(marq){const r=marq.parentElement.getBoundingClientRect();if(r.top<vh&&r.bottom>0){
    const w=marq.children[0].offsetWidth||1;const x=-(((y*.38+now*.012)%w)+w)%w;marq.style.transform=`translateX(${x.toFixed(1)}px)`}}
  /* tali foto, distorsi, latar */
  if(pvOpen){return}
  hangTick(dt);distTick(dt,now);
  drawGL(now,prog,dt);drawDust(now,dt,y);
}

/* ---------- boot ---------- */
function resize(){measure();sizeGL();initDust();hangSetup();skPlace()}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(resize,120)});
new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>{measure();hangSetup();skPlace()},80)}).observe($('main'));
measure();sizeGL();initDust();requestAnimationFrame(frame);

(async()=>{
  const lb=$('#lb'),lp=$('#lp');let v=0;
  const set=n=>{v=Math.max(v,n);lb.style.transform=`scaleX(${v/100})`;lp.textContent=String(Math.round(v)).padStart(3,'0')};
  set(8);
  const fontsP=Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,1800))]).then(()=>set(55));
  const imgP=Promise.all([$('.photo .c'),hung].map(i=>i.decode?i.decode().catch(()=>{}):Promise.resolve())).then(()=>set(85));
  await Promise.all([fontsP,imgP]);
  set(100);await new Promise(r=>setTimeout(r,reduce?60:520));
  measure();hangSetup();
  $('#loader').classList.add('out');
  root.classList.add('ready');ready=true;
  startReveal();
  if(location.hash&&$(location.hash)){const y=$(location.hash).getBoundingClientRect().top+scrollY;jump(y)}
})();
})();
