// Shop email composer: pick what fits your shop, and your email app opens with a short note. Nothing is sent from here.
const form = document.getElementById("composer");
if (form) {
  const chips = [...form.querySelectorAll("[data-chip]")];
  const preview = document.getElementById("composer-preview");
  const link = document.getElementById("composer-send");
  const shop = form.querySelector("#c-shop"), town = form.querySelector("#c-town");
  chips.forEach((b) => b.addEventListener("click", () => {
    b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
    update();
  }));
  [shop, town].forEach((i) => i.addEventListener("input", update));
  function update() {
    const picks = chips.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.chip);
    const name = shop.value.trim(), where = town.value.trim();
    const lines = [
      "Hi John,",
      "",
      `I run ${name || "a shop"}${where ? " in " + where : ""}. Please send your catalog and wholesale pricing.`,
      picks.length ? `We're most interested in: ${picks.join(", ")}.` : "We'd like to see everything you make.",
      "",
      "Thanks!",
    ];
    preview.textContent = lines.join("\n");
    link.href = "mailto:hello@john3d.com?subject=" + encodeURIComponent("Shop catalog request" + (name ? ": " + name : "")) + "&body=" + encodeURIComponent(lines.join("\n"));
  }
  const copy = document.getElementById("composer-copy"), status = document.getElementById("composer-status");
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(preview.textContent); status.textContent = "Copied. Paste it into an email to hello@john3d.com."; }
    catch { status.textContent = "Copy didn't work here. Select the note above and copy it."; }
  });
  update();
}
