/**
 * camera.js - نظام المراقبة الهجين (FaceMesh + Object Detection)
 */
import { ExamState } from './state.js';
import { triggerVisualWarning } from './ui.js';

// ─── إعدادات النظرة ───────────────────────────────────────────────────────
// القيم الطبيعية لعين مواجهة للشاشة: أفقي ≈ 0.45–0.55
// ضيّقنا النطاق الآمن عشان نكشف أي حركة عين واضحة
const GAZE_LEFT_THRESHOLD   = 0.43;  // أقل من ده = ينظر يسار
const GAZE_RIGHT_THRESHOLD  = 0.57;  // أكتر من ده = ينظر يمين
const GAZE_UP_THRESHOLD     = 0.37;  // أقل من ده = ينظر فوق
const GAZE_DOWN_THRESHOLD   = 0.63;  // أكتر من ده = ينظر تحت

// buffer صغير = استجابة أسرع
const GAZE_H_BUFFER_LEN     = 4;
const GAZE_V_BUFFER_LEN     = 5;
const GAZE_WARNING_DELAY_MS = 1000; // ثانية واحدة قبل الإنذار

// ─── إعدادات الرأس ────────────────────────────────────────────────────────
const HEAD_YAW_LEFT_THRESHOLD    = 0.38;
const HEAD_YAW_RIGHT_THRESHOLD   = 0.62;
const HEAD_PITCH_UP_THRESHOLD    = 0.22;
const HEAD_PITCH_DOWN_THRESHOLD  = 0.52;
const HEAD_BUFFER_LEN            = 8;
const HEAD_WARNING_DELAY_MS      = 1200;

// ─── العيون والكلام ───────────────────────────────────────────────────────
const EYE_BUFFER_LEN             = 10;
const EAR_CLOSED_THRESHOLD       = 0.20;
const EYE_CLOSED_FRAME_THRESHOLD = 10;
const TALKING_FRAME_THRESHOLD    = 8;
const TALKING_DECAY_RATE         = 1;
const MOUTH_OPEN_RATIO           = 0.08;

// ─── نقاط والـ Cooldown ───────────────────────────────────────────────────
const VIOLATION_COOLDOWN_MS  = 5000;
const SCORE_PER_VIOLATION    = 5;
const SCORE_CAP              = 100;
const SCORE_DECAY_PER_SEC    = 1;

// ─── COCO-SSD ─────────────────────────────────────────────────────────────
const FORBIDDEN       = ['cell phone', 'book', 'laptop'];
const OBJ_THRESHOLD   = 0.45;
const LOOK_AWAY_LIMIT = 3000;
const PROCESS_EVERY   = 2; // نعالج إطاراً من كل 2

// ─── رسائل الإنذار ───────────────────────────────────────────────────────
const MSG = {
    gazeLeft:      'تحذير: النظر إلى اليسار ممنوع!',
    gazeRight:     'تحذير: النظر إلى اليمين ممنوع!',
    gazeUp:        'تحذير: النظر إلى الأعلى ممنوع!',
    gazeDown:      'تحذير: النظر إلى الأسفل ممنوع!',
    headLeft:      'تحذير: الوجه ملتفت لليسار!',
    headRight:     'تحذير: الوجه ملتفت لليمين!',
    headUp:        'تحذير: الرأس متجه للأعلى!',
    headDown:      'تحذير: الرأس متجه للأسفل!',
    eyesClosed:    'تحذير: العيون مغلقة!',
    talking:       'تحذير: التحدث أثناء الامتحان ممنوع!',
    noFace:        'تحذير: لا يوجد وجه أمام الكاميرا!',
    multipleFaces: 'تحذير: يوجد أكثر من شخص أمام الكاميرا!',
};

// ─── FaceMesh ─────────────────────────────────────────────────────────────
const faceMesh = new FaceMesh({
    locateFile: (f) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`,
});
faceMesh.setOptions({
    maxNumFaces:            2,
    refineLandmarks:        true,   // مطلوب لـ iris landmarks 468–477
    minDetectionConfidence: 0.7,
    minTrackingConfidence:  0.5,
});

// ─── حالة الموديول ────────────────────────────────────────────────────────
let cameraInstance   = null;
let sendInFlight     = false;
let scoreDecayTimer  = null;
let talkingFrames    = 0;
let eyeClosedFrames  = 0;
let frameCount       = 0;

let gazeLeftTimer  = null;
let gazeRightTimer = null;
let gazeUpTimer    = null;
let gazeDownTimer  = null;
let headTurnTimer  = null;
let headUpTimer    = null;
let headDownTimer  = null;

let lastGazeH = 'Center';
let lastGazeV = 'Center';
let lastHeadY = 'Center';
let lastHeadP = 'Center';

const gazeHBuffer        = [];
const gazeVBuffer        = [];
const headYBuffer        = [];
const earBuffer          = [];
const violationCooldowns = {};

let onExamReady        = null;
let onExamHidden       = null;
let singleFaceStreak   = 0;
let examQuestionsShown = false;
let examSessionActive  = false;

export function setExamUICallbacks(onReady, onHidden) {
    onExamReady  = () => { examSessionActive = true; if (onReady) onReady(); };
    onExamHidden = onHidden;
}

// ─── Buffer helpers ───────────────────────────────────────────────────────
function pushBuffer(buf, value, maxLen) {
    buf.push(value);
    if (buf.length > maxLen) buf.shift();
}

function bufferMode(buf) {
    if (!buf.length) return null;
    const c = {};
    let best = buf[0], n = 0;
    for (const v of buf) {
        c[v] = (c[v] || 0) + 1;
        if (c[v] > n) { best = v; n = c[v]; }
    }
    return best;
}

function bufferMean(buf) {
    return buf.length ? buf.reduce((s, v) => s + v, 0) / buf.length : 0;
}

function calculateFaceArea(lm) {
    if (!lm || lm.length < 469) return 0;
    return Math.abs(lm[454].x - lm[234].x) * Math.abs(lm[152].y - lm[10].y);
}

// ─── حساب Iris Ratio أفقياً ───────────────────────────────────────────────
// نقيس موضع مركز الـ iris بين الحافة الخارجية والداخلية للعين
// عين مركزية تماماً → ratio ≈ 0.50
// عين بتنظر يسار     → iris ينتقل للخارج → ratio تنقص < 0.43
// عين بتنظر يمين     → iris ينتقل للداخل → ratio تزيد > 0.57
function irisHRatio(iris, outerCorner, innerCorner) {
    const w = innerCorner.x - outerCorner.x;
    return Math.abs(w) < 1e-6 ? null : (iris.x - outerCorner.x) / w;
}

// ─── حساب Iris Ratio رأسياً ───────────────────────────────────────────────
// عين بتنظر فوق → iris يرتفع → ratio تنقص < 0.37
// عين بتنظر تحت → iris ينزل → ratio تزيد > 0.63
function irisVRatio(iris, topLid, bottomLid) {
    const h = bottomLid.y - topLid.y;
    return Math.abs(h) < 1e-6 ? null : (iris.y - topLid.y) / h;
}

// ─── النظرة الأفقية ───────────────────────────────────────────────────────
function rawGazeH(lm) {
    if (!lm || lm.length < 474) return 'Unknown';

    // يسرى: iris=468, outer corner=33, inner corner=133
    // يمنى: iris=473, outer corner=263, inner corner=362
    const Lh = irisHRatio(lm[468], lm[33],  lm[133]);
    const Rh = irisHRatio(lm[473], lm[263], lm[362]);

    if (Lh === null || Rh === null) return 'Unknown';

    // لو الفرق كبير بين العينين = قراءة غير موثوقة (بلينك/إضاءة جانبية)
    if (Math.abs(Lh - Rh) > 0.20) return 'Unknown';

    const avg = (Lh + Rh) / 2;

    if (avg < GAZE_LEFT_THRESHOLD)  return 'Left';
    if (avg > GAZE_RIGHT_THRESHOLD) return 'Right';
    return 'Center';
}

// ─── النظرة الرأسية ───────────────────────────────────────────────────────
function rawGazeV(lm) {
    if (!lm || lm.length < 474) return 'Unknown';

    // نقاط الجفن العلوي والسفلي لكل عين
    // يسرى: iris=468, top=159, bottom=145
    // يمنى: iris=473, top=386, bottom=374
    const Lv = irisVRatio(lm[468], lm[159], lm[145]);
    const Rv = irisVRatio(lm[473], lm[386], lm[374]);

    if (Lv === null || Rv === null) return 'Unknown';
    if (Math.abs(Lv - Rv) > 0.20) return 'Unknown';

    const avg = (Lv + Rv) / 2;

    if (avg < GAZE_UP_THRESHOLD)   return 'Up';
    if (avg > GAZE_DOWN_THRESHOLD) return 'Down';
    return 'Center';
}

// ─── وضع الرأس ────────────────────────────────────────────────────────────
function rawHeadYaw(lm) {
    if (!lm || lm.length < 469) return 'Center';
    const r = (lm[1].x - lm[234].x) / (lm[454].x - lm[234].x + 1e-6);
    if (r < HEAD_YAW_LEFT_THRESHOLD)  return 'Left';
    if (r > HEAD_YAW_RIGHT_THRESHOLD) return 'Right';
    return 'Center';
}

function rawHeadPitch(lm) {
    if (!lm || lm.length < 469) return 'Center';
    const eyeMidY = (lm[33].y + lm[263].y) / 2;
    const faceH   = Math.abs(lm[152].y - lm[10].y);
    if (faceH < 1e-6) return 'Center';
    const r = (lm[1].y - eyeMidY) / faceH;
    if (r < HEAD_PITCH_UP_THRESHOLD)   return 'Up';
    if (r > HEAD_PITCH_DOWN_THRESHOLD) return 'Down';
    return 'Center';
}

// ─── EAR ──────────────────────────────────────────────────────────────────
function eyeAspectRatio(p1, p2, p3, p4, p5, p6) {
    const dx = Math.abs(p1.x - p4.x);
    return dx < 1e-6 ? 0 : (Math.abs(p2.y - p6.y) + Math.abs(p3.y - p5.y)) / (2 * dx);
}

function updateEyeClosure(lm) {
    if (!lm || lm.length < 474) return false;
    const ear = (
        eyeAspectRatio(lm[33],  lm[160], lm[158], lm[133], lm[153], lm[144]) +
        eyeAspectRatio(lm[362], lm[385], lm[387], lm[263], lm[373], lm[380])
    ) / 2;
    pushBuffer(earBuffer, ear, EYE_BUFFER_LEN);
    bufferMean(earBuffer) < EAR_CLOSED_THRESHOLD
        ? eyeClosedFrames++
        : eyeClosedFrames = Math.max(0, eyeClosedFrames - 2);
    return eyeClosedFrames >= EYE_CLOSED_FRAME_THRESHOLD;
}

// ─── الكلام ───────────────────────────────────────────────────────────────
function updateTalkingFrames(lm) {
    if (!lm || lm.length < 153) return;
    const mouth = Math.abs(lm[13].y - lm[14].y);
    const face  = Math.abs(lm[152].y - lm[10].y);
    face > 1e-6 && mouth / face > MOUTH_OPEN_RATIO
        ? talkingFrames = Math.min(talkingFrames + 1, TALKING_FRAME_THRESHOLD + 5)
        : talkingFrames = Math.max(0, talkingFrames - TALKING_DECAY_RATE);
}

// ─── Cooldown & Violation ─────────────────────────────────────────────────
function canFire(key) {
    const now = Date.now();
    if (!violationCooldowns[key] || now - violationCooldowns[key] > VIOLATION_COOLDOWN_MS) {
        violationCooldowns[key] = now;
        return true;
    }
    return false;
}

function fireViolation(key, customMsg) {
    if (ExamState.examProgress.isSubmitted) return;
    if (!canFire(key)) return;
    const msg = customMsg || MSG[key];
    if (!msg) return;
    ExamState.warningCount++;
    ExamState.lastWarningReason = msg;
    ExamState.aiStatus.cheatingScore = Math.min(
        SCORE_CAP,
        (ExamState.aiStatus.cheatingScore || 0) + SCORE_PER_VIOLATION
    );
    triggerVisualWarning(msg);
    console.warn(`[Violation: ${key}] ratio logged`);
}

// ─── Gaze handlers ────────────────────────────────────────────────────────
function handleGazeH(dir) {
    lastGazeH = dir;
    if (dir === 'Center' || dir === 'Unknown') {
        ExamState.aiStatus.isLookingAtScreen = true;
        if (gazeLeftTimer)  { clearTimeout(gazeLeftTimer);  gazeLeftTimer  = null; }
        if (gazeRightTimer) { clearTimeout(gazeRightTimer); gazeRightTimer = null; }
        return;
    }
    ExamState.aiStatus.isLookingAtScreen = false;
    if (dir === 'Left' && !gazeLeftTimer) {
        gazeLeftTimer = setTimeout(() => {
            gazeLeftTimer = null;
            if (lastGazeH === 'Left') fireViolation('gazeLeft');
        }, GAZE_WARNING_DELAY_MS);
    }
    if (dir === 'Right' && !gazeRightTimer) {
        gazeRightTimer = setTimeout(() => {
            gazeRightTimer = null;
            if (lastGazeH === 'Right') fireViolation('gazeRight');
        }, GAZE_WARNING_DELAY_MS);
    }
}

function handleGazeV(dir) {
    lastGazeV = dir;
    if (dir === 'Center' || dir === 'Unknown') {
        if (gazeUpTimer)   { clearTimeout(gazeUpTimer);   gazeUpTimer   = null; }
        if (gazeDownTimer) { clearTimeout(gazeDownTimer); gazeDownTimer = null; }
        return;
    }
    if (dir === 'Up' && !gazeUpTimer) {
        gazeUpTimer = setTimeout(() => {
            gazeUpTimer = null;
            if (lastGazeV === 'Up') fireViolation('gazeUp');
        }, GAZE_WARNING_DELAY_MS);
    }
    if (dir === 'Down' && !gazeDownTimer) {
        gazeDownTimer = setTimeout(() => {
            gazeDownTimer = null;
            if (lastGazeV === 'Down') fireViolation('gazeDown');
        }, GAZE_WARNING_DELAY_MS);
    }
}

// ─── Head handlers ────────────────────────────────────────────────────────
function handleHeadYaw(dir) {
    lastHeadY = dir;
    ExamState.aiStatus.headPose = dir;
    if (dir === 'Center') {
        if (headTurnTimer) { clearTimeout(headTurnTimer); headTurnTimer = null; }
        return;
    }
    if (!headTurnTimer) {
        headTurnTimer = setTimeout(() => {
            headTurnTimer = null;
            if (lastHeadY === 'Left')  fireViolation('headLeft');
            if (lastHeadY === 'Right') fireViolation('headRight');
        }, HEAD_WARNING_DELAY_MS);
    }
}

function handleHeadPitch(dir) {
    lastHeadP = dir;
    if (dir === 'Center') {
        if (headUpTimer)   { clearTimeout(headUpTimer);   headUpTimer   = null; }
        if (headDownTimer) { clearTimeout(headDownTimer); headDownTimer = null; }
        return;
    }
    if (dir === 'Up' && !headUpTimer) {
        headUpTimer = setTimeout(() => {
            headUpTimer = null;
            if (lastHeadP === 'Up') fireViolation('headUp');
        }, HEAD_WARNING_DELAY_MS);
    }
    if (dir === 'Down' && !headDownTimer) {
        headDownTimer = setTimeout(() => {
            headDownTimer = null;
            if (lastHeadP === 'Down') fireViolation('headDown');
        }, HEAD_WARNING_DELAY_MS);
    }
}

function clearAllTimers() {
    [gazeLeftTimer, gazeRightTimer, gazeUpTimer, gazeDownTimer,
     headTurnTimer, headUpTimer, headDownTimer].forEach(t => t && clearTimeout(t));
    gazeLeftTimer = gazeRightTimer = gazeUpTimer = gazeDownTimer = null;
    headTurnTimer = headUpTimer = headDownTimer = null;
}

// ─── Score decay ──────────────────────────────────────────────────────────
function startScoreDecay() {
    scoreDecayTimer = setInterval(() => {
        if ((ExamState.aiStatus.cheatingScore || 0) > 0)
            ExamState.aiStatus.cheatingScore = Math.max(0, ExamState.aiStatus.cheatingScore - SCORE_DECAY_PER_SEC);
    }, 1000);
}

// ─── Reset ────────────────────────────────────────────────────────────────
function resetState() {
    clearAllTimers();
    talkingFrames = eyeClosedFrames = frameCount = 0;
    singleFaceStreak = 0;
    examQuestionsShown = examSessionActive = false;
    sendInFlight = false;
    lastGazeH = lastGazeV = lastHeadY = lastHeadP = 'Center';
    gazeHBuffer.length = gazeVBuffer.length = 0;
    headYBuffer.length = earBuffer.length   = 0;
    Object.keys(violationCooldowns).forEach(k => delete violationCooldowns[k]);
    Object.assign(ExamState.aiStatus, {
        faceDetected: false, multipleFaces: false,
        isLookingAtScreen: true, isTalking: false,
        headPose: 'Center', eyesClosed: false,
        cheatingScore: 0, lookAwayStart: null,
    });
}

// ─── FaceMesh results ─────────────────────────────────────────────────────
faceMesh.onResults((results) => {
    if (ExamState.examProgress.isSubmitted) return;

    frameCount++;
    const shouldProcess = frameCount % PROCESS_EVERY === 0;

    const faces    = results.multiFaceLandmarks;
    const hasFaces = !!(faces && faces.length > 0);
    ExamState.aiStatus.faceDetected = hasFaces;

    if (!hasFaces) {
        ExamState.aiStatus.multipleFaces     = false;
        ExamState.aiStatus.isLookingAtScreen = false;
        singleFaceStreak = 0;
        clearAllTimers();
        if (!examSessionActive && examQuestionsShown) {
            examQuestionsShown = false;
            if (onExamHidden) onExamHidden();
        }
        return;
    }

    ExamState.aiStatus.multipleFaces = faces.length > 1;

    if (faces.length > 1) {
        singleFaceStreak = 0;
        clearAllTimers();
        if (!examSessionActive && examQuestionsShown) {
            examQuestionsShown = false;
            if (onExamHidden) onExamHidden();
        }
        if (shouldProcess) fireViolation('multipleFaces');
        return;
    }

    singleFaceStreak++;
    if (singleFaceStreak >= 10 && !examQuestionsShown && !examSessionActive) {
        examQuestionsShown = true;
        if (onExamReady) onExamReady();
    }

    if (!shouldProcess) return;

    const student = faces.reduce(
        (best, f) => calculateFaceArea(f) > calculateFaceArea(best) ? f : best,
        faces[0]
    );

    // النظرة الأفقية
    pushBuffer(gazeHBuffer, rawGazeH(student), GAZE_H_BUFFER_LEN);
    const gazeH = bufferMode(gazeHBuffer);
    if (gazeH) handleGazeH(gazeH);

    // النظرة الرأسية — فقط لو الأفقية مركزية
    pushBuffer(gazeVBuffer, rawGazeV(student), GAZE_V_BUFFER_LEN);
    const gazeV = bufferMode(gazeVBuffer);
    if (gazeH === 'Center' || gazeH === 'Unknown') {
        if (gazeV) handleGazeV(gazeV);
    } else {
        if (gazeUpTimer)   { clearTimeout(gazeUpTimer);   gazeUpTimer   = null; }
        if (gazeDownTimer) { clearTimeout(gazeDownTimer); gazeDownTimer = null; }
    }

    // وضع الرأس
    pushBuffer(headYBuffer, rawHeadYaw(student), HEAD_BUFFER_LEN);
    const headY = bufferMode(headYBuffer);
    if (headY) handleHeadYaw(headY);
    handleHeadPitch(rawHeadPitch(student));

    // العيون
    ExamState.aiStatus.eyesClosed = updateEyeClosure(student);
    if (ExamState.aiStatus.eyesClosed) fireViolation('eyesClosed');

    // الكلام
    updateTalkingFrames(student);
    ExamState.aiStatus.isTalking = talkingFrames >= TALKING_FRAME_THRESHOLD;
    if (ExamState.aiStatus.isTalking) fireViolation('talking');
});

// ─── Exports ──────────────────────────────────────────────────────────────
export async function startProctoring(videoElement) {
    resetState();
    startScoreDecay();
    cameraInstance = new Camera(videoElement, {
        onFrame: async () => {
            if (sendInFlight || ExamState.examProgress.isSubmitted) return;
            sendInFlight = true;
            try { await faceMesh.send({ image: videoElement }); }
            catch (e) { console.error('FaceMesh Error:', e); }
            finally { sendInFlight = false; }
        },
        width: 640, height: 480,
    });
    return cameraInstance.start();
}

export async function detectLoop(video, canvas, model) {
    if (ExamState.examProgress.isSubmitted) return;
    const ctx = canvas.getContext('2d');
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;

    async function renderFrame() {
        if (ExamState.examProgress.isSubmitted) return;
        try {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const preds = await model.detect(canvas);
            preds.filter(p => p.score > OBJ_THRESHOLD).forEach(p => {
                if (FORBIDDEN.includes(p.class)) {
                    fireViolation('forbidden', `تحذير: رُصد جسم ممنوع (${p.class})!`);
                    ctx.strokeStyle = 'red'; ctx.lineWidth = 4;
                    ctx.strokeRect(...p.bbox);
                    ctx.fillStyle = 'red'; ctx.font = 'bold 16px Arial';
                    ctx.fillText(p.class, p.bbox[0], p.bbox[1] - 6);
                }
            });

            const facePresent = ExamState.aiStatus.faceDetected
                || preds.some(p => p.score > OBJ_THRESHOLD && p.class === 'person');
            if (!facePresent) {
                if (!ExamState.aiStatus.lookAwayStart)
                    ExamState.aiStatus.lookAwayStart = Date.now();
                else if (Date.now() - ExamState.aiStatus.lookAwayStart > LOOK_AWAY_LIMIT) {
                    fireViolation('noFace');
                    ExamState.aiStatus.lookAwayStart = null;
                }
            } else {
                ExamState.aiStatus.lookAwayStart = null;
            }
        } catch (e) { console.warn('Detection Error:', e); }
        setTimeout(() => requestAnimationFrame(renderFrame), 200);
    }
    renderFrame();
}

export async function stopProctoring() {
    if (scoreDecayTimer)  { clearInterval(scoreDecayTimer); scoreDecayTimer = null; }
    if (cameraInstance)   { await cameraInstance.stop();    cameraInstance  = null; }
    faceMesh.onResults(() => {});
    resetState();
}