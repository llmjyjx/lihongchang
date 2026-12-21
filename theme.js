(function(){
  const KEY='xiangpan-theme';
  const DATE_KEY='xiangpan-theme-date';
  // 每天 7:00-18:00 白天，其余深色
  function autoTheme(){
    const hour=new Date().getHours();
    return (hour>=7 && hour<18) ? 'light' : 'dark';
  }
  function todayStr(){
    const d=new Date();
    return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  }
  function currentTheme(){
    // 手动选择仅当天有效；跨天或当天无手动选择则按时间自动
    const saved=localStorage.getItem(KEY);
    const savedDate=localStorage.getItem(DATE_KEY);
    if(saved && savedDate===todayStr()) return saved;
    return autoTheme();
  }
  function applyTheme(theme){
    document.documentElement.classList.toggle('dark-theme', theme==='dark');
    document.documentElement.dataset.theme=theme;
    const btn=document.getElementById('themeToggle');
    if(btn){
      btn.textContent=theme==='dark'?'☀':'☾';
      btn.setAttribute('aria-label',theme==='dark'?'切换浅色模式':'切换深色模式');
      btn.setAttribute('title',theme==='dark'?'切换浅色模式':'切换深色模式');
    }
  }
  function init(){
    applyTheme(currentTheme());
    const btn=document.getElementById('themeToggle');
    if(btn){
      btn.addEventListener('click',function(){
        const next=document.documentElement.classList.contains('dark-theme')?'light':'dark';
        localStorage.setItem(KEY,next);
        localStorage.setItem(DATE_KEY,todayStr());
        applyTheme(next);
      });
    }
    // 定时检查：当天无手动覆盖时按时间自动切换（跨 7:00 / 18:00 生效）
    setInterval(function(){
      const saved=localStorage.getItem(KEY);
      const savedDate=localStorage.getItem(DATE_KEY);
      if(saved && savedDate===todayStr()) return; // 当天有手动选择，尊重用户
      applyTheme(autoTheme());
    },30000);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
