/**
 * First-load preloader ("counter preloader" + "stairs reveal").
 * Server-rendered so it covers the page from the very first paint. A tiny inline script
 * counts real progress (HTML parsed, web fonts, first-screen images, React hydrated),
 * then opens the dark columns in the same stair order as the page transition.
 * The script never adds or removes nodes (React owns them); it only toggles classes on <html>
 * and writes the counter text. Hard cap of 7s so a slow image can never trap the visitor.
 */
const SCRIPT = `(function(){
var d=document,h=d.documentElement,w=window,P={dom:0,fonts:0,imgs:0,app:0},W={dom:.15,fonts:.25,imgs:.4,app:.2};
var rm=w.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,t0=Date.now(),shown=0,fin=false;
h.classList.add('mx-loading');
function tgt(){var s=0;for(var k in P)s+=P[k]*W[k];return s*100;}
function all(){for(var k in P)P[k]=1;}
function tick(){
  var n=d.getElementById('mx-pre-n'),t=tgt();
  shown+=Math.max(.4,(t-shown)*.1);if(shown>t)shown=t;
  if(n)n.textContent=String(Math.floor(shown)).padStart(2,'0');
  h.style.setProperty('--mx-pre',(shown/100).toFixed(3));
  if(shown>=100&&Date.now()-t0>650)return done();
  requestAnimationFrame(tick);
}
function done(){
  if(fin)return;fin=true;w.__aoReady=true;
  h.classList.add('mx-pre-out');
  try{w.dispatchEvent(new Event('ao:ready'));}catch(e){}
  setTimeout(function(){h.classList.add('mx-pre-done');h.classList.remove('mx-loading');},rm?350:1250);
}
function imgs(){
  P.dom=1;var list=[].slice.call(d.querySelectorAll('.ao-site img')).filter(function(i){
    if(i.complete||i.loading==='lazy'||!i.offsetParent)return false;
    var r=i.getBoundingClientRect();return r.top<innerHeight*1.1&&r.bottom>0;});
  var left=list.length;if(!left){P.imgs=1;return;}
  list.forEach(function(i){function one(){left--;P.imgs=1-left/list.length;}i.addEventListener('load',one,{once:true});i.addEventListener('error',one,{once:true});});
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',imgs);else imgs();
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){P.fonts=1;});else P.fonts=1;
if(w.__aoHydrated)P.app=1;else w.addEventListener('ao:hydrated',function(){P.app=1;});
w.addEventListener('load',function(){P.imgs=1;P.fonts=1;});
setTimeout(all,7000);
requestAnimationFrame(tick);
})();`;

export default function Preloader() {
  return (
    <>
      <noscript dangerouslySetInnerHTML={{ __html: '<style>.mx-pre{display:none!important}</style>' }} />
      <div className="mx-pre" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
        <div className="mx-pre__c">
          <img src="/assets/logo-mark.svg" alt="" width={87} height={45} />
          <div className="mx-pre__n">
            <span id="mx-pre-n" suppressHydrationWarning>
              00
            </span>
            <small>%</small>
          </div>
          <div className="mx-pre__bar" />
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
