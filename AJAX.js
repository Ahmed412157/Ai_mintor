import { ExamState } from './state.js';
import { renderSuccessState } from './ui.js';

let retryCount = 0;
const MAX_RETRIES = 3;

/**
 * إرسال بيانات الامتحان
 * @param {boolean} isForced - true = غش أو مخالفة | false = تسليم طبيعي
 */
export function submitExamViaAJAX(isForced = false) {
    // ✅ set isSubmitted فوراً لمنع أي استدعاء مكرر
    ExamState.examProgress.isSubmitted = true;

    // ✅ لو غش — سجّل الحظر في localStorage فوراً قبل أي حاجة
    if (isForced) {
        const blockData = {
            time:      new Date().toLocaleTimeString('ar-EG'),
            timestamp: new Date().toLocaleString('ar-EG'),
            score:     ExamState.aiStatus.cheatingScore  || 0,
            warns:     ExamState.warningCount            || 0,
            email:     ExamState.studentInfo?.email      || localStorage.getItem('userEmail') || '',
        };
        localStorage.setItem('examBlock',    JSON.stringify(blockData));
        localStorage.setItem('examBlocked',  'true');
        localStorage.setItem('blockEmail',   blockData.email);

        // وجّه للصفحة المختلفة فوراً
        window.location.href = 'blocked.html';
        return;
    }

    // ── تسليم طبيعي — AJAX ──────────────────────────────────────────────
    const payload = {
        student:        ExamState.studentInfo,
        answers:        ExamState.examProgress.answers,
        violations:     ExamState.warningCount,
        cheatingScore:  ExamState.aiStatus.cheatingScore,
        isForced:       false,
        submissionTime: new Date().toISOString()
    };

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://your-api-endpoint.com/submit', true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onreadystatechange = () => {
        if (xhr.readyState !== 4) return;
        if (xhr.status === 200 || xhr.status === 201) {
            retryCount = 0;
            renderSuccessState();
        } else {
            handleError();
        }
    };

    // لو السيرفر مش متاح نعرض النتيجة محلياً
    xhr.onerror = () => handleError();
    xhr.send(JSON.stringify(payload));
}

function handleError() {
    if (retryCount < MAX_RETRIES) {
        retryCount++;
        console.warn(`Retry ${retryCount}/${MAX_RETRIES}...`);
        setTimeout(() => {
            // نعمل retry للتسليم الطبيعي فقط
            const payload = {
                student:        ExamState.studentInfo,
                answers:        ExamState.examProgress.answers,
                violations:     ExamState.warningCount,
                cheatingScore:  ExamState.aiStatus.cheatingScore,
                isForced:       false,
                submissionTime: new Date().toISOString()
            };
            const xhr = new XMLHttpRequest();
            xhr.open('POST', 'https://your-api-endpoint.com/submit', true);
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.onreadystatechange = () => {
                if (xhr.readyState === 4) {
                    retryCount = 0;
                    renderSuccessState(); // نعرض النتيجة حتى لو فشل السيرفر
                }
            };
            xhr.onerror = () => { retryCount = 0; renderSuccessState(); };
            xhr.send(JSON.stringify(payload));
        }, 4000);
    } else {
        retryCount = 0;
        // بعد 3 محاولات نعرض النتيجة محلياً بدون رسالة خطأ
        renderSuccessState();
    }
}