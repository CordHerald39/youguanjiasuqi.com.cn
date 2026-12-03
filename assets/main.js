/* 油管加速器 youguanjiasuqi.com.cn —— 全站脚本（无第三方依赖） */
(function () {
  'use strict';

  /* ========== 弹窗广告：每次打开页面、每次刷新都会弹出（不做任何记忆） ========== */
  (function () {
    var popup = document.querySelector('.popup-ad');
    if (!popup) { return; }
    var LOCAL_AD = '/assets/ad-popup.png';
    function guardImg(img) {
      if (!img) { return; }
      var broken = function () {
        if (img.getAttribute('data-fb') === '1') { return; }
        img.setAttribute('data-fb', '1');
        img.src = LOCAL_AD;
      };
      if (img.complete && img.naturalWidth === 0) { broken(); }
      img.addEventListener('error', broken);
    }
    document.querySelectorAll('.popup-image, .float-ad-link img, .ad-box img').forEach(function (img) {
      if (img.getAttribute('src') === LOCAL_AD) { return; }
      guardImg(img);
    });

    var mask = document.querySelector('.popup-mask');
    var closeBtn = popup.querySelector('.popup-close');
    var lastFocus = null;

    function open() {
      lastFocus = document.activeElement;
      popup.classList.add('is-visible');
      if (mask) { mask.classList.add('is-visible'); }
      document.documentElement.style.overflow = 'hidden';
      if (closeBtn) { closeBtn.focus({ preventScroll: true }); }
    }
    function close() {
      popup.classList.remove('is-visible');
      if (mask) { mask.classList.remove('is-visible'); }
      document.documentElement.style.overflow = '';
      if (lastFocus && lastFocus.focus) { lastFocus.focus({ preventScroll: true }); }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { setTimeout(open, 800); });
    } else {
      setTimeout(open, 800);
    }

    /* 前进 / 后退 / bfcache 恢复，同样重新弹出 */
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { open(); }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); close(); });
    }
    if (mask) { mask.addEventListener('click', close); }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && popup.classList.contains('is-visible')) { close(); }
    });
  })();

  /* ========== 顶栏广告关闭 ========== */
  var topAd = document.querySelector('.top-ad-bar');
  if (topAd) {
    var tc = topAd.querySelector('.top-ad-close');
    if (tc) { tc.addEventListener('click', function () { topAd.remove(); }); }
  }

  /* ========== 悬浮广告关闭 ========== */
  var floatAd = document.querySelector('.float-ad');
  if (floatAd) {
    var fc = floatAd.querySelector('.float-ad-close');
    if (fc) { fc.addEventListener('click', function () { floatAd.remove(); }); }
  }

  /* ========== 移动端导航 ========== */
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ========== 回到顶部 ========== */
  var toTop = document.querySelector('.to-top');
  if (toTop) {
    window.addEventListener('scroll', function () {
      toTop.classList.toggle('show', window.scrollY > 600);
    }, { passive: true });
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /* ========== 滚动显现 ========== */
  var reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ========== 首页延迟数字轻微浮动（示例数据） ========== */
  var pings = document.querySelectorAll('[data-live-ping]');
  if (pings.length) {
    setInterval(function () {
      pings.forEach(function (el) {
        var base = parseInt(el.getAttribute('data-live-ping'), 10);
        if (isNaN(base)) { return; }
        var v = Math.max(5, base + Math.round((Math.random() - 0.5) * 6));
        el.textContent = v + ' ms';
        el.classList.toggle('hot', v >= 120 && v < 160);
        el.classList.toggle('bad', v >= 160);
      });
    }, 2600);
  }

  /* ========== 免费测速面板（示例输出） ========== */
  var stBtn = document.getElementById('stRun');
  if (stBtn) {
    stBtn.addEventListener('click', function () {
      var out = document.getElementById('stOut');
      var bar = document.getElementById('stBar');
      if (!out) { return; }
      stBtn.disabled = true;
      stBtn.textContent = '诊断中…';
      out.textContent = '正在探测本地出口 → 中转网关 → 目标节点…';
      if (bar) { bar.style.width = '18%'; }
      var steps = [
        ['本地出口 IP 与运营商', '已识别：CMCC / 家宽'],
        ['DNS 解析与污染检测', '正常，解析耗时 11 ms'],
        ['中转网关握手', '成功，TLS 1.3 握手 34 ms'],
        ['目标节点往返延迟', '香港 HK-01 18 ms｜日本 JP-03 32 ms｜新加坡 SG-02 46 ms'],
        ['丢包与抖动', '丢包 0.00%，抖动 1.8 ms'],
        ['综合建议', '当前线路质量优秀，建议直接连接「自动最优」节点']
      ];
      var i = 0;
      var timer = setInterval(function () {
        out.textContent = steps.slice(0, i + 1).map(function (s) { return '· ' + s[0] + '：' + s[1]; }).join('\n');
        if (bar) { bar.style.width = Math.min(100, 18 + (i + 1) * 14) + '%'; }
        i++;
        if (i >= steps.length) {
          clearInterval(timer);
          stBtn.disabled = false;
          stBtn.textContent = '重新诊断';
          if (bar) { bar.style.width = '100%'; }
        }
      }, 620);
    });
  }

  /* ========== 页脚年份 ========== */
  var y = document.getElementById('year');
  if (y) { y.textContent = new Date().getFullYear(); }
})();

