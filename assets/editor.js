/* أدواتي — محرر الفيديو (تايم لاين، قص وتقسيم، نصوص، سرعة وصوت، تصدير) */
(function(){
'use strict';
if(window.ADW_EDITOR)return;

function L(){return (window.LANG||'ar')==='ar';}
function A(ar,en){return L()?ar:en;}
var escFn=window.esc||function(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];});};
var MAXEDGE=1920, MINCLIP=0.3, MAXTEXT=120;

var SVG={
 play:'<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/>',
 scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>',
 split:'<path d="M12 3v18M4 8h6M14 16h6"/>',
 type:'<path d="M4 7V5h16v2M12 5v14M9 19h6"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
 download:'<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 film:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 10h20M2 14h20"/>',
 music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 zoomIn:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
 zoomOut:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>'
};
function ic(n,cls){return '<svg class="'+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(SVG[n]||'')+'</svg>';}

var CSS=''
+'.vde{font-family:var(--f-body);color:var(--tx)}'
+'.vde *{box-sizing:border-box}'
+'.vde-drop{border:2px dashed color-mix(in srgb,var(--pri) 35%,var(--line));border-radius:var(--rad);padding:38px 18px;text-align:center;cursor:pointer;transition:.2s;background:color-mix(in srgb,var(--pri) 3%,transparent)}'
+'.vde-drop:hover{border-color:var(--pri);background:color-mix(in srgb,var(--pri) 6%,transparent)}'
+'.vde-drop svg{width:44px;height:44px;color:var(--pri);margin:0 auto 10px;display:block;stroke-width:1.6}'
+'.vde-drop b{display:block;font-size:17px;margin-bottom:6px}'
+'.vde-drop small{color:var(--tx2);font-size:13px}'
+'.vde-work{display:flex;flex-direction:column;gap:14px}'
+'.vde-top{display:grid;grid-template-columns:minmax(0,1fr) 262px;gap:14px;align-items:start}'
+'.vde-prev{position:relative;background:#0b0e1a;border-radius:14px;overflow:hidden;aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;min-height:170px}'
+'.vde-prev video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;z-index:1}'
+'.vde-ph2{z-index:2;position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#8d96b5;font-size:13px}'
+'.vde-ph2 svg{width:36px;height:36px;stroke-width:1.6}'
+'.vde-ov{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3}'
+'.vde-o{position:absolute;transform:translate(-50%,-50%);text-align:center;font-weight:700;line-height:1.25;white-space:pre-wrap;max-width:92%;text-shadow:0 2px 10px rgba(0,0,0,.6)}'
+'.vde-side{display:flex;flex-direction:column;gap:9px;background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:12px}'
+'.vde-clock{display:flex;align-items:baseline;gap:6px;justify-content:center;font-variant-numeric:tabular-nums;direction:ltr}'
+'.vde-clock b{font-size:19px}'
+'.vde-clock span{color:var(--tx2);font-size:13px}'
+'.vde-row{display:flex;gap:7px}'
+'.vde-row .btn{flex:1;padding:9px 6px;font-size:13px;gap:5px;border-radius:10px}'
+'.vde-side .btn-pri{width:100%;padding:11px 10px}'
+'.vde-row .btn svg,.vde-side .btn svg{width:15px;height:15px}'
+'.vde-field{display:flex;flex-direction:column;gap:7px;font-size:12.5px;color:var(--tx2);border-top:1px solid var(--line);padding-top:9px;margin-top:2px}'
+'.vde-field label{display:flex;align-items:center;justify-content:space-between;gap:8px}'
+'.vde-field input[type=range]{flex:1;accent-color:var(--pri)}'
+'.vde-field select,.vde-field input[type=text]{border:1px solid var(--line);background:var(--card);color:var(--tx);border-radius:8px;padding:5px 7px;font-family:inherit;font-size:13px;max-width:132px}'
+'.vde-field input[type=color]{width:34px;height:26px;border:1px solid var(--line);border-radius:6px;background:none;padding:0}'
+'.vde-tl{position:relative;direction:ltr;background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:8px 10px 10px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch}'
+'.vde-inner{position:relative;min-height:10px}'
+'.vde-ruler{position:relative;height:16px;margin-bottom:5px;border-bottom:1px solid var(--line)}'
+'.vde-tick{position:absolute;top:0;height:100%;border-left:1px solid var(--line);font-size:9.5px;color:var(--tx2);padding-left:3px;line-height:16px;font-variant-numeric:tabular-nums}'
+'.vde-track{position:relative;height:60px;background:#e6e9f4;border-radius:10px;margin-bottom:7px;overflow:hidden}'
+'.vde-clip{position:absolute;top:0;height:100%;border-radius:9px;overflow:hidden;cursor:grab;border:1.5px solid transparent;background:linear-gradient(180deg,#4a4ad0,#3f3fbe);touch-action:none}'
+'.vde-clip.sel{border-color:#fff;box-shadow:0 0 0 3px color-mix(in srgb,var(--pri) 35%,transparent)}'
+'.vde-clip canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'
+'.vde-clip .vde-lbl{position:absolute;left:6px;right:6px;top:3px;font-size:10px;color:#fff;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}'
+'.vde-h{position:absolute;top:0;width:13px;height:100%;background:rgba(255,255,255,.34);cursor:ew-resize;touch-action:none}'
+'.vde-h.l{left:0;border-radius:9px 0 0 9px}.vde-h.r{right:0;border-radius:0 9px 9px 0}'
+'.vde-h::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:2px;height:16px;background:rgba(255,255,255,.8);border-radius:2px}'
+'.vde-ttrk{height:30px;background:#e6e9f4}'
+'.vde-txt{position:absolute;top:3px;height:24px;background:linear-gradient(180deg,#6d3fc0,#5a32a3);border-radius:7px;border:1.5px solid transparent;cursor:grab;touch-action:none;display:flex;align-items:center;padding:0 7px;color:#fff;font-size:10.5px;white-space:nowrap;overflow:hidden}'
+'.vde-txt.sel{border-color:#fff;box-shadow:0 0 0 3px color-mix(in srgb,var(--vio) 35%,transparent)}'
+'.vde-txt .vde-h{background:rgba(255,255,255,.28)}'
+'.vde-ph{position:absolute;top:0;width:2px;background:var(--err);pointer-events:none;z-index:5}'
+'.vde-ph::before{content:"";position:absolute;top:-4px;left:-4px;width:10px;height:10px;background:var(--err);border-radius:50%}'
+'.vde-zoom{display:flex;align-items:center;gap:6px;justify-content:flex-end;margin-bottom:6px;direction:ltr}'
+'.vde-zoom button{border:1px solid var(--line);background:var(--card);color:var(--tx2);border-radius:8px;width:26px;height:24px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}'
+'.vde-zoom svg{width:13px;height:13px}'
+'.vde-zoom span{font-size:11px;color:var(--tx2);min-width:52px;text-align:center}'
+'.vde-hint{font-size:12px;color:var(--tx2);text-align:center;margin-top:2px}'
+'.vde-res{margin-top:4px}'
+'.vde-res video{width:100%;max-height:280px;border-radius:12px;background:#000;display:block}'
+'.vde-res .vde-rrow{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;align-items:center}'
+'.vde-res .vde-rrow .btn{flex:1;min-width:150px}'
+'.vde-tag{font-size:12.5px;color:var(--ok);display:flex;align-items:center;gap:6px;font-weight:700}'
+'.vde-tag svg{width:15px;height:15px}'
+'.vde-busy{position:absolute;inset:0;background:rgba(11,14,26,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;font-size:13px;z-index:8}'
+'.vde-busy .vde-spin{width:26px;height:26px;border:3px solid rgba(255,255,255,.28);border-top-color:#fff;border-radius:50%;animation:vdeSpin .8s linear infinite}'
+'@keyframes vdeSpin{to{transform:rotate(360deg)}}'
+'@media(max-width:820px){.vde-top{grid-template-columns:1fr}.vde-side{order:2}.vde-track{height:52px}.vde-ttrk{height:28px}}'
+'@media(prefers-reduced-motion:reduce){.vde-busy .vde-spin{animation:none}}';

function mount(stage){
 if(!stage)return;
 if(!document.getElementById('vdeCss')){
  var st=document.createElement('style');st.id='vdeCss';st.textContent=CSS;document.head.appendChild(st);
 }
 stage.innerHTML=''
 +'<div class="vde" id="vdeRoot">'
 +'<div class="vde-drop" id="vdeDrop">'+ic('film')+'<b>'+A('اسحب فيديو أو صوت هنا','Drop a video or audio file here')+'</b>'
 +'<small>'+A('أو اضغط للاختيار — كل المعالجة على جهازك، مفيش رفع لأي سيرفر','or click to choose — everything runs on your device, nothing is uploaded')+'</small></div>'
 +'<input type="file" id="vdeFile" accept="video/*,audio/*" multiple style="display:none">'
 +'<div class="vde-work" id="vdeWork" style="display:none">'
 +'  <div class="vde-top">'
 +'    <div class="vde-prev" id="vdePrev"><div class="vde-ov" id="vdeOv"></div><div class="vde-ph2" id="vdeNoPrev">'+ic('film')+'<span>'+A('المعاينة','Preview')+'</span></div></div>'
 +'    <div class="vde-side">'
 +'      <div class="vde-clock"><b id="vdeCur">0:00.0</b><span id="vdeTot">/ 0:00.0</span></div>'
 +'      <button class="btn btn-pri" id="vdePlay" type="button">'+ic('play')+'<span>'+A('تشغيل','Play')+'</span></button>'
 +'      <div class="vde-row">'
 +'        <button class="btn btn-ghost" id="vdeSplit" type="button">'+ic('split')+'<span>'+A('تقسيم','Split')+'</span></button>'
 +'        <button class="btn btn-ghost" id="vdeDel" type="button">'+ic('trash')+'<span>'+A('حذف','Delete')+'</span></button>'
 +'        <button class="btn btn-ghost" id="vdeText" type="button">'+ic('type')+'<span>'+A('نص','Text')+'</span></button>'
 +'      </div>'
 +'      <div class="vde-field" id="vdeClipProps">'
 +'        <label><span>'+A('سرعة المقطع','Clip speed')+'</span><select id="vdeSpeed"><option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>'
 +'        <label><span>'+A('الصوت','Volume')+'</span><input type="range" id="vdeVol" min="0" max="200" step="5" value="100"><b id="vdeVolV" style="color:var(--tx)">100%</b></label>'
 +'      </div>'
 +'      <div class="vde-field" id="vdeTextProps" style="display:none">'
 +'        <label><span>'+A('النص','Text')+'</span><input type="text" id="vdeTxtIn" maxlength="120" placeholder="'+A('اكتب هنا','Type here')+'"></label>'
 +'        <label><span>'+A('الحجم','Size')+'</span><input type="range" id="vdeTxtSize" min="3" max="22" step="1" value="8"></label>'
 +'        <label><span>'+A('اللون','Color')+'</span><input type="color" id="vdeTxtColor" value="#ffffff"></label>'
 +'        <label><span>'+A('الموضع','Position')+'</span><select id="vdeTxtPos"><option value="0.16">'+A('أعلى','Top')+'</option><option value="0.5">'+A('وسط','Middle')+'</option><option value="0.84" selected>'+A('أسفل','Bottom')+'</option></select></label>'
 +'      </div>'
 +'      <button class="btn btn-pri" id="vdeExp" type="button">'+ic('download')+'<span>'+A('تصدير الفيديو','Export video')+'</span></button>'
 +'      <div class="vde-row"><button class="btn btn-ghost" id="vdeAdd" type="button">'+ic('plus')+'<span>'+A('إضافة ملف','Add file')+'</span></button></div>'
 +'    </div>'
 +'  </div>'
 +'  <div class="vde-tl" id="vdeTl">'
 +'    <div class="vde-zoom"><button type="button" id="vdeZo" title="-">'+ic('zoomOut')+'</button><span id="vdeZl">70 px/s</span><button type="button" id="vdeZi" title="+">'+ic('zoomIn')+'</button></div>'
 +'    <div class="vde-inner" id="vdeInner">'
 +'      <div class="vde-ruler" id="vdeRuler"></div>'
 +'      <div class="vde-track" id="vdeTrk"></div>'
 +'      <div class="vde-track vde-ttrk" id="vdeTtrk"></div>'
 +'      <div class="vde-ph" id="vdePh" style="left:0"></div>'
 +'    </div>'
 +'  </div>'
 +'  <div class="vde-hint">'+A('اسحب حواف المقطع للقص، اسحب المقطع نفسه لترتيبه، واضغط «تقسيم» عند مؤشر التشغيل','Drag clip edges to trim, drag a clip to reorder, press Split at the playhead')+'</div>'
 +'  <div class="pwrap" id="vdePw" style="display:none"><div class="pbar"><div class="pfill" id="vdePf"></div></div><div class="ptext"><span id="vdePt">'+A('تصدير','Exporting')+'</span><b id="vdePc">0%</b></div></div>'
 +'  <div class="vde-res" id="vdeRes"></div>'
 +'  <div id="vdeMedia" style="position:absolute;width:0;height:0;overflow:hidden;opacity:0"></div>'
 +'</div>'
 +'</div>';
 var $=function(id){return stage.querySelector('#'+id);};
 editor(stage,$);
}

function editor(stage,$){
 var ST={assets:[],clips:[],texts:[],sel:null,selType:null,playhead:0,playing:false,active:-1,pps:70,actx:null,exporting:false,raf:0,rec:null,cancel:false};
 var root=$('vdeRoot'),drop=$('vdeDrop'),fin=$('vdeFile'),work=$('vdeWork'),prev=$('vdePrev'),ov=$('vdeOv'),
  noPrev=$('vdeNoPrev'),curEl=$('vdeCur'),totEl=$('vdeTot'),playBtn=$('vdePlay'),splitBtn=$('vdeSplit'),
  delBtn=$('vdeDel'),textBtn=$('vdeText'),clipProps=$('vdeClipProps'),textProps=$('vdeTextProps'),
  speedSel=$('vdeSpeed'),volRng=$('vdeVol'),volVal=$('vdeVolV'),txtIn=$('vdeTxtIn'),txtSize=$('vdeTxtSize'),
  txtColor=$('vdeTxtColor'),txtPos=$('vdeTxtPos'),expBtn=$('vdeExp'),addBtn=$('vdeAdd'),
  tl=$('vdeTl'),inner=$('vdeInner'),ruler=$('vdeRuler'),trk=$('vdeTrk'),ttrk=$('vdeTtrk'),ph=$('vdePh'),
  zoomLbl=$('vdeZl'),pw=$('vdePw'),pf=$('vdePf'),pc=$('vdePc'),pt=$('vdePt'),res=$('vdeRes'),media=$('vdeMedia');

 function uid(){return 'x'+Math.random().toString(36).slice(2,9);}
 function fmt(s){s=Math.max(0,s||0);var m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(1);}
 function byId(id){for(var i=0;i<ST.assets.length;i++)if(ST.assets[i].id===id)return ST.assets[i];return null;}
 function cDur(c){return Math.max(0.05,(c.out-c.in)/c.speed);}
 function starts(){var a=[],t=0;for(var i=0;i<ST.clips.length;i++){a.push(t);t+=cDur(ST.clips[i]);}return a;}
 function totalDur(){var t=0;for(var i=0;i<ST.clips.length;i++)t+=cDur(ST.clips[i]);return t;}
 function clamp(v,a,b){return v<a?a:v>b?b:v;}

 /* ---------- صوت ---------- */
 function ensureAudio(){
  if(ST.actx)return ST.actx;
  try{ST.actx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){ST.actx=null;}
  return ST.actx;
 }
 function wire(a){
  var actx=ensureAudio();
  if(!actx||a.wired)return;
  try{
   a.srcNode=actx.createMediaElementSource(a.el);
   a.gain=actx.createGain();
   a.gain.gain.value=1;
   a.srcNode.connect(a.gain);a.gain.connect(actx.destination);
   a.wired=true;
  }catch(e){a.wired=false;}
 }

 /* ---------- استيراد ---------- */
 function addFiles(list){
  if(!list||!list.length)return;
  var lim=(window.LIMITS&&LIMITS.video)||200;
  var jobs=[];
  for(var i=0;i<list.length;i++){
   var f=list[i];
   var isAud=/^audio\//.test(f.type)||/\.(mp3|wav|m4a|aac|ogg|opus|flac)$/i.test(f.name);
   var isVid=/^video\//.test(f.type)||/\.(mp4|webm|mov|m4v|ogv|mkv)$/i.test(f.name);
   if(!isAud&&!isVid){toastMsg(A('الملف ده مش فيديو أو صوت','That file is not a video or audio'),'err');continue;}
   if(f.size>lim*1024*1024){toastMsg(A('الملف أكبر من ','File is bigger than ')+lim+' MB','err');continue;}
   var a={id:uid(),file:f,kind:isAud?'audio':'video',url:URL.createObjectURL(f),el:document.createElement('video'),dur:0,w:0,h:0,peaks:null,name:f.name};
   a.el.playsInline=true;a.el.preload='auto';a.el.src=a.url;
   a.el.setAttribute('playsinline','');a.el.style.width='100%';a.el.style.height='100%';
   media.appendChild(a.el);
   ST.assets.push(a);
   jobs.push(prepAsset(a));
  }
  if(!ST.assets.length)return;
  drop.style.display='none';work.style.display='flex';
  busy(true,A('بنجهّز الملف…','Preparing file…'));
  Promise.all(jobs).then(function(){
   busy(false);
   renderAll();
   if(ST.clips.length)setPlayhead(0,true);
  });
 }
 function busy(on,msg){
  var b=root.querySelector('.vde-busy');
  if(!on){if(b)b.remove();return;}
  if(!b){b=document.createElement('div');b.className='vde-busy';prev.appendChild(b);}
  b.innerHTML='<div class="vde-spin"></div><span>'+escFn(msg||'')+'</span>';
 }
 function prepAsset(a){
  return new Promise(function(resolve){
   var done=false;
   function finish(){
    if(done)return;done=true;
    var d=a.el.duration;
    if(!isFinite(d)||!d||d<=0)d=0;
    a.dur=d;a.w=a.el.videoWidth||0;a.h=a.el.videoHeight||0;
    if(!a.dur){toastMsg(A('مش قادر أقرا الملف ده','Cannot read this file'),'err');resolve();return;}
    ST.clips.push({id:uid(),assetId:a.id,in:0,out:a.dur,speed:1,vol:100});
    computeWave(a).then(function(){drawWaves();});
    resolve();
   }
   a.el.addEventListener('loadedmetadata',function(){
    /* بعض ملفات webm بتبلّغ duration = Infinity */
    if(!isFinite(a.el.duration)){
     a.el.currentTime=1e7;
     a.el.addEventListener('timeupdate',function once(){a.el.removeEventListener('timeupdate',once);a.el.currentTime=0;finish();});
    }else finish();
   },{once:true});
   a.el.addEventListener('error',function(){toastMsg(A('الملف مش مدعوم في المتصفح','This format is not supported'),'err');resolve();},{once:true});
   setTimeout(finish,9000);
  });
 }
 function computeWave(a){
  return new Promise(function(resolve){
   if(a.kind!=='video'&&a.kind!=='audio'){resolve();return;}
   if(a.file.size>90*1024*1024){resolve();return;}
   var actx=ensureAudio();
   if(!actx){resolve();return;}
   a.file.arrayBuffer().then(function(buf){
    return actx.decodeAudioData(buf.slice(0));
   }).then(function(ab){
    var ch=ab.getChannelData(0),n=ch.length;
    var buckets=clamp(Math.round(ab.duration*90),120,7000);
    var step=Math.max(1,Math.floor(n/buckets));
    var peaks=new Float32Array(buckets),max=0;
    for(var b=0;b<buckets;b++){
     var s=b*step,e=Math.min(n,s+step),pk=0;
     for(var j=s;j<e;j+=Math.max(1,Math.floor(step/40))){var v=ch[j]<0?-ch[j]:ch[j];if(v>pk)pk=v;}
     peaks[b]=pk;if(pk>max)max=pk;
    }
    if(max>0)for(var k=0;k<buckets;k++)peaks[k]=peaks[k]/max;
    a.peaks=peaks;a.peakDur=ab.duration;
    resolve();
   }).catch(function(){resolve();});
  });
 }

 /* ---------- رسم التايم لاين ---------- */
 function renderAll(){
  var total=totalDur(),st=starts();
  var minW=tl.clientWidth-22;
  var w=Math.max(minW,total*ST.pps+60);
  inner.style.width=w+'px';
  zoomLbl.textContent=Math.round(ST.pps)+' px/s';
  totEl.textContent='/ '+fmt(total);
  /* المسطرة */
  var step=ST.pps>=70?1:ST.pps>=36?2:ST.pps>=16?5:10;
  var rh='';
  for(var t=0;t<=total+step;t+=step){
   rh+='<div class="vde-tick" style="left:'+(t*ST.pps)+'px">'+Math.floor(t/60)+':'+('0'+Math.floor(t%60)).slice(-2)+'</div>';
  }
  ruler.innerHTML=rh;
  /* المقاطع */
  var ch='';
  for(var i=0;i<ST.clips.length;i++){
   var c=ST.clips[i],a=byId(c.assetId),left=st[i]*ST.pps,wd=Math.max(14,cDur(c)*ST.pps);
   ch+='<div class="vde-clip'+(ST.sel===c.id&&ST.selType==='clip'?' sel':'')+'" data-i="'+i+'" style="left:'+left+'px;width:'+wd+'px;'+(a.kind==='audio'?'background:linear-gradient(180deg,#12886f,#0e6f5b)':'')+'">'
     +'<canvas></canvas><span class="vde-lbl">'+escFn(a.name)+'</span>'
     +'<div class="vde-h l" data-side="l"></div><div class="vde-h r" data-side="r"></div></div>';
  }
  trk.innerHTML=ch;
  /* النصوص */
  var th='';
  for(var j=0;j<ST.texts.length;j++){
   var x=ST.texts[j],l2=x.start*ST.pps,w2=Math.max(18,(x.end-x.start)*ST.pps);
   th+='<div class="vde-txt'+(ST.sel===x.id&&ST.selType==='text'?' sel':'')+'" data-j="'+j+'" style="left:'+l2+'px;width:'+w2+'px">'
     +'<span style="pointer-events:none;overflow:hidden;text-overflow:ellipsis">'+escFn(x.text||A('نص','Text'))+'</span>'
     +'<div class="vde-h r" data-side="r"></div></div>';
  }
  ttrk.innerHTML=th;
  drawWaves();syncSide();updatePh();
 }
 function drawWaves(){
  var cs=trk.querySelectorAll('.vde-clip');
  for(var i=0;i<cs.length;i++){
   var n=+cs[i].getAttribute('data-i'),c=ST.clips[n],a=byId(c.assetId);
   if(!a)continue;
   var cv=cs[i].querySelector('canvas');if(!cv)continue;
   var w=cv.clientWidth||cs[i].clientWidth,h=cv.clientHeight||60;
   if(!w||!h)continue;
   var dpr=Math.min(2,window.devicePixelRatio||1);
   cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
   var cx=cv.getContext('2d');
   cx.setTransform(dpr,0,0,dpr,0,0);
   cx.clearRect(0,0,w,h);
   if(!a.peaks||!a.peakDur){continue;}
   var mid=h/2;
   cx.fillStyle='rgba(255,255,255,.62)';
   var bars=Math.max(6,Math.floor(w/3));
   for(var b=0;b<bars;b++){
    var tt=c.in+(b/bars)*(c.out-c.in);
    var idx=Math.floor(tt/a.peakDur*a.peaks.length);
    if(idx<0||idx>=a.peaks.length)continue;
    var pk=a.peaks[idx]*(h*0.42);
    if(pk<0.6)pk=0.6;
    cx.fillRect(b*3,mid-pk,1.7,pk*2);
   }
  }
 }
 function updatePh(){
  var total=totalDur();
  ph.style.left=(ST.playhead*ST.pps)+'px';
  ph.style.height=(inner.clientHeight)+'px';
  curEl.textContent=fmt(ST.playhead);
  updateOverlay();
  var i=clipAt(ST.playhead);
  if(ST.exporting&&total>0){var p=clamp(ST.playhead/total,0,1);pf.style.width=(p*100)+'%';pc.textContent=Math.round(p*100)+'%';}
 }
 function clipAt(t){
  var st=starts();
  for(var i=0;i<ST.clips.length;i++){if(t>=st[i]-0.001&&t<st[i]+cDur(ST.clips[i]))return i;}
  return ST.clips.length?ST.clips.length-1:-1;
 }
 function updateOverlay(){
  var h=prev.clientHeight||220,html='';
  for(var i=0;i<ST.texts.length;i++){
   var x=ST.texts[i];
   if(ST.playhead<x.start||ST.playhead>x.end)continue;
   var fs=Math.max(6,x.size*h);
   html+='<div class="vde-o" style="left:'+(x.x*100)+'%;top:'+(x.y*100)+'%;font-size:'+fs+'px;color:'+x.color+'">'+escFn(x.text)+'</div>';
  }
  ov.innerHTML=html;
 }

 /* ---------- التشغيل ---------- */
 function elOf(i){var c=ST.clips[i];if(!c)return null;var a=byId(c.assetId);return a?a.el:null;}
 function activate(i,seek){
  if(i<0){pauseAll();return;}
  var c=ST.clips[i];if(!c)return;
  var a=byId(c.assetId);if(!a)return;
  if(ST.active!==i){
   pauseAll();
   ST.active=i;
   prev.appendChild(a.el);
   noPrev.style.display='none';
   a.el.playbackRate=c.speed;
   wire(a);
   if(a.gain)a.gain.gain.value=clamp(c.vol/100,0,2);
   seek=true;
  }
  if(seek){
   var local=(ST.playhead-starts()[i]);
   var src=c.in+clamp(local,0,cDur(c))*c.speed;
   try{a.el.currentTime=clamp(src,c.in,c.out-0.02);}catch(e){}
  }
 }
 function pauseAll(){
  for(var i=0;i<ST.assets.length;i++){try{ST.assets[i].el.pause();}catch(e){}}
 }
 function play(){
  if(!ST.clips.length)return;
  ensureAudio();
  if(ST.actx&&ST.actx.state==='suspended')ST.actx.resume();
  if(ST.playhead>=totalDur()-0.05)ST.playhead=0;
  ST.playing=true;
  playBtn.innerHTML=ic('pause')+'<span>'+A('إيقاف','Pause')+'</span>';
  var i=clipAt(ST.playhead);
  activate(i,true);
  var el=elOf(i);
  if(el)el.play().catch(function(){});
  if(!ST.raf)ST.raf=requestAnimationFrame(tick);
 }
 function pause(){
  ST.playing=false;
  playBtn.innerHTML=ic('play')+'<span>'+A('تشغيل','Play')+'</span>';
  pauseAll();
  if(ST.raf){cancelAnimationFrame(ST.raf);ST.raf=0;}
 }
 function tick(){
  ST.raf=0;
  if(!ST.playing)return;
  var st=starts(),i=ST.active;
  if(i<0||i>=ST.clips.length){pause();return;}
  var c=ST.clips[i],a=byId(c.assetId),el=a.el;
  var src=el.currentTime;
  if(src>=c.out-0.03||el.ended){
   if(i>=ST.clips.length-1){ST.playhead=totalDur();updatePh();finishPlay();return;}
   ST.playhead=st[i+1]+0.001;
   activate(i+1,true);
   elOf(i+1)&&elOf(i+1).play().catch(function(){});
  }else{
   ST.playhead=st[i]+(src-c.in)/c.speed;
  }
  updatePh();
  if(ST.exporting)drawFrame();
  ST.raf=requestAnimationFrame(tick);
 }
 function finishPlay(){
  var wasExport=ST.exporting;
  pause();
  ST.playhead=totalDur();
  updatePh();
  if(wasExport)endExport();
 }
 function setPlayhead(t,seek){
  var total=totalDur();
  ST.playhead=clamp(t,0,total);
  var i=clipAt(ST.playhead);
  if(i>=0){activate(i,seek!==false);var el=elOf(i);if(el&&ST.playing)el.play().catch(function(){});}
  updatePh();
 }

 /* ---------- تحرير ---------- */
 function selClip(){for(var i=0;i<ST.clips.length;i++)if(ST.clips[i].id===ST.sel)return ST.clips[i];return null;}
 function selText(){for(var i=0;i<ST.texts.length;i++)if(ST.texts[i].id===ST.sel)return ST.texts[i];return null;}
 function syncSide(){
  var isText=ST.selType==='text'&&!!selText();
  textProps.style.display=isText?'flex':'none';
  clipProps.style.display=isText?'none':'flex';
  if(isText){
   var x=selText();
   txtIn.value=x.text||'';
   txtSize.value=Math.round(x.size*100);
   txtColor.value=x.color||'#ffffff';
   txtPos.value=String(x.y);
  }else{
   var c=selClip()||ST.clips[0];
   if(c){speedSel.value=String(c.speed);volRng.value=String(c.vol);volVal.textContent=c.vol+'%';}
  }
 }
 function markSel(){
  var cs=trk.querySelectorAll('.vde-clip');
  for(var i=0;i<cs.length;i++){var c=ST.clips[+cs[i].getAttribute('data-i')];cs[i].classList.toggle('sel',!!c&&c.id===ST.sel&&ST.selType==='clip');}
  var ts=ttrk.querySelectorAll('.vde-txt');
  for(var j=0;j<ts.length;j++){var x=ST.texts[+ts[j].getAttribute('data-j')];ts[j].classList.toggle('sel',!!x&&x.id===ST.sel&&ST.selType==='text');}
 }
 function splitAt(){
  var i=clipAt(ST.playhead);if(i<0)return;
  var c=ST.clips[i],st=starts(),local=ST.playhead-st[i];
  var src=c.in+local*c.speed;
  if(src-c.in<MINCLIP*c.speed||c.out-src<MINCLIP*c.speed){toastMsg(A('المؤشر قريب جدًا من حافة المقطع','Playhead is too close to the clip edge'),'err');return;}
  var c2={id:uid(),assetId:c.assetId,in:src,out:c.out,speed:c.speed,vol:c.vol};
  c.out=src;
  ST.clips.splice(i+1,0,c2);
  renderAll();
 }
 function delSel(){
  if(ST.selType==='text'){
   var k=-1;for(var i=0;i<ST.texts.length;i++)if(ST.texts[i].id===ST.sel)k=i;
   if(k>=0){ST.texts.splice(k,1);ST.sel=null;ST.selType=null;renderAll();}
   return;
  }
  if(ST.clips.length<=1){toastMsg(A('لازم يفضل مقطع واحد على الأقل','At least one clip must stay'),'err');return;}
  var n=-1;for(var j=0;j<ST.clips.length;j++)if(ST.clips[j].id===ST.sel)n=j;
  if(n<0)return;
  ST.clips.splice(n,1);ST.sel=null;ST.selType=null;ST.active=-1;
  pause();
  renderAll();setPlayhead(Math.min(ST.playhead,totalDur()),true);
 }
 function addText(){
  var total=totalDur()||4;
  var s=Math.min(ST.playhead,Math.max(0,total-0.4));
  var x={id:uid(),text:A('نص جديد','New text'),start:s,end:Math.min(total,s+3),x:0.5,y:0.84,size:0.08,color:'#ffffff'};
  ST.texts.push(x);
  ST.sel=x.id;ST.selType='text';
  renderAll();syncSide();
  setTimeout(function(){try{txtIn.focus();txtIn.select();}catch(e){}} ,30);
 }

 /* ---------- سحب ---------- */
 function drag(ev,onMove,onUp){
  ev.preventDefault();
  var id=ev.pointerId;
  function mv(e){onMove(e);}
  function up(e){
   document.removeEventListener('pointermove',mv);
   document.removeEventListener('pointerup',up);
   document.removeEventListener('pointercancel',up);
   onUp&&onUp(e);
  }
  document.addEventListener('pointermove',mv);
  document.addEventListener('pointerup',up);
  document.addEventListener('pointercancel',up);
 }
 function startTrim(ev,c,side){
  var x0=ev.clientX,in0=c.in,out0=c.out,st=starts(),i=ST.clips.indexOf(c);
  var a=byId(c.assetId),maxOut=a?a.dur:c.out;
  drag(ev,function(e){
   var dt=(e.clientX-x0)/ST.pps*c.speed;
   if(side==='l')c.in=clamp(in0+dt,0,out0-MINCLIP*c.speed);
   else c.out=clamp(out0+dt,in0+MINCLIP*c.speed,maxOut);
   var ce=trk.querySelector('.vde-clip[data-i="'+i+'"]');
   if(ce){ce.style.left=(st[i]*ST.pps)+'px';ce.style.width=Math.max(14,cDur(c)*ST.pps)+'px';}
   if(!ST._wt){ST._wt=requestAnimationFrame(function(){ST._wt=0;drawWaves();updatePh();});}
  },function(){renderAll();if(ST.playing)setPlayhead(ST.playhead,true);});
 }
 function startMove(ev,i,node){
  var x0=ev.clientX,moved=false;
  drag(ev,function(e){
   var dx=e.clientX-x0;
   if(Math.abs(dx)>3)moved=true;
   node.style.transform='translateX('+dx+'px)';
  },function(e){
   node.style.transform='';
   if(!moved){markSel();return;}
   var dx=e.clientX-x0,st=starts();
   var c=ST.clips[i],center=st[i]+dx/ST.pps+cDur(c)/2;
   var best=i,bestd=1e9;
   for(var j=0;j<ST.clips.length;j++){
    if(j===i)continue;
    var cj=st[j]+cDur(ST.clips[j])/2,d=Math.abs(cj-center);
    if(d<bestd){bestd=d;best=j;}
   }
   if(best!==i){ST.clips.splice(i,1);ST.clips.splice(best,0,c);}
   renderAll();
  });
 }
 function startTextDrag(ev,x,node,side){
  var x0=ev.clientX,s0=x.start,e0=x.end;
  drag(ev,function(e){
   var dt=(e.clientX-x0)/ST.pps;
   if(side==='r'){x.end=clamp(e0+dt,s0+0.2,totalDur());}
   else{var dur=e0-s0;x.start=clamp(s0+dt,0,Math.max(0,totalDur()-dur));x.end=x.start+dur;}
   node.style.left=(x.start*ST.pps)+'px';
   node.style.width=Math.max(18,(x.end-x.start)*ST.pps)+'px';
  },function(){renderAll();});
 }

 /* ---------- التصدير ---------- */
 function pickMime(){
  var c=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm;codecs=vp8','video/webm','video/mp4'];
  if(!window.MediaRecorder)return '';
  for(var i=0;i<c.length;i++){try{if(MediaRecorder.isTypeSupported(c[i]))return c[i];}catch(e){}}
  return '';
 }
 function drawFrame(){
  var cv=ST.ecv;if(!cv)return;
  var cx=ST.ecx,W=cv.width,H=cv.height;
  cx.fillStyle='#000';cx.fillRect(0,0,W,H);
  var i=ST.active;
  if(i>=0&&i<ST.clips.length){
   var c=ST.clips[i],a=byId(c.assetId);
   if(a&&a.w&&a.h&&a.el.readyState>=2){
    var s=Math.min(W/a.w,H/a.h),dw=a.w*s,dh=a.h*s;
    try{cx.drawImage(a.el,(W-dw)/2,(H-dh)/2,dw,dh);}catch(e){}
   }
  }
  for(var j=0;j<ST.texts.length;j++){
   var t=ST.texts[j];
   if(ST.playhead<t.start||ST.playhead>t.end||!t.text)continue;
   var size=Math.max(8,t.size*H);
   cx.save();
   cx.textAlign='center';cx.textBaseline='middle';
   cx.direction='rtl';
   cx.font='700 '+size+'px "IBM Plex Sans Arabic", "Segoe UI", sans-serif';
   var w=cx.measureText(t.text).width,max=W*0.92;
   if(w>max){cx.font='700 '+(size*max/w)+'px "IBM Plex Sans Arabic", "Segoe UI", sans-serif';}
   cx.fillStyle='rgba(0,0,0,.35)';
   var tw=Math.min(w,max),px=t.x*W,py=t.y*H;
   cx.fillRect(px-tw/2-8,py-size*0.75,tw+16,size*1.5);
   cx.fillStyle=t.color||'#fff';
   cx.fillText(t.text,px,py);
   cx.restore();
  }
 }
 function startExport(){
  if(!ST.clips.length||ST.exporting)return;
  if(!window.MediaRecorder||!pickMime()){toastMsg(A('المتصفح ده مش بيدعم التصدير','This browser cannot export video'),'err');return;}
  var vids=[];for(var i=0;i<ST.assets.length;i++)if(ST.assets[i].w&&ST.assets[i].h)vids.push(ST.assets[i]);
  var base=vids[0]||{w:1280,h:720};
  var W=base.w||1280,H=base.h||720;
  var long=Math.max(W,H);
  if(long>MAXEDGE){var k=MAXEDGE/long;W=Math.round(W*k);H=Math.round(H*k);}
  W-=W%2;H-=H%2;
  ST.ecv=document.createElement('canvas');ST.ecv.width=W;ST.ecv.height=H;
  ST.ecx=ST.ecv.getContext('2d');
  var stream=ST.ecv.captureStream(30);
  var actx=ensureAudio();
  ST.adest=null;
  if(actx){
   try{
    ST.adest=actx.createMediaStreamDestination();
    for(var j=0;j<ST.assets.length;j++){if(ST.assets[j].gain)ST.assets[j].gain.connect(ST.adest);}
    ST.adest.stream.getAudioTracks().forEach(function(tr){stream.addTrack(tr);});
   }catch(e){ST.adest=null;}
  }
  var chunks=[];
  try{ST.rec=new MediaRecorder(stream,{mimeType:pickMime(),videoBitsPerSecond:4000});}
  catch(e){toastMsg(A('مش قادر أبدأ التصدير','Could not start export'),'err');return;}
  ST.rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data);};
  ST.rec.onstop=function(){
   if(ST.adest){try{for(var k=0;k<ST.assets.length;k++){if(ST.assets[k].gain)try{ST.assets[k].gain.disconnect(ST.adest);}catch(e){}}}catch(e){}}
   try{stream.getTracks().forEach(function(tr){try{tr.stop();}catch(e){}});}catch(e){}
   ST.exporting=false;
   pw.style.display='none';
   expBtn.disabled=false;expBtn.style.opacity='1';
   if(ST.cancel||!chunks.length){toastMsg(A('اتلغى التصدير','Export cancelled'),'err');ST.cancel=false;return;}
   var blob=new Blob(chunks,{type:'video/webm'});
   showResult(blob);
  };
  ST.exporting=true;ST.cancel=false;ST.active=-1;
  pause();
  ST.playhead=0;
  pw.style.display='block';pf.style.width='0%';pc.textContent='0%';
  pt.textContent=A('بيتم التصدير… سيب الصفحة مفتوحة','Exporting… keep this tab open');
  expBtn.disabled=true;expBtn.style.opacity='.6';
  res.innerHTML='<div class="vde-row" style="margin-top:6px"><button class="btn btn-ghost" id="vdeCancel" type="button">'+ic('x')+'<span>'+A('إلغاء التصدير','Cancel export')+'</span></button></div>';
  var cb=res.querySelector('#vdeCancel');
  if(cb)cb.addEventListener('click',function(){ST.cancel=true;pause();try{ST.rec&&ST.rec.state!=='inactive'&&ST.rec.stop();}catch(e){}});
  ST.rec.start(250);
  activate(0,true);
  play();
 }
 function endExport(){
  try{if(ST.rec&&ST.rec.state!=='inactive')ST.rec.stop();}catch(e){}
 }
 function showResult(blob){
  var url=URL.createObjectURL(blob);
  res.innerHTML='<div class="vde-tag">'+ic('check')+'<span>'+A('تم التصدير','Exported')+' — '+(blob.size/1048576).toFixed(1)+' MB</span></div>'
   +'<video src="'+url+'" controls playsinline style="margin-top:10px"></video>'
   +'<div class="vde-rrow"><a class="btn btn-pri" download="adwati-video.webm" href="'+url+'">'+ic('download')+'<span>'+A('تحميل الفيديو','Download video')+'</span></a>'
   +'<button class="btn btn-ghost" type="button" id="vdeAgain">'+ic('play')+'<span>'+A('تصدير تاني','Export again')+'</span></button></div>';
  var ag=res.querySelector('#vdeAgain');
  if(ag)ag.addEventListener('click',function(){res.innerHTML='';});
  toastMsg(A('تم تصدير الفيديو','Video exported'),'ok');
 }

 /* ---------- ربط الأحداث ---------- */
 function toastMsg(m,ty){if(window.toast)toast(m,ty);}
 drop.addEventListener('click',function(){fin.click();});
 addBtn.addEventListener('click',function(){fin.click();});
 fin.addEventListener('change',function(){addFiles(fin.files);fin.value='';});
 ['dragenter','dragover'].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.style.borderColor='var(--pri)';});});
 ['dragleave','drop'].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.style.borderColor='';});});
 drop.addEventListener('drop',function(e){if(e.dataTransfer&&e.dataTransfer.files)addFiles(e.dataTransfer.files);});
 work.addEventListener('dragover',function(e){e.preventDefault();});
 work.addEventListener('drop',function(e){e.preventDefault();if(e.dataTransfer&&e.dataTransfer.files)addFiles(e.dataTransfer.files);});

 playBtn.addEventListener('click',function(){ST.playing?pause():play();});
 splitBtn.addEventListener('click',splitAt);
 delBtn.addEventListener('click',delSel);
 textBtn.addEventListener('click',addText);
 expBtn.addEventListener('click',startExport);
 $('vdeZi').addEventListener('click',function(){ST.pps=clamp(Math.round(ST.pps*1.35),12,320);renderAll();});
 $('vdeZo').addEventListener('click',function(){ST.pps=clamp(Math.round(ST.pps/1.35),12,320);renderAll();});
 speedSel.addEventListener('change',function(){
  var c=selClip();if(!c)return;
  c.speed=parseFloat(speedSel.value)||1;
  renderAll();if(ST.playing)setPlayhead(ST.playhead,true);
 });
 volRng.addEventListener('input',function(){
  var c=selClip();if(!c)return;
  c.vol=+volRng.value;volVal.textContent=c.vol+'%';
  var a=byId(c.assetId);
  if(a&&a.gain)a.gain.gain.value=clamp(c.vol/100,0,2);
 });
 txtIn.addEventListener('input',function(){
  var x=selText();if(!x)return;
  x.text=txtIn.value.slice(0,MAXTEXT);renderAll();
 });
 txtSize.addEventListener('input',function(){
  var x=selText();if(!x)return;x.size=Math.max(0.03,+txtSize.value/100);renderAll();
 });
 txtColor.addEventListener('input',function(){
  var x=selText();if(!x)return;x.color=txtColor.value;renderAll();
 });
 txtPos.addEventListener('change',function(){
  var x=selText();if(!x)return;x.y=parseFloat(txtPos.value)||0.84;renderAll();
 });
 tl.addEventListener('pointerdown',function(e){
  if(e.target.closest('.vde-clip')||e.target.closest('.vde-txt')||e.target.closest('.vde-zoom'))return;
  var r=inner.getBoundingClientRect();
  var t=clamp((e.clientX-r.left)/ST.pps,0,totalDur());
  pause();setPlayhead(t,true);
 });
 trk.addEventListener('pointerdown',function(e){
  var cl=e.target.closest('.vde-clip');if(!cl)return;
  var i=+cl.getAttribute('data-i'),c=ST.clips[i];if(!c)return;
  ST.sel=c.id;ST.selType='clip';markSel();syncSide();
  var h=e.target.closest('.vde-h');
  if(h){startTrim(e,c,h.getAttribute('data-side'));return;}
  /* الضغط على المقطع بيحرّك مؤشر التشغيل كمان، زي أي محرر فيديو */
  var r=inner.getBoundingClientRect();
  pause();setPlayhead(clamp((e.clientX-r.left)/ST.pps,0,totalDur()),true);
  startMove(e,i,cl);
 });
 ttrk.addEventListener('pointerdown',function(e){
  var t=e.target.closest('.vde-txt');if(!t)return;
  var j=+t.getAttribute('data-j'),x=ST.texts[j];if(!x)return;
  ST.sel=x.id;ST.selType='text';markSel();syncSide();
  var h=e.target.closest('.vde-h');
  startTextDrag(e,x,t,h?'r':'move');
 });
 document.addEventListener('keydown',function(e){
  if(!document.body.contains(root))return;
  var tg=e.target&&e.target.tagName;
  if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;
  if(e.code==='Space'){e.preventDefault();ST.playing?pause():play();}
  else if(e.key==='Delete'||e.key==='Backspace'){if(ST.sel){e.preventDefault();delSel();}}
 });
 window.addEventListener('resize',function(){if(document.body.contains(root))renderAll();});
 /* لو المستخدم ساب الصفحة: نوقف كل حاجة */
 var guard=setInterval(function(){
  if(!document.body.contains(root)){
   pause();
   try{if(ST.rec&&ST.rec.state!=='inactive'){ST.cancel=true;ST.rec.stop();}}catch(e){}
   clearInterval(guard);
  }
 },1500);
 renderAll();
}
window.ADW_EDITOR={mount:mount,version:'1.0'};
})();
