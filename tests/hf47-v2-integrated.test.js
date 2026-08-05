'use strict';
const assert=require('assert');
const fs=require('fs');
const path=require('path');
const root=process.env.HF47_V2_PAYLOAD_ROOT?path.resolve(process.env.HF47_V2_PAYLOAD_ROOT):path.resolve(__dirname,'..');
const admin=fs.readFileSync(path.join(root,'admin','admin-integrated.jsfrag'),'utf8');
const page=fs.readFileSync(path.join(root,'admin','result-sources-v2.html'),'utf8');
for(const marker of [
  'LIZLOTTERY_HF47_V2_ADMIN_INTEGRATED_BEGIN',
  "state.tab==='fuentes'",
  'vf47OriginalRender',
  'vf47ShowLegacySources',
  'vf47ShowNewSources',
  '/admin/result-sources-v2.html?embedded=1',
  'FUENTES DE RESULTADOS'
])assert(admin.includes(marker),marker);
assert(page.includes("'vf_token'"),'vf_token no soportado');
assert(page.includes('hf47-embedded'),'modo embebido ausente');
assert(!admin.includes('position:fixed'),'no debe crear acceso flotante');
console.log('HF47_V2_ADMIN_INTEGRATED_TEST_OK');
console.log('SESION_MASTER_VF_TOKEN=OK');
console.log('MENU_LATERAL_FUENTES=OK');
console.log('BOTON_FLOTANTE_ELIMINADO=OK');
console.log('CONFIGURACION_ANTERIOR_CONSERVADA=OK');
