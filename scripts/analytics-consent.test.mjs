import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const component = readFileSync('src/components/Analytics.astro', 'utf8');
const source = component.match(/<script is:inline data-keep>([\s\S]*?)<\/script>/)[1];
function browser({ choice, dnt, gpc, noStorage = false } = {}) {
  const listeners = {};
  const scripts = [];
  const store = new Map();
  if (choice) store.set('analytics-consent:G-TEST123', JSON.stringify({choice, at: Date.now()}));
  const controls = {};
  for (const key of ['[data-analytics-allow]', '[data-analytics-deny]']) controls[key] = {hidden:false, addEventListener:(_, fn) => { listeners[key] = fn; }};
  const banner = {dataset:{measurementId:'G-TEST123'}, hidden:true, querySelector: key => controls[key]};
  let cookies = 'cdl_gtest123_ga=old; unrelated=keep';
  const writes = [];
  let reloads = 0;
  const location = {href:'https://example.test/guide/?email=private#secret', origin:'https://example.test', hostname:'example.test', pathname:'/guide/', reload:() => {reloads++;}};
  class Element {}
  const document = {
    title:'Guide', referrer:'https://referrer.test/read/?token=private#secret',
    getElementById:id => id === 'analytics-choice' ? banner : {textContent:''},
    querySelector:() => null,
    addEventListener:(name, fn) => {listeners[name] = fn;},
    createElement:() => ({}),
    head:{appendChild:tag => scripts.push(tag)},
    get cookie() {return cookies;},
    set cookie(value) {writes.push(value);}
  };
  const window = {};
  vm.runInNewContext(source, {window, document, location, navigator:{doNotTrack:dnt, globalPrivacyControl:gpc}, localStorage:{getItem:key => {if(noStorage) throw Error(); return store.get(key);}, setItem:(key,value) => {if(noStorage) throw Error(); store.set(key,value);}}, URL, Date, Element});
  return {window, banner, scripts, writes, store, allow:()=>listeners['[data-analytics-allow]'](), deny:()=>listeners['[data-analytics-deny]'](), reloads:()=>reloads};
}
test('no Google request or queue before a choice, including blocked storage', () => {
  for (const noStorage of [false,true]) { const b=browser({noStorage}); assert.equal(b.scripts.length,0); assert.equal(b.window.dataLayer,undefined); assert.equal(b.banner.hidden,false); }
});
test('allow loads once and strips query strings / fragments from both addresses', () => {
  const b=browser(); b.allow(); b.allow(); assert.equal(b.scripts.length,1);
  assert.equal(b.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id=G-TEST123');
  const queue=b.window.dataLayer.map(args=>Array.from(args));
  const views=queue.filter(args=>args[0]==='event' && args[1]==='page_view');
  assert.equal(views.length,1); assert.equal(views[0][2].page_location,'https://example.test/guide/'); assert.equal(views[0][2].page_referrer,'https://referrer.test/read/');
  assert.ok(!JSON.stringify(queue).includes('private')); assert.ok(!JSON.stringify(queue).includes('#secret'));
});
test('deny persists without loading; existing denial stays quiet', () => {
  const b=browser(); b.deny(); assert.equal(b.scripts.length,0); assert.equal(b.reloads(),0);
  assert.equal(JSON.parse(b.store.get('analytics-consent:G-TEST123')).choice,'denied');
  assert.equal(browser({choice:'denied'}).banner.hidden,true);
});
test('browser privacy signals override previous consent', () => {
  for (const options of [{dnt:'1'}, {gpc:true}]) {const b=browser({...options,choice:'granted'}); assert.equal(b.scripts.length,0); assert.equal(b.window.dataLayer,undefined);}
});
test('withdrawal disables analytics, clears only site cookies and reloads', () => {
  const b=browser({choice:'granted'}); assert.equal(b.scripts.length,1); b.deny();
  assert.equal(b.window['ga-disable-G-TEST123'],true); assert.equal(b.reloads(),1);
  assert.ok(b.writes.length>0); assert.ok(b.writes.every(value=>value.startsWith('cdl_gtest123_')));
});
