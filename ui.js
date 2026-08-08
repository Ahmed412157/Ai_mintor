/**
 * UI Module
 */
import { ExamState } from './state.js';
import { submitExamViaAJAX } from './AJAX.js';

// ══════════════════════════════════════════════════════════════════════════
// CHATBOT — مشاكل الامتحان وحلولها
// ══════════════════════════════════════════════════════════════════════════
const PROBLEMS = {
    "الكاميرا لا تعمل":          ["افتح إعدادات الجهاز ← الخصوصية ← الكاميرا", "اضغط على القفل بجانب الموقع وأعطِ صلاحية", "اقفل أي برنامج يستخدم الكاميرا"],
    "لا يطلب إذن الكاميرا":      ["فعّل الكاميرا من إعدادات الموقع", "امسح صلاحيات الموقع وأعد تحميله", "جرّب متصفح آخر (Chrome أو Firefox)"],
    "لم يتم التعرف على الوجه":   ["حسّن الإضاءة في الغرفة", "ضع وجهك في منتصف الكاميرا", "أزل أي حاجب أمام الكاميرا"],
    "تم اكتشاف أكثر من شخص":    ["اجلس بمفردك", "أغلق أي شاشة خلفك", "غيّر زاوية الكاميرا"],
    "انقطاع الإنترنت":           ["أعد الاتصال بسرعة", "استخدم بيانات الهاتف كنقطة اتصال", "تواصل مع المشرف فوراً"],
    "بطء الموقع":                ["أغلق البرامج الثقيلة في الخلفية", "اقترب من جهاز الراوتر", "جرّب جهاز آخر"],
    "تجمّد الموقع":              ["انتظر 10 ثواني", "اعمل تحديث للصفحة", "أعد فتح المتصفح"],
    "زر الإرسال لا يعمل":       ["تأكد من الإجابة على جميع الأسئلة", "انتظر قليلاً وحاول مجدداً", "جرّب متصفح آخر"],
    "شاشة سوداء":               ["اعمل تحديث للصفحة", "أوقف وضع السكون", "أعد تشغيل الجهاز"],
    "تحذيرات متكررة بدون سبب":  ["تأكد أن وجهك واضح أمام الكاميرا", "حسّن الإضاءة", "ابتعد عن الكاميرا قليلاً ثم ادنُ منها"],
};

let _currentProblem = '';
let _step           = 0;
let _chatOpen       = false;

function _msg(text, cls) {
    const c = document.getElementById('chatMessages');
    if (!c) return;
    const d = document.createElement('div');
    d.className = cls;
    d.textContent = text;
    c.appendChild(d);
    c.scrollTop = c.scrollHeight;
}
const _bot  = t => _msg(t, 'bot-msg');
const _user = t => _msg(t, 'user-msg');

function _btn(text, onClick, color = '#1a2a3a') {
    const c = document.getElementById('chatMessages');
    if (!c) return;
    const b = document.createElement('button');
    b.textContent = text;
    b.style.cssText = `display:block;width:calc(100% - 8px);margin:3px 4px;padding:8px 12px;
        border-radius:10px;border:1px solid rgba(16,185,129,0.25);background:${color};
        color:#ecfdf5;cursor:pointer;font-size:12px;font-family:'Cairo',sans-serif;
        text-align:right;transition:all 0.2s;`;
    b.onmouseenter = () => b.style.background = '#1c3a2a';
    b.onmouseleave = () => b.style.background = color;
    b.onclick = onClick;
    c.appendChild(b);
    c.scrollTop = c.scrollHeight;
}

function _showProblems() {
    const c = document.getElementById('chatMessages');
    if (!c) return;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;margin:4px 0;';
    Object.keys(PROBLEMS).forEach(p => {
        const b = document.createElement('button');
        b.textContent = '• ' + p;
        b.style.cssText = `padding:7px 12px;border-radius:8px;border:1px solid rgba(16,185,129,0.20);
            background:rgba(16,185,129,0.06);color:#6ee7b7;cursor:pointer;
            font-size:12px;font-family:'Cairo',sans-serif;text-align:right;transition:all 0.2s;`;
        b.onmouseenter = () => b.style.background = 'rgba(16,185,129,0.14)';
        b.onmouseleave = () => b.style.background = 'rgba(16,185,129,0.06)';
        b.onclick = () => {
            wrap.remove();
            _user(p);
            _currentProblem = p;
            _step = 0;
            _showSolution();
        };
        wrap.appendChild(b);
    });
    c.appendChild(wrap);
    c.scrollTop = c.scrollHeight;
}

function _showSolution() {
    const steps = PROBLEMS[_currentProblem];
    if (!steps) return;
    if (_step < steps.length) {
        _bot(`الخطوة ${_step + 1}: ${steps[_step]}`);
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:6px;margin:4px 0;';

        const yes = document.createElement('button');
        yes.textContent = 'تم الحل ✓';
        yes.style.cssText = 'flex:1;padding:8px;border-radius:8px;border:none;background:rgba(16,185,129,0.20);color:#10b981;cursor:pointer;font-size:12px;font-family:Cairo,sans-serif;';
        yes.onclick = () => { row.remove(); _user('تم الحل'); _bot('ممتاز! تم حل المشكلة 👍'); _btn('العودة للبداية', _restart); };

        const no = document.createElement('button');
        no.textContent = 'لم ينفع';
        no.style.cssText = 'flex:1;padding:8px;border-radius:8px;border:none;background:rgba(239,68,68,0.15);color:#ef4444;cursor:pointer;font-size:12px;font-family:Cairo,sans-serif;';
        no.onclick = () => { row.remove(); _user('لم ينفع'); _step++; _showSolution(); };

        row.appendChild(yes); row.appendChild(no);
        document.getElementById('chatMessages')?.appendChild(row);
        document.getElementById('chatMessages').scrollTop = 9999;
    } else {
        _bot('نفدت الحلول المتاحة. يرجى التواصل مع المشرف مباشرة. 📞');
        _btn('العودة للبداية', _restart);
    }
}

function _restart() {
    const c = document.getElementById('chatMessages');
    if (c) c.innerHTML = '';
    _bot('أهلاً 👋 كيف يمكنني مساعدتك؟ اختر المشكلة:');
    _showProblems();
}

// ── initChatUI: يُشغَّل عند تحميل الصفحة ────────────────────────────────
// الشات يظهر فقط أثناء الامتحان — بعد انتهاء الامتحان يُعطَّل
export function initChatUI() {
    const toggle  = document.getElementById('chatToggle');
    const chatbot = document.getElementById('chatbot');
    const close   = document.getElementById('closeChat');

    if (!toggle || !chatbot) return;

    // إخفاء الزرار حتى يبدأ الامتحان
    toggle.style.display = 'none';

    toggle.onclick = () => {
        // لا يفتح بعد انتهاء الامتحان
        if (ExamState.examProgress.isSubmitted) return;

        _chatOpen = !_chatOpen;
        if (_chatOpen) {
            chatbot.classList.remove('hidden');
            chatbot.style.animation = 'chatFadeIn 0.3s ease';
            const c = document.getElementById('chatMessages');
            if (c && c.children.length === 0) {
                _bot('أهلاً 👋 أنا مساعد الدعم الفني. اختر المشكلة:');
                _showProblems();
            }
        } else {
            chatbot.classList.add('hidden');
        }
    };

    if (close) close.onclick = () => { _chatOpen = false; chatbot.classList.add('hidden'); };
}

// تُستدعى من app.js بعد بدء الامتحان لإظهار الزرار
export function enableChatbot() {
    const toggle = document.getElementById('chatToggle');
    if (toggle) toggle.style.display = 'flex';
}

// تُستدعى عند انتهاء الامتحان لإخفاء الزرار وإغلاق الشات
export function disableChatbot() {
    const toggle  = document.getElementById('chatToggle');
    const chatbot = document.getElementById('chatbot');
    if (toggle)  toggle.style.display  = 'none';
    if (chatbot) chatbot.classList.add('hidden');
    _chatOpen = false;
}

// ══════════════════════════════════════════════════════════════════════════
// تنبيهات الغش
// ══════════════════════════════════════════════════════════════════════════
export function triggerVisualWarning(message) {
    const box = document.getElementById('cheat-warning');
    if (box) {
        box.textContent = `${message} (${ExamState.warningCount}/${ExamState.maxWarnings})`;
        box.classList.add('show');
        setTimeout(() => box.classList.remove('show'), 3000);
    }
    if (ExamState.warningCount >= ExamState.maxWarnings) _forceSubmit();
}

// ══════════════════════════════════════════════════════════════════════════
// Modal
// ══════════════════════════════════════════════════════════════════════════
export function toggleModal(show = true) {
    const modal = document.getElementById('custom-modal') || document.getElementById('onboarding-overlay');
    if (!modal) return;
    show ? modal.classList.remove('hidden') : modal.classList.add('hidden');
}

// ══════════════════════════════════════════════════════════════════════════
// Progress Bar
// ══════════════════════════════════════════════════════════════════════════
export function updateProgressBar(current, total) {
    const bar = document.getElementById('progress-bar');
    if (bar) bar.value = (current / total) * 100;
}

// ══════════════════════════════════════════════════════════════════════════
// Interface lock
// ══════════════════════════════════════════════════════════════════════════
export function setInterfaceLocked(isLocked) {
    document.querySelectorAll("button, input[type='radio']").forEach(el => {
        el.disabled      = isLocked;
        el.style.opacity = isLocked ? '0.5' : '1';
    });
}

// ══════════════════════════════════════════════════════════════════════════
// نتيجة الامتحان
// ══════════════════════════════════════════════════════════════════════════
export function renderSuccessState(results) {
    disableChatbot();
    if (typeof window.__renderResultsPage === 'function') {
        window.__renderResultsPage(results);
    } else {
        _basicSuccess();
    }
}

function _basicSuccess() {
    const c = document.querySelector('.questions');
    if (!c) return;
    c.innerHTML = `
        <div style="text-align:center;padding:80px 20px;">
            <div style="font-size:56px;margin-bottom:16px;">✅</div>
            <h1 style="color:#10b981;font-size:2rem;margin-bottom:12px;">تم التسليم بنجاح</h1>
            <p style="font-size:1rem;color:#6b7280;">يمكنك الآن مغادرة الصفحة.</p>
        </div>`;
}

// ══════════════════════════════════════════════════════════════════════════
// Force Submit
// ══════════════════════════════════════════════════════════════════════════
function _forceSubmit() {
    if (ExamState.examProgress.isSubmitted) return;
    alert('تنبيه نهائي: تم تجاوز الحد الأقصى للمخالفات. سيتم إرسال الامتحان الآن.');
    submitExamViaAJAX(true);
}