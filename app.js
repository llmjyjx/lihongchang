let slides=[],idx=0,timer;
async function load(){
  const cachedSite=window.XIANGPAN_CACHE?.read('site');
  const cachedWorks=window.XIANGPAN_CACHE?.read('homeWorks');
  const cachedLatest=window.XIANGPAN_CACHE?.read('latestWork');
  if(cachedSite) applyHomeSite(cachedSite);
  if(Array.isArray(cachedWorks)){applySlides(cachedWorks);applyBg(cachedWorks);}
  else if(cachedLatest?.main_image) applySlides([cachedLatest]);
  try{
    const [s,r]=await Promise.all([apiFetch('api/site').then(x=>x.json()),apiFetch('api/works?page=1&size=5').then(x=>x.json())]);
    window.XIANGPAN_CACHE?.write('site',s);
    window.XIANGPAN_CACHE?.write('homeWorks',Array.isArray(r?.items)?r.items:[]);
    applyHomeSite(s);
    applySlides(Array.isArray(r?.items)?r.items:[]);
    applyBg(Array.isArray(r?.items)?r.items:[]);
    // 最后一件作品单独缓存，供首页网络不可用时快速恢复基础作品信息。
    try{
      const lr=await apiFetch('api/home/latest');
      if(lr.ok) window.XIANGPAN_CACHE?.write('latestWork',await lr.json());
    }catch(e){}
  }catch(e){
    // 已有缓存时保持缓存内容；无缓存则显示空白。
  }
}
function applyBg(works){
  const latest=(works||[]).find(x=>(x.main_image||'').trim());
  if(!latest)return;
  document.documentElement.style.setProperty('--home-bg','url("'+resolveAssetUrl(latest.main_image)+'")');
}
function applyHomeSite(s){
  const artist=(s?.artist_name||'').trim();
  artistName.textContent=artist;
  artistName.hidden=!artist;
  const bio=(s?.artist_bio||'').trim();
  artistBio.dataset.appManaged='1';
  artistBio.innerHTML=bio;
  artistBio.hidden=!bio;
  const av=(s?.avatar||'').trim();
  if(av){avatar.src=resolveAssetUrl(av);avatar.alt=artist||'';avatar.hidden=false}
  else{avatar.removeAttribute('src');avatar.alt='';avatar.hidden=true}
}
function applySlides(items){
  slides=Array.isArray(items)?items.filter(x=>(x.main_image||'').trim()):[];
  idx=0;
  const hero=document.querySelector('.hero');
  if(hero) hero.hidden=!slides.length;
  render();
  if(timer) clearInterval(timer);
  if(slides.length) timer=setInterval(next,60000);
}
function render(){slidesEl.innerHTML=slides.map((x,i)=>`<a class=\"hero-slide ${i===idx?'active':''}\" href=\"detail.html?id=${x.id}\"><img src=\"${resolveAssetUrl(x.main_image)}\" alt=\"${x.name||''}\"></a>`).join('');caption.textContent=slides[idx]?.name||''}
function next(){if(!slides.length)return;idx=(idx+1)%slides.length;render()}
function prev(){if(!slides.length)return;idx=(idx-1+slides.length)%slides.length;render()}
const slidesEl=document.getElementById('slides'),caption=document.getElementById('caption');
document.getElementById('next').onclick=next;
document.getElementById('prev').onclick=prev;

// 移动端支持左右滑动翻页；PC 端保持原有按钮操作。
const heroEl=document.querySelector('.hero');
let touchStartX=0,touchStartY=0,touchMoved=false;
if(heroEl){
  heroEl.addEventListener('touchstart',e=>{
    if(!e.touches||!e.touches.length)return;
    touchStartX=e.touches[0].clientX;
    touchStartY=e.touches[0].clientY;
    touchMoved=false;
  },{passive:true});
  heroEl.addEventListener('touchmove',e=>{
    if(!e.touches||!e.touches.length)return;
    const dx=e.touches[0].clientX-touchStartX;
    const dy=e.touches[0].clientY-touchStartY;
    if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){touchMoved=true;e.preventDefault();}
  },{passive:false});
  heroEl.addEventListener('touchend',e=>{
    if(!touchMoved)return;
    const endX=e.changedTouches&&e.changedTouches[0]?e.changedTouches[0].clientX:touchStartX;
    const dx=endX-touchStartX;
    if(Math.abs(dx)>=40){if(dx<0)next();else prev();}
    touchMoved=false;
  },{passive:true});
}
load();
