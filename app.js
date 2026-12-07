import { createFormStore, FORM_ERROR, otherText, otherValue } from "/js/wix/form-store.js";

var FORM_ID = "f649e476-e0ac-4428-bb04-50d9f6973fa3";
var store = createFormStore({ formId: FORM_ID });
var formEl = document.getElementById("form");
var fieldsEl = document.getElementById("fields");
var errorEl = document.getElementById("form-error");
var submitEl = document.getElementById("submit");
var thanksEl = document.getElementById("thanks");
var built = "";

function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function inputType(c) {
  return { email: "email", phone: "tel", url: "url", number: "number", date: "date", time: "time", datetime: "datetime-local" }[c] || "text";
}
function req(f) { return f.required ? ' <span class="req">*</span>' : ""; }

function fieldHtml(f, s) {
  var v = s.values[f.target];
  var h = '<div class="field" data-target="' + esc(f.target) + '">';
  var help = f.description ? '<p class="help">' + esc(f.description) + "</p>" : "";
  switch (f.control) {
    case "textarea":
      h += '<label for="' + esc(f.target) + '">' + esc(f.label) + req(f) + "</label>";
      h += '<textarea id="' + esc(f.target) + '" name="' + esc(f.target) + '"' + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + ">" + esc(v || "") + "</textarea>";
      break;
    case "radio":
      h += "<fieldset><legend>" + esc(f.label) + req(f) + "</legend>";
      var oth = f.otherOption ? otherText(f, v) : null;
      (f.choices || []).forEach(function (c) {
        h += '<label class="choice"><input type="radio" name="' + esc(f.target) + '" value="' + esc(c.value) + '"' + (v === c.value ? " checked" : "") + "> " + esc(c.label) + "</label>";
      });
      if (f.otherOption) {
        h += '<label class="choice"><input type="radio" name="' + esc(f.target) + '" value="__other__"' + (oth != null ? " checked" : "") + "> " + esc(f.otherOption.label || "Autre") + "</label>";
        h += '<input class="other-input" type="text" data-other="' + esc(f.target) + '" placeholder="Précisez" value="' + esc(oth || "") + '"' + (oth != null ? "" : " hidden") + ">";
      }
      h += "</fieldset>";
      break;
    case "checkboxGroup":
    case "tags":
      h += "<fieldset><legend>" + esc(f.label) + req(f) + "</legend>";
      var arr = Array.isArray(v) ? v : [];
      (f.choices || []).forEach(function (c) {
        h += '<label class="choice"><input type="checkbox" data-group="' + esc(f.target) + '" value="' + esc(c.value) + '"' + (arr.indexOf(c.value) >= 0 ? " checked" : "") + "> " + esc(c.label) + "</label>";
      });
      h += "</fieldset>";
      break;
    case "checkbox":
      h += '<label class="choice"><input type="checkbox" id="' + esc(f.target) + '" name="' + esc(f.target) + '" data-bool="1"' + (v === true ? " checked" : "") + "> <span>" + esc(f.label) + req(f) + "</span></label>";
      break;
    case "select":
      h += '<label for="' + esc(f.target) + '">' + esc(f.label) + req(f) + "</label>";
      h += '<select id="' + esc(f.target) + '" name="' + esc(f.target) + '"><option value="">—</option>';
      (f.choices || []).forEach(function (c) { h += '<option value="' + esc(c.value) + '"' + (v === c.value ? " selected" : "") + ">" + esc(c.label) + "</option>"; });
      h += "</select>";
      break;
    default:
      h += '<label for="' + esc(f.target) + '">' + esc(f.label) + req(f) + "</label>";
      h += '<input id="' + esc(f.target) + '" name="' + esc(f.target) + '" type="' + inputType(f.control) + '" value="' + esc(v || "") + '"' + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + ">";
  }
  h += help + '<p class="err" role="alert" hidden></p></div>';
  return h;
}

function render(s) {
  if (s.outcome) {
    if (s.outcome.url) { if (s.outcome.newTab) window.open(s.outcome.url, "_blank"); else window.location.href = s.outcome.url; return; }
    formEl.hidden = true;
    var msg = s.outcome.message || "Merci ! Nous vous rappelons très vite.";
    thanksEl.innerHTML = "<h3>Merci !</h3>" + msg.split("\n").map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("");
    thanksEl.hidden = false;
    return;
  }
  if (!s.form) {
    if (s.errors && s.errors[FORM_ERROR]) fieldsEl.innerHTML = '<p class="form-error">' + esc(s.errors[FORM_ERROR]) + "</p>";
    return;
  }
  if (s.closed) {
    fieldsEl.innerHTML = '<p class="muted">' + esc(s.form.disabledMessage || "Les pré-inscriptions sont momentanément fermées.") + "</p>";
    submitEl.hidden = true;
    return;
  }
  var visible = s.form.fields;
  var step = s.form.steps && s.form.steps[s.step];
  if (step && s.form.steps.length > 1) visible = visible.filter(function (f) { return f.stepId === step.id; });
  var key = visible.map(function (f) { return f.target + ":" + (f.choices || []).length; }).join("|");
  if (key !== built) {
    fieldsEl.innerHTML = visible.map(function (f) { return fieldHtml(f, s); }).join("");
    built = key;
  }
  visible.forEach(function (f) {
    var box = fieldsEl.querySelector('[data-target="' + CSS.escape(f.target) + '"]');
    if (!box) return;
    var e = s.errors[f.target];
    var p = box.querySelector(".err");
    p.textContent = e || "";
    p.hidden = !e;
    box.querySelectorAll("input,textarea,select").forEach(function (el) {
      if (e) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
    });
  });
  var fe = s.errors[FORM_ERROR];
  errorEl.textContent = fe || "";
  errorEl.hidden = !fe;
  submitEl.hidden = false;
  submitEl.disabled = !!s.loading;
  submitEl.textContent = s.loading ? "Envoi…" : (s.form.submitText || "Être recontacté");
}

function fieldOf(target) {
  var s = store.getState();
  return s.form && s.form.fields.find(function (f) { return f.target === target; });
}

formEl.addEventListener("input", onChange);
formEl.addEventListener("change", onChange);
function onChange(e) {
  var t = e.target;
  if (t.dataset.group) {
    var g = t.dataset.group;
    var vals = Array.from(formEl.querySelectorAll('input[data-group="' + CSS.escape(g) + '"]:checked')).map(function (x) { return x.value; });
    store.setValue(g, vals);
  } else if (t.dataset.other) {
    var f = fieldOf(t.dataset.other);
    if (f) store.setValue(f.target, otherValue(f, t.value));
  } else if (t.dataset.bool) {
    store.setValue(t.name, t.checked);
  } else if (t.type === "radio") {
    var fr = fieldOf(t.name);
    var other = formEl.querySelector('input[data-other="' + CSS.escape(t.name) + '"]');
    if (t.value === "__other__") {
      if (other) { other.hidden = false; other.focus(); }
      if (fr) store.setValue(t.name, otherValue(fr, other ? other.value : ""));
    } else {
      if (other) other.hidden = true;
      store.setValue(t.name, t.value);
    }
  } else if (t.name) {
    var fp = fieldOf(t.name);
    store.setValue(t.name, fp && fp.control === "phone" ? toIntl(t.value) : t.value);
  }
}

// Téléphone : on accepte tout. « 06 12 34 56 78 », « 06.12… », « 0033… », « 33… » ou « +33… »
// deviennent +33612345678. Un numéro impossible à convertir ne bloque jamais l'envoi :
// il part dans le champ de question, et le champ téléphone est laissé vide.
var rawPhone = "";
function toIntl(v) {
  rawPhone = String(v || "").trim();
  var plus = rawPhone.charAt(0) === "+";
  var d = rawPhone.replace(/\D/g, "");
  if (!d) return "";
  if (plus) return "+" + d;
  if (d.indexOf("00") === 0) return "+" + d.slice(2);
  if (d.length === 10 && d.charAt(0) === "0") return "+33" + d.slice(1);
  if (d.length === 11 && d.indexOf("33") === 0) return "+" + d;
  if (d.length === 9) return "+33" + d;
  return "+" + d;
}
function rescuePhone() {
  var s = store.getState();
  if (!s.form) return;
  var phone = s.form.fields.find(function (f) { return f.control === "phone"; });
  if (!phone) return;
  var v = String(s.values[phone.target] || "");
  if (!v || /^\+[1-9]\d{6,14}$/.test(v)) return;
  var note = s.form.fields.find(function (f) { return f.control === "textarea"; });
  if (note && rawPhone) {
    var prev = String(s.values[note.target] || "");
    store.setValue(note.target, (prev ? prev + "\n" : "") + "Téléphone indiqué : " + rawPhone);
  }
  store.setValue(phone.target, "");
}

formEl.addEventListener("focusout", function (e) {
  var n = e.target.name || e.target.dataset.group || e.target.dataset.other;
  var fp = n && fieldOf(n);
  if (fp && fp.control === "phone") return;
  if (n && e.target.type !== "radio" && e.target.type !== "checkbox") store.validate(n);
});
formEl.addEventListener("submit", function (e) {
  rescuePhone();
  var s = store.getState();
  if (s.form && s.form.steps && s.step < s.form.steps.length - 1) store.next(e); else store.submit(e);
});

store.subscribe(render);
render(store.getState());
store.start();