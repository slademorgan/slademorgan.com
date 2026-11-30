// Contact forms. PREVIEW mode: nothing is sent.
// When the site goes live, set FORM_ENDPOINT to the form service address (e.g. Formspree)
// and messages will be emailed to Slade.
var FORM_ENDPOINT = "https://formspree.io/f/mljbynva";

document.querySelectorAll("form[data-contact]").forEach(function (form) {
  var note = form.querySelector(".note");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      note.textContent = "Please add your name, a valid email and a message.";
      note.dataset.state = "";
      return;
    }
    if (!FORM_ENDPOINT) {
      note.textContent = "Looks good. This is a preview, so nothing was sent. On the live site this goes straight to Slade's inbox.";
      note.dataset.state = "done";
      return;
    }
    note.textContent = "Sending…";
    var fd = new FormData(form);
    fd.append("_subject", "slademorgan.com: " + (form.reason ? form.reason.value : "new message"));
    fetch(FORM_ENDPOINT, { method: "POST", body: fd, headers: { Accept: "application/json" } })
      .then(function (r) {
        if (!r.ok) throw new Error();
        form.reset();
        note.textContent = "Message received. It's drifting my way as we speak.";
        note.dataset.state = "done";
      })
      .catch(function () {
        note.textContent = "That didn't go through. Please try again, or write to me on Instagram.";
        note.dataset.state = "";
      });
  });
});

// Mailing list sign-up. PREVIEW mode until MAILING_ENDPOINT is set
// (MailerLite: the form action address from the embedded form's HTML code).
var MAILING_ENDPOINT = "";
document.querySelectorAll("form[data-signup]").forEach(function (form) {
  var note = form.querySelector(".note");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      note.textContent = "Please add your first name, a valid email and tick the box.";
      note.dataset.state = "";
      return;
    }
    if (!MAILING_ENDPOINT) {
      note.textContent = "Looks good. This is a preview, so you weren't signed up yet.";
      note.dataset.state = "done";
      return;
    }
    var data = new FormData();
    data.append("fields[email]", form.email.value);
    data.append("fields[name]", form.name.value);
    data.append("fields[interest]", form.topic.value);
    data.append("ml-submit", "1");
    data.append("anticsrf", "true");
    fetch(MAILING_ENDPOINT, { method: "POST", body: data })
      .then(function (r) {
        if (!r.ok) throw new Error();
        form.reset();
        note.textContent = "You're in. Check your inbox to confirm, the fish insist.";
        note.dataset.state = "done";
      })
      .catch(function () {
        note.textContent = "That didn't go through. Please try again.";
        note.dataset.state = "";
      });
  });
});
