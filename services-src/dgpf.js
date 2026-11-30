/* Project request form script, copied from the live digiglowmedia.gr website form (dgpf).
   Only change: it looks for the form inside #dgs-form (the section id the category pages use) and the Meta pixel event name comes from the section */
(() => {
  const form = document.querySelector("#dgs-form .dgpf-form");
  if (!form || form.dataset.mailReady === "true") return;

  form.dataset.mailReady = "true";
  const button = form.querySelector(".dgpf-submit");
  const status = form.querySelector(".dgpf-form-status");
  const labels = form.querySelectorAll(".dgpf-submit-label");
  const defaultLabel = labels[0]?.textContent || "Ας ξεκινήσουμε το project σας";
  const leadEvent = form.closest("[data-dgpf-lead]")?.dataset.dgpfLead || "web-development-lead";

  const setStatus = (message = "", type = "") => {
    status.textContent = message;
    status.className = `dgpf-form-status${type ? ` is-${type}` : ""}`;
  };

  const setBusy = busy => {
    button.disabled = busy;
    form.setAttribute("aria-busy", String(busy));
    labels.forEach(label => { label.textContent = busy ? "Αποστολή..." : defaultLabel; });
  };

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity() || button.disabled) return;

    setBusy(true);
    setStatus();

    try {
      const fields = new URLSearchParams();
      new FormData(form).forEach((value, name) => {
        fields.append(name, String(value));
      });

      fields.set("action", "digiglow_send_website_form");

      const response = await fetch("/wp-admin/admin-ajax.php", {
        method: "POST",
        body: fields.toString(),
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
        }
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        const fallback = response.status
          ? `Η αποστολή απέτυχε (κωδικός ${response.status}). Δοκιμάστε ξανά.`
          : "Η αποστολή απέτυχε. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.";
        throw new Error(result?.data?.message || fallback);
      }

      if (typeof fbq === "function") {
        fbq("trackCustom", leadEvent);
      }

      form.reset();
      setStatus(result.data.message, "success");
    } catch (error) {
      setStatus(error.message || "Η αποστολή απέτυχε. Δοκιμάστε ξανά.", "error");
    } finally {
      setBusy(false);

      if (window.turnstile) {
        const widget = form.querySelector(".cf-turnstile");

        if (widget) {
          window.turnstile.reset(widget);
        }
      }
    }
  });
})();
