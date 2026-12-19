/* Robert L. Tucker, DDS: site interactions */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const EMAIL = "rtuckerdentistry@gmail.com";
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  /* ---------- OFFICE HOURS: change them here ----------
     0 = Sunday ... 6 = Saturday. Days not listed are closed. */
  const MORNING = ["8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM"];
  const AFTERNOON = ["1:30 PM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM"];
  const FULL = { text: "8 AM to 5 PM", slots: [...MORNING, ...AFTERNOON] };
  const HOURS = { 1: FULL, 2: FULL, 3: FULL, 4: { text: "8 AM to 12 PM", slots: MORNING } };

  /* ---------- Header + back to top ---------- */
  const header = $("#site-header");
  const toTop = $("#to-top");
  const onScroll = () => {
    header.classList.toggle("shadow-lg", scrollY > 30);
    toTop.classList.toggle("invisible", scrollY < 600);
    toTop.classList.toggle("opacity-0", scrollY < 600);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => scrollTo({ top: 0 }));

  /* ---------- Mobile menu ---------- */
  const menuBtn = $("#menu-btn");
  const menu = $("#mobile-menu");
  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
  };
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Today's hours (Hot Springs time) ---------- */
  const todayName = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "America/Chicago" }).format(new Date());
  const today = HOURS[DAYS.indexOf(todayName)];
  let next = DAYS.indexOf(todayName);
  do next = (next + 1) % 7; while (!HOURS[next]);
  const nextOpen = DAYS[next];
  $$("[data-today]").forEach((el) => (el.textContent = today ? `${todayName}: ${today.text}` : `Closed today, open ${nextOpen}`));
  $$(`[data-hours-day~="${todayName}"]`).forEach((el) => el.classList.add("bg-mint-bright", "text-ink"));

  /* ---------- Headline words ---------- */
  $$("[data-split]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((w, i) => {
      const outer = document.createElement("span");
      const inner = document.createElement("span");
      outer.className = "word";
      inner.textContent = w;
      inner.style.setProperty("--d", `${i * 80}ms`);
      outer.append(inner);
      el.append(outer, " ");
    });
  });

  /* ---------- Scroll reveal + counters ---------- */
  const count = (el) => {
    const end = +el.dataset.count;
    const from = +el.dataset.from || 0;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1400));
      el.textContent = Math.round(from + (end - from) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.classList.add("is-visible");
    if (e.target.dataset.count && !matchMedia("(prefers-reduced-motion: reduce)").matches) count(e.target);
  }), { threshold: 0.12 });
  $$("[data-reveal], [data-count]").forEach((el) => io.observe(el));

  /* ---------- FAQ: one open at a time ---------- */
  const faqs = $$("[data-accordion] details");
  faqs.forEach((d) => d.addEventListener("toggle", () => d.open && faqs.forEach((o) => o !== d && (o.open = false))));

  /* ---------- Classic rock trivia ---------- */
  const trivia = $("[data-trivia]");
  if (trivia) {
    const QUESTIONS = [
      ["Which band checked in to the “Hotel California”?", ["Eagles", "Boston", "Foreigner"], 0],
      ["Who was the lead singer of Queen?", ["Robert Plant", "Freddie Mercury", "Roger Daltrey"], 1],
      ["Which band recorded “Stairway to Heaven”?", ["Pink Floyd", "The Who", "Led Zeppelin"], 2],
      ["“Sweet Home Alabama” is by which band?", ["Lynyrd Skynyrd", "ZZ Top", "Creedence Clearwater Revival"], 0],
    ];
    let n = 0;
    const show = () => {
      const [q, options, answer] = QUESTIONS[n];
      $("[data-q]", trivia).textContent = q;
      $("[data-result]", trivia).textContent = "";
      const box = $("[data-options]", trivia);
      box.replaceChildren(...options.map((o, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "trivia-option";
        b.textContent = o;
        b.addEventListener("click", () => {
          [...box.children].forEach((c, j) => { c.disabled = true; c.classList.add(j === answer ? "right" : "wrong"); });
          $("[data-result]", trivia).textContent = i === answer ? "You got it! You'll fit right in." : `Close! It's ${options[answer]}.`;
        });
        return b;
      }));
    };
    $("[data-next]", trivia).addEventListener("click", () => { n = (n + 1) % QUESTIONS.length; show(); });
    show();
  }

  /* ---------- Forms: open the visitor's email app, addressed to the office ---------- */
  const sendEmail = (form, subject, rows) => {
    const body = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
    const url = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const done = $("[data-done]", form.parentElement);
    $("[data-mailto]", done).href = url;
    done.hidden = false;
    done.scrollIntoView({ block: "center" });
    location.href = url;
  };

  /* ---------- Appointment form: date + day ---------- */
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const longDate = (d) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  $$("form[data-appointment]").forEach((form) => {
    const { date, day } = form.elements;
    const times = $("[data-times]", form);
    const note = $("[data-day-note]", form);
    const chips = $("[data-day-chips]", form);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    date.min = iso(tomorrow);

    // Day menu: only the days we're open
    Object.keys(HOURS).forEach((n) => day.add(new Option(DAYS[n], DAYS[n])));

    // Time buttons
    [["Morning", MORNING], ["Afternoon", AFTERNOON]].forEach(([title, slots]) => {
      const h = document.createElement("p");
      h.className = "mb-2 mt-3 text-base first:mt-0";
      h.textContent = title;
      const grid = document.createElement("div");
      grid.className = "grid grid-cols-3 gap-2 sm:grid-cols-4";
      slots.forEach((t) => {
        const label = document.createElement("label");
        const input = document.createElement("input");
        label.className = "time-chip";
        Object.assign(input, { type: "radio", name: "time", value: t, required: true });
        label.append(input, t);
        grid.append(label);
      });
      times.append(h, grid);
    });

    const setSlots = (slots) => $$("input", times).forEach((i) => {
      i.disabled = !slots.includes(i.value);
      if (i.disabled) i.checked = false;
    });

    const update = () => {
      $$("button", chips).forEach((b) => b.setAttribute("aria-pressed", b.dataset.date === date.value));
      date.setCustomValidity("");
      if (!date.value) {
        day.value = "";
        note.textContent = "Open Monday to Wednesday 8 to 5, and Thursday 8 to noon.";
        return setSlots(FULL.slots);
      }
      const d = new Date(date.value + "T00:00:00");
      const name = DAYS[d.getDay()];
      const open = HOURS[d.getDay()];
      day.value = open ? name : "";
      setSlots(open ? open.slots : []);
      note.textContent = open
        ? `${name}, ${longDate(d)}: we're open ${open.text}.`
        : `We're closed on ${name}s. Please pick Monday through Thursday.`;
      if (!open) date.setCustomValidity(note.textContent);
    };

    // Choosing a day picks the next date that falls on it
    day.addEventListener("change", () => {
      const d = new Date(tomorrow);
      while (day.value && DAYS[d.getDay()] !== day.value) d.setDate(d.getDate() + 1);
      date.value = day.value ? iso(d) : "";
      update();
    });

    for (const d = new Date(tomorrow); chips.children.length < 6; d.setDate(d.getDate() + 1)) {
      if (!HOURS[d.getDay()]) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "day-chip";
      b.dataset.date = iso(d);
      b.innerHTML = `<span>${DAYS[d.getDay()].slice(0, 3)}</span><b>${d.getDate()}</b><span>${d.toLocaleDateString("en-US", { month: "short" })}</span>`;
      b.addEventListener("click", () => { date.value = b.dataset.date; update(); });
      chips.append(b);
    }
    date.addEventListener("input", update);
    update();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      sendEmail(form, `Appointment request: ${f.name}, ${f.day} ${f.date}`, [
        ["Name", f.name], ["Phone", f.phone], ["Email", f.email], ["Patient", f.patient], ["Service", f.service],
        ["Date", longDate(new Date(f.date + "T00:00:00"))], ["Day", f.day], ["Time", f.time], ["Message", f.message],
      ]);
    });
  });

  /* ---------- Contact form ---------- */
  $$("form[data-contact]").forEach((form) => form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    sendEmail(form, `Website message from ${f.name}`, [["Name", f.name], ["Phone", f.phone], ["Email", f.email], ["Message", f.message]]);
  }));

  /* ---------- Facebook Page Plugin: ask for the width we actually have ---------- */
  // It only works on a real web address, so it stays hidden when the file is opened directly.
  if (location.protocol.startsWith("http")) $$("[data-fb-src]").forEach((f) => {
    f.hidden = false;
    f.src = f.dataset.fbSrc.replace("WW", Math.min(500, Math.max(180, f.clientWidth)));
  });

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
