(function () {
  "use strict";
  var WA_NUMBER = "996999333766";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function waUrl(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  /* ---------- Security self-test ---------- */
  var QUESTIONS = [
    { q: "В почте и соцсетях компании включён двухфакторный вход?", hint: "Код из приложения или SMS при входе с нового устройства.",
      risk: "Нет двухфакторного входа", fix: "Включить 2FA в почте, Instagram, банк-клиенте — сначала там, где деньги и клиенты." },
    { q: "Важные данные (1С, база клиентов, документы) копируются автоматически и хранятся отдельно?", hint: "Например, на отдельном диске или в облаке, а не на том же компьютере.",
      risk: "Нет надёжных резервных копий", fix: "Настроить автоматические копии по правилу 3-2-1 и раз в квартал проверять восстановление." },
    { q: "У сотрудников разные пароли для разных сервисов?", hint: "Один пароль на всё — частая причина взломов.",
      risk: "Повторяющиеся пароли", fix: "Внедрить менеджер паролей и правило «один сервис — один пароль»." },
    { q: "Доступы уволенных сотрудников закрываются в день ухода?", hint: "Почта, CRM, Wi-Fi, общие папки, соцсети.",
      risk: "Бывшие сотрудники сохраняют доступ", fix: "Завести чек-лист увольнения и единый список выданных доступов." },
    { q: "Windows и антивирус на рабочих компьютерах обновляются автоматически?", hint: "",
      risk: "Компьютеры без обновлений", fix: "Включить автообновления и централизованно следить за антивирусом." },
    { q: "Гостевой Wi-Fi отделён от рабочей сети?", hint: "Чтобы посетитель не видел ваши компьютеры и принтеры.",
      risk: "Гости в рабочей сети", fix: "Разделить сети на роутере и сменить пароль Wi-Fi." },
    { q: "Сайт компании работает по HTTPS и регулярно обновляется?", hint: "Если сайта нет — ответьте «Да».",
      risk: "Сайт может быть уязвим", fix: "Проверить сайт на типовые уязвимости, обновить движок и плагины." },
    { q: "Сотрудники знают, как распознать фишинговое письмо или звонок «из банка»?", hint: "",
      risk: "Сотрудники не обучены", fix: "Провести короткое практическое обучение и учебную фишинг-рассылку." }
  ];

  var body = document.getElementById("quiz-body");
  var bar = document.getElementById("quiz-progress");
  var answers = [];
  var idx = 0;
  var renderedAt = 0;

  function setProgress(n) { if (bar) bar.style.width = (n / QUESTIONS.length * 100) + "%"; }

  function renderIntro(focus) {
    body.textContent = "";
    setProgress(0);
    var intro = el("div", "quiz__intro");
    intro.appendChild(el("p", null, "Ответьте «Да», «Нет» или «Не знаю». В конце покажем уровень риска и что исправить в первую очередь."));
    var ul = el("ul");
    ["Пароли и двухфакторный вход", "Резервные копии", "Доступы сотрудников", "Сеть, сайт и обучение"].forEach(function (t) { ul.appendChild(el("li", null, t)); });
    intro.appendChild(ul);
    body.appendChild(intro);
    var start = el("div", "quiz__start");
    var b = el("button", "btn", "Начать тест");
    b.type = "button";
    b.addEventListener("click", function () { answers = []; idx = 0; renderQuestion(true); });
    start.appendChild(b);
    body.appendChild(start);
    if (focus) b.focus({ preventScroll: true });
  }

  function renderQuestion(focus) {
    body.textContent = "";
    setProgress(idx);
    var item = QUESTIONS[idx];
    var myIdx = idx;
    renderedAt = Date.now();
    body.appendChild(el("p", "quiz__count", "Вопрос " + (idx + 1) + " из " + QUESTIONS.length));
    var q = el("p", "quiz__q", item.q);
    q.id = "quiz-q";
    q.tabIndex = -1;
    body.appendChild(q);
    if (item.hint) body.appendChild(el("p", "quiz__hint", item.hint));
    var row = el("div", "quiz__answers");
    row.setAttribute("role", "group");
    row.setAttribute("aria-labelledby", "quiz-q");
    [["Да", true], ["Нет", false], ["Не знаю", false]].forEach(function (a) {
      var btn = el("button", null, a[0]);
      btn.type = "button";
      btn.addEventListener("click", function () {
        // Ignore the second half of a double click that lands on a freshly rendered question,
        // and any click from buttons of a question that is no longer shown.
        if (myIdx !== idx || Date.now() - renderedAt < 160) return;
        answers[idx] = a[1];
        idx += 1;
        if (idx < QUESTIONS.length) renderQuestion(true); else renderResult();
      });
      row.appendChild(btn);
    });
    body.appendChild(row);
    if (idx > 0) {
      var back = el("button", "quiz__back", "Назад");
      back.type = "button";
      back.addEventListener("click", function () {
        if (myIdx !== idx || idx <= 0 || Date.now() - renderedAt < 160) return;
        idx -= 1;
        renderQuestion(true);
      });
      body.appendChild(back);
    }
    if (focus) q.focus({ preventScroll: true });
  }

  function renderResult() {
    body.textContent = "";
    setProgress(QUESTIONS.length);
    var score = answers.slice(0, QUESTIONS.length).filter(Boolean).length;
    var level, cls, text;
    if (score <= 3) { level = "Высокий риск"; cls = "result--high"; text = "Компанию можно взломать типовыми способами. Начните с пунктов ниже — большинство закрывается за несколько дней."; }
    else if (score <= 6) { level = "Средний риск"; cls = "result--mid"; text = "База есть, но есть слабые места, через которые чаще всего и взламывают малый бизнес."; }
    else { level = "Хороший уровень"; cls = "result--low"; text = "Основы защиты на месте. Полный аудит покажет то, что не видно в простом тесте."; }

    var wrap = el("div", "result " + cls);
    var sc = el("div", "result__score");
    var numWrap = el("span");
    numWrap.appendChild(el("span", "result__num", score + "/" + QUESTIONS.length));
    numWrap.appendChild(el("span", "result__of", "защищено пунктов"));
    sc.appendChild(numWrap);
    sc.appendChild(el("span", "result__level", level));
    wrap.appendChild(sc);
    wrap.appendChild(el("p", "result__text", text));

    var weak = [];
    var list = el("ul", "result__list");
    QUESTIONS.forEach(function (item, i) {
      if (!answers[i]) {
        weak.push(item.risk);
        var li = el("li");
        li.appendChild(el("b", null, item.risk));
        li.appendChild(document.createTextNode(item.fix));
        list.appendChild(li);
      }
    });
    if (weak.length) wrap.appendChild(list);

    var actions = el("div", "result__actions");
    var msg = "Здравствуйте! Прошёл тест защищённости на сайте: " + score + "/" + QUESTIONS.length + " (" + level.toLowerCase() + ")." +
      (weak.length ? "\nСлабые места: " + weak.join("; ") + "." : "") + "\nХочу обсудить IT-аудит.";
    var wa = el("a", "btn", "Обсудить результат в WhatsApp");
    wa.href = waUrl(msg);
    wa.target = "_blank";
    wa.rel = "noopener";
    actions.appendChild(wa);
    var again = el("button", "quiz__back", "Пройти заново");
    again.type = "button";
    again.addEventListener("click", function () { renderIntro(true); });
    actions.appendChild(again);
    wrap.appendChild(actions);
    body.appendChild(wrap);
    sc.tabIndex = -1;
    sc.focus({ preventScroll: true });
  }

  if (body) renderIntro(false);

  /* ---------- Floating contact button: hide over the first screen and the contact form ---------- */
  var fl = document.querySelector(".wa-float");
  if (fl && "IntersectionObserver" in window) {
    var hidden = { hero: true, contact: false, foot: false };
    var sync = function () { fl.classList.toggle("is-hidden", hidden.hero || hidden.contact || hidden.foot); };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { hidden[en.target.dataset.zone] = en.isIntersecting; });
      sync();
    }, { threshold: 0.15 });
    [[".hero", "hero"], ["#contact", "contact"], [".foot", "foot"]].forEach(function (p) {
      var t = document.querySelector(p[0]);
      if (t) { t.dataset.zone = p[1]; io.observe(t); }
    });
    sync();
  }

  /* ---------- Links that preselect the form ---------- */
  document.querySelectorAll("[data-need]").forEach(function (a) {
    a.addEventListener("click", function () {
      var sel = document.getElementById("f-need");
      if (sel) sel.value = a.getAttribute("data-need");
    });
  });

  /* ---------- Lead form -> WhatsApp (nothing stored) ---------- */
  var form = document.getElementById("lead");
  if (!form) return;
  var err = document.getElementById("f-err");

  // Removes control and invisible format characters (zero-width, bidi overrides, Hangul filler),
  // optionally keeps line breaks, and cuts by code points so emoji are never split.
  function clean(v, max, multiline) {
    var s = String(v || "")
      .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u3164\u115F\u1160\u00AD]/g, "")
      .replace(/\r\n?/g, "\n");
    s = multiline
      ? s.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n")
      : s.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ");
    return Array.from(s.trim()).slice(0, max).join("").trim();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nameInput = form.elements.name;
    var name = clean(nameInput.value, 60);
    var biz = clean(form.elements.biz.value, 80);
    var need = clean(form.elements.need.value, 60);
    var msg = clean(form.elements.msg.value, 500, true);
    if (!/[\p{L}\p{N}]/u.test(name)) {
      err.hidden = false;
      nameInput.setAttribute("aria-invalid", "true");
      nameInput.focus();
      return;
    }
    err.hidden = true;
    nameInput.removeAttribute("aria-invalid");
    var text = "Здравствуйте! Меня зовут " + name + "." +
      (biz ? "\nКомпания: " + biz : "") +
      "\nИнтересует: " + need +
      (msg ? "\n" + msg : "");
    // window.open(..., "noopener") always returns null, so open via a link click instead
    var link = el("a");
    link.href = waUrl(text);
    link.target = "_blank";
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
  });
})();
