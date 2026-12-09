/* Dialed Coffee mirror — own code. Lenis + GSAP vendored locally. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";

  /* ---------- Loader: counter 0->100, minimum duration, hard failsafe ---------- */
  var loader = $("#loader"), pctEl = $("#loadPct"), loaderDone = false;
  function finishLoader() {
    if (loaderDone) return; loaderDone = true;
    loader.classList.add("done");
    setTimeout(function () { loader.style.display = "none"; }, 900);
  }
  var start = Date.now(), pct = 0;
  var tick = setInterval(function () {
    pct = Math.min(100, Math.round(((Date.now() - start) / 1600) * 100));
    pctEl.textContent = pct;
    if (pct >= 100) { clearInterval(tick); setTimeout(finishLoader, 500); }
  }, 40);
  setTimeout(finishLoader, 3500); /* failsafe: never trap the user behind the loader */

  /* If GSAP failed to load, never leave reveal elements hidden. */
  if (!hasGsap) {
    $$(".rv-hero,.rv-left,.rv-right,.rv-up,.rv-zoom").forEach(function (el) {
      el.style.opacity = "1"; el.style.transform = "none";
    });
  }

  /* ---------- Lenis smooth scroll + GSAP ---------- */
  var lenis = null;
  if (typeof window.Lenis !== "undefined" && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    if (hasGsap) {
      lenis.on("scroll", function () { if (window.ScrollTrigger) ScrollTrigger.update(); });
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  function scrollToEl(target, offset) {
    if (lenis) lenis.scrollTo(target, { offset: offset || 0, duration: 1.2 });
    else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- Flavours ---------- */
  var FLAVOURS = [
    { key: "black", name: "Original Black", canClass: "can--red", price: "$45.99",
      props: [{ t: "bean", x: "8%", y: "18%", r: -18 }, { t: "bean", x: "78%", y: "12%", r: 24 }, { t: "bean", x: "14%", y: "68%", r: 40 }, { t: "bean", x: "84%", y: "72%", r: -30 }] },
    { key: "vanilla", name: "Toasted Vanilla", canClass: "can--blue", price: "$45.99",
      props: [{ t: "flower", x: "9%", y: "16%", r: 0 }, { t: "flower", x: "80%", y: "10%", r: 0 }, { t: "bean", x: "12%", y: "66%", r: 20 }, { t: "bean", x: "82%", y: "70%", r: -22 }, { t: "flower", x: "62%", y: "82%", r: 0 }] },
    { key: "mocha", name: "Smooth Mocha", canClass: "can--maroon", price: "$45.99",
      props: [{ t: "choc", x: "8%", y: "16%", r: -14 }, { t: "choc", x: "80%", y: "12%", r: 18 }, { t: "bean", x: "13%", y: "68%", r: 30 }, { t: "choc", x: "83%", y: "70%", r: -20 }, { t: "bean", x: "60%", y: "84%", r: 10 }] }
  ];
  var sticky = $("#flavourSticky"), flavourName = $("#flavourName"), flavourCan = $("#flavourCan"),
      flavourCanSub = $("#flavourCanSub"), propsBox = $("#flavourProps"),
      miniName = $("#miniName"), miniPrice = $("#miniPrice"), miniCan = $("#miniCan"),
      currentFlavour = 0;

  function renderProps(f) {
    propsBox.innerHTML = f.props.map(function (p) {
      if (p.t === "bean") return '<span class="bean" style="left:' + p.x + ';top:' + p.y + ';transform:rotate(' + p.r + 'deg)"></span>';
      if (p.t === "choc") return '<span class="choc" style="left:' + p.x + ';top:' + p.y + ';transform:rotate(' + p.r + 'deg)"></span>';
      return '<span class="flower" style="left:' + p.x + ';top:' + p.y + '"><i></i><i></i><i></i><i></i><i></i><b></b></span>';
    }).join("");
  }
  function setFlavour(i, fromScroll) {
    i = Math.max(0, Math.min(FLAVOURS.length - 1, i));
    var f = FLAVOURS[i];
    var changed = i !== currentFlavour;
    currentFlavour = i;
    sticky.setAttribute("data-flavour", f.key);
    flavourName.textContent = f.name;
    flavourCanSub.textContent = f.name;
    flavourCan.className = "can " + f.canClass;
    miniName.textContent = f.name;
    miniPrice.textContent = f.price;
    miniCan.className = "can can--mini " + f.canClass;
    $$(".flavour-thumbs button").forEach(function (b) {
      var on = b.getAttribute("data-flavour") === f.key;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (changed) {
      renderProps(f);
      if (hasGsap && !reduceMotion) {
        gsap.fromTo(flavourName, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" });
        gsap.fromTo(flavourCan, { y: 20, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" });
      }
    }
  }
  renderProps(FLAVOURS[0]);

  /* Scroll-driven flavour: pinned panel is 320vh, one flavour per third. */
  var pin = $(".flavour-pin");
  function flavourFromScroll() {
    var rect = pin.getBoundingClientRect();
    var total = rect.height - window.innerHeight;
    var p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
    setFlavour(p < 0.34 ? 0 : p < 0.67 ? 1 : 2, true);
  }
  window.addEventListener("scroll", flavourFromScroll, { passive: true });

  $$(".flavour-thumbs button").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = FLAVOURS.findIndex(function (f) { return f.key === b.getAttribute("data-flavour"); });
      var rect = pin.getBoundingClientRect();
      var target = window.scrollY + rect.top + (i / 2) * (rect.height - window.innerHeight);
      setFlavour(i, false);
      scrollToEl(target);
    });
  });

  /* ---------- Hero motion: can rise/scale on scroll, papers drift ---------- */
  if (hasGsap && window.ScrollTrigger && !reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.to("#heroCan", { y: -60, scale: 1.06, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".paper.p1", { y: -90, rotation: -4, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".paper.p2", { y: -140, rotation: 12, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".paper.p4", { y: -70, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to("#heroCan .can", { y: 10, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to("#flavourCan", { y: 12, duration: 2.8, yoyo: true, repeat: -1, ease: "sine.inOut" });
    /* Per-section arrivals — each section its own direction, not one default fade. */
    [[".rv-hero", { y: 36 }], [".rv-up", { y: 28 }], [".rv-left", { x: -36 }], [".rv-right", { x: 36 }], [".rv-zoom", { scale: 0.94 }]]
      .forEach(function (pair) {
        gsap.utils.toArray(pair[0]).forEach(function (el) {
          gsap.fromTo(el, Object.assign({ opacity: 0 }, pair[1]),
            { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.9, ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 88%" } });
        });
      });
    /* Header inverts over dark sections. */
    var header = $("#siteHeader");
    [".flavour-sticky", ".ingredients", ".testimonials"].forEach(function (sel) {
      ScrollTrigger.create({ trigger: sel, start: "top 70px", end: "bottom 70px",
        onToggle: function (self) { header.classList.toggle("on-dark", self.isActive); } });
    });
  }

  /* ---------- Products slider ---------- */
  var track = $("#prodTrack"), prevBtn = $("#prodPrev"), nextBtn = $("#prodNext"),
      segs = $$(".prod-progress i"), slideIndex = 0, maxIndex = 1;
  function slideTo(i) {
    slideIndex = Math.max(0, Math.min(maxIndex, i));
    var card = track.querySelector(".prod-card");
    var step = card ? card.offsetWidth + 24 : 604;
    track.style.transform = "translateX(" + (-slideIndex * step) + "px)";
    prevBtn.disabled = slideIndex === 0;
    nextBtn.disabled = slideIndex === maxIndex;
    segs.forEach(function (s, k) { s.classList.toggle("on", k === (slideIndex === 0 ? 0 : 2)); });
  }
  prevBtn.addEventListener("click", function () { slideTo(slideIndex - 1); });
  nextBtn.addEventListener("click", function () { slideTo(slideIndex + 1); });
  window.addEventListener("resize", function () { slideTo(slideIndex); });

  /* ---------- Cart (UI state only — no checkout in a mirror) ---------- */
  var cart = 0, cartCount = $("#cartCount");
  $$("[data-buy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      cart += 1; cartCount.textContent = cart;
      var old = btn.textContent;
      btn.textContent = "Added ✓";
      setTimeout(function () { btn.textContent = old; }, 1200);
    });
  });

  /* ---------- Testimonials ---------- */
  var TESTIS = [
    { q: "“Dialed has almost become a meme at work. Nothing important gets done unless we’ve all gotten DIALED first!”", name: "01 · Jordan W.", role: "Founder, New York", av: "JW" },
    { q: "“Dialed is the premium coffee fuel I use to get sh*t done.”", name: "02 · Peter C.", role: "VP Sales, San Francisco", av: "PC" },
    { q: "“I love that it’s dairy free. Fewer calories and sugar is how I want to start my day.”", name: "03 · Lexie D.", role: "Lawyer, Los Angeles", av: "LD" }
  ];
  var quoteEl = $("#testiQuote"), tName = $("#testiName"), tRole = $("#testiRole"), tAv = $("#testiAvatar");
  $$("[data-testi]").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = parseInt(b.getAttribute("data-testi"), 10), t = TESTIS[i];
      $$(".testi-bg").forEach(function (bg, k) { bg.classList.toggle("on", k === i); });
      $$("[data-testi]").forEach(function (x) {
        var on = x === b; x.classList.toggle("active", on); x.setAttribute("aria-selected", on ? "true" : "false");
      });
      quoteEl.textContent = t.q; tName.textContent = t.name; tRole.textContent = t.role; tAv.textContent = t.av;
      if (hasGsap && !reduceMotion) gsap.fromTo(quoteEl, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" });
    });
  });

  /* ---------- FAQ: single-open accordion ---------- */
  var faqItems = $$("#faqList li");
  function setFaq(item, open) {
    var a = item.querySelector(".faq-a"), q = item.querySelector(".faq-q"), pm = item.querySelector(".pm");
    item.classList.toggle("open", open);
    q.setAttribute("aria-expanded", open ? "true" : "false");
    pm.textContent = open ? "−" : "+";
    a.style.maxHeight = open ? a.scrollHeight + "px" : "0px";
  }
  faqItems.forEach(function (item) {
    item.querySelector(".faq-q").addEventListener("click", function () {
      var willOpen = !item.classList.contains("open");
      faqItems.forEach(function (x) { setFaq(x, false); });
      if (willOpen) setFaq(item, true);
    });
  });
  setFaq(faqItems[0], true);
  window.addEventListener("resize", function () {
    faqItems.forEach(function (item) {
      if (item.classList.contains("open")) item.querySelector(".faq-a").style.maxHeight = item.querySelector(".faq-a").scrollHeight + "px";
    });
  });

  /* ---------- Email forms ---------- */
  function bindForm(formId, msgId) {
    var form = document.getElementById(formId), msg = document.getElementById(msgId);
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (form.email.value || "").trim();
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) {
        msg.textContent = "Dialed in. Submission received!";
        msg.className = "form-msg ok";
        form.reset();
      } else {
        msg.textContent = "Something went wrong while submitting the form.";
        msg.className = "form-msg err";
      }
    });
  }
  bindForm("emailForm", "emailMsg");
  bindForm("subscribeForm", "subscribeMsg");
  var emailClose = $("#emailClose");
  if (emailClose) emailClose.addEventListener("click", function () {
    emailClose.closest(".email-card").style.display = "none";
  });

  /* ---------- Header: solid background once scrolled (transparent only at top) ---------- */
  var headerEl = $("#siteHeader");
  function syncHeader() {
    if (headerEl) headerEl.classList.toggle("scrolled", window.scrollY > 60);
  }
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  /* ---------- Mini stack hides over products and from testimonials onward ----------
     BUG FIX: the old callback checked only the entries that just changed, so when one
     observed section exited while another was still in view the widget wrongly
     reappeared (over the footer / a product card). Track every observed section's
     state and hide while ANY of them intersects. */
  var miniStack = $("#miniStack");
  if ("IntersectionObserver" in window) {
    var miniHide = new Set();
    var hideObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) miniHide.add(en.target); else miniHide.delete(en.target);
      });
      miniStack.classList.toggle("hidden", miniHide.size > 0);
    }, { threshold: 0.05 });
    ["#products", "#testimonials", "#faq", "#sadness", "#subscribe", "footer.site"].forEach(function (sel) {
      var el = $(sel); if (el) hideObs.observe(el);
    });
  }
})();
