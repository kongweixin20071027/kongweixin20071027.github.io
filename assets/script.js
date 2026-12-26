document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ===== 背景粒子、光晕与旋转光环 =====
  const bgGlow = document.createElement("div");
  bgGlow.className = "bg-glow";
  const bgHalo = document.createElement("div");
  bgHalo.className = "bg-halo";
  const canvas = document.createElement("canvas");
  canvas.className = "bg-particles";
  document.body.prepend(bgGlow, bgHalo, canvas);

  if (!reduceMotion) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    let w = 0;
    let h = 0;
    function resizeParticles() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resizeParticles();
    window.addEventListener("resize", resizeParticles);

    const count = Math.min(72, Math.max(36, Math.floor(window.innerWidth / 18)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.6 + 0.7
    }));

    const LINK_DIST = 130;
    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(125, 180, 255, 0.65)";
        ctx.fill();
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < LINK_DIST * LINK_DIST) {
            const alpha = 0.14 * (1 - dist2 / (LINK_DIST * LINK_DIST));
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = "rgba(100, 160, 255, " + alpha + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(tick);
    }
    tick();
  } else {
    bgHalo.style.display = "none";
    canvas.style.display = "none";
  }

  // ===== 打字机文字轮播 =====
  const typeEl = document.getElementById("typewriter");
  if (typeEl) {
    const phrases = [
      "昆明理工大学 · 通信工程专业学生",
      "通卓262班 · 信息工程与自动化学院",
      "热爱编程，也热爱动手实践",
      "正在探索前端开发的世界"
    ];
    if (reduceMotion) {
      typeEl.textContent = phrases[0];
    } else {
      let pi = 0;
      let ci = 0;
      let deleting = false;
      function type() {
        const text = phrases[pi];
        if (!deleting) {
          ci++;
          typeEl.textContent = text.slice(0, ci);
          if (ci === text.length) {
            deleting = true;
            setTimeout(type, 1800);
            return;
          }
          setTimeout(type, 95);
        } else {
          ci--;
          typeEl.textContent = text.slice(0, ci);
          if (ci === 0) {
            deleting = false;
            pi = (pi + 1) % phrases.length;
            setTimeout(type, 320);
            return;
          }
          setTimeout(type, 42);
        }
      }
      type();
    }
  }

  // ===== 卡片光斑跟随 =====
  document.querySelectorAll(".card, .contact-row").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - rect.left) + "px");
      el.style.setProperty("--my", (e.clientY - rect.top) + "px");
    });
  });

  // ===== 滚动显现 =====
  const targets = document.querySelectorAll(
    ".hero .container > *, .page-head .container > *, .section-title, .grid > *, .slideshow, .timeline-item, .contact-row, .info-list"
  );
  if (!reduceMotion) {
    targets.forEach((el) => el.classList.add("reveal"));
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  targets.forEach((el) => observer.observe(el));

  // ===== 照片集：自动轮播 + 淡入淡出 =====
  const slideshow = document.getElementById("slideshow");
  if (slideshow) {
    const order = [3, 22, 23, 24, 26, 27, 21, 25, 5, 15, 16, 13, 2, 12, 8, 9, 11, 14, 4, 7, 18, 28, 1, 6, 10, 17, 19, 20];
    const photos = order.map((n) => "assets/images/scenery" + String(n).padStart(2, "0") + ".jpg");
    const img = document.getElementById("slideImg");
    const counter = document.getElementById("slideCounter");
    const dotsWrap = document.getElementById("slideDots");
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    let current = 0;
    let timer = null;

    photos.forEach((src, i) => {
      const dot = document.createElement("button");
      dot.className = "dot";
      dot.setAttribute("aria-label", "第" + (i + 1) + "张");
      dot.addEventListener("click", () => {
        go(i);
        restart();
      });
      dotsWrap.appendChild(dot);
    });

    let fading = false;
    function updateMeta() {
      counter.textContent = current + 1 + " / " + photos.length;
      dotsWrap.querySelectorAll(".dot").forEach((d, i) => {
        d.classList.toggle("active", i === current);
      });
    }
    function render() {
      img.src = photos[current];
      updateMeta();
    }
    function go(i) {
      current = (i + photos.length) % photos.length;
      updateMeta();
      if (fading) return;
      fading = true;
      img.classList.add("fading");
      setTimeout(() => {
        img.src = photos[current];
        img.classList.remove("fading");
        fading = false;
      }, 550);
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(() => go(current + 1), 4000);
    }

    prevBtn.addEventListener("click", () => {
      go(current - 1);
      restart();
    });
    nextBtn.addEventListener("click", () => {
      go(current + 1);
      restart();
    });

    render();
    restart();
  }

  // ===== 留言箱：通过邮件客户端发送 =====
  const form = document.getElementById("messageForm");
  const formNote = document.getElementById("formNote");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const mailLink = document.querySelector('.contact-row a[href^="mailto:"]');
      const to = mailLink
        ? mailLink.getAttribute("href").replace("mailto:", "")
        : "2958435518@qq.com";
      const subject = encodeURIComponent("来自个人网站的留言 - " + name);
      const body = encodeURIComponent(
        "留言人：" + name + "\n邮箱：" + (email || "未填写") + "\n\n" + message
      );
      formNote.textContent = "正在打开你的邮箱客户端…";
      window.location.href = "mailto:" + to + "?subject=" + subject + "&body=" + body;
      setTimeout(() => {
        formNote.textContent = "已打开邮箱客户端，发送后即可送达。";
      }, 600);
    });
  }
});
