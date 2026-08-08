## login.html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Monitor Login</title>
    <style>
      :root {
        --primary: #4f46e5;
        --secondary: #06b6d4;
        --bg-dark: #050816;
        --glass: rgba(255, 255, 255, 0.08);
        --text-gray: #94a3b8;
      }
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        font-family: "Segoe UI", sans-serif;
        transition: all 0.3s ease;
      }
      body {
        height: 100vh;
        overflow: hidden;
        background: var(--bg-dark);
        display: flex;
        justify-content: center;
        align-items: center;
        color: #fff;
      }
      canvas {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 0;
      }
      .lang-switch {
        position: absolute;
        top: 20px;
        right: 20px;
        z-index: 10;
        background: var(--glass);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #fff;
        padding: 8px 15px;
        border-radius: 20px;
        cursor: pointer;
        backdrop-filter: blur(10px);
        font-size: 14px;
      }
      .wrapper {
        display: flex;
        gap: 60px;
        align-items: center;
        z-index: 2;
        flex-wrap: wrap;
        justify-content: center;
      }
      .left {
        text-align: inherit;
        max-width: 400px;
      }
      .eye {
        width: 120px;
        height: 120px;
        margin-bottom: 20px;
        filter: drop-shadow(0 0 15px var(--primary));
      }
      .left h1 {
        font-size: 40px;
        background: linear-gradient(to left, #fff, var(--secondary));

        background-clip: text;
        -webkit-background-clip: text;

        -webkit-text-fill-color: transparent;
      }
      .card {
        width: 380px;
        background: var(--glass);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(45, 67, 116, 0.1);
        border-radius: 24px;
        padding: 35px;
        box-shadow: 0 25px 50px rgba(29, 68, 78, 0.5);
      }
      .input-group {
        margin-bottom: 15px;
        text-align: initial;
      }
      label {
        font-size: 13px;
        color: #cbd5e1;
        margin-bottom: 5px;
        display: block;
      }
      input {
        width: 100%;
        padding: 12px;
        border: none;
        outline: none;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
        border: 1px solid transparent;
      }
      input:focus {
        border-color: var(--secondary);
      }
      .error {
        font-size: 11px;
        color: #f87171;
        margin-top: 4px;
        height: 14px;
      }
      button#loginBtn {
        width: 100%;
        padding: 12px;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        background: linear-gradient(90deg, var(--primary), var(--secondary));
        color: #fff;
        font-weight: bold;
        margin-top: 15px;
      }
      #toast {
        position: fixed;
        bottom: -100px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(255, 255, 255, 0.95);
        color: #18181a;
        padding: 12px 25px;
        border-radius: 50px;
        font-weight: bold;
        box-shadow: 0 10px 30px rgba(36, 90, 96, 0.3);
        z-index: 100;
        transition: bottom 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
      }
      #toast.show {
        bottom: 30px;
      }
      .options {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        margin: 15px 0;
        color: var(--text-gray);
      }
      .options label {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }
      body.en {
        direction: ltr;
      }
      body.ar {
        direction: rtl;
      }
      input[type="checkbox"] {
        accent-color: var(--secondary);
        width: 16px;
        height: 16px;
      }
    </style>
  </head>
  <body class="ar">
    <button class="lang-switch" onclick="toggleLang()">English</button>
    <canvas id="bg"></canvas>
    <div id="toast"></div>
    <div class="wrapper">
      <div class="left">
        <svg
          class="eye"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#4f46e5"
          stroke-width="1.5"
        >
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <h1 id="t-title">الرقيب الذكي</h1>
        <p id="t-desc">نظام مراقبة الامتحانات المدعوم بالذكاء الاصطناعي.</p>
      </div>
      <div class="card">
        <h2 id="t-login">تسجيل الدخول</h2>
        <div class="sub" id="t-sub">أدخل بياناتك للوصول إلى الاختبار</div>
        <form id="form">
          <div class="input-group">
            <label id="t-email-label">البريد الإلكتروني</label>
            <input type="text" id="email" placeholder="email@test.com" />
            <div class="error" id="emailErr"></div>
          </div>
          <div class="input-group">
            <label id="t-pass-label">كلمة المرور</label>
            <input type="password" id="password" placeholder="••••••••" />
            <div class="error" id="passErr"></div>
          </div>
          <div class="options">
            <label
              ><input type="checkbox" id="remember" />
              <span id="t-remember">تذكرني</span></label
            >
          </div>
          <button type="submit" id="loginBtn">دخول المنصة ←</button>
        </form>
      </div>
    </div>
    <script>
      const translations = {
        ar: {
          switch: "English",
          title: "الرقيب الذكي",
          desc: "نظام مراقبة الامتحانات المدعوم بالذكاء الاصطناعي.",
          login: "تسجيل الدخول",
          sub: "أدخل بياناتك للوصول إلى الاختبار",
          emailL: "البريد الإلكتروني",
          passL: "كلمة المرور",
          remember: "تذكرني",
          btn: "دخول المنصة ←",
          success: "تم تسجيل الدخول بنجاح! جاري التحويل...",
          errEmail: "بريد غير صحيح",
          errPass: "كلمة مرور قصيرة",
        },
        en: {
          switch: "العربية",
          title: "AI MONITOR",
          desc: "AI-powered exam proctoring system.",
          login: "Sign In",
          sub: "Enter your details to access the exam",
          emailL: "Email Address",
          passL: "Password",
          remember: "Remember Me",
          btn: "Login to Platform →",
          success: "Login Successful! Redirecting...",
          errEmail: "Invalid Email",
          errPass: "Password too short",
        },
      };
      let currentLang = "ar";
      const form = document.getElementById("form");
      const emailInp = document.getElementById("email");
      const passInp = document.getElementById("password");
      const rememberChkbx = document.getElementById("remember");
      function toggleLang() {
        currentLang = currentLang === "ar" ? "en" : "ar";
        document.body.className = currentLang;
        const t = translations[currentLang];
        document.querySelector(".lang-switch").innerText = t.switch;
        document.getElementById("t-title").innerText = t.title;
        document.getElementById("t-desc").innerText = t.desc;
        document.getElementById("t-login").innerText = t.login;
        document.getElementById("t-sub").innerText = t.sub;
        document.getElementById("t-email-label").innerText = t.emailL;
        document.getElementById("t-pass-label").innerText = t.passL;
        document.getElementById("t-remember").innerText = t.remember;
        document.getElementById("loginBtn").innerText = t.btn;
      }
      function showToast(msg) {
        const toast = document.getElementById("toast");
        toast.innerText = msg;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 3000);
      }
      window.addEventListener("load", () => {
        const savedEmail = localStorage.getItem("userEmail");
        const savedPass = localStorage.getItem("userPass");
        const isRemembered = localStorage.getItem("rememberMe");
        if (isRemembered === "true" && savedEmail) {
          emailInp.value = savedEmail;
          passInp.value = savedPass;
          rememberChkbx.checked = true;
        }
      });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const t = translations[currentLang];
        document.getElementById("emailErr").innerText = "";
        document.getElementById("passErr").innerText = "";
        if (!emailInp.value.includes("@")) {
          document.getElementById("emailErr").innerText = t.errEmail;
          return;
        }
        if (passInp.value.length < 6) {
          document.getElementById("passErr").innerText = t.errPass;
          return;
        }
        if (rememberChkbx.checked) {
          localStorage.setItem("userEmail", emailInp.value);
          localStorage.setItem("userPass", passInp.value);
          localStorage.setItem("rememberMe", "true");
        } else {
          localStorage.removeItem("userEmail");
          localStorage.removeItem("userPass");
          localStorage.setItem("rememberMe", "false");
        }
        showToast(t.success);
        setTimeout(() => {
          window.location.href = "exam.html";
        }, 2000);
      });
      const canvas = document.getElementById("bg");
      const ctx = canvas.getContext("2d");
      let particles = [];
      function initCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      class Particle {
        constructor() {
          this.x = Math.random() * canvas.width;
          this.y = Math.random() * canvas.height;
          this.size = Math.random() * 1.5;
          this.speedX = Math.random() * 1 - 0.5;
          this.speedY = Math.random() * 1 - 0.5;
        }
        update() {
          this.x += this.speedX;
          this.y += this.speedY;
          if (this.x > canvas.width) this.x = 0;
          if (this.x < 0) this.x = canvas.width;
          if (this.y > canvas.height) this.y = 0;
          if (this.y < 0) this.y = canvas.height;
        }
        draw() {
          ctx.fillStyle = "rgba(79, 70, 229, 0.4)";
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      function createParticles() {
        for (let i = 0; i < 80; i++) particles.push(new Particle());
      }
      function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p) => {
          p.update();
          p.draw();
        });
        requestAnimationFrame(animate);
      }
      window.addEventListener("resize", initCanvas);
      initCanvas();
      createParticles();
      animate();
    </script>
    <script>
      (function () {
        var b =
          sessionStorage.getItem("examBlocked") ||
          (window.name && window.name.indexOf("EXAM_BLOCKED") === 0);
        if (b) {
          sessionStorage.setItem("examBlocked", "1");
          var d = document.createElement("div");
          d.id = "blockOverlay";
          d.style.cssText =
            "position:fixed;top:0;left:0;width:100%;height:100%;background:#050816;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;padding:40px;";
          d.innerHTML =
            '<div style="font-size:5rem;margin-bottom:20px;">🚫</div><h1 style="color:#ff4d4d;font-size:2rem;margin-bottom:15px;">تم حظر حسابك</h1><p style="color:#ff4d4d;font-size:1.2rem;margin:20px;">تم إنهاء الامتحان بسبب محاولة الغش.</p><p style="color:#94a3b8;font-size:1rem;">يرجى التواصل مع المشرف لإعادة تفعيل حسابك.</p><p style="color:#64748b;font-size:0.9rem;margin-top:30px;">لإعادة المحاولة، اطلب من المشرف مسح بيانات التصفح لهذا الموقع</p>';
          document.body.appendChild(d);
          var f = document.getElementById("form");
          if (f) {
            var inp = f.querySelectorAll("input,button");
            inp.forEach(function (el) {
              el.disabled = true;
            });
          }
        }
      })();
    </script>
  </body>
</html>
## exam.html
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>AI Monitor - Exam Room</title>

    <!-- مكتبات الذكاء الاصطناعي -->
    <script src="https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh"></script>
    <script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils"></script>
    <script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs" crossorigin="anonymous"></script>
    <script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd" crossorigin="anonymous"></script>

    <!-- ملفات التنسيق -->
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/chatbot.css">
</head>
<body>
<script>if(sessionStorage.getItem('examBlocked')||(window.name&&window.name.indexOf('EXAM_BLOCKED')===0)){sessionStorage.setItem('examBlocked','1');document.write('<div style="position:fixed;top:0;left:0;width:100%;height:100%;background:#050816;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;padding:40px;"><div style="font-size:5rem;margin-bottom:20px;">🚫</div><h1 style="color:#ff4d4d;font-size:2rem;margin-bottom:15px;">تم حظر الوصول</h1><p style="color:#ff4d4d;font-size:1.2rem;margin:20px 0;">تم إنهاء الامتحان بسبب محاولة الغش.</p><p style="color:#94a3b8;font-size:1rem;">يرجى التواصل مع المشرف لإعادة تفعيل حسابك.</p></div>');window.stop();}</script>

    <!-- المودال: تعليمات الامتحان -->
    <div id="custom-modal">
        <div class="modal-content">
            <h2>⚠️ تعليمات الامتحان</h2>
            <p id="modal-text">
                يرجى العلم أن هذا الامتحان مراقب بالذكاء الاصطناعي.
                يمنع مغادرة وضع ملء الشاشة أو استخدام الهاتف.
            </p>
            <button id="start-exam-btn">أوافق وابدأ الآن</button>
        </div>
    </div>

    <!-- تنبيهات الغش -->
    <div id="cheat-warning"></div>

    <!-- زر About -->
    <a href="about.html" id="about-nav-btn" style="
        position: fixed; top: 20px; left: 20px; z-index: 1000;
        background: rgba(255,255,255,0.1); backdrop-filter: blur(10px);
        color: #fff; padding: 8px 20px; border-radius: 20px;
        border: 1px solid rgba(255,255,255,0.2); text-decoration: none;
        font-weight: bold; font-size: 14px; transition: 0.3s;">
        ℹ️ About System
    </a>

    <div class="container">
        <!-- الجانب الأيسر: الكاميرا -->
        <div class="camera-side">
            <div class="system-box">
                ⏱ <span id="timer-display">00:00</span>
                ⚠ <span id="disconnect-display">0</span>/3
                🔋 <span id="battery-level">--</span>
                🌐 <span id="connection-status">--</span>
            </div>
            <div class="camera-container">
                <video id="webcam" autoplay playsinline></video>
                <canvas id="ai-canvas"></canvas>
            </div>
        </div>

        <!-- الجانب الأيمن: الأسئلة (مخفية لحين التعرف على الوجه) -->
        <div class="questions hidden">
            <h2 id="question-text">جاري تحميل الأسئلة...</h2>
            <div id="options-container"></div>
            <div id="waiting-for-face" style="display:flex; flex-direction:column; align-items:center; justify-content:center; flex:1; color:#94a3b8;">
                <p style="font-size:1.5rem;">👤</p>
                <p style="font-size:1.2rem;">يرجى الجلوس أمام الكاميرا...</p>
                <p style="font-size:0.9rem;">في انتظار التعرف على الوجه</p>
            </div>
            <div class="questions-footer">
                <div class="questions-buttons">
                    <button id="prev-btn">السابق</button>
                    <button id="next-btn">التالي</button>
                    <button id="submit-btn" class="danger">إنهاء الامتحان</button>
                </div>
                <progress id="progress-bar" value="0" max="100"></progress>
            </div>
        </div>
    </div>

    <!-- الشات بوت (مدار من ui.js / initChatUI) -->
    <div id="chatToggle">💬</div>
    <div id="chatbot" class="hidden">
        <div id="chatHeader">الدعم الفني <span id="closeChat">✖</span></div>
        <div id="chatMessages"></div>
    </div>

    <!-- خلفية النجوم -->
    <canvas id="stars-canvas"></canvas>

    <!--
        ✅ BUG 5 FIX: stars.js loaded as plain script (it's an IIFE, not an ES module).
        ✅ BUG 5 FIX: CHATBOT.js removed — it targets different DOM IDs (chat-container,
           chat-icon) that belong to a different page. The chatbot here is initChatUI() in ui.js.
        ✅ BUG 6 FIX: src changed from "js/app.js" to "js/app.js" — keep ALL js files
           inside the js/ folder (state.js, camera.js, ui.js, etc.) so relative imports resolve.
           If your files are in the root, change this to src="app.js".
    -->
    <script src="js/stars.js"></script>
    <script type="module" src="js/app.js"></script>

</body>
</html>

## about.html
<!doctype html>
<html lang="ar" dir="rtl" id="main-html">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>About Us - AI Monitor</title>
    <style>
      :root {
        --primary: #4f46e5;
        --secondary: #06b6d4;
        --bg-dark: #050816;
        --glass: rgba(255, 255, 255, 0.08);
        --text-gray: #94a3b8;
        --hover-card: rgba(79, 70, 229, 0.25);
      }

      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
        transition: all 0.3s ease;
      }

      body {
        background: var(--bg-dark);
        color: #fff;
        line-height: 1.6;
        overflow-x: hidden;
      }
      canvas {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: -1;
      }

      .lang-switch {
        position: fixed;
        top: 20px;
        left: 20px;
        z-index: 100;
      }
      .lang-btn {
        background: var(--primary);
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 30px;
        cursor: pointer;
        font-weight: bold;
        box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);
      }

      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 40px 20px;
        z-index: 1;
      }

      .intro-section {
        text-align: center;
        margin-bottom: 80px;
        padding: 40px;
        background: var(--glass);
        backdrop-filter: blur(15px);
        border-radius: 24px;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }

      .features-grid:hover .feature-item,
      .team-grid:hover .card-container {
        opacity: 0.3;
        filter: blur(2px);
      }

      .features-grid .feature-item:hover,
      .team-grid .card-container:hover {
        opacity: 1;
        filter: blur(0);
        transform: scale(1.05);
        background: var(--hover-card);
      }

      .features-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 20px;
        margin-top: 30px;
        text-align: right;
      }
      .feature-item {
        background: rgba(255, 255, 255, 0.03);
        padding: 15px;
        border-radius: 12px;
        border-right: 4px solid var(--primary);
        cursor: pointer;
      }

      .team-section {
        margin-bottom: 80px;
      }
      .team-title {
        text-align: center;
        font-size: 2.5rem;
        margin-bottom: 40px;
        color: var(--secondary);
      }
      .team-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 30px;
      }

      .card-container {
        height: 380px;
        perspective: 1200px;
      }
      .card-inner {
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform 0.7s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .card-container:hover .card-inner {
        transform: rotateY(180deg);
      }

      .card-front,
      .card-back {
        position: absolute;
        width: 100%;
        height: 100%;
        backface-visibility: hidden;
        border-radius: 20px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(255, 255, 255, 0.15);
      }

      .card-front {
        background: var(--glass);
        backdrop-filter: blur(10px);
      }
      .card-back {
        background: linear-gradient(135deg, var(--primary), #312e81);
        transform: rotateY(180deg);
        padding: 30px;
        text-align: center;
      }

      .member-img {
        width: 150px;
        height: 150px;
        border-radius: 50%;
        margin-bottom: 20px;
        border: 4px solid var(--secondary);
        object-fit: cover;
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
      }

      .card-front h3 {
        font-size: 1.5rem;
        color: #fff;
        margin-bottom: 5px;
      }
      .card-front p {
        color: var(--secondary);
        font-weight: bold;
      }
      .card-back h3 {
        margin-bottom: 15px;
        color: #fff;
        border-bottom: 2px solid var(--secondary);
        padding-bottom: 5px;
      }
      .card-back p {
        font-size: 0.95rem;
        line-height: 1.8;
        color: #e2e8f0;
      }

      .partners {
        display: flex;
        justify-content: center;
        gap: 50px;
        align-items: center;
        flex-wrap: wrap;
        margin-top: 40px;
      }
      .partner-link img {
        height: 90px;
        transition: 0.4s;
        filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.1));
      }
      .partner-link img:hover {
        transform: scale(1.15);
        filter: drop-shadow(0 0 20px var(--secondary));
      }

      .tech-section {
        text-align: center;
        margin-top: 60px;
        padding-top: 40px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }
      .icon-group {
        display: flex;
        justify-content: center;
        gap: 35px;
        flex-wrap: wrap;
        margin-bottom: 50px;
      }
      .tech-icon {
        filter: grayscale(1) invert(1);
        opacity: 0.6;
        width: 55px;
        transition: 0.4s;
        cursor: help;
      }
      .tech-icon:hover {
        filter: grayscale(0) invert(0);
        opacity: 1;
        transform: scale(1.2) rotate(10deg);
      }
    </style>
  </head>
  <body>
    <!-- ================= زرار الرجوع ================= -->

    <!-- زرار الرجوع المظبوط -->
    <a
      href="exam.html"
      id="back-to-exam"
      style="
        position: fixed;
        bottom: 20px;
        left: 20px;
        box-shadow: 0 4px 15px rgba(79, 70, 229, 0.3);
        background: var(--bg-dark);
        color: var(--secondary);
        border: 2px solid var(--primary);
        padding: 12px 24px;
        border-radius: 30px;
        text-decoration: none;
        font-weight: bold;
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 8px;
      "
    >
      <span>←</span> Back to Exam
    </a>

    <div class="lang-switch">
      <button class="lang-btn" onclick="toggleLanguage()" id="langBtn">
        English
      </button>
    </div>

    <canvas id="bg"></canvas>

    <div class="container">
      <section class="intro-section">
        <h1 id="introTitle">عن نظام الرقيب الذكي</h1>
        <p id="introDesc">
          منصة رقمية رائدة تستخدم الذكاء الاصطناعي لضمان بيئة اختبار عادلة
          ونزيهة، حيث ندمج تكنولوجيا الرؤية الحاسوبية مع واجهات مستخدم تفاعلية.
        </p>
        <div class="features-grid" id="featuresGrid"></div>
      </section>

      <section class="team-section">
        <h2 class="team-title" id="teamTitle">فريق التطوير</h2>
        <div class="team-grid" id="teamGrid"></div>
      </section>

      <section class="tech-section">
        <div class="icon-group">
          <img
            class="tech-icon"
            src="https://cdn-icons-png.flaticon.com/512/732/732212.png"
            title="HTML5"
          />
          <img
            class="tech-icon"
            src="https://cdn-icons-png.flaticon.com/512/732/732190.png"
            title="CSS3"
          />
          <img
            class="tech-icon"
            src="https://cdn-icons-png.flaticon.com/512/5968/5968292.png"
            title="JavaScript"
          />
          <img
            class="tech-icon"
            src="https://cdn-icons-png.flaticon.com/512/2103/2103633.png"
            title="Computer Vision"
          />
          <img
            class="tech-icon"
            src="https://cdn-icons-png.flaticon.com/512/4712/4712035.png"
            title="Chatbot"
          />
        </div>
        <div class="partners">
          <a href="https://sphinx.edu.eg" target="_blank" class="partner-link">
            <img src="ImageHandler.png" alt="Sphinx University" />
          </a>
          <a href="https://iti.gov.eg" target="_blank" class="partner-link">
            <img src="R.png" alt="ITI" />
          </a>
        </div>
      </section>
    </div>

    <script>
      let currentLang = "ar";

      const translations = {
        ar: {
          btn: "English",
          introTitle: "عن نظام الرقيب الذكي",
          introDesc:
            "منصة رقمية رائدة تستخدم الذكاء الاصطناعي لضمان بيئة اختبار عادلة ونزيهة، حيث ندمج تكنولوجيا الرؤية الحاسوبية مع واجهات مستخدم تفاعلية.",
          teamTitle: "فريق التطوير",
          features: [
            { icon: "🔍", t: "تتبع العين", d: "تحليل اتجاه النظر لكشف الغش." },
            {
              icon: "🗣️",
              t: "التعرف على الصوت",
              d: "كشف الهمس والتحدث أثناء اللجنة.",
            },
            {
              icon: "👥",
              t: "كشف العناصر",
              d: "رصد الهواتف أو الأشخاص الإضافيين.",
            },
            { icon: "🤖", t: "دعم فني", d: "مساعد ذكي مدمج لحل مشاكل الطالب." },
          ],
          team: [
            {
              name: "Ali Sayed",
              role: "AI Lead & System Architect",
              backT: "Programming tasks",
              backD:
                '"Lead the development of the core Computer Vision engine, specializing in real-time gaze tracking and behavior analysis. Architected the seamless integration of AI models into the web interface to deliver an automated and secure monitoring experience"',
              img: "member1.jpg",
            },
            {
              name: "George Emeel",
              role: "Dynamic Web Developer",
              backT: "Programming tasks",
              backD:
                '"Developed the interactive Chatbot using JSON data structures for automated responses. Implemented AJAX techniques to handle asynchronous data fetching, ensuring a fast and responsive user experience"',
              img: "member2.jpg",
            },
            {
              name: "Ahmed Zakaria",
              role: "Logic Developer",
              backT: "Programming tasks",
              backD:
                '"Specialized in developing the anti-cheating logic and real-time alert systems. Crafted the complex detection rules for multiple person recognition and movement analysis"',
              img: "member3.jpg",
            },
            {
              name: "Ahmed Mohammed",
              role: "Frontend Specialist",
              backT: "Programming tasks",
              backD:
                '"Focused on building the responsive user interface and securing the platform. Implemented security protocols to prevent data tampering and ensured high performance during live monitoring"',
              img: "member4.jpg",
            },
          ],
        },
        en: {
          btn: "العربية",
          introTitle: "About AI Monitor",
          introDesc:
            "A leading digital platform using AI to ensure a fair testing environment by integrating computer vision with interactive interfaces.",
          teamTitle: "Development Team",
          features: [
            {
              icon: "🔍",
              t: "Gaze Tracking",
              d: "Analyzing eye direction to detect cheating.",
            },
            {
              icon: "🗣️",
              t: "Voice Detection",
              d: "Detecting whispering and talking during sessions.",
            },
            {
              icon: "👥",
              t: "Object Detection",
              d: "Detecting phones or extra persons.",
            },
            {
              icon: "🤖",
              t: "Tech Support",
              d: "Integrated smart assistant to help students.",
            },
          ],
          team: [
            {
              name: "Ali Sayed",
              role: "AI Lead & System Architect",
              backT: "Programming tasks",
              backD:
                '"Lead the development of the core Computer Vision engine, specializing in real-time gaze tracking and behavior analysis. Architected the seamless integration of AI models into the web interface to deliver an automated and secure monitoring experience"',
              img: "member1.jpg",
            },
            {
              name: "George Emeel",
              role: "Dynamic Web Developer",
              backT: "Programming tasks",
              backD:
                '"Developed the interactive Chatbot using JSON data structures for automated responses. Implemented AJAX techniques to handle asynchronous data fetching, ensuring a fast and responsive user experience"',
              img: "member2.jpg",
            },
            {
              name: "Ahmed Zakaria",
              role: "Logic Developer",
              backT: "Programming tasks",
              backD:
                '"Specialized in developing the anti-cheating logic and real-time alert systems. Crafted the complex detection rules for multiple person recognition and movement analysis"',
              img: "member3.jpg",
            },
            {
              name: "Ahmed Mohammed",
              role: "Frontend Specialist",
              backT: "Programming tasks",
              backD:
                '"Focused on building the responsive user interface and securing the platform. Implemented security protocols to prevent data tampering and ensured high performance during live monitoring"',
              img: "member4.jpg",
            },
          ],
        },
      };

      function toggleLanguage() {
        currentLang = currentLang === "ar" ? "en" : "ar";
        const html = document.getElementById("main-html");
        html.dir = currentLang === "ar" ? "rtl" : "ltr";
        html.lang = currentLang;
        renderContent();
      }

      function renderContent() {
        const t = translations[currentLang];
        document.getElementById("langBtn").innerText = t.btn;
        document.getElementById("introTitle").innerText = t.introTitle;
        document.getElementById("introDesc").innerText = t.introDesc;
        document.getElementById("teamTitle").innerText = t.teamTitle;

        const featGrid = document.getElementById("featuresGrid");
        featGrid.innerHTML = t.features
          .map(
            (f) => `
        <div class="feature-item">
            ${f.icon} <b>${f.t}:</b> ${f.d}
        </div>
    `,
          )
          .join("");

        const teamGrid = document.getElementById("teamGrid");
        teamGrid.innerHTML = t.team
          .map(
            (m) => `
        <div class="card-container">
            <div class="card-inner">
                <div class="card-front">
                    <img src="${m.img}" class="member-img">
                    <h3>${m.name}</h3>
                    <p>${m.role}</p>
                </div>
                <div class="card-back">
                    <h3>${m.backT}</h3>
                    <p>${m.backD}</p>
                </div>
            </div>
        </div>
    `,
          )
          .join("");
      }

      const canvas = document.getElementById("bg");
      const ctx = canvas.getContext("2d");
      let particles = [];
      function initCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      class Particle {
        constructor() {
          this.x = Math.random() * canvas.width;
          this.y = Math.random() * canvas.height;
          this.size = Math.random() * 1.5;
          this.speedX = Math.random() * 1 - 0.5;
          this.speedY = Math.random() * 1 - 0.5;
        }
        update() {
          this.x += this.speedX;
          this.y += this.speedY;
          if (this.x > canvas.width) this.x = 0;
          if (this.x < 0) this.x = canvas.width;
          if (this.y > canvas.height) this.y = 0;
          if (this.y < 0) this.y = canvas.height;
        }
        draw() {
          ctx.fillStyle = "rgba(79, 70, 229, 0.4)";
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      function createParticles() {
        for (let i = 0; i < 80; i++) particles.push(new Particle());
      }
      function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p) => {
          p.update();
          p.draw();
        });
        requestAnimationFrame(animate);
      }
      window.addEventListener("resize", initCanvas);
      initCanvas();
      createParticles();
      animate();
      renderContent();
    </script>
  </body>
</html>

## questions.json
[
  {
    "id": 1,
    "question": "Choose the correct sentence:",
    "options": [
      "She go to school every day.",
      "She goes to school every day.",
      "She going to school every day.",
      "She gone to school every day."
    ],
    "answer": 1
  },
  {
    "id": 2,
    "question": "What is the past tense of 'eat'?",
    "options": ["eated", "ate", "eaten", "eating"],
    "answer": 1
  },
  {
    "id": 3,
    "question": "Choose the correct word: I have _____ homework to do.",
    "options": ["many", "much", "few", "little"],
    "answer": 1
  },
  {
    "id": 4,
    "question": "Which word is a synonym of 'happy'?",
    "options": ["sad", "angry", "joyful", "tired"],
    "answer": 2
  },
  {
    "id": 5,
    "question": "Choose the correct preposition: He is good _____ math.",
    "options": ["in", "at", "on", "for"],
    "answer": 1
  },
  {
    "id": 6,
    "question": "What is the plural of 'child'?",
    "options": ["childs", "childes", "children", "childrens"],
    "answer": 2
  },
  {
    "id": 7,
    "question": "Choose the correct sentence:",
    "options": [
      "I didn't went to school.",
      "I didn't go to school.",
      "I don't went to school.",
      "I not go to school."
    ],
    "answer": 1
  },
  {
    "id": 8,
    "question": "Which word is an antonym of 'big'?",
    "options": ["large", "huge", "small", "tall"],
    "answer": 2
  },
  {
    "id": 9,
    "question": "Choose the correct article: _____ apple a day keeps the doctor away.",
    "options": ["A", "An", "The", "No article"],
    "answer": 1
  },
  {
    "id": 10,
    "question": "Complete the sentence: She _____ watching TV now.",
    "options": ["is", "are", "am", "be"],
    "answer": 0
  }
]
  

## chatbot.css
/* 🔘 زرار الشات */
#chatToggle {
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 60px;
    height: 60px;
    background: #25D366;
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    cursor: pointer;
    box-shadow: 0 4px 15px rgba(13, 54, 90, 0.3);
}

/* 💬 الشات */
#chatbot {
    position: fixed;
    bottom: 90px;
    right: 20px;
    width: 320px;
    height: 420px;
    background: linear-gradient(#1e1e2f #2e76db) ;
    border-radius: 16px; 
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 40px 30px rgba(39, 23, 110, 0.6);
    border: 2px solid #2e76db; 
}

.hidden {
    display: none;
}

/* 🔝 الهيدر */
#chatHeader {
    background: linear-gradient(50deg, #1e1e2f, #2e76db);
    padding: 15px;
    font-weight: bold;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

#closeChat {
    cursor: pointer;
    font-size: 16px;
}

/* 💬 الرسائل */
#chatMessages {
    flex: 1;
    padding: 10px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

/* 🧑 رسالة المستخدم */
.user-msg {
    align-self: flex-end;
    background: #4CAF50;
    padding: 8px 12px;
    border-radius: 12px 12px 0 12px;
    max-width: 70%;
    font-size: 14px;
}

/* 🤖 رسالة البوت */
.bot-msg {
    align-self: flex-start;
    background: #2c2c3c;
    padding: 8px 12px;
    border-radius: 12px 12px 12px 0;
    max-width: 70%;
    font-size: 14px;
}

/* ⌨️ input - مخفي */
#chatInput {
    display: none;
}
#chatbot {
    animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
    from {
        transform: translateY(20px);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
}


## style.css
/* الألوان الأساسية */
:root {
    --primary: #4f46e5;
    --danger: #ff4d4d;
    --glass: rgba(255, 255, 255, 0.08);
}

body { margin: 0; font-family: 'Segoe UI', sans-serif; background: #050816; color: #fff; overflow: hidden; }

.container { display: flex; height: 100vh; gap: 20px; padding: 20px; box-sizing: border-box; }

.camera-side { flex: 1; display: flex; flex-direction: column; gap: 15px; }
.camera-container { position: relative; flex: 1; background: #000; border-radius: 15px; overflow: hidden; border: 2px solid var(--primary); }
#webcam { width: 100%; height: 100%; object-fit: cover; }

.questions { flex: 1.5; background: var(--glass); backdrop-filter: blur(10px); border-radius: 15px; padding: 30px; display: flex; flex-direction: column; border: 1px solid rgba(255,255,255,0.1); }
.questions.hidden { display: none; }

/* أزرار التحكم */
.questions-footer { margin-top: auto; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 20px; }
.questions-buttons { display: flex; gap: 10px; margin-bottom: 15px; }
button { flex: 1; padding: 12px; border-radius: 8px; border: none; cursor: pointer; font-weight: bold; transition: 0.3s; }
#submit-btn { background: var(--danger); }

/* التنبيهات */
#cheat-warning {
    position: fixed; top: -100px; left: 50%; transform: translateX(-50%);
    background: var(--danger); padding: 15px 30px; border-radius: 8px;
    transition: 0.5s; z-index: 10001; font-weight: bold;
}
#cheat-warning.show { top: 20px; }

.hidden { display: none !important; }

.results-details {
    max-width: 800px;
    margin: 20px auto;
    text-align: right;
    max-height: 300px;
    overflow-y: auto;
    padding: 0 10px;
}
.result-item {
    font-size: 0.9rem;
    line-height: 1.6;
}


## AJAX.js

import { ExamState } from './state.js';
import { renderResultsPage, renderLockoutScreen } from './ui.js';

export function submitExamViaAJAX(reason) {
    if (ExamState.examProgress.isSubmitted) return;
    ExamState.examProgress.isSubmitted = true;

    const results = computeResults();
    console.log("Exam submitted. Reason:", reason, "Results:", results);

    if (reason === 'cheating') {
        renderLockoutScreen();
    } else {
        renderResultsPage(results);
    }

    const payload = {
        student:       ExamState.studentInfo,
        answers:       ExamState.examProgress.answers,
        violations:    ExamState.warningCount,
        cheatingScore: ExamState.aiStatus.cheatingScore,
        isForced:      !!reason,
        reason:        reason || 'voluntary',
        results:       results,
        submissionTime: new Date().toISOString()
    };

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "https://your-api-endpoint.com/submit", true);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.timeout = 3000;
    xhr.send(JSON.stringify(payload));
}

function computeResults() {
    const questions = window.allQuestions || [];
    const answers = ExamState.examProgress.answers || [];
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const details = [];

    questions.forEach((q, i) => {
        const userAnswer = answers[i];
        if (userAnswer === undefined || userAnswer === null) {
            unanswered++;
            details.push({ question: q.question, userAnswer: null, correctAnswer: q.answer, status: "unanswered" });
        } else if (userAnswer === q.answer) {
            correct++;
            details.push({ question: q.question, userAnswer: userAnswer, correctAnswer: q.answer, status: "correct" });
        } else {
            incorrect++;
            details.push({ question: q.question, userAnswer: userAnswer, correctAnswer: q.answer, status: "incorrect" });
        }
    });

    const total = questions.length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;

    return { correct, incorrect, unanswered, total, score, details };
}
 
## app.js
import { ExamState } from './state.js';
import { submitExamViaAJAX } from './AJAX.js';
import { startProctoring, detectLoop, setExamUICallbacks } from './camera.js';
import { loadExamData, displayQuestions } from './data-loader.js';
import { initChatUI, triggerVisualWarning, updateProgressBar, toggleModal } from './ui.js';
import { initSecurityListeners } from './security.js';

let currentQuestionIndex = 0;
let examQuestions = [];
let examStarted = false;

document.addEventListener('DOMContentLoaded', () => {
    initChatUI();

    const startBtn = document.getElementById('start-exam-btn');
    if (startBtn) {
        startBtn.onclick = async () => {
            try {
                await document.documentElement.requestFullscreen();
                toggleModal(false);
                await startExamSystems();
            } catch (err) {
                alert("فشل الدخول في وضع ملء الشاشة. تأكد من إعطاء الصلاحية.");
                console.error("Fullscreen Error:", err);
            }
        };
    }
});

async function startExamSystems() {
    initSecurityListeners();

    const videoElement   = document.getElementById('webcam');
    const canvasElement  = document.getElementById('ai-canvas');

    if (videoElement && canvasElement) {
        try {
            await startProctoring(videoElement);
            const model = await cocoSsd.load();
            detectLoop(videoElement, canvasElement, model);
        } catch (error) {
            console.error("فشل تشغيل الـ AI:", error);
        }
    }

    try {
        examQuestions = await loadExamData();
        setupNavigation();
        setupSubmitButton();
        startAIMonitoringLoop();
        startBatteryMonitor();
    } catch (error) {
        console.error("فشل تحميل الأسئلة:", error);
        alert("خطأ في تحميل الأسئلة، تأكد من ملف questions.json");
    }

    // Register face detection callbacks
    setExamUICallbacks(
        () => {
            if (examStarted) return;
            examStarted = true;
            const questionsEl = document.querySelector('.questions');
            if (questionsEl) questionsEl.classList.remove('hidden');
            displayQuestions(examQuestions, currentQuestionIndex);
            startTimer();
        },
        () => {
            const questionsEl = document.querySelector('.questions');
            if (questionsEl) questionsEl.classList.add('hidden');
        }
    );
}

// ── Timer ──
function startTimer() {
    const display = document.getElementById('timer-display');
    if (!display) return;

    ExamState.examProgress.timeLeft = 1800;

    const interval = setInterval(() => {
        if (ExamState.examProgress.isSubmitted) { clearInterval(interval); return; }

        ExamState.examProgress.timeLeft--;
        const mins = Math.floor(ExamState.examProgress.timeLeft / 60)
            .toString().padStart(2, '0');
        const secs = (ExamState.examProgress.timeLeft % 60)
            .toString().padStart(2, '0');
        display.textContent = `${mins}:${secs}`;

        if (ExamState.examProgress.timeLeft <= 0) {
            clearInterval(interval);
            submitExamViaAJAX('timeout');
        }
    }, 1000);
}

// ── Battery monitor ──
async function startBatteryMonitor() {
    const display = document.getElementById('battery-level');
    if (!display || !navigator.getBattery) return;

    try {
        const battery = await navigator.getBattery();

        function updateBattery() {
            display.textContent = Math.round(battery.level * 100) + '%';
        }

        updateBattery();
        battery.addEventListener('levelchange', updateBattery);
    } catch (e) {
        console.warn('Battery API not available:', e);
    }
}

// ── Navigation ──
function setupNavigation() {
    const nextBtn = document.getElementById("next-btn");
    const prevBtn = document.getElementById("prev-btn");

    if (nextBtn && prevBtn) {
        nextBtn.onclick = () => {
            if (currentQuestionIndex < examQuestions.length - 1) {
                currentQuestionIndex++;
                displayQuestions(examQuestions, currentQuestionIndex);
                updateProgressBar(currentQuestionIndex + 1, examQuestions.length);
            } else {
                triggerVisualWarning("هذا هو السؤال الأخير!");
            }
        };

        prevBtn.onclick = () => {
            if (currentQuestionIndex > 0) {
                currentQuestionIndex--;
                displayQuestions(examQuestions, currentQuestionIndex);
                updateProgressBar(currentQuestionIndex + 1, examQuestions.length);
            }
        };
    }
}

// ── Submit button ──
function setupSubmitButton() {
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) {
        submitBtn.onclick = () => {
            if (confirm("هل أنت متأكد من إنهاء الامتحان؟")) {
                submitExamViaAJAX();
            }
        };
    }
}

// ── AI monitoring loop ──
function startAIMonitoringLoop() {
    setInterval(() => {
        if (ExamState.examProgress.isSubmitted) return;

        const score = ExamState.aiStatus.cheatingScore;

        if (score >= 100 || ExamState.warningCount >= ExamState.maxWarnings) {
            submitExamViaAJAX('cheating');
        } else if (score >= 70) {
            showVisualWarning("تحذير حرج: سيتم إلغاء الاختبار حال استمرار المخالفة!", "critical");
        } else if (score > 40) {
            showVisualWarning("تنبيه: يرجى التركيز في الشاشة.", "warning");
        }
    }, 1000);
}

function showVisualWarning(msg, type) {
    const box = document.getElementById('cheat-warning');
    if (!box) return;
    box.innerText = msg;
    box.className = (type === "critical") ? "show critical" : "show";
    setTimeout(() => box.classList.remove('show'), 3000);
}
 

## camera.js
import { ExamState } from './state.js';
import { triggerVisualWarning } from './ui.js';

const WARNING_DELAY_MS           = 2000;
const TALKING_FRAME_THRESHOLD    = 5;
const TALKING_DECAY_RATE         = 1;
const GAZE_LEFT_THRESHOLD        = 0.35;
const GAZE_RIGHT_THRESHOLD       = 0.65;
const GAZE_BUFFER_LEN            = 10;
const HEAD_BUFFER_LEN            = 10;
const EYE_BUFFER_LEN             = 10;
const HEAD_TURN_Z_THRESHOLD      = 0.20;
const HEAD_PITCH_UP_THRESHOLD    = 0.15;
const HEAD_PITCH_DOWN_THRESHOLD  = 0.15;
const EAR_CLOSED_THRESHOLD       = 0.20;
const EYE_CLOSED_FRAME_THRESHOLD = 8;
const SCORE_DECAY_RATE_PER_SEC   = 1;
const SCORE_DECAY_INTERVAL_MS    = 1000;
const SCORE_CAP                  = 100;
const PROCESS_INTERVAL           = 5;

const SCORE_WEIGHTS = {
    lookAway:      2 / 30,
    headTurned:    2 / 30,
    talking:       3 / 30,
    eyesClosed:    2 / 30,
    multipleFaces: 5 / 30,
};

const FORBIDDEN             = ['cell phone', 'book', 'laptop'];
const SCORE_THRESHOLD        = 0.40;
const LOOK_AWAY_LIMIT        = 3000;
const VIOLATION_COOLDOWN_MS  = 8000;

const faceMesh = new FaceMesh({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
});

faceMesh.setOptions({
    maxNumFaces: 2,
    refineLandmarks: true,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.5,
});

let cameraInstance    = null;
let lookAwayTimer     = null;
let scoreDecayTimer   = null;
let sendInFlight      = false;
let talkingFrames     = 0;
let eyeClosedFrames   = 0;
let frameCount        = 0;
let singleFaceStreak  = 0;
let examQuestionsShown = false;
let examSessionActive  = false;

const gazeBuffer = [];
const headBuffer = [];
const earBuffer  = [];

// Cooldown tracking per violation type
const violationCooldowns = {};
const VIOLATION_MSG_MAP = {
    gazeLeft:       'تحذير: النظر إلى اليسار ممنوع!',
    gazeRight:      'تحذير: النظر إلى اليمين ممنوع!',
    headTurned:     'تحذير: الوجه غير مواجه للشاشة!',
    headUp:         'تحذير: الوجه غير مواجه للشاشة!',
    headDown:       'تحذير: الوجه غير مواجه للشاشة!',
    eyesClosed:     'تحذير: العيون مغلقة!',
    talking:        'تحذير: التحدث أثناء الامتحان ممنوع!',
    objectsDetected: '',
    noFace:         'تحذير: لا يوجد وجه أمام الكاميرا!',
    multipleFaces:  'تحذير: يوجد أكثر من شخص!',
};

// Callbacks for UI control from app.js
let onExamReady = null;
let onExamHidden = null;

export function setExamUICallbacks(onReady, onHidden) {
    onExamReady = () => {
        examSessionActive = true;
        onReady();
    };
    onExamHidden = onHidden;
}

function pushBuffer(buf, value, maxLen) {
    buf.push(value);
    if (buf.length > maxLen) buf.shift();
}

function bufferMode(buf) {
    if (buf.length === 0) return null;
    const counts = {};
    let best = buf[0], bestCount = 0;
    for (const v of buf) {
        counts[v] = (counts[v] || 0) + 1;
        if (counts[v] > bestCount) { best = v; bestCount = counts[v]; }
    }
    return best;
}

function bufferMean(buf) {
    if (buf.length === 0) return 0;
    return buf.reduce((s, v) => s + v, 0) / buf.length;
}

function calculateFaceArea(landmarks) {
    if (!landmarks || landmarks.length < 469) return 0;
    const w = Math.abs(landmarks[454].x - landmarks[234].x);
    const h = Math.abs(landmarks[152].y - landmarks[10].y);
    return w * h;
}

function irisRatio(iris, outerCorner, innerCorner) {
    const eyeWidth = innerCorner.x - outerCorner.x;
    return Math.abs(eyeWidth) < 1e-6 ? null : (iris.x - outerCorner.x) / eyeWidth;
}

function rawGaze(landmarks) {
    if (!landmarks || landmarks.length < 474) return 'Unknown';
    const leftRatio  = irisRatio(landmarks[468], landmarks[33],  landmarks[133]);
    const rightRatio = irisRatio(landmarks[473], landmarks[263], landmarks[362]);
    if (leftRatio === null || rightRatio === null) return 'Unknown';
    const ratio = (leftRatio + rightRatio) / 2;
    return ratio < GAZE_LEFT_THRESHOLD ? 'Left' : ratio > GAZE_RIGHT_THRESHOLD ? 'Right' : 'Center';
}

function rawHeadPose(landmarks) {
    if (!landmarks || landmarks.length < 469) return 'Center';
    const earZDiff = landmarks[234].z - landmarks[454].z;
    if (Math.abs(earZDiff) > HEAD_TURN_Z_THRESHOLD) return earZDiff > 0 ? 'Right' : 'Left';
    const eyeMidY = (landmarks[33].y + landmarks[263].y) / 2;
    const pitch = landmarks[1].y - eyeMidY;
    if (pitch < -HEAD_PITCH_UP_THRESHOLD) return 'Up';
    if (pitch > HEAD_PITCH_DOWN_THRESHOLD) return 'Down';
    return 'Center';
}

function eyeAspectRatio(p1, p2, p3, p4, p5, p6) {
    const dy1 = Math.abs(p2.y - p6.y), dy2 = Math.abs(p3.y - p5.y), dx = Math.abs(p1.x - p4.x);
    return dx < 1e-6 ? 0 : (dy1 + dy2) / (2 * dx);
}

function updateEyeClosure(landmarks) {
    if (!landmarks || landmarks.length < 474) return false;
    const ear = (
        eyeAspectRatio(landmarks[33], landmarks[160], landmarks[158], landmarks[133], landmarks[153], landmarks[144]) +
        eyeAspectRatio(landmarks[362], landmarks[385], landmarks[387], landmarks[263], landmarks[373], landmarks[380])
    ) / 2;
    pushBuffer(earBuffer, ear, EYE_BUFFER_LEN);
    bufferMean(earBuffer) < EAR_CLOSED_THRESHOLD
        ? eyeClosedFrames++
        : eyeClosedFrames = Math.max(0, eyeClosedFrames - 3);
    return eyeClosedFrames >= EYE_CLOSED_FRAME_THRESHOLD;
}

function updateTalkingFrames(landmarks) {
    if (!landmarks || landmarks.length < 153) return;
    const mouthOpen  = Math.abs(landmarks[13].y - landmarks[14].y);
    const faceHeight = Math.abs(landmarks[152].y - landmarks[10].y);
    (faceHeight > 1e-6 && mouthOpen / faceHeight > 0.06)
        ? talkingFrames = Math.min(talkingFrames + 1, TALKING_FRAME_THRESHOLD + 5)
        : talkingFrames = Math.max(0, talkingFrames - TALKING_DECAY_RATE);
}

function canFireViolation(key) {
    const now = Date.now();
    if (!violationCooldowns[key] || now - violationCooldowns[key] > VIOLATION_COOLDOWN_MS) {
        violationCooldowns[key] = now;
        return true;
    }
    return false;
}

function fireViolation(key, customMsg) {
    if (ExamState.examProgress.isSubmitted) return;
    if (!canFireViolation(key)) return;
    const msg = customMsg || VIOLATION_MSG_MAP[key];
    if (!msg) return;
    ExamState.warningCount++;
    ExamState.lastWarningReason = msg;
    ExamState.aiStatus.cheatingScore = Math.min(SCORE_CAP, ExamState.aiStatus.cheatingScore + 10);
    triggerVisualWarning(msg);
}

function startScoreDecay() {
    scoreDecayTimer = setInterval(() => {
        if (ExamState.aiStatus.cheatingScore > 0) {
            ExamState.aiStatus.cheatingScore = Math.max(
                0, ExamState.aiStatus.cheatingScore - SCORE_DECAY_RATE_PER_SEC
            );
        }
    }, SCORE_DECAY_INTERVAL_MS);
}

function cancelLookAwayTimer() {
    if (lookAwayTimer !== null) { clearTimeout(lookAwayTimer); lookAwayTimer = null; }
}

function resetState() {
    cancelLookAwayTimer();
    talkingFrames = 0; eyeClosedFrames = 0; sendInFlight = false; frameCount = 0;
    singleFaceStreak = 0; examQuestionsShown = false; examSessionActive = false;
    gazeBuffer.length = 0; headBuffer.length = 0; earBuffer.length = 0;
    Object.assign(ExamState.aiStatus, {
        faceDetected: false, multipleFaces: false, isLookingAtScreen: false,
        isTalking: false, headPose: 'Center', eyesClosed: false, cheatingScore: 0,
        lookAwayStart: null
    });
}

faceMesh.onResults((results) => {
    if (ExamState.examProgress.isSubmitted) return;

    frameCount++;
    const shouldProcess = (frameCount % PROCESS_INTERVAL === 0);

    const faces = results.multiFaceLandmarks;
    const hasFaces = faces && faces.length > 0;

    // ── Basic face tracking (every frame) ──
    ExamState.aiStatus.faceDetected = hasFaces;

    if (!hasFaces) {
        ExamState.aiStatus.isLookingAtScreen = false;
        ExamState.aiStatus.multipleFaces = false;
        cancelLookAwayTimer();
        singleFaceStreak = 0;
        if (!examSessionActive && examQuestionsShown) {
            examQuestionsShown = false;
            if (onExamHidden) onExamHidden();
        }
        return;
    }

    ExamState.aiStatus.multipleFaces = faces.length > 1;

    // ── Multiple faces → hide questions (pre-exam), fire warning ──
    if (faces.length > 1) {
        singleFaceStreak = 0;
        if (!examSessionActive && examQuestionsShown) {
            examQuestionsShown = false;
            if (onExamHidden) onExamHidden();
        }
        if (shouldProcess) fireViolation('multipleFaces');
        return;
    }

    // ── Single face → track streak, show questions only pre-exam ──
    singleFaceStreak++;
    if (singleFaceStreak >= 10 && !examQuestionsShown && !examSessionActive) {
        examQuestionsShown = true;
        if (onExamReady) onExamReady();
    }

    // ── Detailed detection (every 5 frames only ──
    if (!shouldProcess) return;

    const student = faces.reduce(
        (best, face) => calculateFaceArea(face) > calculateFaceArea(best) ? face : best,
        faces[0]
    );

    // Gaze
    const gazeDir = bufferMode((pushBuffer(gazeBuffer, rawGaze(student), GAZE_BUFFER_LEN), gazeBuffer));
    if (gazeDir === 'Left') {
        ExamState.aiStatus.isLookingAtScreen = false;
        fireViolation('gazeLeft');
    } else if (gazeDir === 'Right') {
        ExamState.aiStatus.isLookingAtScreen = false;
        fireViolation('gazeRight');
    } else {
        ExamState.aiStatus.isLookingAtScreen = true;
        cancelLookAwayTimer();
    }

    // Head pose
    const headDir = bufferMode((pushBuffer(headBuffer, rawHeadPose(student), HEAD_BUFFER_LEN), headBuffer));
    ExamState.aiStatus.headPose = headDir;
    if (headDir === 'Left' || headDir === 'Right') {
        fireViolation('headTurned');
    } else if (headDir === 'Up') {
        fireViolation('headUp');
    } else if (headDir === 'Down') {
        fireViolation('headDown');
    }

    // Eye closure
    ExamState.aiStatus.eyesClosed = updateEyeClosure(student);
    if (ExamState.aiStatus.eyesClosed) fireViolation('eyesClosed');

    // Talking
    updateTalkingFrames(student);
    ExamState.aiStatus.isTalking = talkingFrames >= TALKING_FRAME_THRESHOLD;
    if (ExamState.aiStatus.isTalking) fireViolation('talking');
});

export async function startProctoring(videoElement) {
    resetState();
    startScoreDecay();
    cameraInstance = new Camera(videoElement, {
        onFrame: async () => {
            if (!sendInFlight) {
                sendInFlight = true;
                try { await faceMesh.send({ image: videoElement }); } finally { sendInFlight = false; }
            }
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
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
        const predictions = await model.detect(canvas, 20);
        const valid = predictions.filter(p => p.score > SCORE_THRESHOLD);

        // Forbidden objects
        valid.forEach(p => {
            if (FORBIDDEN.includes(p.class)) {
                fireViolation('objectsDetected', `تحذير: رُصد جسم ممنوع (${p.class})!`);
            }
        });

        // No face visible
        const facePresent = ExamState.aiStatus.faceDetected || valid.some(p => p.class === 'person');
        if (!facePresent) {
            if (!ExamState.aiStatus.lookAwayStart) ExamState.aiStatus.lookAwayStart = Date.now();
            else if (Date.now() - ExamState.aiStatus.lookAwayStart > LOOK_AWAY_LIMIT) {
                fireViolation('noFace');
                ExamState.aiStatus.lookAwayStart = null;
            }
        } else {
            ExamState.aiStatus.lookAwayStart = null;
        }

        // Multiple people (combine FaceMesh + COCO-SSD)
        const personCount = valid.filter(p => p.class === 'person').length;
        if (personCount > 1 || ExamState.aiStatus.multipleFaces) {
            fireViolation('multipleFaces');
        }

    } catch (e) { console.warn('Detection Error:', e); }

    setTimeout(() => requestAnimationFrame(() => detectLoop(video, canvas, model)), 150);
}

export async function stopProctoring() {
    if (scoreDecayTimer !== null) { clearInterval(scoreDecayTimer); scoreDecayTimer = null; }
    if (cameraInstance  !== null) { await cameraInstance.stop();    cameraInstance  = null; }
    faceMesh.onResults(() => {});
    resetState();
}


## CHATBOT.js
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


## data-loader.js
/**
 * data-loader.js - المسؤول عن جلب الأسئلة باستخدام XMLHttpRequest
 */
import { ExamState } from './state.js';

// مصفوفة تخزين الأسئلة عالمياً ليسهل الوصول إليها
window.allQuestions = []; 

/**
 * دالة تحميل الأسئلة
 */
export function loadExamData() {
    return new Promise((resolve, reject) => {
        var xhr = new XMLHttpRequest(); 
        
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    window.allQuestions = JSON.parse(xhr.responseText);
                    console.log("Questions Loaded Successfully");
                    resolve(window.allQuestions); 
                } else {
                    reject("Failed to load questions: " + xhr.status);
                }
            }
        };

        xhr.open("GET", "questions.json", true);
        xhr.send();
    });
}

/**
 * دالة عرض السؤال في واجهة المستخدم
 */
export function displayQuestions(questions, index) {
    var container = document.getElementById("options-container"); 
    var titleContainer = document.getElementById("question-text");

    if (!container || !titleContainer || !questions || !questions[index]) return;

    let q = questions[index];

    titleContainer.textContent = q.question || q.text;
    
    container.innerHTML = ""; 

    q.options.forEach(function (opt, i) {
        var label = document.createElement("label");
        label.className = "option-label"; 
        label.style.display = "block";
        label.style.marginBottom = "15px";
        label.style.cursor = "pointer";

        var radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "exam-option";
        radio.value = i;
        radio.style.marginLeft = "10px";

        if (ExamState.examProgress.answers[index] === i) {
            radio.checked = true;
        }

        radio.addEventListener("change", function () {
            ExamState.examProgress.answers[index] = i;
        });

        label.appendChild(radio);
        label.appendChild(document.createTextNode(opt));
        
        container.appendChild(label);
    });
}

## security.js
import { ExamState } from './state.js';
import { triggerVisualWarning } from './ui.js';
import { submitExamViaAJAX } from './AJAX.js';

export function initSecurityListeners() {
    // 1. منع النسخ والقائمة اليمين
    document.oncopy = (e) => {
        e.preventDefault();
        applySecurityViolation('محاولة نسخ المحتوى!');
    };

    document.oncontextmenu = (e) => e.preventDefault();

    // 2. رصد الهروب من التاب (Tab Switching)
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && !ExamState.examProgress.isSubmitted) {
            applySecurityViolation('تحذير: لقد غادرت نافذة الامتحان!');
        }
    });

    // 3. منع أزرار المطورين والـ Screen Capture
    const FORBIDDEN_KEYS = ['f12', 'printscreen'];
    document.onkeydown = (e) => {
        const key = e.key.toLowerCase();
        const isCtrlAction = e.ctrlKey && ['c', 'v', 'u', 's', 'a'].includes(key);

        if ((FORBIDDEN_KEYS.includes(key) || isCtrlAction) && !ExamState.examProgress.isSubmitted) {
            e.preventDefault();
            applySecurityViolation(`مفتاح ممنوع: ${e.key}`);
        }
    };

    // 4. الخروج من وضع ملء الشاشة = إنهاء الامتحان فوراً
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && !ExamState.examProgress.isSubmitted) {
            submitExamViaAJAX('cheating');
        }
    });
}

/**
 * دالة تسجيل المخالفات العادية
 */
function applySecurityViolation(reason) {
    if (ExamState.examProgress.isSubmitted) return;
    ExamState.warningCount++;
    ExamState.lastWarningReason = reason;
    ExamState.aiStatus.cheatingScore = Math.min(100, ExamState.aiStatus.cheatingScore + 15);
    triggerVisualWarning(reason);
}

## stars.js
/* ================= [NEW] ANIMATED STARS BACKGROUND ================= */

(function () {

    const canvas = document.getElementById('stars-canvas');
    const ctx = canvas.getContext('2d');

    const STAR_COUNT = 200;
    let stars = [];

    /* ---- resize ---- */
    function resize() {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    /* ---- helpers ---- */
    function rand(a, b) {
        return a + Math.random() * (b - a);
    }

    /* ---- create one star ---- */
    function createStar() {
        return {
            x          : rand(0, canvas.width),
            y          : rand(0, canvas.height),
            radius     : rand(0.3, 1.8),
            alpha      : rand(0.2, 1),
            speed      : rand(0.002, 0.008),
            twinkleDir : Math.random() > 0.5 ? 1 : -1,
            vx         : rand(-0.05, 0.05),   // حركة أفقية بطيئة
            vy         : rand(-0.05, 0.05),   // حركة رأسية بطيئة
            bright     : Math.random() < 0.08 // ~8% نجوم ساطعة
        };
    }

    /* ---- init ---- */
    function initStars() {
        stars = [];
        for (let i = 0; i < STAR_COUNT; i++) {
            stars.push(createStar());
        }
    }

    /* ---- draw one star ---- */
    function drawStar(s) {
        ctx.save();

        if (s.bright) {
            /* توهج حول النجمة الساطعة */
            const grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 6);
            grd.addColorStop(0,   'rgba(150,180,255,1)');
            grd.addColorStop(0.4, 'rgba(100,140,255,0.4)');
            grd.addColorStop(1,   'rgba(0,0,0,0)');
            ctx.globalAlpha = s.alpha;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius * 6, 0, Math.PI * 2);
            ctx.fillStyle = grd;
            ctx.fill();

            /* خطوط النجمة الساطعة */
            ctx.globalAlpha = s.alpha * 0.7;
            ctx.strokeStyle = 'rgba(180,210,255,0.8)';
            ctx.lineWidth   = 0.5;
            const len = s.radius * 10;
            ctx.beginPath();
            ctx.moveTo(s.x - len, s.y);
            ctx.lineTo(s.x + len, s.y);
            ctx.moveTo(s.x, s.y - len);
            ctx.lineTo(s.x, s.y + len);
            ctx.stroke();
        }

        /* النقطة الأساسية */
        ctx.globalAlpha = s.alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = s.bright ? 'rgba(200,220,255,1)' : 'rgba(255,255,255,1)';
        ctx.fill();

        ctx.restore();
    }

    /* ---- update positions & twinkle ---- */
    function update() {
        stars.forEach(s => {
            /* وميض */
            s.alpha += s.speed * s.twinkleDir;
            if (s.alpha >= 1)   { s.alpha = 1;   s.twinkleDir = -1; }
            if (s.alpha <= 0.1) { s.alpha = 0.1; s.twinkleDir =  1; }

            /* حركة */
            s.x += s.vx;
            s.y += s.vy;

            /* wrap حواف الشاشة */
            if (s.x < 0)             s.x = canvas.width;
            if (s.x > canvas.width)  s.x = 0;
            if (s.y < 0)             s.y = canvas.height;
            if (s.y > canvas.height) s.y = 0;
        });
    }

    /* ---- animation loop ---- */
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        stars.forEach(drawStar);
        update();
        requestAnimationFrame(animate);
    }

    /* ---- start ---- */
    resize();
    initStars();
    animate();

    window.addEventListener('resize', () => {
        resize();
        initStars();
    });

})();

## state.js
/**
 * State.js - المخزن المركزي لحالة الامتحان والمراقبة
 */
export const ExamState = {
    // 1. بيانات الطالب
    studentInfo: {
        name:  localStorage.getItem("userName")  || "Guest",
        id:    "",
        email: localStorage.getItem("userEmail") || ""
    },

    // 2. حالة المتصفح والبيئة
    browserStatus: {
        isFullScreen: false,
        tabSwitches:  0,
        isOnline:     navigator.onLine,
        batteryLevel: 100
    },

    // 3. حالة المراقبة بالذكاء الاصطناعي
    aiStatus: {
        faceDetected:      false,
        multipleFaces:     false,
        isLookingAtScreen: true,
        headPoseOk:        true,
        objectsDetected:   [],
        isTalking:         false,
        cheatingScore:     0,
        headPose:          'Center',
        eyesClosed:        false,
        lookAwayStart:     null
    },

    // 4. تقدم الامتحان
    examProgress: {
        currentQuestionIndex: 0,
        answers:    [],
        timeLeft:   1800,
        isStarted:  false,
        isSubmitted: false
    },

    // 5. نظام التحذيرات
    warningCount:      0,
    maxWarnings:       5,
    lastWarningReason: "",

    // زيادة درجة الغش فقط (لا تزيد warningCount هنا - الكاميرا والأمان يزيده يدوياً)
    updateScore: function(points) {
        this.aiStatus.cheatingScore = Math.min(100, this.aiStatus.cheatingScore + points);
    }
};

## ui.js
/**
 * UI Module - المسؤول عن التأثيرات البصرية وتفاعلات الواجهة فقط
 */
import { ExamState } from './state.js';
import { submitExamViaAJAX } from './AJAX.js';

// ── 1. الشات (Toggle + Questions) ────────────────────────────────────────────
const PROBLEMS = {
    "الكاميرا لا تعمل": ["افتح إعدادات الجهاز → الخصوصية → الكاميرا", "اضغط على القفل بجانب الموقع", "اقفل أي برنامج يستخدم الكاميرا"],
    "لا يطلب إذن الكاميرا": ["فعّل الكاميرا من إعدادات الموقع", "امسح صلاحيات الموقع", "جرّب متصفح آخر"],
    "لم يتم التعرف على الوجه": ["حسّن الإضاءة", "ضع وجهك في المنتصف", "أزل أي حاجز"],
    "تم اكتشاف أكثر من شخص": ["اجلس بمفردك", "اقفل أي شاشة خلفك", "غيّر زاوية الكاميرا"],
    "انقطاع الإنترنت": ["أعد الاتصال بسرعة", "استخدم بيانات الهاتف", "تواصل مع الدعم"],
    "تم تسجيل الخروج": ["سجّل الدخول مرة أخرى", "اقفل الأجهزة الأخرى", "استخدم جهاز واحد"],
    "بطء الموقع": ["اقفل البرامج الثقيلة", "اقترب من الراوتر", "جرّب جهاز آخر"],
    "تجمّد الموقع": ["انتظر قليلاً", "اعمل تحديث", "أعد فتح المتصفح"],
    "زر الإرسال لا يعمل": ["تأكد من الإجابة", "انتظر قليلاً", "جرّب متصفح آخر"],
    "شاشة سوداء": ["اعمل تحديث", "أوقف وضع السكون", "أعد التشغيل"],
};

let currentProblem = "";
let solutionStep = 0;

function addBotMsg(text) {
    const container = document.getElementById("chatMessages");
    if (!container) return;
    const div = document.createElement("div");
    div.className = "bot-msg";
    div.textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function addUserMsg(text) {
    const container = document.getElementById("chatMessages");
    if (!container) return;
    const div = document.createElement("div");
    div.className = "user-msg";
    div.textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function addChoiceButton(text, onClick) {
    const container = document.getElementById("chatMessages");
    if (!container) return;
    const btn = document.createElement("button");
    btn.textContent = text;
    btn.style.cssText = "align-self:flex-start; padding:6px 14px; border-radius:10px; border:none; background:#1a1a3e; color:#fff; cursor:pointer; font-size:13px; margin:2px 4px; box-shadow:0 2px 8px rgba(0,0,0,0.5);";
    btn.onclick = onClick;
    container.appendChild(btn);
    container.scrollTop = container.scrollHeight;
}

function showProblemButtons() {
    const container = document.getElementById("chatMessages");
    if (!container) return;
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "display:flex; flex-wrap:wrap; gap:4px;";
    Object.keys(PROBLEMS).forEach((problem) => {
        const btn = document.createElement("button");
        btn.textContent = problem;
        btn.style.cssText = "padding:6px 10px; border-radius:10px; border:none; background:#1a1a3e; color:#fff; cursor:pointer; font-size:12px; box-shadow:0 2px 6px rgba(0,0,0,0.5);";
        btn.onclick = () => {
            wrapper.remove();
            addUserMsg(problem);
            currentProblem = problem;
            solutionStep = 0;
            showSolution();
        };
        wrapper.appendChild(btn);
    });
    container.appendChild(wrapper);
    container.scrollTop = container.scrollHeight;
}

function showSolution() {
    const steps = PROBLEMS[currentProblem];
    if (!steps) return;
    if (solutionStep < steps.length) {
        addBotMsg(steps[solutionStep]);
        const btnRow = document.createElement("div");
        btnRow.style.cssText = "display:flex; gap:6px;";

        const yesBtn = document.createElement("button");
        yesBtn.textContent = "تم الحل ✓";
        yesBtn.style.cssText = "flex:1; padding:8px; border-radius:8px; border:none; background:#2d7a2d; color:#fff; cursor:pointer; font-size:13px; box-shadow:0 2px 6px rgba(0,0,0,0.4);";
        yesBtn.onclick = () => {
            btnRow.remove();
            addUserMsg("تم الحل");
            addBotMsg("تم حل المشكلة بنجاح 👍");
            addChoiceButton("العودة للبداية", () => { addBotMsg("أهلاً 👋 اختر المشكلة:"); showProblemButtons(); });
        };

        const noBtn = document.createElement("button");
        noBtn.textContent = "لم يتم الحل";
        noBtn.style.cssText = "flex:1; padding:8px; border-radius:8px; border:none; background:#c0392b; color:#fff; cursor:pointer; font-size:13px; box-shadow:0 2px 6px rgba(0,0,0,0.4);";
        noBtn.onclick = () => {
            btnRow.remove();
            addUserMsg("لم يتم الحل");
            solutionStep++;
            showSolution();
        };

        btnRow.appendChild(yesBtn);
        btnRow.appendChild(noBtn);
        document.getElementById("chatMessages").appendChild(btnRow);
    } else {
        addBotMsg("لم يتم الحل، يرجى التواصل مع الدعم: 111211 📞");
        addChoiceButton("العودة للبداية", () => { addBotMsg("أهلاً 👋 اختر المشكلة:"); showProblemButtons(); });
    }
}

export function initChatUI() {
    const chatToggle = document.getElementById("chatToggle");
    const chatbot    = document.getElementById("chatbot");
    const closeChat  = document.getElementById("closeChat");

    if (chatToggle && chatbot) {
        chatToggle.onclick = () => {
            chatbot.classList.toggle("hidden");
            if (!chatbot.classList.contains("hidden")) {
                const container = document.getElementById("chatMessages");
                if (container && container.children.length === 0) {
                    addBotMsg("أهلاً 👋 اختر المشكلة:");
                    showProblemButtons();
                }
                chatbot.style.animation = "fadeIn 0.3s ease";
            }
        };
    }
    if (closeChat) {
        closeChat.onclick = () => {
            chatbot.classList.add("hidden");
            const container = document.getElementById("chatMessages");
            if (container) container.innerHTML = "";
        };
    }
}

// ── 2. تنبيهات الغش ──────────────────────────────────────────────────────────
export function triggerVisualWarning(message) {
    const warningBox = document.getElementById("cheat-warning");
    if (warningBox) {
        warningBox.textContent = `${message} (${ExamState.warningCount}/${ExamState.maxWarnings})`;
        warningBox.classList.add("show");
        setTimeout(() => warningBox.classList.remove("show"), 3000);
    }
    if (ExamState.warningCount >= ExamState.maxWarnings) {
        forceSubmit();
    }
}

// ── 3. Modal ──────────────────────────────────────────────────────────────────
export function toggleModal(show = true) {
    const modal = document.getElementById("custom-modal");
    if (!modal) return;
    show ? modal.classList.remove("hidden") : modal.classList.add("hidden");
}

// ── 4. Progress Bar ───────────────────────────────────────────────────────────
export function updateProgressBar(current, total) {
    const progressBar = document.getElementById("progress-bar");
    if (progressBar) progressBar.value = (current / total) * 100;
}

// ── 5. قفل/فتح الواجهة (عند انقطاع النت) ────────────────────────────────────
export function setInterfaceLocked(isLocked) {
    document.querySelectorAll("button, input[type='radio']").forEach(el => {
        el.disabled      = isLocked;
        el.style.opacity = isLocked ? "0.5" : "1";
    });
}

// ── 6. شاشة التسليم النهائية ──────────────────────────────────────────────────
export function renderSuccessState(results) {
    renderResultsPage(results);
}

export function renderResultsPage(results) {
    const container = document.querySelector(".container");
    if (!container) return;

    let detailsHTML = "";
    if (results && results.details) {
        detailsHTML = `<div class="results-details">`;
        results.details.forEach((d, i) => {
            const icon = d.status === "correct" ? "✅" : d.status === "incorrect" ? "❌" : "⬜";
            const color = d.status === "correct" ? "#4CAF50" : d.status === "incorrect" ? "#ff4d4d" : "#94a3b8";
            detailsHTML += `
                <div class="result-item" style="border-right:3px solid ${color}; padding:8px 12px; margin:6px 0; background:rgba(255,255,255,0.05); border-radius:6px;">
                    <span>${icon}</span> <strong>س${i + 1}:</strong> ${d.question}
                    ${d.status === "incorrect" ? `<br><span style="color:#ff4d4d; font-size:0.85em;">إجابتك: ${d.userAnswer !== null ? (window.allQuestions[i]?.options[d.userAnswer] || d.userAnswer) : "لم تُجب"} | الصحيحة: ${window.allQuestions[i]?.options[d.correctAnswer]}</span>` : ""}
                    ${d.status === "unanswered" ? `<br><span style="color:#94a3b8; font-size:0.85em;">الإجابة الصحيحة: ${window.allQuestions[i]?.options[d.correctAnswer]}</span>` : ""}
                </div>`;
        });
        detailsHTML += `</div>`;
    }

    container.innerHTML = `
        <div style="text-align:center; padding:40px; width:100%; overflow-y:auto;">
            <h1 style="color:#4f46e5; font-size:2.5rem;">✅ تم التسليم</h1>
            <div style="display:flex; justify-content:center; gap:30px; margin:30px 0; flex-wrap:wrap;">
                <div style="background:rgba(76,175,80,0.15); border:1px solid #4CAF50; border-radius:12px; padding:20px 30px; min-width:120px;">
                    <div style="font-size:2rem; color:#4CAF50; font-weight:bold;">${results.correct}</div>
                    <div style="color:#94a3b8; font-size:0.9rem;">إجابة صحيحة</div>
                </div>
                <div style="background:rgba(255,77,77,0.15); border:1px solid #ff4d4d; border-radius:12px; padding:20px 30px; min-width:120px;">
                    <div style="font-size:2rem; color:#ff4d4d; font-weight:bold;">${results.incorrect}</div>
                    <div style="color:#94a3b8; font-size:0.9rem;">إجابة خاطئة</div>
                </div>
                <div style="background:rgba(148,163,184,0.15); border:1px solid #94a3b8; border-radius:12px; padding:20px 30px; min-width:120px;">
                    <div style="font-size:2rem; color:#94a3b8; font-weight:bold;">${results.unanswered}</div>
                    <div style="color:#94a3b8; font-size:0.9rem;">بدون إجابة</div>
                </div>
                <div style="background:rgba(79,70,229,0.15); border:1px solid #4f46e5; border-radius:12px; padding:20px 30px; min-width:120px;">
                    <div style="font-size:2rem; color:#4f46e5; font-weight:bold;">${results.score}%</div>
                    <div style="color:#94a3b8; font-size:0.9rem;">النتيجة</div>
                </div>
            </div>
            <p style="font-size:1.1rem; color:#94a3b8;">إجمالي الأسئلة: ${results.total} | المخالفات: ${ExamState.warningCount}</p>
            ${detailsHTML}
            <p style="margin-top:30px; font-size:1rem; color:#94a3b8;">يمكنك الآن مغادرة الصفحة.</p>
        </div>`;
}

// ── الإنهاء الإجباري ──────────────────────────────────────────────────────────
function forceSubmit() {
    if (ExamState.examProgress.isSubmitted) return;
    submitExamViaAJAX('cheating');
}

// ── شاشة الحظر (الطرد بسبب الغش) ──────────────────────────────────────────────
export function renderLockoutScreen() {
    // Per-tab + window.name (harder for students to find/clear)
    sessionStorage.setItem('examBlocked', '1');
    try { window.name = 'EXAM_BLOCKED_' + Date.now(); } catch(e) {}

    const container = document.querySelector(".container");
    if (!container) return;

    container.innerHTML = `
        <div style="text-align:center; padding:60px; width:100%;">
            <div style="font-size:5rem; margin-bottom:20px;">🚫</div>
            <h1 style="color:#ff4d4d; font-size:2rem; margin-bottom:15px;">تم إنهاء الامتحان</h1>
            <p style="color:#ff4d4d; font-size:1.2rem; margin:20px 0;">
                تم خروجك من الامتحان بسبب محاولة الغش.
            </p>
            <p style="color:#94a3b8; font-size:1rem;">
                يرجى التواصل مع المشرف للسماح لك بالدخول مرة أخرى.
            </p>
            <p style="color:#64748b; font-size:0.9rem; margin-top:40px;">
                تم تسجيل المخالفة. لا يمكنك العودة للامتحان.
            </p>
        </div>`;
}