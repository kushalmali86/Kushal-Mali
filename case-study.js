const root=document.documentElement, theme=document.querySelector('.theme');
function syncTheme(){const dark=root.dataset.theme==='dark';theme.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode');theme.querySelector('use').setAttribute('href',dark?'#sun':'#moon');document.querySelector('meta[name="theme-color"]').content=dark?'#131317':'#fefefe'}
syncTheme();theme.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('km.theme',root.dataset.theme)}catch{}syncTheme()});
