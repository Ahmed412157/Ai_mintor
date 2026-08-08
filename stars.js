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