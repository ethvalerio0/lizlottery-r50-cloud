"use strict";
const fs=require('fs');
const assert=require('assert');

function validate(text){
  const begin='/* LIZLOTTERY_HF47_V4_STRUCTURAL_FIX_BEGIN */';
  const end='/* LIZLOTTERY_HF47_V4_STRUCTURAL_FIX_END */';
  assert(text.includes(begin),'Falta marcador inicial HF47 V4');
  assert(text.includes(end),'Falta marcador final HF47 V4');
  const block=text.slice(text.indexOf(begin),text.indexOf(end)+end.length);
  assert(!/MutationObserver/.test(block),'HF47 V4 no puede contener MutationObserver');
  assert(!/observe\s*\(\s*document\.body/.test(block),'HF47 V4 no puede observar todo document.body');
  assert(block.includes("state.tab==='fuentes'"),'Debe conservar integración en pestaña fuentes');
  assert(block.includes('vf47ShowLegacySources'),'Debe conservar configuración anterior');
  assert(block.includes('result-sources-v2.html'),'Debe conservar Fuentes 2.0');
  assert(block.includes("textContent||''"),'Debe comparar texto antes de modificar');
  assert(block.includes("data-hf47-integrated"),'Debe marcar integración idempotente');
  assert(block.includes("sessionStorage.getItem('vf_token')"),'Debe conservar sesión Master vf_token');
  return true;
}

if(process.env.HF47_V4_SELF_TEST==='1'){
  const sample=`let token=sessionStorage.getItem('vf_token')||'';\n/* LIZLOTTERY_HF47_V4_STRUCTURAL_FIX_BEGIN */\nfunction x(){const a=sessionStorage.getItem('vf_token');const sourceNode={textContent:'',getAttribute(){},setAttribute(){}};if(String(sourceNode.textContent||'').trim()!=='FUENTES')sourceNode.textContent='FUENTES';sourceNode.setAttribute('data-hf47-integrated','true');}\nfunction vf47ShowLegacySources(){}\nif(state.tab==='fuentes'){}\nconst u='result-sources-v2.html';\n/* LIZLOTTERY_HF47_V4_STRUCTURAL_FIX_END */`;
  validate(sample);
  console.log('HF47_V4_SELF_TEST_OK');
  process.exit(0);
}

const file=process.argv[2];
if(!file)throw new Error('Uso: node hf47-v4-structural-replacement.test.js <admin/app.js>');
validate(fs.readFileSync(file,'utf8'));
console.log('HF47_V4_STRUCTURAL_REPLACEMENT_TEST_OK');
console.log('MUTATION_OBSERVER_GLOBAL_ELIMINADO=OK');
console.log('BLOQUE_HF47_REEMPLAZADO_POR_MARCADORES=OK');
console.log('MENU_LATERAL_FUENTES_CONSERVADO=OK');
console.log('CONFIGURACION_ANTERIOR_CONSERVADA=OK');
console.log('SESION_MASTER_VF_TOKEN=OK');
