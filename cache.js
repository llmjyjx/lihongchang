/* 前端数据缓存：先读本地缓存，再后台刷新。 */
(function(){
  const PREFIX='xiangpan_front_cache_v1_';
  function read(key){try{const raw=localStorage.getItem(PREFIX+key);return raw?JSON.parse(raw):null}catch(e){return null}}
  function write(key,value){try{localStorage.setItem(PREFIX+key,JSON.stringify(value))}catch(e){}}
  window.XIANGPAN_CACHE={read,write,clear:function(){try{Object.keys(localStorage).filter(k=>k.startsWith(PREFIX)).forEach(k=>localStorage.removeItem(k))}catch(e){}}};
  window.refreshFrontendCache=async function(){
    try{
      const [siteRes,latestRes,homeRes]=await Promise.all([
        apiFetch('api/site'),apiFetch('api/home/latest'),apiFetch('api/home/random')
      ]);
      if(siteRes.ok) write('site',await siteRes.json());
      if(latestRes.ok) write('latestWork',await latestRes.json());
      if(homeRes.ok) write('homeWorks',await homeRes.json());
      write('updatedAt',Date.now());
      return true;
    }catch(e){return false}
  };
})();
