// Apply the saved palette before the first paint, even when offline.
try{
  if(localStorage.getItem('rq-theme')==='light'){
    document.documentElement.dataset.theme='light'
    document.querySelector('meta[name=theme-color]').content='#f2f6f9'
  }
}catch{}
