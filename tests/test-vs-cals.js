const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id,{innerHTML:'',textContent:'',classList:{toggle(){},contains(){return false;}},querySelectorAll(){return [];}});
  return elements.get(id);
}
const storage=new Map();
const context = vm.createContext({
  document:{body:element('body'),getElementById:element,querySelectorAll(){return [];},addEventListener(){}},
  localStorage:{getItem(k){return storage.get(k)??null;},setItem(k,v){storage.set(k,v);}},console
});
vm.runInContext(fs.readFileSync('app.js','utf8'),context);
const run = s => vm.runInContext(s,context);
assert.equal(run('domain'),'Civil');
assert.equal(run('angle'),'DEG');
run("angle='RAD'");
for(const [expr,expected] of [['2+3*4',14],['-2^2',-4],['2^3^2',512],['5!',120],['50%',.5],['sqrt(81)',9],['sin(pi/2)',1],['log(100)',2],['cbrt(27)',3]]) {
  assert.ok(Math.abs(run('evaluate('+JSON.stringify(expr)+')')-expected)<1e-10,expr);
}
assert.equal(run("convertValue(32,'Temperature','°F','°C')"),0);
assert.equal(run("convertValue(1,'Length','ft','in')"),12.000000000000002);
assert.equal(run("evaluate('F * a',{F:3,a:4})"),12);
run("angle='DEG'");
assert.ok(Math.abs(run("evaluate('sin(90)')")-1)<1e-10);
run('cycleAngle()');
assert.equal(run('angle'),'RAD');
run('cycleAngle()');
assert.equal(run('angle'),'GRAD');
assert.ok(Math.abs(run("evaluate('sin(100)')")-1)<1e-10);
assert.ok(Math.abs(run("evaluate('asin(1)')")-100)<1e-10);
run('cycleAngle()');
assert.equal(run('angle'),'DEG');
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,actual+' ≈ '+expected);
for(const [mode,examples,undefinedTangent] of [
  ['DEG',[['sin(30)',.5],['cos(60)',.5],['tan(45)',1],['sin(180)',0],['cos(90)',0],['asin(1)',90]],'tan(90)'],
  ['RAD',[['sin(pi/6)',.5],['cos(pi/3)',.5],['tan(pi/4)',1],['sin(pi)',0],['cos(pi/2)',0],['asin(1)',Math.PI/2]],'tan(pi/2)'],
  ['GRAD',[['sin(100)',1],['cos(200)',-1],['tan(50)',1],['sin(200)',0],['cos(100)',0],['asin(1)',100]],'tan(100)']
]){
  run("angle="+JSON.stringify(mode));
  for(const [expression,expected] of examples)close(run("evaluate("+JSON.stringify(expression)+")"),expected);
  assert.throws(()=>run("evaluate("+JSON.stringify(undefinedTangent)+")"),/Tangent is undefined/);
}
run("angle='DEG'");
assert.throws(()=>run("evaluate('tan(-90)')"),/Tangent is undefined/);
assert.ok(Number.isFinite(run("evaluate('tan(89.999)')")));
assert.throws(()=>run("evaluate('asin(2)')"));
assert.throws(()=>run("evaluate('acos(-2)')"),/undefined/);
run("angle='RAD'");
close(run("evaluate('sin(pi)')"),0);
close(run("evaluate('sin(pi/2)')"),1);
close(run("evaluate('sin(-pi/2)')"),-1);
assert.ok(run("formattedExpression('sin(pi)',false)").includes('π'));
run("press('AC');press('sin(');press('3');press('SIGN');press(')');press('=')");
close(Number(run('result')),Math.sin(-3));
run("angle='DEG';press('AC');press('tan(');press('9');press('0');press(')');press('=')");
assert.equal(run('displayStatus'),'Tangent is undefined at this angle.');
run("press('AC');press('tan(');press('9');press('0');press(')');press('=')");
assert.equal(run('result'),'Undefined');
assert.throws(()=>run("evaluate('1/0')"));
run("press('AC');press('1');press('FRAC');press('2');press('=')");
assert.equal(run('result'),'0.5');
assert.equal(run('JSON.stringify(fractionResult)'),'[1,2]');
assert.ok(run("formattedExpression(expr,false)").includes('numerator'));
run("press('+');press('FRAC');press('1');press('RIGHT');press('4');press('=')");
assert.equal(run('result'),'0.75');
assert.equal(run('JSON.stringify(fractionResult)'),'[3,4]');
run("press('AC');press('FRAC');press('1');press('RIGHT');press('FRAC');press('2');press('=')");
assert.equal(run('result'),'Error');
assert.equal(run("evaluate('frac(1,frac(2,3))')"),1.5);
run("press('AC');press('MIX');press('2');press('RIGHT');press('1');press('RIGHT');press('3');press('=')");
assert.equal(run('result'),'2.33333333333');
assert.equal(run('JSON.stringify(fractionResult)'),'[7,3]');
assert.ok(run("formattedExpression(expr,false)").includes('math-mixed'));
run("press('AC');press('2');press('MIX');press('1');press('RIGHT');press('4');press('=')");
assert.equal(run('result'),'2.25');
assert.equal(run("evaluate('8/4')"),2);
run("angle='DEG';press('AC');press('sin(')");
assert.equal(run('expr'),'sin()');
assert.equal(run('cursor'),4);
assert.ok(run("formattedExpression(expr,true)").includes('input-slot'));
run("press('3');press('0');press('=')");
assert.equal(run('result'),'0.5');
const historyBeforeAngleChange=run('history.length');
run('cycleAngle()');
assert.equal(run('angle'),'RAD');
assert.equal(run('result'),String(Number(Math.sin(30).toPrecision(12))));
run('cycleAngle()');
assert.equal(run('angle'),'GRAD');
assert.equal(run('result'),String(Number(Math.sin(30*Math.PI/200).toPrecision(12))));
run('cycleAngle()');
assert.equal(run('result'),'0.5');
assert.equal(run('history.length'),historyBeforeAngleChange);
run("press('AC');press('tan(');press('9');press('0');press('=')");
assert.equal(run('result'),'Undefined');
run('cycleAngle()');
assert.equal(run('result'),String(Number(Math.tan(90).toPrecision(12))));
assert.equal(run('displayStatus'),'');
run('cycleAngle();cycleAngle()');
assert.equal(run('result'),'Undefined');
assert.match(run('displayStatus'),/undefined/);
run("press('AC')");
run("press('sin(');press('3');press('0');press(')');cycleAngle()");
assert.equal(run('angle'),'RAD');
assert.equal(run('result'),String(Number(Math.sin(30).toPrecision(12))));
assert.equal(run('solved'),false);
run("cycleAngle();cycleAngle();press('AC')");
const liveHistory=run('history.length');
run("press('2');press('+');press('3')");
assert.equal(run('result'),'5');
assert.equal(run('previewReady'),true);
assert.equal(run('solved'),false);
assert.equal(run('history.length'),liveHistory+1);
assert.equal(run('history[0].expression'),'2+3');
assert.equal(run('history[0].result'),'5');
run("press('=')");
assert.equal(run('history.length'),liveHistory+1);
run("press('AC');press('4');press('+');press('6');press('AC')");
assert.equal(run('history[0].expression'),'4+6');
assert.equal(run('history[0].result'),'10');
run("press('DEL');press('AC');press('sqrt(');press('8')");
assert.equal(run('previewReady'),true);
assert.equal(run('ExactMath.format(exactAnswer)'),'2√2');
run("press('AC');press('1');press('FRAC');press('2')");
assert.equal(run('previewReady'),true);
assert.equal(run('JSON.stringify(fractionResult)'),'[1,2]');
run("press('AC');press('2');press('+')");
assert.equal(run('previewReady'),false);
run("press('AC')");
run("press('AC');press('cos(');press('DEL')");
assert.equal(run('expr'),'');
run("press('sqrt(')");
assert.equal(run('expr'),'sqrt()');
assert.ok(run("formattedExpression(expr,true)").includes('Empty radicand'));
run("press('9');press('+');press('1');press('6');press('=')");
assert.equal(run('result'),'5');
assert.ok(run("formattedExpression(expr,false)").includes('radicand'));
assert.throws(()=>run("evaluate('sqrt(-1)')"),/undefined/);
for(const [expression,expected] of [
  ['0.5','1/2'],['sqrt(8)','2√2'],['1/sqrt(2)','√2/2'],
  ['sqrt(2)+sqrt(8)','3√2'],['sqrt(2)+sqrt(3)','√2+√3'],
  ['1/(1+sqrt(2))','−1+√2'],['sqrt(1/2)','√2/2'],
  ['frac(1,3)+frac(1,6)','1/2'],['sqrt(9+16)','5']
]){
  assert.equal(run('ExactMath.format(ExactMath.solve('+JSON.stringify(expression)+'))'),expected,expression);
}
assert.equal(run("ExactMath.solve('sin(1)')"),null);
for(const [name,label] of [['asin','sin'],['acos','cos'],['atan','tan']]){
  assert.ok(run('formattedExpression('+JSON.stringify(name+'(0.5)')+',false)').includes(label+'<sup>−1</sup>'));
  assert.equal(run('historyExpressionLabel('+JSON.stringify(name+'(0.5)')+')'),label+'⁻¹(0.5)');
}
for(const [expression,mode,expected] of [
  ['sin(30)','DEG','1/2'],['cos(45)','DEG','√2/2'],['tan(30)','DEG','√3/3'],
  ['sin(pi/6)','RAD','1/2'],['cos(pi/4)','RAD','√2/2'],['sin(100)','GRAD','1']
]){
  assert.ok(run('ExactMath.solve('+JSON.stringify(expression)+','+JSON.stringify(mode)+')'),expression+' '+mode);
  assert.equal(run('ExactMath.format(ExactMath.solve('+JSON.stringify(expression)+','+JSON.stringify(mode)+'))'),expected,expression);
}
assert.equal(run("ExactMath.solve('sin(pi/6+1)','RAD')"),null);
run("press('AC');press('sqrt(');press('8');press('=')");
assert.equal(run("ExactMath.format(exactAnswer)"),'2√2');
assert.equal(run('decimalView'),true);
run("press('AC');press('sqrt(');press('DEL')");
assert.equal(run('expr'),'');
run("press('sin(');press('sqrt(');press('1');press('RIGHT');press('=')");
close(Number(run('result')),Math.sin(Math.PI/180));
assert.equal(run("civilConvert(1,'length','ft','m')"),.3048);
assert.ok(Math.abs(run("civilConvert(1,'inertia','in⁴','m⁴')")-.0254**4)<1e-18);
assert.ok(Math.abs(run("evaluate(civilTools[4][1],{F:20000,L:6,E:200e9,I:8e-5})")-.005625)<1e-12);
assert.equal(run("evaluate(civilTools[3][1],{w:10000,L:4})"),20000);
assert.ok(Math.abs(run("evaluate(civilTools[13][1],{area:10,radius:1,slope:.01,n:.05})")-20)<1e-10);
for(let i=0;i<run('civilTools.length');i++){
  assert.ok(Number.isFinite(run("evaluate(civilTools["+i+"][1],Object.fromEntries(civilTools["+i+"][2].map(([key])=>[key,1])))")),'Civil tool '+i);
}
run("press('AC');press('1');press('=');press('AC');press('2');press('=');press('AC');press('3');press('=');renderTape()");
const savedCount=run('history.length');
element('clear-tape').onclick();
assert.equal(run('history.length'),savedCount);
assert.equal(element('display-tape').innerHTML,'');
run('renderTape()');
assert.equal(element('display-tape').innerHTML,'');
element('panel').showModal=()=>{};
element('panel').close=()=>{};
run('historySelecting=true;historySelection.add(0);historySelection.add(2);confirmClearSelected()');
element('confirm-selected').onclick();
assert.equal(run('history.length'),savedCount-2);
assert.equal(run('history[0].result'),'2');
run('confirmClearHistory()');
element('confirm-clear').onclick();
assert.equal(run('history.length'),0);
let pendingHold=null;
context.setTimeout=fn=>{pendingHold=fn;return 1;};
context.clearTimeout=()=>{pendingHold=null;};
const key={dataset:{key:'cos(',hold:'acos('}};
run('bindCalculatorKey')(key);
run("press('AC')");
key.onpointerdown({button:0,clientX:5,clientY:5});
pendingHold();
assert.equal(run('expr'),'acos()');
key.onpointerup();
key.onclick({detail:1,preventDefault(){}});
assert.equal(run('expr'),'acos()');
run("press('AC')");
key.onpointerdown({button:0,clientX:5,clientY:5});
key.onpointerup();
assert.equal(pendingHold,null);
key.onclick({detail:1,preventDefault(){}});
assert.equal(run('expr'),'cos()');
run("press('AC');press('cbrt(')");
assert.equal(run('expr'),'cbrt()');
assert.ok(run("formattedExpression(expr,true)").includes('cube-root'));
assert.ok(run("formattedExpression(expr,true)").includes('Empty radicand'));
run("press('2');press('7')");
assert.equal(run('result'),'3');
run("press('AC');press('cbrt(');press('DEL')");
assert.equal(run('expr'),'');
run("press('AC');press('^2')");
assert.equal(run('expr'),'pow(,2)');
assert.ok(run("formattedExpression(expr,true)").includes('Empty base'));
run("press('3')");
assert.equal(run('result'),'9');
run("press('AC');press('^3');press('4')");
assert.equal(run('result'),'64');
run("press('AC');press('^');press('2');press('RIGHT');press('3')");
assert.equal(run('expr'),'pow(2,3)');
assert.equal(run('result'),'8');
assert.ok(run("formattedExpression(expr,true)").includes('<sup>'));
run("press('AC');press('exp(');press('2')");
assert.equal(run('expr'),'pow(e,2)');
assert.equal(run('result'),String(Number(Math.exp(2).toPrecision(12))));
run("press('AC');press('10^(');press('3')");
assert.equal(run('result'),'1000');
run("press('AC');press('2');press('EXP')");
assert.equal(run('expr'),'2*pow(10,)');
assert.ok(run("formattedExpression(expr,true)").includes('Empty exponent'));
run("press('3')");
assert.equal(run('result'),'2000');
run("press('AC');press('EXP');press('-');press('2')");
assert.equal(run('result'),'0.01');
const bracketed=run("formattedExpression('(frac(1,2)+frac(3,4))',false)");
assert.ok(bracketed.includes('math-delimited'));
assert.ok(bracketed.includes('math-paren left'));
assert.ok(bracketed.includes('math-paren right'));
assert.equal(run("evaluate('(frac(1,2)+frac(3,4))')"),1.25);
run("press('AC');press('ln(');press('e')");
assert.equal(run('expr'),'ln(e)');
assert.equal(run('result'),'1');
assert.equal(run('previewReady'),true);
run("press('AC');press('ln(');press('1');press('0')");
assert.equal(run('result'),String(Number(Math.log(10).toPrecision(12))));
run("press('AC');press('ln(');press('0')");
assert.equal(run('result'),'Undefined');
assert.match(run('displayStatus'),/Natural logarithm is undefined/);
assert.throws(()=>run("evaluate('ln(-1)')"),/undefined/);
assert.equal(run("evaluate('ln(exp(2))')"),2);
run("press('AC');press('5');memoryAction('MEMADD')");
assert.equal(run('memory'),5);
assert.equal(storage.get('vscals:memory'),'5');
run("press('AC');press('2');memoryAction('MEMSUB')");
assert.equal(run('memory'),3);
run("press('AC');memoryAction('MEMRECALL')");
assert.equal(run('result'),'3');
run("memoryAction('MEMCLEAR')");
assert.equal(run('memory'),null);
assert.equal(storage.get('vscals:memory'),'null');
assert.ok(run('calculator()').includes('data-hold="MEMSUB"'));
assert.ok(run('calculator()').includes('data-hold="MEMCLEAR"'));
for(const [expression,expected] of [
  ['round(2.5)',3],['round(-2.5)',-3],['round(-2.4)',-2],
  ['floor(2.9)',2],['floor(-2.1)',-3],['floor(-2)',-2],
  ['ceil(2.1)',3],['ceil(-2.9)',-2],['ceil(2)',2],
  ['floor(frac(-7,3))',-3],['round(frac(-5,2))',-3],['ceil(frac(7,3))',3]
]){
  assert.equal(run('evaluate('+JSON.stringify(expression)+')'),expected,expression);
  assert.equal(run('ExactMath.format(ExactMath.solve('+JSON.stringify(expression)+'))'),String(expected).replace('-','−'),expression);
}
run("press('AC');press('floor(');press('-');press('2');press('.');press('1')");
assert.equal(run('result'),'-3');
assert.equal(run('previewReady'),true);
for(const [expression,expected] of [['root(4,16)',2],['root(5,-32)',-2],['root(6,729)',3],['root(2,0)',0],['root(3,frac(1,8))',.5]]){
  assert.equal(run('evaluate('+JSON.stringify(expression)+')'),expected,expression);
  assert.equal(run('ExactMath.format(ExactMath.solve('+JSON.stringify(expression)+'))'),String(expected).replace('-','−').replace('0.5','1/2'),expression);
}
assert.throws(()=>run("evaluate('root(2,-4)')"),/undefined/);
assert.throws(()=>run("evaluate('root(0,4)')"),/positive whole/);
run("press('AC');press('root(')");
assert.equal(run('expr'),'root(,)');
assert.ok(run('formattedExpression(expr,true)').includes('Empty root index'));
run("press('4');press('RIGHT');press('1');press('6')");
assert.equal(run('expr'),'root(4,16)');
assert.equal(run('result'),'2');
assert.ok(run('formattedExpression(expr,true)').includes('nth-root'));
for(const [expression,expected] of [['logbase(2,8)',3],['logbase(10,100)',2],['logbase(2,1)',0],['logbase(2,0.5)',-1]]){
  assert.ok(Math.abs(run('evaluate('+JSON.stringify(expression)+')')-expected)<1e-12,expression);
  assert.equal(run('ExactMath.format(ExactMath.solve('+JSON.stringify(expression)+'))'),String(expected).replace('-','−'));
}
for(const expression of ['logbase(1,5)','logbase(0,5)','logbase(-2,4)','logbase(2,0)']){
  assert.throws(()=>run('evaluate('+JSON.stringify(expression)+')'),/undefined/);
}
run("press('AC');press('logbase(');press('2');press('RIGHT');press('8')");
assert.equal(run('expr'),'logbase(2,8)');
assert.equal(run('result'),'3');
assert.ok(run('formattedExpression(expr,true)').includes('<sub'));
assert.ok(run('calculator()').includes('data-hold="logbase("'));
run("press('AC');press('MIX')");
assert.ok(run('formattedExpression(expr,true)').includes('mixed-empty'));
run("press('2');press('RIGHT');press('1');press('RIGHT');press('4')");
assert.equal(run('expr'),'mix(2,1,4)');
assert.equal(run('result'),'2.25');
assert.ok(run('formattedExpression(expr,true)').includes('whole-slot'));
assert.ok(run('formattedExpression(expr,true)').includes('numerator'));
assert.ok(run('formattedExpression(expr,true)').includes('denominator'));
assert.ok(run('calculator()').includes('mixed-key-label'));
for(const [expression,expected] of [['mod(7,3)',1],['mod(-7,3)',2],['mod(7,-3)',-2],['mod(-7,-3)',-1],['mod(6,3)',0],['mod(frac(7,2),1)',.5]]){
  assert.equal(run('evaluate('+JSON.stringify(expression)+')'),expected,expression);
}
assert.throws(()=>run("evaluate('mod(7,0)')"),/undefined/);
assert.equal(run("ExactMath.format(ExactMath.solve('mod(frac(7,2),1)'))"),'1/2');
run("press('AC');press('7');press('mod(');press('3')");
assert.equal(run('expr'),'mod(7,3)');
assert.equal(run('result'),'1');
assert.ok(run('formattedExpression(expr,true)').includes('math-mod'));
assert.ok(run('calculator()').includes('data-hold="mod("'));
for(const [expression,expected] of [['gcd(48,18)',6],['lcm(12,18)',36],['gcd(-12,18)',6],['lcm(-12,18)',36],['gcd(0,0)',0],['lcm(0,8)',0]]){
  assert.equal(run('evaluate('+JSON.stringify(expression)+')'),expected,expression);
  assert.equal(run('ExactMath.format(ExactMath.solve('+JSON.stringify(expression)+'))'),String(expected),expression);
}
assert.throws(()=>run("evaluate('gcd(2.5,4)')"),/whole numbers/);
run("press('AC');press('4');press('8');press('gcd(');press('1');press('8')");
assert.equal(run('expr'),'gcd(48,18)');
assert.equal(run('result'),'6');
assert.ok(run('calculator()').includes('data-hold="gcd("'));
assert.ok(run('calculator()').includes('data-hold="lcm("'));
for(const mode of ['DEG','RAD','GRAD']){
  run('angle='+JSON.stringify(mode));
  for(const [expression,expected] of [['sinh(1)',Math.sinh(1)],['cosh(0)',1],['tanh(1)',Math.tanh(1)],['asinh(1)',Math.asinh(1)],['acosh(2)',Math.acosh(2)],['atanh(0.5)',Math.atanh(.5)]]){
    close(run('evaluate('+JSON.stringify(expression)+')'),expected);
  }
}
assert.throws(()=>run("evaluate('acosh(0)')"),/undefined/);
assert.throws(()=>run("evaluate('atanh(1)')"),/undefined/);
assert.ok(run("formattedExpression('asinh(1)',false)").includes('sinh<sup>−1</sup>'));
run('setupCalc()');element('hyp-toggle').onclick();
assert.equal(run('hypMode'),true);
assert.ok(run('calculator()').includes('data-key="sinh("'));
element('hyp-toggle').onclick();
assert.equal(run('hypMode'),false);
for(const [expression,expected] of [['ncr(5,2)',10],['npr(5,2)',20],['ncr(8,0)',1],['npr(4,4)',24],['ncr(10,3)',120]]){
  assert.equal(run('evaluate('+JSON.stringify(expression)+')'),expected,expression);
  assert.equal(run('ExactMath.format(ExactMath.solve('+JSON.stringify(expression)+'))'),String(expected),expression);
}
assert.throws(()=>run("evaluate('ncr(3,4)')"),/whole numbers/);
assert.throws(()=>run("evaluate('npr(4,-1)')"),/whole numbers/);
run("press('AC');press('5');press('ncr(');press('2')");
assert.equal(run('expr'),'ncr(5,2)');
assert.equal(run('result'),'10');
assert.ok(run('formattedExpression(expr,true)').includes('counting-symbol">C'));
run("press('AC');press('ncr(')");
assert.ok(run('formattedExpression(expr,true)').includes('Empty number available'));
assert.ok(run('formattedExpression(expr,true)').includes('Empty number selected'));
assert.ok(run('calculator()').includes('data-hold="ncr("'));
assert.ok(run('calculator()').includes('data-hold="npr("'));
run("press('AC');press('npr(')");
assert.ok(run('formattedExpression(expr,true)').includes('counting-symbol">P'));
assert.ok(run('formattedExpression(expr,true)').includes('Empty number available'));
assert.ok(run('formattedExpression(expr,true)').includes('Empty number selected'));
run("press('5');press('RIGHT');press('2')");
assert.equal(run('result'),'20');
assert.equal(run("evaluate('dms(12,30,0)')"),12.5);
assert.equal(run("evaluate('dms(-12,30,0)')"),-12.5);
assert.equal(run("evaluate('dms(-0,30,0)')"),-.5);
assert.equal(run("formatDms(12.5)"),'12° 30′ 0″');
assert.equal(run("formatDms(-.5)"),'−0° 30′ 0″');
assert.equal(run("formatDms(1+59/60+59.999999999/3600)"),'2° 0′ 0″');
assert.throws(()=>run("evaluate('dms(12,60,0)')"),/DMS requires/);
run("press('AC');press('dms(');press('1');press('2');press('RIGHT');press('3');press('0');press('RIGHT');press('0')");
assert.equal(run('expr'),'dms(12,30,0)');
assert.equal(run('result'),'12.5');
assert.ok(run('formattedExpression(expr,true)').includes('math-dms'));
run('toggleDms()');
assert.equal(element('result').textContent,'12° 30′ 0″');
run('toggleDms()');
assert.equal(run('dmsView'),false);
assert.ok(run('calculator()').includes('data-hold="DMS"'));
for(const [expression,re,im] of [
  ['i*i',-1,0],['(2+3i)+(4-2i)',6,1],['(2+3i)*(2-3i)',13,0],
  ['conj(2+3i)',2,-3],['abs(3+4i)',5,0],['sqrt(-1)',0,1],
  ['(1+i)/(1-i)',0,1],['rect(2,90)',0,2]
]){
  run("angle='DEG'");
  close(run('ComplexMath.evaluate('+JSON.stringify(expression)+',angle).re'),re);
  close(run('ComplexMath.evaluate('+JSON.stringify(expression)+',angle).im'),im);
}
close(run("evaluateCalculator('arg(1+i)').re"),45);
assert.throws(()=>run("evaluateCalculator('arg(0)')"),/undefined/);
assert.throws(()=>run("evaluateCalculator('1/i/0')"),/undefined/);
assert.ok(run("calculatorText(evaluateCalculator('polar(3+4i)'))").startsWith('5 ∠ '));
run("complexMode=true;press('AC');press('sqrt(');press('-');press('1')");
assert.equal(run('result'),'i');
run("press('AC');press('2');press('+');press('3');press('i')");
assert.equal(run('result'),'2 + 3i');
run("memoryAction('MEMCLEAR');memoryAction('MEMADD');press('AC');memoryAction('MEMRECALL')");
assert.equal(run('result'),'2 + 3i');
run("press('=')");
assert.equal(run('lastAnswer'),'2+3*i');
run("complexMode=false;press('AC')");
run("press('sqrt(');press('-');press('1')");
assert.equal(run('result'),'i');
assert.equal(run("calculatorText(evaluateCalculator('sqrt(-4)'))"),'2i');
assert.equal(run("calculatorText(evaluateCalculator('sqrt(-1)+2'))"),'2 + i');
assert.equal(run("calculatorText(evaluateCalculator('sqrt(-1)^2'))"),'−1');
run("press('AC')");
assert.ok(run('calculator()').includes('id="complex-top"'));
assert.ok(run('calculator()').includes('data-hold="i"'));
run('setupCalc()');element('complex-top').onclick();
assert.equal(run('complexMode'),true);
for(const key of ['i','conj(','abs(','arg(','polar(','rect(']){
  assert.ok(run('calculator()').includes('data-key="'+key+'"'),key);
}
element('complex-top').onclick();
assert.equal(run('complexMode'),false);
for(const [expression,expected] of [
  ['mean(2,4,6,8)',5],['median(1,2,9)',2],['median(1,2,3,4)',2.5],
  ['sdpop(2,4,6,8)',Math.sqrt(5)],['sdsamp(2,4,6,8)',Math.sqrt(20/3)],
  ['varpop(2,4,6,8)',5],['varsamp(2,4,6,8)',20/3],
  ['sumdata(2,4,6)',12],['sumsq(2,4,6)',56],['count(2,4,6)',3],
  ['min(5,-2,8)',-2],['max(5,-2,8)',8]
]) close(run('evaluate('+JSON.stringify(expression)+')'),expected);
assert.throws(()=>run("evaluate('sdsamp(2)')"),/at least two/);
run("statData=[2,4,6,8];press('AC');toggleStatisticsKeypad();applyStatistic('mean')");
assert.equal(run('statMode'),true);
assert.equal(run('result'),'5');
run("applyStatistic('median')");
assert.equal(run('expr'),'median(2,4,6,8)');
assert.equal(run('result'),'5');
assert.ok(run('calculator()').includes('data-key="STATSDP"'));
assert.ok(run('calculator()').includes('data-hold="STATVARS"'));
run('toggleStatisticsKeypad()');
console.log('Calculator and conversion checks passed.');

