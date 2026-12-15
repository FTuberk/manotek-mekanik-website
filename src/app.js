import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { company } from "./data/company.js";
import { CHAPTERS } from "./chapters.js";

gsap.registerPlugin(ScrollTrigger, SplitText);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const motionOK = () => !reduced.matches;
const root = document.documentElement;
root.classList.add("js");

/* ---------------------------------------------------------------------------
 * Yumuşak kaydırma: Lenis + GSAP ticker. Azaltılmış harekette devre dışı.
 * ------------------------------------------------------------------------ */
let lenis = null;
function smoothScroll() {
  if (!motionOK()) return;
  lenis = new Lenis({
    lerp: 0.11,
    wheelMultiplier: 0.95,
    anchors: { offset: -96 },
  });
  window.__lenis = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToY = (y) =>
  lenis
    ? lenis.scrollTo(y, { duration: 1.6 })
    : scrollTo({ top: y, behavior: motionOK() ? "smooth" : "instant" });

/* Başlık: aşağı kaydırınca gizlenir, yukarıda geri gelir. */
function headerBehaviour() {
  const header = document.querySelector(".masthead");
  if (!header) return;
  let last = scrollY;
  const update = () => {
    const y = scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    const hide =
      y > 260 && y > last + 2 && !document.body.classList.contains("menu-open");
    if (y < last - 2 || y < 260) header.classList.remove("is-hidden");
    else if (hide) header.classList.add("is-hidden");
    last = y;
  };
  addEventListener("scroll", update, { passive: true });
  update();
}

/* ---------------------------------------------------------------------------
 * Açılış: ilk ziyarette marka çizilerek sahneye geçilir.
 * ------------------------------------------------------------------------ */
function intro() {
  const el = document.querySelector(".intro");
  if (!el) return Promise.resolve();
  let seen = false;
  try {
    seen = sessionStorage.getItem("manotek-intro") === "1";
    sessionStorage.setItem("manotek-intro", "1");
  } catch {}
  if (seen || !motionOK()) {
    el.remove();
    return Promise.resolve();
  }
  root.classList.add("is-intro");
  lenis?.stop();
  const svg = el.querySelector("svg");
  const mark = svg.querySelector("g");
  const parts = [...mark.querySelectorAll("path")];
  const words = [...svg.querySelectorAll(":scope > path")];
  return new Promise((resolve) => {
    const tl = gsap.timeline({
      defaults: { ease: "expo.out" },
      onComplete: () => {
        el.remove();
        root.classList.remove("is-intro");
        lenis?.start();
        resolve();
      },
    });
    tl.set(el, { autoAlpha: 1 })
      .from(
        parts,
        {
          yPercent: 60,
          opacity: 0,
          duration: 1.1,
          stagger: 0.09,
          transformOrigin: "50% 100%",
        },
        0.1,
      )
      .from(words, { opacity: 0, x: -60, duration: 1.1, stagger: 0.12 }, 0.45)
      .to(
        ".intro__bar span",
        { scaleX: 1, duration: 1.3, ease: "power2.inOut" },
        0,
      )
      .to(
        el,
        { clipPath: "inset(0 0 100% 0)", duration: 1.05, ease: "expo.inOut" },
        1.55,
      )
      // Perde kalkmaya başlarken hero sahnesi ve başlık devreye girer.
      .call(resolve, null, 1.7)
      .from(
        ".masthead",
        { autoAlpha: 0, duration: 0.9, ease: "power2.out" },
        2.05,
      );
  });
}

/* Mobil menü */
function navigation() {
  const trigger = document.querySelector(".menu-toggle"),
    dialog = document.querySelector("#navigation-layer");
  if (!trigger || !dialog) return;
  const header = document.querySelector(".masthead");
  const updateHeader = () =>
    header.classList.toggle("is-scrolled", scrollY > 40);
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
  const desktop = matchMedia("(min-width: 901px)");
  desktop.addEventListener("change", () => {
    if (desktop.matches && dialog.open) dialog.close();
  });
  let returnFocus = null;
  trigger.addEventListener("click", () => {
    returnFocus = document.activeElement;
    dialog.showModal();
    lenis?.stop();
    document.body.classList.add("menu-open");
    trigger.setAttribute("aria-expanded", "true");
    dialog.querySelector("button").focus();
  });
  const close = () => dialog.close();
  dialog.querySelector("[data-close-menu]").addEventListener("click", close);
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const focusable = [...dialog.querySelectorAll("button, a[href]")];
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("menu-open");
    lenis?.start();
    trigger.setAttribute("aria-expanded", "false");
    (trigger.offsetParent
      ? returnFocus
      : document.querySelector(".masthead .brand")
    )?.focus();
  });
  dialog
    .querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", close));
}

/* İletişim formu */
function form() {
  const form = document.querySelector("#project-form");
  if (!form) return;
  const submit = form.querySelector("[type=submit]");
  const status = form.querySelector("#form-status");
  const endpoint = company.contactFormEndpoint.trim();
  // Keep the form unavailable until an actual delivery service is configured.
  // The disabled HTML default also covers JavaScript loading failures.
  if (!endpoint) return;
  form.querySelector(".enquiry-fields").disabled = false;
  form.querySelector("#form-availability").hidden = true;
  const fields = {
    name: {
      test: (value) => value.trim().length >= 2,
      message: "Lütfen adınızı ve soyadınızı girin.",
    },
    email: {
      test: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()),
      message: "Lütfen geçerli bir e-posta adresi girin.",
    },
    phone: {
      // Türkiye ve uluslararası numaralar: boşluk, tire, parantez serbest;
      // en az 10 rakam (ör. 0545 502 40 20, +90 545 502 40 20).
      test: (value) => {
        const digits = value.replace(/\D/g, "");
        return (
          /^[+\d\s()-]+$/.test(value.trim()) &&
          digits.length >= 10 &&
          digits.length <= 15
        );
      },
      message: "Lütfen geçerli bir telefon numarası girin.",
    },
    message: {
      test: (value) => value.trim().length >= 12,
      message: "Lütfen proje talebinizi en az 12 karakterle açıklayın.",
    },
  };
  let statusType = "";
  const say = (text, type = "info") => {
    status.textContent = text;
    status.hidden = false;
    statusType = type;
  };
  const validate = (name) => {
    const input = form.elements.namedItem(name);
    const valid = fields[name].test(input.value);
    input.setAttribute("aria-invalid", String(!valid));
    document.getElementById("error-" + name).textContent = valid
      ? ""
      : fields[name].message;
    return valid;
  };
  Object.keys(fields).forEach((name) => {
    const input = form.elements.namedItem(name);
    input.addEventListener("blur", () => validate(name));
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validate(name);
      if (
        statusType === "validation" &&
        !form.querySelector('[aria-invalid="true"]')
      )
        status.hidden = true;
    });
  });
  // Teslim servisi talebi hemen alır ama onayı geç döndürebilir. Onay gelmeyen
  // talep "gönderilemedi" sayılmaz; aynı içerik ikinci kez yollanmaz.
  const SLOW_AFTER = 6000;
  const GIVE_UP_AFTER = 60000;
  const unconfirmedText = `Talebiniz gönderildi, ancak teslim onayı henüz gelmedi. Yeniden göndermenize gerek yok; emin olmak isterseniz bizi ${company.phone} numarasından arayabilirsiniz.`;
  let unconfirmed = "";
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const invalid = Object.keys(fields).filter((name) => !validate(name));
    if (invalid.length) {
      form.elements.namedItem(invalid[0]).focus();
      say(
        "Lütfen işaretli alanları kontrol ederek talebinizi yeniden gönderin.",
        "validation",
      );
      return;
    }
    if (form.elements.namedItem("website").value.trim()) {
      say("Talebiniz gönderilemedi. Lütfen yeniden deneyin.", "error");
      return;
    }
    const value = (name) => form.elements.namedItem(name).value.trim();
    // Alan adları e-postada başlık olarak görünür; Türkçe yazılır.
    const data = {
      "Ad soyad": value("name"),
      "E-posta": value("email"),
      Telefon: value("phone"),
      Firma: value("company") || "—",
      Hizmet: value("service") || "—",
      "Proje bilgileri": value("message"),
      _subject: `Web sitesi proje talebi: ${value("name")}`,
      _replyto: value("email"),
      _template: "table",
      _captcha: "false",
    };
    const body = JSON.stringify(data);
    if (body === unconfirmed) {
      say(unconfirmedText);
      return;
    }
    submit.disabled = true;
    form.setAttribute("aria-busy", "true");
    say("Talebiniz gönderiliyor…");
    const controller = new AbortController();
    const slow = setTimeout(
      () =>
        say(
          "Talebiniz iletiliyor. Onayın gelmesi bir dakikayı bulabilir; lütfen sayfayı kapatmayın.",
        ),
      SLOW_AFTER,
    );
    const timeout = setTimeout(() => controller.abort(), GIVE_UP_AFTER);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body,
        // Ziyaretçi sayfadan ayrılsa da gönderim tamamlanır.
        keepalive: true,
        signal: controller.signal,
      });
      // 504 / 524: servis talebi aldı, yanıtı ağ geçidinde zaman aşımına uğradı.
      if (response.status === 504 || response.status === 524)
        throw new DOMException("No confirmation", "AbortError");
      const result = await response.json().catch(() => ({}));
      // FormSubmit başarısızlığı (ör. etkinleştirilmemiş adres) 200 ile
      // döndürebilir: yalnızca açık başarı yanıtı kabul edilir.
      if (!response.ok || String(result.success) !== "true")
        throw new Error(result.message || "Delivery failed");
      form.reset();
      Object.keys(fields).forEach((name) =>
        form.elements.namedItem(name).removeAttribute("aria-invalid"),
      );
      say(
        "Talebiniz alındı. Değerlendirme sonrasında sizinle iletişime geçeceğiz.",
        "success",
      );
    } catch (error) {
      if (error.name === "AbortError") {
        unconfirmed = body;
        say(unconfirmedText);
      } else {
        say(
          `Talebiniz gönderilemedi. Lütfen yeniden deneyin veya bize ${company.phone} numarasından ulaşın.`,
          "error",
        );
      }
    } finally {
      clearTimeout(slow);
      clearTimeout(timeout);
      submit.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });
}

/* ---------------------------------------------------------------------------
 * Röntgen anlatısı: sabitlenen sahne, bölüm metinleri ve sistem dizini.
 * ------------------------------------------------------------------------ */
async function xrayStory() {
  const section = document.querySelector("[data-xray]");
  if (!section) return;
  const world = section.querySelector("[data-world]");
  const stage = section.querySelector(".xray__stage");
  const toggle = section.querySelector("[data-motion-toggle]");
  const chapters = [...section.querySelectorAll("[data-chapter]")];
  const indexLinks = [...section.querySelectorAll(".xray__index a")];
  const hero = section.querySelector(".xray__hero");
  let scene = null;
  let currentProgress = reduced.matches ? 0.95 : 0;
  const media = gsap.matchMedia();
  setupPin();
  try {
    // Ağır 3B kurulum, başlık ekrana geldikten sonra boş bir anda başlar:
    // ilk boyama ve başlık hiçbir zaman sahne kurulumunu beklemez.
    await Promise.all([introDone, document.fonts.ready]);
    await new Promise((resolve) =>
      "requestIdleCallback" in window
        ? requestIdleCallback(() => resolve(), { timeout: 900 })
        : setTimeout(resolve, 120),
    );
    const module = await import("./scene.js");
    scene = module.createScene(world, { reduced: reduced.matches });
    scene?.setProgress(currentProgress);
    heroScene = scene;
  } catch {
    scene = null;
  }
  if (!scene) world.classList.add("webgl-fallback");

  // Hareket düğmesi
  if (scene && toggle) {
    let userPaused = false;
    const sync = () => {
      toggle.hidden = reduced.matches;
      scene.setPaused(userPaused || reduced.matches);
      toggle.setAttribute("aria-pressed", String(userPaused));
      toggle.setAttribute(
        "aria-label",
        userPaused ? "Sahne hareketini başlat" : "Sahne hareketini durdur",
      );
      toggle.innerHTML = userPaused
        ? '<span class="sr-only">Hareketi başlat</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6c0 .5.5.8.9.5l7-4.8a.6.6 0 0 0 0-1L5.9 2.7c-.4-.3-.9 0-.9.5Z" fill="currentColor"/></svg>'
        : '<span class="sr-only">Hareketi durdur</span><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="3" width="2.6" height="10" rx="1" fill="currentColor"/><rect x="9.4" y="3" width="2.6" height="10" rx="1" fill="currentColor"/></svg>';
    };
    toggle.addEventListener("click", () => {
      userPaused = !userPaused;
      sync();
    });
    reduced.addEventListener("change", sync);
    sync();
  }

  function setupPin() {
    media.add(
      "(prefers-reduced-motion: no-preference) and (min-height: 560px)",
      () => {
        section.classList.add("is-live");
        const pinLength = () => innerHeight * 5.2;
        let active = "";
        const setActive = (p) => {
          let current = CHAPTERS[0].id;
          for (const c of CHAPTERS) if (p >= c.start) current = c.id;
          if (current === active) return;
          active = current;
          section.dataset.active = current;
          chapters.forEach((c) => {
            const on = c.dataset.chapter === current;
            c.classList.toggle("is-active", on);
            c.inert = !on;
          });
          hero.inert = current !== "hero";
          indexLinks.forEach((a) =>
            a.classList.toggle("is-active", a.dataset.xrayGo === current),
          );
        };
        const trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => "+=" + pinLength(),
          pin: stage,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            currentProgress = self.progress;
            scene?.setProgress(self.progress);
            section.style.setProperty("--progress", self.progress.toFixed(4));
            setActive(self.progress);
            indexLinks.forEach((a) => {
              const i = CHAPTERS.findIndex((c) => c.id === a.dataset.xrayGo);
              const start = CHAPTERS[i].start,
                end = CHAPTERS[i + 1].start;
              const fill = Math.min(
                1,
                Math.max(0, (self.progress - start) / (end - start)),
              );
              a.style.setProperty("--fill", fill.toFixed(3));
            });
          },
        });
        setActive(0);
        const go = (event) => {
          const id = event.currentTarget.dataset.xrayGo;
          const chapter = CHAPTERS.find((c) => c.id === id);
          if (!chapter) return;
          event.preventDefault();
          const next = CHAPTERS[CHAPTERS.indexOf(chapter) + 1];
          const p = (chapter.start + (next ? next.start : 1)) / 2 - 0.02;
          scrollToY(trigger.start + (trigger.end - trigger.start) * p);
        };
        const goLinks = section.querySelectorAll("[data-xray-go]");
        goLinks.forEach((a) => a.addEventListener("click", go));
        return () => {
          goLinks.forEach((a) => a.removeEventListener("click", go));
          section.classList.remove("is-live");
          chapters.forEach((c) => (c.inert = false));
          hero.inert = false;
          scene?.setProgress(0.95);
        };
      },
    );
    media.add("(prefers-reduced-motion: reduce), (max-height: 559px)", () => {
      currentProgress = 0.95;
      scene?.setProgress(0.95);
    });
  }
  addEventListener(
    "pagehide",
    (event) => {
      if (!event.persisted) {
        media.revert();
        scene?.dispose();
      }
    },
    { once: true },
  );
}

/* ---------------------------------------------------------------------------
 * Editoryal hareket: satır açılımları, kelime boyama, görsel açılımı.
 * ------------------------------------------------------------------------ */
function editorialMotion() {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const headings = document.querySelectorAll(
      [
        ".page-opening h1",
        ".contact-opening h1",
        ".document-opening h1",
        ".chapter-heading h2",
        ".sector-reel__head h2",
        ".process__intro h2",
        ".company-intro h2",
        ".principles__heading h2",
        ".responsibility__body h2",
        ".region h2",
        ".service-detail h2",
        ".scope-note h2",
        ".visit__heading h2",
        ".invitation h2",
        ".lost h1",
      ].join(","),
    );
    headings.forEach((el) => {
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 112,
            duration: 1.25,
            stagger: 0.09,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          }),
      });
    });

    document
      .querySelectorAll(
        ".page-opening__lead > p, .contact-opening > p, .document-opening > p, .process__intro > p",
      )
      .forEach((el) =>
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 1.2,
          delay: 0.25,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        }),
      );

    // Görseller: çerçeve açılır, fotoğraf yavaşça yerine oturur.
    document
      .querySelectorAll(
        ".page-opening__media, .service-detail__visual, .sector-feature__picture, .responsibility__image",
      )
      .forEach((frame) => {
        const img = frame.querySelector("img");
        gsap.fromTo(
          frame,
          { clipPath: "inset(14% 8% 14% 8% round 18px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 18px)",
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top 95%",
              end: "top 35%",
              scrub: 0.6,
            },
          },
        );
        if (img)
          gsap.fromTo(
            img,
            { scale: 1.18 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
      });

    const sentence = document.querySelector("[data-word-reveal]");
    if (sentence) {
      SplitText.create(sentence, {
        type: "words",
        onSplit: (self) =>
          gsap.fromTo(
            self.words,
            { color: "#857f74" },
            {
              color: "#0b1f3b",
              stagger: 0.2,
              ease: "none",
              scrollTrigger: {
                trigger: sentence,
                start: "top 80%",
                end: "bottom 45%",
                scrub: 0.6,
              },
            },
          ),
      });
    }

    // Kapanış: marka simgesi kaydırmayla çizilir.
    const mark = document.querySelector(".invitation__mark");
    if (mark) {
      const paths = [...mark.querySelectorAll("path")];
      paths.forEach((p) => {
        const len = p.getTotalLength();
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
      });
      gsap.to(paths, {
        strokeDashoffset: 0,
        stagger: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: ".invitation",
          start: "top 85%",
          end: "bottom bottom",
          scrub: 0.8,
        },
      });
      gsap.to(mark, {
        "--fill": 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".invitation",
          start: "center 70%",
          end: "bottom bottom",
          scrub: 0.8,
        },
      });
    }
  });
}

/* Kayan sistem şeridi: kaydırma hızına tepki verir. */
function ticker() {
  const track = document.querySelector("[data-ticker]");
  if (!track || !motionOK()) return;
  let x = 0,
    boost = 0,
    lastY = scrollY,
    half = 0;
  const measure = () => (half = track.scrollWidth / 2);
  measure();
  addEventListener("resize", measure);
  gsap.ticker.add((_, delta) => {
    const y = scrollY;
    boost += ((y - lastY) * 0.35 - boost) * 0.12;
    lastY = y;
    x -= (0.045 * delta + Math.abs(boost)) * (boost < -0.5 ? -1 : 1);
    if (x < -half) x += half;
    if (x > 0) x -= half;
    track.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-8, Math.min(8, -boost * 0.25))}deg)`;
  });
}

/* Yatay sektör galerisi: masaüstünde sabitlenir, mobilde dokunmayla kayar. */
function sectorReel() {
  const reel = document.querySelector("[data-reel]");
  if (!reel) return;
  const track = reel.querySelector("[data-reel-track]");
  const bar = reel.querySelector("[data-reel-progress]");
  const media = gsap.matchMedia();
  media.add(
    "(min-width: 901px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)",
    () => {
      reel.classList.add("is-pinned");
      const distance = () =>
        track.scrollWidth - track.parentElement.clientWidth;
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: reel,
          start: "top top",
          end: () => "+=" + distance(),
          pin: reel.querySelector(".sector-reel__pin"),
          scrub: 0.7,
          invalidateOnRefresh: true,
          onUpdate: (self) =>
            bar && (bar.style.transform = `scaleX(${self.progress})`),
        },
      });
      reel.querySelectorAll(".sector-card").forEach((card) => {
        const img = card.querySelector("img");
        gsap.fromTo(
          img,
          { xPercent: -8, scale: 1.16 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: tween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          },
        );
      });
      return () => reel.classList.remove("is-pinned");
    },
  );
  const scroller = reel.querySelector(".sector-reel__viewport");
  scroller.addEventListener(
    "scroll",
    () => {
      if (reel.classList.contains("is-pinned") || !bar) return;
      const max = scroller.scrollWidth - scroller.clientWidth;
      bar.style.transform = `scaleX(${max ? scroller.scrollLeft / max : 0})`;
    },
    { passive: true },
  );
}

/* Süreç hattı: kaydırdıkça boru dolar, adımlar sırayla yanar. */
function processLine() {
  const section = document.querySelector("[data-process]");
  if (!section) return;
  const line = section.querySelector("[data-process-line]");
  const steps = [...section.querySelectorAll("[data-step]")];
  if (!motionOK()) {
    steps.forEach((s) => s.classList.add("is-on"));
    return;
  }
  ScrollTrigger.create({
    trigger: section.querySelector(".process__steps"),
    start: "top 70%",
    end: "bottom 60%",
    scrub: 0.5,
    onUpdate: (self) => {
      line.style.transform = `scaleY(${self.progress})`;
      const lineBox = line.parentElement.getBoundingClientRect();
      const reach = lineBox.top + lineBox.height * self.progress;
      steps.forEach((s) =>
        s.classList.toggle(
          "is-on",
          s.getBoundingClientRect().top + 18 <= reach,
        ),
      );
    },
  });
}

/* ---------------------------------------------------------------------------
 * Başlat
 * ------------------------------------------------------------------------ */
/* Karo menü: düğmeyle (klavye/dokunmatik) ve fareyle açılan alt menüler. */
function tileMenus() {
  const tiles = [...document.querySelectorAll("[data-menu]")];
  if (!tiles.length) return;
  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  const set = (tile, open) => {
    tile.classList.toggle("is-open", open);
    tile
      .querySelector(".nav-tile__toggle")
      .setAttribute("aria-expanded", String(open));
  };
  const closeAll = (except) =>
    tiles.forEach((t) => t !== except && set(t, false));
  tiles.forEach((tile) => {
    const toggle = tile.querySelector(".nav-tile__toggle");
    let timer = 0;
    toggle.addEventListener("click", () => {
      const open = !tile.classList.contains("is-open");
      closeAll(tile);
      set(tile, open);
      if (open) tile.querySelector(".nav-sub")?.focus({ preventScroll: true });
    });
    tile.addEventListener("pointerenter", () => {
      if (!hover.matches) return;
      clearTimeout(timer);
      closeAll(tile);
      set(tile, true);
    });
    tile.addEventListener("pointerleave", () => {
      if (!hover.matches) return;
      timer = setTimeout(() => set(tile, false), 180);
    });
    tile.addEventListener("focusout", (event) => {
      if (!tile.contains(event.relatedTarget)) set(tile, false);
    });
    tile.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !tile.classList.contains("is-open")) return;
      set(tile, false);
      toggle.focus();
    });
  });
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("[data-menu]")) closeAll();
  });
  let lastY = scrollY;
  addEventListener(
    "scroll",
    () => {
      if (Math.abs(scrollY - lastY) > 40) {
        closeAll();
        lastY = scrollY;
      }
    },
    { passive: true },
  );
}

/* Fotoğraflar yüklendiğinde yumuşakça belirir (önbellekte olanlar hemen). */
function photoFade() {
  document.querySelectorAll(".site-photo > img").forEach((img) => {
    const done = () => img.classList.add("is-loaded");
    if (img.complete && img.naturalWidth) done();
    else {
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    }
  });
}

/* Hero girişi: başlık satır satır yükselir, yapı uzaktan yaklaşır. */
let heroScene = null;
function heroEntrance(introDone, sceneReady) {
  const title = document.querySelector(".xray__hero h1");
  if (!title) return;
  const show = () => {
    title.style.animation = "none";
    title.style.opacity = "1";
  };
  if (!motionOK()) return show();
  // Satırlar fontlar gelince bölünür ve gizli konuma alınır (ilk ziyarette
  // perdenin altında); açılış bitince yükselir.
  document.fonts.ready.then(() => {
    SplitText.create(title, {
      type: "lines",
      mask: "lines",
      linesClass: "split-line",
      autoSplit: true,
      onSplit: (self) => {
        const tween = gsap.from(self.lines, {
          yPercent: 118,
          duration: 1.6,
          stagger: 0.12,
          ease: "expo.out",
          paused: true,
        });
        show();
        introDone.then(() => tween.play());
        return tween;
      },
    });
    introDone.then(() =>
      gsap.from(".xray__cue", { opacity: 0, y: 12, duration: 1, delay: 1.1 }),
    );
  });
  Promise.all([introDone, sceneReady]).then(() => heroScene?.start());
}

photoFade();
tileMenus();
smoothScroll();
const introDone = intro();
const xrayReady = xrayStory();
heroEntrance(introDone, xrayReady);
headerBehaviour();
navigation();
form();
ticker();
sectorReel();
processLine();
document.fonts.ready.then(() => {
  editorialMotion();
  ScrollTrigger.refresh();
});
xrayReady.then(() => ScrollTrigger.refresh());
