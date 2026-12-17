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
  if(b.dataset.mode==='design')requestAnimationFrame(resizeFrames)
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

// Miniatures are rendered from the same self-contained prototypes that open in the viewer.
const miniWindows=$$('.mini-window')
function resizeFrames(){
  miniWindows.forEach(el=>{
    if(el.clientWidth)el.style.setProperty('--scale',el.clientWidth/1000)
  })
}
miniWindows.forEach(el=>{
  const frame=document.createElement('iframe')
  frame.src=el.id.replace('mini-','')+'.html'
  frame.inert=true
  frame.tabIndex=-1
  frame.title='Decorative preview'
  frame.setAttribute('aria-hidden','true')
  frame.addEventListener('load',()=>{
    const embedded=frame.contentDocument
    if(!embedded)return
    embedded.documentElement.style.overflow='hidden'
    if(el.id==='mini-system')embedded.body.style.background='transparent'
  })
  el.appendChild(frame)
})
const watcher=new ResizeObserver(resizeFrames)
miniWindows.forEach(el=>watcher.observe(el))
resizeFrames()
clickAll('[data-filter]',b=>{
  press($$('[data-filter]'),b)
  const filter=b.dataset.filter
  $$('[data-project]').forEach(el=>el.hidden=filter!=='all'&&el.dataset.project!==filter)
  $('#filter-status').textContent=filter==='all'?'Showing all three concepts':'Showing '+b.textContent+' concept'
  resizeFrames()
  if(!reduced.matches)$$('.project:not([hidden])').forEach(card=>card.animate([{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:260}))
})

const scenarios=[
  {state:'Well supported',css:'high',heading:'Sign-in issues doubled this week.',body:'The support queue has 24 sign-in reports, up from 12 last week. Flag the change for the product team?',label:'View evidence',why:'Both weeks include all seven days. The same sign-in label was used for both counts. The reports show a change in volume, but they don’t tell us what caused it.',action:'Flag for review',result:'Flagged for the product team.'},
  {state:'Limited evidence',css:'mid',heading:'The comparison is incomplete.',body:'There are 18 sign-in reports so far. Two days of data are missing, so a weekly trend could be misleading.',label:'What’s missing?',why:'Tuesday and Wednesday failed to sync. Last week’s count covers seven days. Wait for the missing reports before comparing these totals.',action:'Request data',result:'Missing days requested. The insight is on hold.'},
  {state:'Source unavailable',css:'low',heading:'The support queue is offline.',body:'I can’t verify this week’s reports. You can retry the connection or leave the review for later.',label:'What happened?',why:'The latest sync failed. Last week’s report is still available, but an old number could lead to the wrong decision.',action:'Retry connection',result:'Connection restored. Review the updated figures.'}
]
function createDemo(container){
  container.innerHTML='<div class="demo-header"><b>'+icon('spark')+' AI Review</b><small>Interactive example</small></div><div class="scenario" role="group" aria-label="Evidence for the recommendation">'+['Complete','Partial','Offline'].map((name,i)=>'<button aria-pressed="'+(i===0)+'">'+name+'</button>').join('')+'</div><div class="insight-content" aria-live="polite"></div><div class="response"></div>'
  let current=0
  const output=$('.insight-content',container)
  const controls=$('.response',container)
  const options=$$('.scenario button',container)
  function render(i,notice=''){
    current=i
    const s=scenarios[i]
    press(options,options[i])
    output.innerHTML=(notice?'<p class="notice" role="status">'+notice+'</p>':'')+'<span class="confidence '+s.css+'">'+s.state+'</span><h3>'+s.heading+'</h3><p>'+s.body+'</p><details><summary>'+s.label+' '+icon('plus')+'</summary><p>'+s.why+'</p></details>'
    controls.className='response'
    controls.innerHTML='<button class="btn primary">'+s.action+'</button><button class="btn outline">'+(i===2?'Review later':'Dismiss')+'</button>'
    const choices=$$('button',controls)
    choices[0].onclick=()=>{
      if(i===2){render(0,s.result);options[0].focus({preventScroll:true})}
      else finish(s.result)
    }
    choices[1].onclick=()=>finish(i===2?'Review postponed. No action taken.':'Dismissed. No action taken.')
  }
  function finish(msg){
    controls.className='response result'
    controls.innerHTML='<b role="status">'+msg+'</b><button>Undo</button>'
    $('button',controls).onclick=()=>{render(current);$('button',controls).focus({preventScroll:true})}
    $('button',controls).focus({preventScroll:true})
  }
  options.forEach((b,i)=>b.onclick=()=>render(i))
  render(0)
}
// The portfolio practice explorer is separate from the selected-work AI Review demo.
const practiceButtons = $$('.practice-selector button')
practiceButtons.forEach(button => {
  button.addEventListener('click', () => {
    press(practiceButtons, button)
    $$('.practice-panel').forEach(panel => {
      panel.hidden = panel.id !== button.getAttribute('aria-controls')
    })
  })
})
const briefs={
  ai:'When should a team act on an AI summary? Change the evidence behind a support trend. Check the source, try a recovery, or overrule the recommendation and undo the decision.',
  enterprise:'A support lead needs to move from a spike in requests to the work behind it. Select a day in the chart, open a request and change its status. The queue and totals update together.',
  systems:'A shared design decision can affect dozens of components. Change the brand color, corner radius or spacing, then try the updated controls in a team access panel.'
}
const viewer=$('#viewer'), stage=$('.stage')
let projectIndex=0
function showProject(key){
  projectIndex=Object.keys(briefs).indexOf(key)
  const btn=$('[data-project="'+key+'"]')
  $('#project-title').textContent=$('strong',btn).textContent
  $('#project-meta').textContent=$('.meta',btn).textContent
  $('#brief').textContent=briefs[key]
  stage.replaceChildren()
  if(key==='ai'){
    const panel=document.createElement('div');panel.className='demo';stage.append(panel);createDemo(panel)
  }else{
    const frame=document.createElement('iframe')
    frame.src=key==='enterprise'?'workflow.html':'system.html'
    frame.title=$('#project-title').textContent+' interactive prototype'
    stage.append(frame)
    frame.onload=()=>{
      const doc=frame.contentDocument
      if(!doc)return
      doc.addEventListener('keydown',evt=>{if(evt.key==='Escape'&&!doc.querySelector('dialog[open]'))viewer.close()})
      const fit=()=>{
        const w=frame.clientWidth
        frame.style.height=(w<=(key==='enterprise'?745:645)?(key==='enterprise'?900:815):565)+'px'
        frame.style.height=Math.max(frame.clientHeight,doc.body.scrollHeight)+'px'
      }
      doc.fonts.ready.then(fit)
      const observer=new ResizeObserver(()=>{if(frame.isConnected&&Math.abs(doc.body.scrollHeight-frame.clientHeight)>2&&doc.body.scrollHeight>frame.clientHeight)frame.style.height=doc.body.scrollHeight+'px'})
      observer.observe(doc.body)
      frame._fit=fit
    }
  }
  if(!viewer.open)viewer.showModal()
  viewer.scrollTop=0
  $('#dismiss').focus({preventScroll:true})
}
clickAll('[data-project]',b=>showProject(b.dataset.project))
$('#next').onclick=()=>showProject(Object.keys(briefs)[(projectIndex+1)%3])
$('#dismiss').onclick=()=>viewer.close()
viewer.onclose=()=>stage.replaceChildren()
viewer.onclick=e=>{
  if(e.target!==viewer)return
  const r=viewer.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()
}
window.addEventListener('resize',()=>{
  if(innerWidth>760&&nav.classList.contains('open'))toggleMenu(false)
  $('.stage iframe')?._fit?.()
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
