const chat = document.getElementById("chat");
const buttons = document.getElementById("buttons");
const container = document.getElementById("chat-container");
const icon = document.getElementById("chat-icon");

let currentProblem = "";
let step = 0;

icon.onclick = () => {
    if(container.style.display === "flex"){
        closeChat();
    } else {
        container.style.display = "flex";
        startChat();
    }
};

function closeChat(){
    chat.innerHTML = "";
    buttons.innerHTML = "";
    container.style.display = "none";
}

document.getElementById("close-btn").onclick = closeChat;

function bot(msg){
    chat.innerHTML += `<div class="bot">${msg}</div>`;
    chat.scrollTop = chat.scrollHeight;
}

function user(msg){
    chat.innerHTML += `<div class="user">${msg}</div>`;
    chat.scrollTop = chat.scrollHeight;
}

const problems = {
"الكاميرا لا تعمل": ["افتح إعدادات الجهاز → الخصوصية → الكاميرا","اضغط على القفل بجانب الموقع","اقفل أي برنامج يستخدم الكاميرا"],
"لا يطلب إذن الكاميرا": ["فعّل الكاميرا من إعدادات الموقع","امسح صلاحيات الموقع","جرّب متصفح آخر"],
"لم يتم التعرف على الوجه": ["حسّن الإضاءة","ضع وجهك في المنتصف","أزل أي حاجز"],
"تم اكتشاف أكثر من شخص": ["اجلس بمفردك","اقفل أي شاشة خلفك","غيّر زاوية الكاميرا"],
"انقطاع الإنترنت": ["أعد الاتصال بسرعة","استخدم بيانات الهاتف","تواصل مع الدعم"],
"تم تسجيل الخروج": ["سجل الدخول مرة أخرى","اقفل الأجهزة الأخرى","استخدم جهاز واحد"],
"بطء الموقع": ["اقفل البرامج الثقيلة","اقترب من الراوتر","جرّب جهاز آخر"],
"تجمّد الموقع": ["انتظر قليلاً","اعمل تحديث","أعد فتح المتصفح"],
"زر الإرسال لا يعمل": ["تأكد من الإجابة","انتظر قليلاً","جرّب متصفح آخر"],
"رفع الملف فشل": ["تأكد من نوع الملف","قلل الحجم","أعد المحاولة"],
"تحديث المتصفح": ["حدّث المتصفح","استخدم Chrome","أعد التشغيل"],
"فشل تثبيت البرنامج": ["شغّله كمسؤول","أوقف الحماية","حمّله من الموقع"],
"إغلاق الامتحان": ["ابقَ ثابتًا","لا تغادر الصفحة","تواصل مع الدعم"],
"شاشة سوداء": ["اعمل تحديث","أوقف وضع السكون","أعد التشغيل"],
"الكيبورد أو الماوس": ["افصلهم وأعد التوصيل","جرّب منفذ آخر","أعد تشغيل الجهاز"],
"منع النسخ": ["اكتب يدويًا","جهّز الإجابات مسبقًا","استخدم مسودة"]
};

function startChat(){
    chat.innerHTML = "";
    buttons.innerHTML = "";
    bot("أهلاً 👋 اختر المشكلة:");
    Object.keys(problems).forEach(p=>{
        let b=document.createElement("button");
        b.innerText=p;
        b.onclick=()=>{
            user(p);
            currentProblem=p;
            step=0;
            showSolution();
        };
        buttons.appendChild(b);
    });
}

function showSolution(){
    buttons.innerHTML = "";
    let list = problems[currentProblem];
    if(step < list.length){
        bot(list[step]);
        let yes=document.createElement("button");
        yes.innerText="تم الحل";
        yes.onclick=()=>{
            user("تم الحل");
            bot("تم حل المشكلة بنجاح 👍");
            restart();
        };
        let no=document.createElement("button");
        no.innerText="لم يتم الحل";
        no.onclick=()=>{
            user("لم يتم الحل");
            step++;
            showSolution();
        };
        buttons.append(yes,no);
    } else {
        bot("لم يتم الحل، يرجى التواصل مع الدعم: 111211 📞");
        restart();
    }
}

function restart(){
    let b=document.createElement("button");
    b.innerText="العودة للبداية";
    b.onclick=startChat;
    buttons.appendChild(b);
}
