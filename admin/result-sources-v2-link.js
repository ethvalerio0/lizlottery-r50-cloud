/* LIZLOTTERY_HF47_RESULT_SOURCES_V2_LINK_BEGIN */
(function(){
  function add(){
    if(document.getElementById('hf47-result-sources-link'))return;
    const a=document.createElement('a');
    a.id='hf47-result-sources-link';a.href='/admin/result-sources-v2.html';a.textContent='Fuentes de resultados 2.0';
    a.style.cssText='display:flex;align-items:center;gap:8px;padding:10px 12px;margin:6px;border-radius:10px;background:#eef4ff;color:#1d4ed8;font-weight:800;text-decoration:none;z-index:9999';
    const target=document.querySelector('aside nav,aside,.sidebar nav,.sidebar,#sidebar,nav');
    if(target)target.appendChild(a);else{a.style.position='fixed';a.style.right='16px';a.style.bottom='16px';a.style.boxShadow='0 8px 24px rgba(0,0,0,.18)';document.body.appendChild(a)}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
  setTimeout(add,1800);
})();
/* LIZLOTTERY_HF47_RESULT_SOURCES_V2_LINK_END */
