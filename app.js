(function () {
  "use strict";
  var WA_NUMBER = "996999333766";

  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  // Lead form -> WhatsApp. Nothing is stored or sent to any server;
  // values only go into a wa.me URL via encodeURIComponent.
  var form = document.getElementById("lead");
  if (!form) return;
  var err = document.getElementById("f-err");

  function clean(v, max) {
    return String(v || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = clean(form.elements.name.value, 60);
    var biz = clean(form.elements.biz.value, 80);
    var need = clean(form.elements.need.value, 60);
    var msg = clean(form.elements.msg.value, 500);
    if (!name) {
      err.hidden = false;
      form.elements.name.focus();
      return;
    }
    err.hidden = true;
    var text = "Здравствуйте! Меня зовут " + name + "." +
      (biz ? "\nКомпания: " + biz : "") +
      "\nИнтересует: " + need +
      (msg ? "\n" + msg : "");
    var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");
  });
})();
