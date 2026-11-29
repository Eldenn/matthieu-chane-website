// The head script of the first-visit boot screen B1 (docs/design/home/motion.md §3.1). It runs in
// <head>, before the first paint, so the screen is in the first frame or never shown, and it
// keeps working when the bundle fails (its own timers end it). It decides whether to play, then
// measures the real steps and shows them only through <html>: attributes (data-boot,
// data-boot-lines, data-boot-steps, data-boot-progress, data-boot-exit, data-intro) and custom
// properties (--boot-<value>, --boot-pct), which the CSS turns into terminal windows, values (CSS
// counters) and filled segments. It never writes into a node React renders inside <body>, so
// hydration sees the prerendered HTML unchanged, and it reads no layout.
//
// Every value is measured when its event happens, but shown through a queue: one bar step every
// BOOT_TIMING.gap, so the windows open one after the other instead of all in the first frame. The
// "line" and "progress" events are emitted when the value is shown.
//
// Test hooks (arbitration D8): data-boot="playing|done|skipped" on <html> (absent when it does not
// play); CustomEvent "mc:boot" on document, detail.phase "start" | "line" (id, source, value) |
// "progress" (value 0..1, source, step) | "end" (reason "complete" | "cap" | "click" | "key" |
// "wheel" | "touch" | "focus" | "reduce"), each with `at` = performance.now().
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

/** The `id` of the prerendered head script: the client reads its text back (src/routes/__root.tsx). */
export const BOOT_SCRIPT_ID = 'mc-boot-script'

/** Timeline, ms from the first paint (motion.md §3.1). */
export const BOOT_TIMING = {
  /** The first queued value is shown this long after the first paint… */
  first: 350,
  /** …and each bar step this long after the one before. */
  gap: 240,
  /** The exit starts this long after the last step is shown… */
  afterLastStep: 450,
  /** …but not before this reading time… */
  minExit: 2200,
  /** …and never after this cap, whatever is still missing. */
  maxExit: 3200,
  /** The tear: the screen leaves in bands (motion.css), then data-boot="done". */
  exit: 620,
  /** The hero's load sequence L1 to L5 starts with the exit and ends this long after it. */
  intro: 1200,
} as const

export interface BootScriptConfig {
  /** Lines whose value is in the prerendered HTML (build values): shown from the first frame. */
  l: BootLineId[]
  /** [bar step, family] for each BRAND family counted by B-5. */
  f: [string, string][]
  /** Number of bar steps. */
  n: number
  /** The hero logo, whose decode() is B-4. */
  g: string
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
    l: buildLines.map((line) => line.id),
    f: BRAND_FONT_FAMILIES.map(({ step, family }) => [step, family]),
    n: BOOT_STEPS.length,
    g: '.hero__title img',
  }
}

const T = BOOT_TIMING

/**
 * The head script, as a string, built on the server only. Written in ES2017 without
 * dependencies. It plays only on the home page, when motion is not reduced, mc-boot is not
 * "seen", the URL has no anchor and the page is visible; "seen" is written
 * at that decision (a reload mid-way does not replay it). When storage throws, nothing is
 * remembered and it plays on each load (decision D7). Every observer, listener and timer is
 * released at the end. A Content Security Policy would need this script's hash.
 *
 * `responseEnd` is read as soon as the script runs and again while the body is parsed, not only
 * at DOMContentLoaded.
 */
export function bootHeadScript(config: BootScriptConfig): string {
  // `<` escaped: a value can never close the <script> element.
  const json = JSON.stringify(config).replace(/</g, '\\u003c')
  return `(function(c){var d=document,h=d.documentElement,w=window,P=performance,M,K='${BOOT_STORAGE_KEY}';
try{M=matchMedia('(prefers-reduced-motion: reduce)');if(M.matches||location.hash||d.hidden||location.pathname!=='/')return}catch(e){return}
try{if(localStorage.getItem(K))return;localStorage.setItem(K,'seen')}catch(e){}
var on=1,t0=-1,exitAt=0,last=0,next=0,why,lg,steps=[],shown=c.l.slice(),v={},m={},ms=[],Q=[],T=[],obs=[],
I={keydown:'key',pointerdown:'click',wheel:'wheel',touchmove:'touch',focusin:'focus'};
function now(){return Math.round(P.now())}
function emit(p,o){o=o||{};o.phase=p;o.at=P.now();d.dispatchEvent(new CustomEvent('mc:boot',{detail:o}))}
function at(n,x){h.setAttribute('data-boot'+n,x)}
function prop(n,x){h.style.setProperty('--boot-'+n,x)}
function push(f,g){Q.push([f,g]);pump()}
function pump(){if(on!==1||t0<0||T[3]||!Q.length)return;T[3]=setTimeout(function(){T[3]=0;var q=Q.shift();next=P.now()+q[1];q[0]();pump()},Math.max(0,next-P.now()))}
function line(id,k,src,x){if(on!==1||m[k]===x)return;m[k]=x;push(function(){if(!(k in v)){shown.push(id);at('-lines',shown.join(' '))}v[k]=x;prop(k,x);emit('line',{id:id,source:src,value:x})},0)}
function step(s,src){if(on!==1||ms.indexOf(s)>=0)return;ms.push(s);push(function(){steps.push(s);last=P.now();at('-steps',steps.join(' '));var x=steps.length/c.n;at('-progress',x);prop('pct',Math.round(x*100));emit('progress',{value:x,source:src,step:s});plan()},${T.gap})}
function plan(){if(t0<0||on!==1)return;exitAt=t0+(steps.length<c.n?${T.maxExit}:Math.min(Math.max(last-t0+${T.afterLastStep},${T.minExit}),${T.maxExit}));clearTimeout(T[0]);T[0]=setTimeout(exit,exitAt-P.now())}
function exit(){if(on!==1)return;on=2;why=steps.length<c.n?'cap':'complete';at('-exit','');T[1]=setTimeout(function(){end('done',why)},exitAt+${T.exit}-P.now())}
function intro(){h.setAttribute('data-intro','done')}
function end(x,r,fast){if(!on)return;on=0;T.forEach(clearTimeout);obs.forEach(function(o){o.disconnect()});
for(var k in I)w.removeEventListener(k,skip,true);d.removeEventListener('DOMContentLoaded',ready);d.fonts&&d.fonts.removeEventListener('loadingdone',fonts);M.removeEventListener&&M.removeEventListener('change',reduce);
h.removeAttribute('data-boot-exit');at('',x);emit('end',{reason:r});fast?intro():setTimeout(intro,exitAt+${T.intro}-P.now())}
function skip(e){end('skipped',I[e.type],1)}
function reduce(){M.matches&&end('done','reduce',1)}
function fonts(){var ok=c.f.filter(function(f){var y=0;d.fonts.forEach(function(x){if(x.status==='loaded'&&x.family.replace(/["']/g,'')===f[1])y=1});return y});ok.length&&line('B-5','fonts','fonts.loaded',ok.length);ok.forEach(function(f){step(f[0],'fonts.loaded')})}
function scan(){if(!('nav' in m)){var n=P.getEntriesByType('navigation')[0],r=n&&Math.round(n.responseEnd);if(r>0){line('B-3','nav','nav.responseEnd',r);step('nav','nav.responseEnd')}}
if(!lg&&(lg=d.querySelector(c.g))&&lg.decode)lg.decode().then(function(){line('B-4','logo','logo.decode',now());step('logo','logo.decode')},function(){})}
function ready(){scan();d.fonts&&fonts()}
function paint(t){if(t0<0){t0=t;next=t+${T.first};plan();pump()}}
at('','playing');at('-lines',shown.join(' '));emit('start');shown.forEach(function(id){emit('line',{id:id})});
for(var k in I)w.addEventListener(k,skip,{capture:true,passive:true});
M.addEventListener&&M.addEventListener('change',reduce);
var mo=new MutationObserver(function(){if(h.hasAttribute('data-motion-ready')&&!('ui' in m)){line('B-6','ui','hydration',now());step('ui','hydration')}scan()});
mo.observe(d,{childList:true,subtree:true,attributes:true,attributeFilter:['data-motion-ready']});obs.push(mo);
d.fonts&&d.fonts.addEventListener('loadingdone',fonts);
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready);else ready();scan();
if(((w.PerformanceObserver&&PerformanceObserver.supportedEntryTypes)||[]).indexOf('paint')>=0){var po=new PerformanceObserver(function(l){var x=l.getEntries()[0];x&&paint(x.startTime)});po.observe({type:'paint',buffered:true});obs.push(po)}
else requestAnimationFrame(function(){requestAnimationFrame(function(){paint(P.now())})});
T[2]=setTimeout(function(){paint(P.now())},3000)})(${json})`
}
