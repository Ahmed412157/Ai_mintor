import { ExamState } from './state.js';
import { submitExamViaAJAX } from './AJAX.js';
import { startProctoring, detectLoop, setExamUICallbacks } from './camera.js';
import { loadExamData, displayQuestions } from './data-loader.js';
import { initChatUI, triggerVisualWarning, updateProgressBar, toggleModal, renderSuccessState, enableChatbot, disableChatbot } from './ui.js';
import { initSecurityListeners } from './security.js';

let currentQuestionIndex = 0;
let examQuestions        = [];
let previewStream        = null;
let obFaceMesh           = null;
let obFaceState          = 'none';
let obCountdownTimer     = null;

const answeredQuestions = new Set();
const lockedQuestions   = new Set();
const violationLog      = [];
const scoreTimeline     = [];

// ── تحميل الصفحة ──────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
    initChatUI();          // يشغّل الزرار لكن مخبّيه
    await showSplash();    // Splash screen
    await initOnboarding();
});

// ══════════════════════════════════════════════════════════════════════════
// SPLASH SCREEN
// ══════════════════════════════════════════════════════════════════════════
function showSplash() {
    return new Promise(resolve => {
        const s = document.createElement('div');
        s.id = 'splash';
        s.style.cssText = 'position:fixed;inset:0;background:#080e0a;display:flex;align-items:center;justify-content:center;z-index:99999;font-family:Cairo,monospace;';
        s.innerHTML = `
            <div style="text-align:center;max-width:380px;width:90%;">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="1.5" style="margin-bottom:16px;filter:drop-shadow(0 0 16px rgba(16,185,129,0.5))">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/>
                    <circle cx="12" cy="12" r="3" fill="#10b981" fill-opacity="0.3"/>
                    <circle cx="12" cy="12" r="1.5" fill="#10b981"/>
                </svg>
                <div style="font-size:26px;font-weight:900;letter-spacing:4px;background:linear-gradient(135deg,#34d399,#fbbf24);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;margin-bottom:6px;">AI MONITOR</div>
                <div style="font-size:12px;color:#4b7c68;margin-bottom:24px;">نظام المراقبة الذكي</div>
                <div id="sp-checks" style="text-align:right;display:flex;flex-direction:column;gap:8px;margin-bottom:18px;"></div>
                <div style="height:3px;background:rgba(255,255,255,0.06);border-radius:2px;overflow:hidden;">
                    <div id="sp-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#10b981,#34d399);border-radius:2px;transition:width 0.4s;"></div>
                </div>
            </div>`;
        document.body.appendChild(s);

        const checks = [
            'جاري فحص الاتصال المشفر...',
            'جاري تهيئة بيئة المتصفح الآمنة...',
            'جاري التحقق من الأجهزة المتصلة...',
            'جاري استدعاء مصفوفة الذكاء الاصطناعي...',
            'النظام جاهز ✓',
        ];

        const cnt = document.getElementById('sp-checks');
        const bar = document.getElementById('sp-bar');
        checks.forEach(() => {
            const el = document.createElement('div');
            el.style.cssText = 'font-size:11px;font-family:Courier New,monospace;color:#4b7c68;display:flex;align-items:center;gap:8px;opacity:0;transition:opacity 0.3s;';
            el.innerHTML = '<span style="color:#4b7c68;">[ ]</span><span></span><span style="margin-right:auto;"></span>';
            cnt.appendChild(el);
        });

        const els = cnt.querySelectorAll('div');
        let i = 0;
        function next() {
            if (i >= checks.length) {
                setTimeout(() => {
                    s.style.transition = 'opacity 0.5s';
                    s.style.opacity = '0';
                    setTimeout(() => { s.remove(); resolve(); }, 500);
                }, 300);
                return;
            }
            const el = els[i];
            el.style.opacity = '1';
            el.children[1].textContent = checks[i];
            setTimeout(() => {
                el.children[0].textContent = '[OK]';
                el.children[0].style.color = '#10b981';
                el.children[2].textContent = '✓';
                el.children[2].style.color = '#10b981';
                bar.style.width = ((i+1)/checks.length*100)+'%';
                i++;
                setTimeout(next, 180);
            }, 500 + Math.random()*300);
        }
        next();
    });
}

// ══════════════════════════════════════════════════════════════════════════
// VOICE
// ══════════════════════════════════════════════════════════════════════════
function speak(text, lang='ar-SA') {
    if (!window.speechSynthesis) return;
    try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang=lang; u.volume=0.7; u.rate=0.95;
        window.speechSynthesis.speak(u);
    } catch(e) {}
}

// ══════════════════════════════════════════════════════════════════════════
// ONBOARDING
// ══════════════════════════════════════════════════════════════════════════
async function initOnboarding() {
    const dateEl = document.getElementById('ob-date');
    if (dateEl) dateEl.textContent = new Date().toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'});

    try {
        examQuestions = await loadExamData();
        const el = document.getElementById('ob-question-count');
        if (el) el.textContent = examQuestions.length + ' سؤال';
    } catch(e) {}

    setTimeout(() => speak('مرحباً. يرجى الجلوس بشكل مستقيم أمام الكاميرا والتأكد من الإضاءة الكافية.'), 800);

    await startObPreview();
    setupObFooter();
    injectHUD();
}

async function startObPreview() {
    const video = document.getElementById('ob-preview');
    if (!video) return;
    try {
        previewStream = await navigator.mediaDevices.getUserMedia({
            video:{width:{ideal:320},height:{ideal:240},facingMode:'user'}, audio:false
        });
        video.srcObject = previewStream;
        video.onloadedmetadata = async () => {
            await video.play();
            _setObCam('ok','الكاميرا تعمل ✓');
            _startObFace(video);
        };
    } catch(err) {
        _setObCam('fail','تعذّر الوصول للكاميرا');
        _obFaceUI('none');
    }
}

async function _startObFace(video) {
    try {
        obFaceMesh = new FaceMesh({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`});
        obFaceMesh.setOptions({maxNumFaces:2,refineLandmarks:false,minDetectionConfidence:0.6,minTrackingConfidence:0.5});
        obFaceMesh.onResults(r=>{
            const n = r.multiFaceLandmarks?.length||0;
            const ns = n===0?'none':n===1?'ok':'multi';
            if(ns!==obFaceState){obFaceState=ns;_obFaceUI(ns);_syncCheck();}
            const hf=document.getElementById('hud-face');
            if(hf)hf.innerHTML=`FACE: <span style="color:${n===1?'#10b981':n===0?'#ef4444':'#f59e0b'}">${n===1?'DETECTED':n===0?'NOT FOUND':'MULTIPLE'}</span>`;
        });
        async function loop(){if(!previewStream||!obFaceMesh)return;try{await obFaceMesh.send({image:video});}catch(e){}setTimeout(loop,250);}
        loop();
    } catch(err) {_obFaceUI('ok');_syncCheck();}
}

function _setObCam(type,text){
    const el=document.getElementById('ob-cam-status'),tx=document.getElementById('ob-cam-text');
    if(el)el.className=`ob-cam-status ${type}`;if(tx)tx.textContent=text;
}

function _obFaceUI(state){
    const box=document.getElementById('ob-camera-box'),ring=document.getElementById('ob-face-ring');
    const fs=document.getElementById('ob-face-status'),fi=document.getElementById('ob-face-icon'),fm=document.getElementById('ob-face-msg');
    const mw=document.getElementById('ob-multi-warn');
    if(box)box.className='ob-camera-box';if(ring)ring.className='ob-face-ring';
    if(state==='ok'){
        box?.classList.add('cam-ok');ring?.classList.add('ring-ok');
        if(fs)fs.className='ob-face-status ok';if(fi)fi.textContent='✅';if(fm)fm.textContent='وجه واحد مكتشف — يمكنك المتابعة';
        _setObCam('ok','كاميرا تعمل ✓');mw?.classList.add('hidden');
    } else if(state==='multi'){
        box?.classList.add('cam-multi');ring?.classList.add('ring-multi');
        if(fs)fs.className='ob-face-status multi';if(fi)fi.textContent='⚠️';if(fm)fm.textContent='أكثر من شخص — يجب وجه واحد فقط';
        _setObCam('multi','تحذير: أكثر من شخص');mw?.classList.remove('hidden');
    } else {
        ring?.classList.add('ring-none');
        if(fs)fs.className='ob-face-status none';if(fi)fi.textContent='❌';if(fm)fm.textContent='لا يوجد وجه — ضع وجهك أمام الكاميرا';
        _setObCam('checking','في انتظار الكشف...');mw?.classList.add('hidden');
    }
}

function _syncCheck(){
    const c=document.getElementById('ob-agree-check'),l=c?.closest('.ob-checkbox-label');
    if(!c)return;
    if(obFaceState==='ok'){c.disabled=false;if(l)l.style.opacity='1';}
    else{c.checked=false;c.disabled=true;if(l)l.style.opacity='0.4';_resetBtn();}
}

function _resetBtn(){
    const b=document.getElementById('ob-start-btn'),t=document.getElementById('ob-btn-text'),cd=document.getElementById('ob-btn-cd');
    if(b)b.disabled=true;if(t)t.textContent='في انتظار الكشف عن وجهك...';if(cd)cd.classList.add('hidden');
    if(obCountdownTimer){clearInterval(obCountdownTimer);obCountdownTimer=null;}
}

function setupObFooter(){
    const check=document.getElementById('ob-agree-check'),btn=document.getElementById('ob-start-btn');
    const text=document.getElementById('ob-btn-text'),cdBadge=document.getElementById('ob-btn-cd'),cdNum=document.getElementById('ob-cd-num');
    if(!check||!btn)return;
    check.addEventListener('change',()=>{
        if(!check.checked||obFaceState!=='ok'){_resetBtn();return;}
        let s=5;cdNum.textContent=s;text.textContent='انتظر...';cdBadge.classList.remove('hidden');btn.disabled=true;
        obCountdownTimer=setInterval(()=>{
            if(obFaceState!=='ok'){check.checked=false;_resetBtn();return;}
            s--;cdNum.textContent=s;
            if(s<=0){clearInterval(obCountdownTimer);obCountdownTimer=null;cdBadge.classList.add('hidden');text.textContent='لقد فهمت — ابدأ الامتحان ✓';btn.disabled=false;}
        },1000);
    });
    btn.onclick=async()=>{
        if(obFaceState!=='ok')return;
        try{
            // إيقاف FaceMesh الـ onboarding وكاميرا المعاينة
            if(previewStream){previewStream.getTracks().forEach(t=>t.stop());previewStream=null;}
            if(obFaceMesh){obFaceMesh.onResults(()=>{});obFaceMesh=null;}

            await document.documentElement.requestFullscreen();
            document.getElementById('onboarding-overlay')?.classList.add('hidden');

            const ab=document.getElementById('about-nav-btn');
            if(ab){ab.style.pointerEvents='none';ab.style.opacity='0.3';}

            speak('تم تفعيل نظام المراقبة. الامتحان بدأ الآن.');
            await startExamSystems();
        } catch(err){console.error(err);alert('حدث خطأ. تأكد من صلاحيات الكاميرا.');}
    };
}

// ══════════════════════════════════════════════════════════════════════════
// HUD داخل الكاميرا
// ══════════════════════════════════════════════════════════════════════════
function injectHUD(){
    const cam=document.querySelector('.camera-container');
    if(!cam||document.getElementById('hud-overlay'))return;
    const hud=document.createElement('div');
    hud.id='hud-overlay';
    hud.innerHTML=`
        <div class="hud-top-left">
            <div>SYS: <span style="color:#34d399;">ACTIVE</span></div>
            <div>AI: <span style="color:#34d399;">ONLINE</span></div>
            <div id="hud-face">FACE: <span style="color:#f59e0b;">SCANNING...</span></div>
        </div>
        <div class="hud-bottom-right">
            <div style="animation:hudBlink 1.5s step-end infinite;">● LIVE</div>
            <div id="hud-time" style="font-size:9px;color:rgba(16,185,129,0.5);"></div>
        </div>`;
    cam.appendChild(hud);

    const bar=document.createElement('div');
    bar.id='cam-hud-bar';
    bar.innerHTML=`<span id="hud-s">SCORE:0</span><span>|</span><span id="hud-w">WARN:0/5</span><span>|</span><span id="hud-st" style="color:#10b981;">SECURE</span>`;
    cam.appendChild(bar);

    setInterval(()=>{const el=document.getElementById('hud-time');if(el)el.textContent=new Date().toLocaleTimeString('en-GB');},1000);
}

// ══════════════════════════════════════════════════════════════════════════
// EXAM START — الكاميرا والأسئلة بشكل صحيح بدون تعارض
// ══════════════════════════════════════════════════════════════════════════
async function startExamSystems(){
    initSecurityListeners();

    const videoEl=document.getElementById('webcam');
    const canvasEl=document.getElementById('ai-canvas');

    if(typeof setExamUICallbacks==='function') setExamUICallbacks(()=>{},()=>{});

    // ✅ FIX: نشغّل الكاميرا (FaceMesh) أولاً
    // ثم نحمّل الأسئلة بالتوازي مع تحميل COCO-SSD
    // بدون await على COCO-SSD عشان ما يبلوكش الـ UI
    let model = null;

    if(videoEl && canvasEl){
        try {
            // FaceMesh أولاً — خفيف وسريع
            await startProctoring(videoEl);

            // COCO-SSD في الخلفية — بدون await عشان ما يوقفش الكاميرا
            cocoSsd.load().then(m => {
                model = m;
                detectLoopSmart(videoEl, canvasEl, m);
            }).catch(e => console.warn('COCO-SSD load error:', e));

            startMonitorPanel();
            startScoreTimeline();
        } catch(err){ console.error('Camera error:', err); }
    }

    // تحميل الأسئلة — مستقل عن الكاميرا
    try {
        if(!examQuestions.length) examQuestions = await loadExamData();
        buildAnswerTracker();
        displayQuestions(examQuestions, currentQuestionIndex);
        restoreAnswer(currentQuestionIndex);
        updateAnswerTracker();
        setupNavigation();
        setupSubmitButton();
        startAIMonitoringLoop();
        startTimer();
        startBatteryMonitor();
        startConnectionMonitor();

        // ✅ إظهار الشات بعد بدء الامتحان
        enableChatbot();
    } catch(err){ console.error('Questions error:', err); alert('خطأ في تحميل الأسئلة'); }
}

// ── COCO-SSD الذكي ────────────────────────────────────────────────────────
async function detectLoopSmart(video, canvas, model){
    const ctx=canvas.getContext('2d');
    async function run(){
        if(ExamState.examProgress.isSubmitted)return;
        canvas.width=video.videoWidth||640;canvas.height=video.videoHeight||480;
        ctx.drawImage(video,0,0,canvas.width,canvas.height);
        try{
            const preds=await model.detect(canvas);
            preds.filter(p=>p.score>0.45).forEach(p=>{
                if(['cell phone','book','laptop'].includes(p.class)){
                    ctx.strokeStyle='red';ctx.lineWidth=4;ctx.strokeRect(...p.bbox);
                    ctx.fillStyle='red';ctx.font='bold 14px Arial';ctx.fillText(p.class,p.bbox[0],p.bbox[1]-6);
                    speak(`تحذير. رُصد ${p.class}`);
                    logViolation('object',`رُصد جسم ممنوع: ${p.class}`);
                }
            });
            const faceOk=ExamState.aiStatus.faceDetected||preds.some(p=>p.class==='person'&&p.score>0.45);
            if(!faceOk){if(!ExamState.aiStatus.lookAwayStart)ExamState.aiStatus.lookAwayStart=Date.now();}
            else ExamState.aiStatus.lookAwayStart=null;
        } catch(e){}
    }
    async function loop(){
        if(ExamState.examProgress.isSubmitted)return;
        await run();
        setTimeout(loop, ExamState.aiStatus.faceDetected?2000:400);
    }
    loop();
}

// ── Score Timeline ────────────────────────────────────────────────────────
function startScoreTimeline(){
    let elapsed=0;
    setInterval(()=>{
        if(ExamState.examProgress.isSubmitted)return;
        elapsed+=30;
        scoreTimeline.push({t:elapsed,s:Math.round(ExamState.aiStatus.cheatingScore||0)});
    },30000);
}

// ── Monitor Panel ─────────────────────────────────────────────────────────
function startMonitorPanel(){
    const dotsEl=document.getElementById('warn-dots');
    if(dotsEl){
        for(let i=0;i<5;i++){
            const d=document.createElement('div');
            d.style.cssText='width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,0.10);border:1px solid rgba(255,255,255,0.15);transition:all 0.3s;';
            d.dataset.idx=i;dotsEl.appendChild(d);
        }
    }
    setInterval(()=>{
        if(ExamState.examProgress.isSubmitted)return;
        const sc=ExamState.aiStatus.cheatingScore||0,wn=ExamState.warningCount||0,s=ExamState.aiStatus;
        const fill=document.getElementById('score-bar-fill'),num=document.getElementById('score-bar-num');
        if(fill){fill.style.width=sc+'%';fill.style.background=sc>=80?'#ef4444':sc>=50?'#f59e0b':'#10b981';}
        if(num){num.style.color=sc>=80?'#ef4444':sc>=50?'#f59e0b':'#10b981';num.textContent=Math.round(sc)+'/100';}
        if(dotsEl)dotsEl.querySelectorAll('[data-idx]').forEach((d,i)=>{
            d.style.background=i<wn?'#ef4444':'rgba(255,255,255,0.10)';
            d.style.borderColor=i<wn?'#ef4444':'rgba(255,255,255,0.15)';
            d.style.boxShadow=i<wn?'0 0 6px rgba(239,68,68,0.5)':'none';
        });
        const si=(id,ok)=>{const el=document.getElementById(id);if(!el)return;el.className='si-tag'+(ok?'':' bad');const icons={'si-face':'👤','si-gaze':'👁','si-head':'🤔','si-talk':'🎤','si-eyes':'😑'};el.textContent=icons[id]+' '+(ok?'✅':'⚠️');};
        si('si-face',s.faceDetected&&!s.multipleFaces);si('si-gaze',s.isLookingAtScreen!==false);
        si('si-head',s.headPose==='Center');si('si-talk',!s.isTalking);si('si-eyes',!s.eyesClosed);
        const hs=document.getElementById('hud-s'),hw=document.getElementById('hud-w'),hst=document.getElementById('hud-st');
        if(hs)hs.textContent=`SCORE:${Math.round(sc)}`;if(hw)hw.textContent=`WARN:${wn}/5`;
        if(hst){hst.textContent=sc>=80?'CRITICAL':sc>=50?'WARNING':'SECURE';hst.style.color=sc>=80?'#ef4444':sc>=50?'#f59e0b':'#10b981';}
    },500);
}

// ── Violation log ─────────────────────────────────────────────────────────
export function logViolation(type,msg){violationLog.push({type,msg,time:new Date().toLocaleTimeString('ar-EG')});}
window.__logViolation=logViolation;

// ══════════════════════════════════════════════════════════════════════════
// RESULTS PAGE
// ══════════════════════════════════════════════════════════════════════════
function renderResults(results){
    disableChatbot();
    const container=document.querySelector('.questions');
    if(!container)return;
    const questions=window.allQuestions||examQuestions||[];
    const answers=ExamState.examProgress.answers||[];
    let correct=0,incorrect=0,unanswered=0;
    let r=results;
    if(!r||r.total===undefined){
        const details=questions.map((q,i)=>{
            const ua=answers[i]??null;
            if(ua===null){unanswered++;return{question:q.question||q.text,status:'unanswered',userAnswer:null,correctAnswer:q.answer};}
            if(ua===q.answer){correct++;return{question:q.question||q.text,status:'correct',userAnswer:ua,correctAnswer:q.answer};}
            incorrect++;return{question:q.question||q.text,status:'incorrect',userAnswer:ua,correctAnswer:q.answer};
        });
        r={correct,incorrect,unanswered,total:questions.length,score:questions.length?Math.round((correct/questions.length)*100):0,details};
    }
    const passed=r.score>=50;
    const detailRows=(r.details||[]).map((d,i)=>{
        const color=d.status==='correct'?'#10b981':d.status==='incorrect'?'#ef4444':'#6b7280';
        const icon=d.status==='correct'?'✅':d.status==='incorrect'?'❌':'⬜';
        return `<div style="border-right:3px solid ${color};padding:8px 12px;margin:4px 0;background:rgba(255,255,255,0.03);border-radius:6px;font-size:12px;">
            ${icon} <strong>س${i+1}:</strong> ${d.question}
            ${d.status==='incorrect'?`<br><span style="color:#ef4444;font-size:11px;">إجابتك: ${questions[i]?.options[d.userAnswer]||'—'} | الصواب: ${questions[i]?.options[d.correctAnswer]||'—'}</span>`:''}
            ${d.status==='unanswered'?`<br><span style="color:#6b7280;font-size:11px;">الإجابة الصحيحة: ${questions[i]?.options[d.correctAnswer]||'—'}</span>`:''}
        </div>`;
    }).join('');

    const vRows=violationLog.length
        ?violationLog.map((v,i)=>`<div style="display:flex;gap:8px;padding:6px 12px;background:rgba(239,68,68,0.05);border:1px solid rgba(239,68,68,0.12);border-radius:7px;margin-bottom:4px;font-size:11px;"><b style="color:#ef4444;min-width:18px;">${i+1}</b><span style="flex:1;color:#ecfdf5;">${v.msg}</span><span style="color:#6b7280;white-space:nowrap;">⏰${v.time}</span></div>`).join('')
        :'<p style="color:#6b7280;font-size:11px;">لا توجد مخالفات.</p>';

    // Timeline SVG
    const tlW=280,tlH=50;
    const tlSVG=scoreTimeline.length>1
        ?`<svg width="100%" viewBox="0 0 ${tlW} ${tlH}">
            <line x1="0" y1="${tlH}" x2="${tlW}" y2="${tlH}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
            <polyline points="${scoreTimeline.map((p,i)=>`${Math.round(i/(scoreTimeline.length-1)*tlW)},${tlH-Math.round(p.s/100*tlH)}`).join(' ')}" fill="none" stroke="#ef4444" stroke-width="2" stroke-linejoin="round"/>
           </svg>`
        :'<p style="color:#6b7280;font-size:10px;text-align:center;">البيانات تُجمع خلال الامتحان</p>';

    // Pie SVG
    const total=violationLog.length||1;
    const gv=violationLog.filter(v=>v.type?.includes('gaze')).length;
    const hv=violationLog.filter(v=>v.type?.includes('head')).length;
    const tv=violationLog.filter(v=>v.type?.includes('talk')).length;
    const ov=total-gv-hv-tv;
    const pieSVG=buildPie([{l:'نظرة',v:gv,c:'#ef4444'},{l:'رأس',v:hv,c:'#f59e0b'},{l:'كلام',v:tv,c:'#8b5cf6'},{l:'أخرى',v:ov,c:'#6b7280'}],total);

    container.innerHTML=`<div style="overflow-y:auto;height:100%;padding:0 2px 20px;">
        <div style="text-align:center;padding:14px 0 8px;">
            <div style="font-size:42px;margin-bottom:6px;">${passed?'🎉':'📋'}</div>
            <h2 style="font-size:19px;font-weight:900;color:${passed?'#10b981':'#f59e0b'};margin:0;">${passed?'تم التسليم بنجاح ✓':'تم التسليم'}</h2>
            <p style="font-size:11px;color:#6b7280;margin-top:2px;">${ExamState.studentInfo?.name||''}</p>
        </div>
        <div style="display:flex;gap:7px;margin:8px 0;flex-wrap:wrap;">
            <div style="flex:1;min-width:65px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.20);border-radius:9px;padding:9px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#10b981;">${r.correct}</div><div style="font-size:10px;color:#6b7280;margin-top:2px;">صحيح</div></div>
            <div style="flex:1;min-width:65px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.20);border-radius:9px;padding:9px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#ef4444;">${r.incorrect}</div><div style="font-size:10px;color:#6b7280;margin-top:2px;">خطأ</div></div>
            <div style="flex:1;min-width:65px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:9px;padding:9px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#6b7280;">${r.unanswered}</div><div style="font-size:10px;color:#6b7280;margin-top:2px;">بلا إجابة</div></div>
            <div style="flex:1;min-width:65px;background:${passed?'rgba(16,185,129,0.08)':'rgba(239,68,68,0.08)'};border:1px solid ${passed?'rgba(16,185,129,0.20)':'rgba(239,68,68,0.20)'};border-radius:9px;padding:9px;text-align:center;"><div style="font-size:22px;font-weight:900;color:${passed?'#10b981':'#ef4444'};">${r.score}%</div><div style="font-size:10px;color:#6b7280;margin-top:2px;">${passed?'ناجح':'راسب'}</div></div>
        </div>
        <div style="display:flex;gap:8px;margin:10px 0;flex-wrap:wrap;">
            <div style="flex:1;min-width:160px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:9px;padding:10px;">
                <div style="font-size:10px;font-weight:700;color:#6b7280;letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;">📈 مسار درجة الغش</div>
                ${tlSVG}
            </div>
            <div style="flex:1;min-width:130px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:9px;padding:10px;">
                <div style="font-size:10px;font-weight:700;color:#6b7280;letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;">🥧 توزيع المخالفات</div>
                <svg width="100%" viewBox="0 0 120 90">${pieSVG}</svg>
            </div>
        </div>
        <div style="font-size:10px;font-weight:700;color:#6b7280;letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;">📝 تفاصيل الإجابات</div>
        <div>${detailRows}</div>
        <div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.06);">
            <div style="font-size:10px;font-weight:700;color:#6b7280;letter-spacing:1px;text-transform:uppercase;margin-bottom:7px;">📊 تقرير المراقبة (${violationLog.length} مخالفة)</div>
            ${vRows}
        </div>
        <p style="text-align:center;color:#4b7c68;font-size:11px;margin-top:14px;">يمكنك الآن مغادرة الصفحة</p>
    </div>`;

    speak(`انتهى الامتحان. حصلت على ${r.score} بالمئة. ${passed?'مبروك، أنت ناجح.':'للأسف لم تنجح.'}`);
    const ab=document.getElementById('about-nav-btn');
    if(ab){ab.style.pointerEvents='auto';ab.style.opacity='1';}
}

function buildPie(data,total){
    if(!total)return'<text x="60" y="50" text-anchor="middle" font-size="10" fill="#6b7280">لا بيانات</text>';
    let paths='',legends='',angle=0,ly=14;
    const cx=42,cy=42,r=35;
    data.forEach(d=>{
        if(!d.v)return;
        const pct=d.v/total,sw=pct*2*Math.PI;
        const x1=cx+r*Math.sin(angle),y1=cy-r*Math.cos(angle);
        angle+=sw;
        const x2=cx+r*Math.sin(angle),y2=cy-r*Math.cos(angle);
        paths+=`<path d="M${cx},${cy}L${x1.toFixed(1)},${y1.toFixed(1)}A${r},${r} 0 ${sw>Math.PI?1:0},1 ${x2.toFixed(1)},${y2.toFixed(1)}Z" fill="${d.c}" opacity="0.85"/>`;
        legends+=`<rect x="88" y="${ly-5}" width="7" height="7" fill="${d.c}" rx="1"/><text x="98" y="${ly+1}" font-size="7" fill="#9ca3af">${d.l} ${Math.round(pct*100)}%</text>`;
        ly+=12;
    });
    return paths+legends;
}

window.__renderResultsPage = renderResults;

// ══════════════════════════════════════════════════════════════════════════
// Answers + Navigation
// ══════════════════════════════════════════════════════════════════════════
function saveAns(qi,ai){
    const s=JSON.parse(sessionStorage.getItem('examAnswers')||'{}');s[qi]=ai;sessionStorage.setItem('examAnswers',JSON.stringify(s));
    ExamState.examProgress.answers[qi]=ai;answeredQuestions.add(qi);
}
function restoreAnswer(idx){
    const s=ExamState.examProgress.answers[idx];
    if(s!==undefined&&s!==null)setTimeout(()=>{const r=document.querySelectorAll('input[name="exam-option"]');if(r[s])r[s].checked=true;},50);
}

function buildAnswerTracker(){
    const q=document.querySelector('.questions');if(!q||document.getElementById('ans-tracker'))return;
    const tr=document.createElement('div');tr.id='ans-tracker';tr.style.cssText='display:flex;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap;';
    const cnt=document.createElement('span');cnt.id='tracker-count';cnt.style.cssText='font-size:11px;color:#6b7280;white-space:nowrap;';tr.appendChild(cnt);
    const dots=document.createElement('div');dots.id='tracker-dots';dots.style.cssText='display:flex;gap:4px;flex-wrap:wrap;flex:1;';
    for(let i=0;i<examQuestions.length;i++){const d=document.createElement('div');d.dataset.idx=i;d.title=`سؤال ${i+1}`;d.style.cssText='width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,0.10);border:1px solid rgba(255,255,255,0.15);transition:all 0.25s;flex-shrink:0;';dots.appendChild(d);}
    tr.appendChild(dots);
    const qt=document.getElementById('question-text');if(qt)q.insertBefore(tr,qt);
    const s=document.createElement('style');s.textContent='#tracker-dots [data-idx].ans{background:#10b981!important;border-color:#10b981!important;}#tracker-dots [data-idx].cur{background:#f59e0b!important;border-color:#f59e0b!important;transform:scale(1.3);}#tracker-dots [data-idx].lk{background:#059669!important;border-color:#059669!important;opacity:0.7;}';
    document.head.appendChild(s);
}

function updateAnswerTracker(){
    const cnt=document.getElementById('tracker-count'),dots=document.getElementById('tracker-dots');
    if(!cnt||!dots)return;
    cnt.textContent=`${answeredQuestions.size}/${examQuestions.length}`;
    dots.querySelectorAll('[data-idx]').forEach(d=>{
        const i=parseInt(d.dataset.idx);d.className='';
        if(i===currentQuestionIndex)d.classList.add('cur');
        else if(lockedQuestions.has(i))d.classList.add('lk');
        else if(answeredQuestions.has(i))d.classList.add('ans');
    });
}

function setupNavigation(){
    const next=document.getElementById('next-btn'),prev=document.getElementById('prev-btn');if(!next||!prev)return;
    next.onclick=()=>{
        const sel=document.querySelector('input[name="exam-option"]:checked');
        if(sel){saveAns(currentQuestionIndex,parseInt(sel.value));lockedQuestions.add(currentQuestionIndex);}
        if(currentQuestionIndex<examQuestions.length-1){
            currentQuestionIndex++;displayQuestions(examQuestions,currentQuestionIndex);
            restoreAnswer(currentQuestionIndex);updateProgressBar(currentQuestionIndex+1,examQuestions.length);updateAnswerTracker();
            prev.disabled=lockedQuestions.has(currentQuestionIndex-1);prev.style.opacity=prev.disabled?'0.35':'1';
        } else triggerVisualWarning('هذا هو السؤال الأخير!');
    };
    prev.onclick=()=>{
        if(currentQuestionIndex>0){
            if(lockedQuestions.has(currentQuestionIndex-1)){triggerVisualWarning('لا يمكن الرجوع لسؤال تم تأكيده!');return;}
            currentQuestionIndex--;displayQuestions(examQuestions,currentQuestionIndex);
            restoreAnswer(currentQuestionIndex);updateProgressBar(currentQuestionIndex+1,examQuestions.length);updateAnswerTracker();
        }
    };
}

function setupSubmitButton(){
    const btn=document.getElementById('submit-btn');if(!btn)return;
    btn.onclick=()=>{
        if(!confirm('هل أنت متأكد من إنهاء الامتحان؟'))return;
        const sel=document.querySelector('input[name="exam-option"]:checked');
        if(sel)saveAns(currentQuestionIndex,parseInt(sel.value));
        sessionStorage.removeItem('examAnswers');
        renderResults();submitExamViaAJAX(false);
    };
}

function startAIMonitoringLoop(){
    setInterval(()=>{
        if(ExamState.examProgress.isSubmitted)return;
        const sc=ExamState.aiStatus.cheatingScore||0;
        const disc=document.getElementById('disconnect-display');if(disc)disc.textContent=ExamState.warningCount;
        if(sc>=100||ExamState.warningCount>=ExamState.maxWarnings){
            ExamState.examProgress.isSubmitted=true;
            speak('تحذير. تم اكتشاف مخالفات. سيتم إنهاء الامتحان.');
            submitExamViaAJAX(true);
        } else if(sc>=80) _banner('تحذير حرج: سيتم إلغاء الاختبار!','critical');
        else if(sc>50) _banner('تنبيه: يرجى التركيز في الشاشة.','warning');
    },1000);
}

function _banner(msg,type){
    const b=document.getElementById('cheat-warning');if(!b)return;
    b.innerText=msg;b.className=type==='critical'?'show critical':'show';
    setTimeout(()=>b.classList.remove('show','critical'),3000);
}

function startTimer(){
    const display=document.getElementById('timer-display');if(!display)return;
    ExamState.examProgress.timeLeft=1800;
    const iv=setInterval(()=>{
        if(ExamState.examProgress.isSubmitted){clearInterval(iv);return;}
        ExamState.examProgress.timeLeft--;
        const m=Math.floor(ExamState.examProgress.timeLeft/60).toString().padStart(2,'0');
        const s=(ExamState.examProgress.timeLeft%60).toString().padStart(2,'0');
        display.textContent=`${m}:${s}`;
        if(ExamState.examProgress.timeLeft<=300)display.style.color='#ef4444';
        else if(ExamState.examProgress.timeLeft<=600)display.style.color='#f59e0b';
        if(ExamState.examProgress.timeLeft===300){triggerVisualWarning('⚠️ تبقى 5 دقائق!');speak('تنبيه. تبقى خمس دقائق.');}
        if(ExamState.examProgress.timeLeft<=0){clearInterval(iv);_banner('⏰ انتهى الوقت!','critical');setTimeout(()=>{renderResults();submitExamViaAJAX(false);},2000);}
    },1000);
}

async function startBatteryMonitor(){
    const el=document.getElementById('battery-level');if(!el||!navigator.getBattery)return;
    try{const b=await navigator.getBattery();const u=()=>{el.textContent=Math.round(b.level*100)+'%';};u();b.addEventListener('levelchange',u);}catch(e){}
}

function startConnectionMonitor(){
    const el=document.getElementById('connection-status');if(!el)return;
    const u=()=>{el.textContent=navigator.onLine?'متصل':'منقطع';el.style.color=navigator.onLine?'#10b981':'#ef4444';};
    u();window.addEventListener('online',u);window.addEventListener('offline',u);
}