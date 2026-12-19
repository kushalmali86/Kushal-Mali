const $ = (q, el=document) => el.querySelector(q)
const $$ = (q, el=document) => Array.from(el.querySelectorAll(q))
const root = document.documentElement
const icon = id => '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>'
const clickAll = (query, callback, scope) => $$(query,scope).forEach(item => item.addEventListener('click',()=>callback(item)))
const press = (items, target) => items.forEach(el=>el.setAttribute('aria-pressed', el===target))
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')

// One original, scalloped shape behind the cutout.
const points=Array.from({length:720},(_,index)=>{
  const a=Math.PI*index/360, r=233-16*Math.cos(12*a)
  return [(250+r*Math.cos(a)).toFixed(1),(250+r*Math.sin(a)).toFixed(1)].join(',')
})
$('.burst').innerHTML='<svg viewBox="0 0 500 500"><defs><linearGradient id="lilac" x1="0" x2=".8" y1="0" y2=".98"><stop stop-color="#d6c9ff"/><stop offset="1" stop-color="#aa8afa"/></linearGradient></defs><polygon fill="url(#lilac)" points="'+points.join(' ')+'"/></svg>'
const art=$('.art')
art.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType!=='mouse')return
  if(innerWidth<1131)return; const rect=art.getBoundingClientRect()
  art.style.setProperty('--dx',((e.clientX-rect.left)/rect.width-.5)*29+'px')
  art.style.setProperty('--dy',((e.clientY-rect.top)/rect.height-.5)*25+'px')
})
art.addEventListener('pointerleave',()=>{art.style.removeProperty('--dx');art.style.removeProperty('--dy')})
clickAll('[data-mode]',b=>{
  press($$('[data-mode]'),b)
  root.dataset.modeView=b.dataset.mode
})
function themeIcon(){
  const dark=root.dataset.theme==='dark'
  $('.theme').innerHTML=icon(dark?'sun':'moon')
  $('.theme').setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode')
  $('meta[name="theme-color"]').content=dark?'#131317':'#fefefe'
}
themeIcon()
$('.theme').onclick=()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
  try{localStorage.setItem('km.theme',root.dataset.theme)}catch{}
  themeIcon()
}
const menu=$('.hamburger'), nav=$('nav')
function toggleMenu(open){
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
  menu.setAttribute('aria-label',open?'Close menu':'Open menu')
  menu.innerHTML=icon(open?'close':'menu')
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu)&&nav.classList.contains('open'))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}})
document.addEventListener('focusin',e=>{if(nav.classList.contains('open')&&!$('.top').contains(e.target))toggleMenu(false)})
const sectionLinks=$$('nav a')
const sections=sectionLinks.map(a=>$(a.hash))
function reflectScroll(){
  $('.top').classList.toggle('scrolled',scrollY>10)
  const active=sections.filter(section=>section.getBoundingClientRect().top<=innerHeight*.34).pop()||sections[0]
  const nearEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-5
  sectionLinks.forEach(a=>{
    const selected=nearEnd?a.hash==='#about':a.hash==='#'+active.id
    if(selected)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll',reflectScroll,{passive:true})
reflectScroll()

window.addEventListener('resize',()=>{
  if(innerWidth>760&&nav.classList.contains('open'))toggleMenu(false)
  reflectScroll()
})
const tabs=$$('[role=tab]')
function setTab(b){
  tabs.forEach(el=>{
    el.setAttribute('aria-selected',el===b)
    el.tabIndex=el===b?0:-1
    document.getElementById(el.getAttribute('aria-controls')).hidden=el!==b
  })
}
tabs.forEach((el,i)=>{
  el.onclick=()=>setTab(el)
  el.onkeydown=e=>{
    const to={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key]
    if(to!==undefined){e.preventDefault();tabs[to].focus();setTab(tabs[to])}
  }
})
let copyTimer
$('#copy-email').onclick=async()=>{
  const email=$('.contact-email a').textContent, status=$('#copy-status')
  try{
    await navigator.clipboard.writeText(email)
    status.textContent='Email copied'
    $('#copy-email').innerHTML=icon('check')
  }catch{
    const range=document.createRange();range.selectNodeContents($('.contact-email a'));window.getSelection().removeAllRanges();window.getSelection().addRange(range)
    status.textContent='Email selected. Use Copy to save it.'
  }
  clearTimeout(copyTimer)
  copyTimer=setTimeout(()=>{status.textContent='';$('#copy-email').innerHTML=icon('copy')},3000)
}
const clock=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})
function localTime(){$('#clock').textContent=' · '+clock.format(new Date())}
localTime();setInterval(localTime,15000)
