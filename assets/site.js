// Copyright 2026 LT Products. All Rights Reserved.
{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],el=(t,p={})=>Object.assign(document.createElement(t),p);
const up=document.body.dataset.up;
for(const c of $$('.stack td'))c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex]?.textContent||'';
for(const b of $$('.copy'))b.onclick=async()=>{try{await navigator.clipboard.writeText(b.nextElementSibling.textContent);b.textContent='Copied'}catch(e){b.textContent='Select and copy'}setTimeout(()=>b.textContent='Copy',1500)};

// Products menu: closes with Escape or a click outside.
const menu=$('.top details');
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;$('summary',menu).focus()}});

// Home: the products pass by themselves.
const show=$('.show');
if(show){const box=$('.slides',show),S=[...box.children],bar=$('.dots',show);let at=0,timer=0,over=false,x0=0,on=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const load=i=>{const m=$('img',S[i%S.length]);if(m.dataset.src){m.src=m.dataset.src;delete m.dataset.src}};
const wait=()=>{clearTimeout(timer);if(on&&!over&&!document.hidden)timer=setTimeout(()=>go(at+1),4500)};
const go=n=>{n=(n+S.length)%S.length;load(n);load(n+1);S[at].classList.remove('on');S[n].classList.add('on');at=n;D.forEach((d,i)=>d.setAttribute('aria-current',i===n));wait()};
const D=S.map((s,i)=>{const d=el('button',{type:'button',onclick:()=>go(i)});d.setAttribute('aria-label','Show '+s.dataset.name);d.setAttribute('aria-current',i===0);bar.append(d);return d});
const p=el('button',{type:'button',className:'play'}),face=()=>{p.textContent=on?'\u275A\u275A':'\u25B6\uFE0E';p.setAttribute('aria-label',on?'Pause':'Play')};
p.onclick=()=>{on=!on;face();wait()};face();bar.append(p);
box.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){over=true;wait()}});box.addEventListener('pointerleave',()=>{over=false;wait()});
show.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){over=true;wait()}});show.addEventListener('focusout',()=>{over=false;wait()});
box.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
box.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)go(at+(d<0?1:-1))},{passive:true});
document.addEventListener('visibilitychange',wait);addEventListener('load',()=>load(1));wait()}

// Product page: video and pictures in a viewer. YouTube only loads after a click.
const view=$('#view');
if(view){const frame=$('.frame',view),pics=$$('.shots button');let at=0;
const pic=n=>{at=(n+pics.length)%pics.length;frame.replaceChildren(el('img',{src:pics[at].dataset.full,alt:$('img',pics[at]).alt}));$('.steps',view).hidden=false};
pics.forEach((b,i)=>b.onclick=()=>{pic(i);view.showModal()});
$('.prev',view).onclick=()=>pic(at-1);$('.next',view).onclick=()=>pic(at+1);
view.addEventListener('keydown',e=>{if($('.steps',view).hidden)return;if(e.key==='ArrowLeft')pic(at-1);if(e.key==='ArrowRight')pic(at+1)});
$('.shut',view).onclick=()=>view.close();view.onclick=e=>{if(e.target===view)view.close()};view.onclose=()=>frame.replaceChildren();
const v=$('a.watch');if(v)v.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();$('.steps',view).hidden=true;
frame.replaceChildren(el('iframe',{src:'https://www.youtube-nocookie.com/embed/'+v.dataset.id+'?autoplay=1&rel=0',title:v.dataset.title,allow:'autoplay; encrypted-media; fullscreen; picture-in-picture',allowFullscreen:true,referrerPolicy:'strict-origin-when-cross-origin'}));view.showModal()}}

// Section list: open beside the text, closed on a small screen; marks the section on screen.
const toc=$('.toc details');
if(toc){const wide=matchMedia('(min-width:1001px)'),fit=()=>toc.open=wide.matches;fit();wide.onchange=fit;
$('summary',toc).addEventListener('click',e=>{if(wide.matches)e.preventDefault()});
const links=$$('a',toc),heads=$$('article h2[id]');
toc.addEventListener('click',e=>{if(e.target.closest('a')&&!wide.matches)toc.open=false});
const mark=()=>{let n=-1;heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<130)n=i});if(innerHeight+scrollY>=document.body.scrollHeight-4)n=heads.length-1;
links.forEach((l,i)=>{if(l.classList.toggle('on',i===n)&&wide.matches){const a=l.offsetTop,t=toc.parentElement;if(a<t.scrollTop||a>t.scrollTop+t.clientHeight-40)t.scrollTop=a-t.clientHeight/2}})};
let tick=0;addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;mark()})},{passive:true});mark()}

// Search in every guide. The index loads the first time it is opened.
const box=$('#search'),inp=$('input',box),hits=$('#hits');let sel=0,lib;
const say=t=>hits.replaceChildren(el('p',{textContent:t}));
const open=()=>{if(box.open)return;box.showModal();inp.select();if(!lib)lib=new Promise((ok,no)=>{const s=el('script',{src:up+'assets/search.js?'+document.body.dataset.v,onload:ok,onerror:()=>{lib=null;no()}});document.head.append(s)});
lib.then(find,()=>say('The search could not load. Check your connection and open it again.'))};
const find=()=>{if(!window.LTP_INDEX)return;const words=inp.value.toLowerCase().split(/\s+/).filter(Boolean);sel=0;
if(!words.length)return say('Type what you need: a setting, a function, a console command or an error.');
const R=[];for(const [slug,name,id,head,text] of LTP_INDEX){const h=head.toLowerCase(),t=text.toLowerCase(),n=name.toLowerCase();let s=0;
for(const w of words){const k=(h.includes(w)?10:0)+(n.includes(w)?6:0)+(t.includes(w)?1+Math.min(4,t.split(w).length-1)*.5:0);if(!k){s=0;break}s+=k}
if(s)R.push([s+(here===slug?3:0),slug,name,id,head,text])}
R.sort((a,b)=>b[0]-a[0]);if(!R.length)return say('Nothing found. Try one word, or ask on Discord.');
hits.replaceChildren(...R.slice(0,30).map(([,slug,name,id,head,text],i)=>{const a=el('a',{href:up+slug+'/index.html'+(id?'#'+id:''),className:i?'':'on'});
const w=words.find(w=>text.toLowerCase().includes(w)),p=w?text.toLowerCase().indexOf(w):0,f=Math.max(0,p-50),m=el('small');
if(w)m.append((f?'…':'')+text.slice(f,p),el('mark',{textContent:text.slice(p,p+w.length)}),text.slice(p+w.length,p+w.length+90)+'…');
a.append(el('b',{textContent:head}),el('small',{textContent:name}),m);a.onclick=()=>box.close();return a}));hits.scrollTop=0};
const here=document.body.dataset.slug;
$('.find').onclick=open;inp.oninput=find;box.onclick=e=>{if(e.target===box)box.close()};
$('form',box).onsubmit=e=>{e.preventDefault();$$('a',hits)[sel]?.click()};$('form button[type=button]',box).onclick=()=>box.close();
inp.onkeydown=e=>{const d=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0,L=$$('a',hits);if(!d||!L.length)return;e.preventDefault();L[sel].classList.remove('on');sel=(sel+d+L.length)%L.length;L[sel].classList.add('on');L[sel].scrollIntoView({block:'nearest'})};
document.addEventListener('keydown',e=>{if((e.key==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!e.target.closest('input,textarea')&&!view?.open)){e.preventDefault();open()}});
}
