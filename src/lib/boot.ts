// The head script of the first-visit boot log B1 (docs/design/home/motion.md §3.1). It runs in
// <head>, before the first paint, so the cartouche is in the first frame or never shown, and it
// keeps working when the bundle fails (its own timers end it). It decides whether to play, then
// measures the real steps and shows them only through <html>: attributes (data-boot,
// data-boot-lines, data-boot-steps, data-boot-progress, data-boot-exit, data-intro) and custom
// properties (--boot-<value>, --boot-order-<value>), which the CSS turns into visible lines, values
// (CSS counters) and filled segments. It never writes into a node React renders inside <body>, so
// hydration sees the prerendered HTML unchanged.
//
// Test hooks (arbitration D8): data-boot="playing|done|skipped" on <html> (absent when it does not
// play); CustomEvent "mc:boot" on document, detail.phase "start" | "line" (id, source, value) |
// "progress" (value 0..1, source, step) | "end" (reason "complete" | "cap" | "click" | "key" |
// "wheel" | "touch" | "pause"), each with `at` = performance.now().
import {
  BOOT_STEPS,
  BRAND_FONT_FAMILIES,
  type BootLabels,
  type BootLineId,
  bootLines,
} from '@/lib/boot-log'
import { buildInfo, dataStreaks } from '@/lib/build-info'

/** localStorage key: "seen" once the boot log has played. */
export const BOOT_STORAGE_KEY = 'mc-boot'

/** Timeline, ms from the first paint (arbitration D3). */
export const BOOT_TIMING = {
  /** The exit starts this long after the last step… */
  afterLastStep: 250,
  /** …but not before this reading time… */
  minExit: 800,
  /** …and never after this cap: exit 180 + L5 240 then end at 1500 at most. */
  maxExit: 1080,
  exit: 180,
  l5: 240,
} as const

export interface BootScriptConfig {
  /** Lines whose value is in the prerendered HTML (build values): shown from the first frame. */
  lines: BootLineId[]
  /** [bar step, family] for each BRAND family counted by B-5. */
  families: [string, string][]
  /** Number of bar steps. */
  total: number
  /** The hero logo, whose decode() is B-4. */
  logo: string
}

/** The config of this build: the build lines that exist (B-2 is absent without data streaks). */
export function bootScriptConfig(labels: BootLabels): BootScriptConfig {
  const buildLines = bootLines(labels, {
    date: buildInfo.date,
    commit: buildInfo.commit,
    streakCommits: dataStreaks?.commits ?? null,
    responseEnd: null,
    logoDecoded: null,
    fontsLoaded: null,
    interfaceReady: null,
  })
  return {
    lines: buildLines.map((line) => line.id),
    families: BRAND_FONT_FAMILIES.map(({ step, family }) => [step, family]),
    total: BOOT_STEPS.length,
    logo: '.hero__title img',
  }
}

const T = BOOT_TIMING

/**
 * The head script, as a string (the same on the server and the client, so the prerendered
 * <script> hydrates unchanged). Written in ES2017 without dependencies. It plays only when motion
 * is not reduced, the stored pause is not set, mc-boot is not "seen", the URL has no anchor and the
 * page is visible; "seen" is written at that decision (a reload mid-way does not replay it). When
 * storage throws, nothing is remembered and it plays on each load (decision D7). A Content
 * Security Policy would need this script's hash.
 */
export function bootHeadScript(config: BootScriptConfig): string {
  return `(function(c){var d=document,h=d.documentElement,w=window,P=performance;
function now(){return Math.round(P.now())}
try{if(matchMedia('(prefers-reduced-motion: reduce)').matches||location.hash||d.hidden)return}catch(e){return}
try{if(localStorage.getItem('mc-motion')==='paused'||localStorage.getItem('${BOOT_STORAGE_KEY}'))return}catch(e){}
try{localStorage.setItem('${BOOT_STORAGE_KEY}','seen')}catch(e){}
var state=1,t0=-1,x=0,fitting=0,last=0,order=0,steps=[],shown=c.lines.slice(),vals={},timers=[],mo,
input={keydown:'key',pointerdown:'click',wheel:'wheel',touchmove:'touch'};
function emit(p,o){o=o||{};o.phase=p;o.at=P.now();d.dispatchEvent(new CustomEvent('mc:boot',{detail:o}))}
function set(n,v){h.setAttribute(n,v)}
function prop(n,v){h.style.setProperty('--boot-'+n,String(v))}
function line(id,key,src,v){if(state!==1||vals[key]===v)return;vals[key]=v;prop(key,v);if(shown.indexOf(id)<0){shown.push(id);prop('order-'+key,++order);set('data-boot-lines',shown.join(' '));if(!fitting){fitting=1;requestAnimationFrame(fit)}}emit('line',{id:id,source:src,value:v})}
function fit(){fitting=0;var b=d.querySelector('.boot__window'),l=b&&b.firstElementChild;if(!l)return;var o=l.offsetHeight-b.clientHeight,s=0;
if(o>0)[].forEach.call(l.children,function(li){var y=li.offsetTop-l.offsetTop;if(li.offsetHeight&&y>=o&&(!s||y<s))s=y});prop('scroll',s+'px')}
function step(s,src){if(state!==1||steps.indexOf(s)>=0)return;steps.push(s);last=P.now();set('data-boot-steps',steps.join(' '));var v=steps.length/c.total;set('data-boot-progress',String(v));emit('progress',{value:v,source:src,step:s});plan()}
function plan(){if(t0<0||state!==1)return;var e=steps.length===c.total?Math.min(Math.max(last-t0+${T.afterLastStep},${T.minExit}),${T.maxExit}):${T.maxExit};x=t0+e;clearTimeout(timers[0]);timers[0]=setTimeout(exit,x-P.now())}
function exit(){if(state!==1)return;state=2;set('data-boot-exit','');var r=steps.length===c.total?'complete':'cap';timers[1]=setTimeout(function(){end('done',r)},x+${T.exit}-P.now())}
function end(v,r,instant){if(!state)return;state=0;timers.forEach(clearTimeout);h.removeAttribute('data-boot-exit');set('data-boot',v);emit('end',{reason:r});
for(var k in input)w.removeEventListener(k,skip,true);mo&&mo.disconnect();lo&&lo.disconnect();d.fonts&&d.fonts.removeEventListener('loadingdone',fonts);
if(instant)set('data-intro','done');else setTimeout(function(){set('data-intro','done')},x+${T.exit + T.l5}-P.now())}
function skip(e){end('skipped',input[e.type],1)}
function fonts(){var k=0;c.families.forEach(function(f){var ok=0;d.fonts.forEach(function(x){if(x.status==='loaded'&&x.family.replace(/["']/g,'')===f[1])ok=1});if(ok){k++;step(f[0],'fonts.loaded')}});if(k)line('B-5','fonts','fonts.loaded',k)}
function ready(){var n=P.getEntriesByType('navigation')[0],r=n?Math.round(n.responseEnd):0;
if(r>0){line('B-3','nav','nav.responseEnd',r);step('nav','nav.responseEnd')}
var img=d.querySelector(c.logo);if(img)logo(img);else if(lo){lo.disconnect();lo=0}
if(d.fonts)fonts()}
function logo(img){if(lo){lo.disconnect();lo=0}if(logoSeen||!img.decode)return;logoSeen=1;img.decode().then(function(){line('B-4','logo','logo.decode',now());step('logo','logo.decode')},function(){})}
var logoSeen=0,lo=new MutationObserver(function(){var i=d.querySelector(c.logo);if(i)logo(i)});lo.observe(d,{childList:true,subtree:true});
function paint(t){if(t0<0){t0=t;plan()}}
set('data-boot','playing');set('data-boot-lines',shown.join(' '));emit('start');shown.forEach(function(id){emit('line',{id:id})});
for(var k in input)w.addEventListener(k,skip,{capture:true,passive:true});
mo=new MutationObserver(function(){if(h.getAttribute('data-motion')==='paused')return end('done','pause',1);
if(h.hasAttribute('data-motion-ready')&&steps.indexOf('ui')<0){line('B-6','ui','hydration',now());step('ui','hydration')}});
mo.observe(h,{attributes:true,attributeFilter:['data-motion','data-motion-ready']});
if(d.fonts)d.fonts.addEventListener('loadingdone',fonts);
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready);else ready();
if(w.PerformanceObserver&&(PerformanceObserver.supportedEntryTypes||[]).indexOf('paint')>=0)new PerformanceObserver(function(l){var x=l.getEntries()[0];if(x)paint(x.startTime)}).observe({type:'paint',buffered:true});
else requestAnimationFrame(function(){requestAnimationFrame(function(){paint(P.now())})});
setTimeout(function(){paint(P.now())},3000)})(${JSON.stringify(config)})`
}
