'use strict';

const { feedHtml } = require('../backend/result-center');

function assert(value,message){if(!value)throw new Error(message)}

const feed={
  results:[
    {draw:'Real',date:'2026-08-11',time:'1:00 PM',numbers:['15','27','03']}
  ]
};
const html=feedHtml(feed);
assert(html.includes('<h2>Real</h2>'),'HTML debe usar h2');
assert(html.includes('<p>Fecha: 2026-08-11</p>'),'HTML debe incluir fecha');
assert(html.includes('<p>1ro: 15</p>'),'HTML debe incluir 1ro');
assert(html.includes('<p>2do: 27</p>'),'HTML debe usar 2do');
assert(html.includes('<p>3ro: 03</p>'),'HTML debe conservar cero');
assert(!html.includes('class='),'HTML público simple no debe depender de CSS');

console.log('HF79_RESULT_CENTER_PUBLIC_TEST=OK');
console.log('PUBLIC_HTML_SIMPLE=OK');
