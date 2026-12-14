const menu = document.querySelector('.menu')
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open))
  menu.textContent=open?'Close':'Menu'
}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
})
document.querySelector('.bar').addEventListener('focusout',e=>{
  if(!e.currentTarget.contains(e.relatedTarget))setMenu(false)
})
