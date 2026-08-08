/**
 * State.js - المخزن المركزي لحالة الامتحان والمراقبة
 */
export const ExamState = {

    studentInfo: {
        name:  localStorage.getItem('userName')  || 'Guest',
        id:    '',
        email: localStorage.getItem('userEmail') || ''
    },

    browserStatus: {
        isFullScreen: false,
        tabSwitches:  0,
        isOnline:     navigator.onLine,
        batteryLevel: 100
    },

    aiStatus: {
        faceDetected:      false,
        multipleFaces:     false,
        isLookingAtScreen: true,
        headPoseOk:        true,
        objectsDetected:   [],
        isTalking:         false,
        eyesClosed:        false,
        cheatingScore:     0,
        headPose:          'Center',
        lookAwayStart:     null,
    },

    examProgress: {
        currentQuestionIndex: 0,
        answers:     [],
        timeLeft:    1800,
        isStarted:   false,
        isSubmitted: false,
    },

    warningCount:      0,
    maxWarnings:       5,
    lastWarningReason: '',

    // ✅ FIX: updateScore لا تعمل isSubmitted = true
    // إنهاء الامتحان مسؤولية AJAX.js فقط — لو updateScore بتعمله بتتعارض مع
    // submitExamViaAJAX وبتسبب مشكلة "تم اكتشاف غش" حتى في الإنهاء الطبيعي
    updateScore: function(points) {
        this.aiStatus.cheatingScore = Math.min(
            100,
            (this.aiStatus.cheatingScore || 0) + points
        );
        // ❌ أزلنا: this.examProgress.isSubmitted = true
        // الإنهاء يحصل فقط من startAIMonitoringLoop في app.js
    }
};