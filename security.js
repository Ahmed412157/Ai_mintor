import { ExamState } from './state.js';
import { triggerVisualWarning } from './ui.js';
import { submitExamViaAJAX } from './AJAX.js';

export function initSecurityListeners() {

    // 1. منع النسخ
    document.oncopy  = (e) => { e.preventDefault(); applySecurityViolation('محاولة نسخ المحتوى!'); };
    document.oncut   = (e) => e.preventDefault();
    document.onpaste = (e) => e.preventDefault();
    document.oncontextmenu = (e) => e.preventDefault();

    // 2. رصد مغادرة التاب
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && !ExamState.examProgress.isSubmitted)
            applySecurityViolation('تحذير: لقد غادرت نافذة الامتحان!');
    });

    // 3. منع المفاتيح المحظورة (شامل Mac + Windows)
    document.onkeydown = (e) => {
        if (ExamState.examProgress.isSubmitted) return;
        const key  = e.key.toLowerCase();
        const ctrl = e.ctrlKey || e.metaKey;

        if (key === 'printscreen')                                    { e.preventDefault(); applySecurityViolation('محاولة تصوير الشاشة ممنوعة!'); return; }
        if (e.shiftKey && ctrl && key === 's')                        { e.preventDefault(); applySecurityViolation('محاولة تصوير الشاشة ممنوعة!'); return; }
        if (e.metaKey && e.shiftKey && ['3','4','5'].includes(key))   { e.preventDefault(); applySecurityViolation('محاولة تصوير الشاشة ممنوعة!'); return; }
        if (key === 'f12')                                            { e.preventDefault(); applySecurityViolation('أدوات المطور ممنوعة!'); return; }
        if (ctrl && e.shiftKey && ['i','j','c'].includes(key))        { e.preventDefault(); applySecurityViolation('أدوات المطور ممنوعة!'); return; }
        if (ctrl && key === 'u')                                      { e.preventDefault(); return; }
        if (ctrl && ['c','v','a','s'].includes(key))                  { e.preventDefault(); applySecurityViolation(`اختصار ممنوع: ${e.key.toUpperCase()}`); }
    };

    // 4. Fullscreen
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && !ExamState.examProgress.isSubmitted)
            forceExitExam('تم إنهاء الامتحان لمحاولتك الخروج من وضع ملء الشاشة!');
    });

    // 5. Dual Monitor Detection
    checkDualMonitor();
    setInterval(() => { if (!ExamState.examProgress.isSubmitted) checkDualMonitor(); }, 10000);

    // 6. Virtual Camera Detection
    checkVirtualCamera();

    // 7. Brightness Monitor
    startBrightnessMonitor();
}

function checkDualMonitor() {
    if (window.screen?.isExtended === true) {
        applySecurityViolation('تم رصد شاشة خارجية! يرجى فصلها فوراً.');
        return;
    }
    if (window.screen.availWidth > window.screen.width * 1.5) {
        applySecurityViolation('تم رصد إعداد شاشات متعددة! استخدم شاشة واحدة فقط.');
    }
}

async function checkVirtualCamera() {
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const kws = ['virtual','obs','manycam','splitcam','droidcam','epoccam','iriun','xsplit','ndi','snap'];
        const v = devices.find(d => d.kind==='videoinput' && kws.some(k=>d.label.toLowerCase().includes(k)));
        if (v) applySecurityViolation(`تم رصد كاميرا وهمية (${v.label}) — يُمنع استخدامها!`);
    } catch(e) {}
}

let brightnessWarningShown = false;
function startBrightnessMonitor() {
    setTimeout(() => {
        setInterval(() => {
            if (ExamState.examProgress.isSubmitted) return;
            const canvas = document.getElementById('ai-canvas');
            if (!canvas || !canvas.width) return;
            try {
                const ctx = canvas.getContext('2d');
                const s = ctx.getImageData(Math.floor(canvas.width/4), Math.floor(canvas.height/4), Math.floor(canvas.width/2), Math.floor(canvas.height/2));
                let total = 0;
                for (let i=0;i<s.data.length;i+=16) total += s.data[i]*0.299+s.data[i+1]*0.587+s.data[i+2]*0.114;
                const avg = total/(s.data.length/16);
                if (avg < 15 && !brightnessWarningShown) {
                    brightnessWarningShown = true;
                    applySecurityViolation('تحذير: الكاميرا مغطاة أو الإضاءة منخفضة جداً!');
                    setTimeout(() => { brightnessWarningShown = false; }, 15000);
                }
            } catch(e) {}
        }, 5000);
    }, 8000);
}

function applySecurityViolation(reason) {
    if (ExamState.examProgress.isSubmitted) return;
    ExamState.aiStatus.cheatingScore = Math.min(100, (ExamState.aiStatus.cheatingScore||0) + 15);
    ExamState.warningCount++;
    triggerVisualWarning(reason);
}

function forceExitExam(reason) {
    if (ExamState.examProgress.isSubmitted) return;
    alert(reason);
    submitExamViaAJAX(true);
}