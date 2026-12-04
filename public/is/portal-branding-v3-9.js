/** V3.9 Branding & simplified navigation. UI labels only: never mutate data, option values, URLs or event handlers. */
const CampusBrand = (() => {
 const replacements = [
   [/ShopeePay/gi,'Ví thanh toán'],[/Pancake\s+POS/gi,'Bán hàng đa kênh'],[/Shopee\s+Chat/gi,'Chat gian hàng'],
   [/Shopee/gi,'Gian hàng'],[/Pancake/gi,'Bán hàng'],[/Facebook/gi,'Mạng xã hội'],[/TikTok/gi,'Video ngắn'],
   [/Lazada/gi,'Sàn đối tác'],[/MISA/gi,'Đơn vị khác'],[/Sapo/gi,'Quản lý bán hàng']
 ];
 function translate(input) {
   let text=String(input);
   for(const [re,alias] of replacements) text=text.replace(re,alias);
   return text.replace(/Gian hàng\s*[+•/]\s*Bán hàng đa kênh/g,'Gian hàng · Bán hàng đa kênh');
 }
 function sanitize(root) {
  if(!root || root.nodeType!==1)return;
  const ignore='script,style,textarea,code,pre';
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){
    return node.parentElement && !node.parentElement.closest(ignore) && node.nodeValue && /Shopee|Pancake|Facebook|TikTok|Lazada|MISA|Sapo/i.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
  }});
  const textNodes=[];while(walker.nextNode())textNodes.push(walker.currentNode);
  for(const node of textNodes){const updated=translate(node.nodeValue);if(updated!==node.nodeValue)node.nodeValue=updated}
  for(const el of root.querySelectorAll('[placeholder],[title],[alt]')) for(const name of ['placeholder','title','alt']) {
    if(el.hasAttribute(name)){const value=el.getAttribute(name),changed=translate(value);if(changed!==value)el.setAttribute(name,changed)}
  }
 }
 function boot() {
    sanitize(document.body);
    if (typeof MutationObserver !== 'function') return;
    const observer=new MutationObserver(records=>{
      const roots=new Set();
      for(const r of records){
        if(r.type==='childList'){
          for(const node of r.addedNodes){if(node.nodeType===1)roots.add(node);else if(node.nodeType===3 && node.parentElement)roots.add(node.parentElement)}
        } else if(r.type==='characterData' && r.target.parentElement){roots.add(r.target.parentElement)}
      }
      for(const n of roots)sanitize(n);
    });
    observer.observe(document.body,{subtree:true,childList:true,characterData:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
 return {translate,sanitize};
})();

function applyNavState() {
  const root=document.querySelector('#sidebar-nav');if(!root)return;
  for(const wrap of root.querySelectorAll('div.pb-1')) {
    const panel=wrap.querySelector('.submenu-panel'),button=wrap.querySelector('button.nav-parent');
    if(!panel || !button)continue;
    const open=!panel.classList.contains('hidden');
    wrap.classList.toggle('nav-open',open);button.setAttribute('aria-expanded',String(open));
  }
}
function filterSidebar(value) {
  const input=document.getElementById('nav-filter'),text=(value||'').trim().toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const hint=document.getElementById('nav-search-result');
  const clear=document.getElementById('nav-filter-clear');if(clear)clear.hidden=!text;
  let total=0;
  for(const group of document.querySelectorAll('#sidebar-nav div.pb-1')){
    const parent=group.querySelector('.nav-parent'),panel=group.querySelector('.submenu-panel');
    if(!parent || !panel)continue;
    const sub=Array.from(panel.querySelectorAll('button.nav-entry'));
    const parentMatch=(parent.textContent||'').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(text);
    let matched=0;
    for(const item of sub){const hit=!text||parentMatch||(item.textContent||'').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(text);item.classList.toggle('nav-empty',!hit);if(hit)matched++}
    for(const section of panel.querySelectorAll('.nav-cluster'))section.classList.toggle('nav-empty',!Array.from(section.querySelectorAll('button.nav-entry')).some(e=>!e.classList.contains('nav-empty')));
    group.classList.toggle('nav-empty',!!text&&!matched&&!parentMatch);total+=matched;
    if(text && (matched||parentMatch))panel.classList.remove('hidden');
    else if(!text)panel.classList.toggle('hidden',parent.dataset.space!==(typeof currentSpace!=='undefined'?currentSpace:'dashboard'));
  }
  if(hint)hint.textContent=text?(total?`Tìm thấy ${total} đường dẫn chức năng.`:'Không tìm thấy chức năng phù hợp.'):'Chọn không gian để xem các chức năng.';
  applyNavState();
}
function clearSidebarFilter(){const input=document.getElementById('nav-filter');if(input){input.value='';filterSidebar('');input.focus()}}
function markSelectedNavItem(target){
  if(!(target instanceof HTMLElement))return;
  const btn=target.closest('button.nav-entry');if(!btn)return;
  for(const el of document.querySelectorAll('#sidebar-nav button.nav-entry'))el.removeAttribute('aria-current');
  btn.setAttribute('aria-current','page');
}
document.addEventListener('click',e=>markSelectedNavItem(e.target));
document.addEventListener('DOMContentLoaded',applyNavState);
