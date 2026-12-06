(() => {
  const page = new URL(location.href);
  const levelParam = page.searchParams.get("level");
  const level = /^[1-9]\d*$/.test(levelParam || "") ? Number(levelParam) : 0;
  // Publisher-owned HTTPS destinations. Populate when the stores publish the listings.
  const stores = { apple: "", google: "" };

  window.SusSquadDemo = {
    startArgs(maxLevel) {
      const args = page.searchParams.get("mute") === "1" ? ["--audio-driver", "Dummy"] : [];
      if (page.searchParams.get("pilot") === "nachtdepot") {
        args.push("--", "--pilot=nachtdepot");
      } else if (page.searchParams.get("pilot") === "hall") {
        // Zollhalle pilot; plan=A|B|C preloads one of its Regie plans (C ends in a catch)
        args.push("--", "--pilot=hall");
        const plan = (page.searchParams.get("plan") || "").toUpperCase();
        if (/^[ABC]$/.test(plan)) args.push("--plan=" + plan);
      } else if (level >= 1 && level <= maxLevel) {
        args.push("--", "--demo-level=" + level);
      }
      return args;
    },
    campaign() {
      page.searchParams.delete("level");
      location.assign(page.href);
    },
    complete(lang, heading, score, apple, google, pending, replay) {
      if (document.querySelector("#demo-complete")) return;
      const panel = document.createElement("section");
      panel.id = "demo-complete";
      panel.lang = lang;
      panel.dir = "auto";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      panel.setAttribute("aria-labelledby", "demo-heading");
      const card = document.createElement("article");
      const title = document.createElement("h1");
      title.id = "demo-heading";
      title.tabIndex = -1;
      title.textContent = heading;
      const line = document.createElement("p");
      line.textContent = score;
      card.append(title, line);
      for (const [platform, label] of [["apple", apple], ["google", google]]) {
        if (!stores[platform]) continue;
        const link = document.createElement("a");
        link.href = stores[platform];
        link.textContent = label;
        card.append(link);
      }
      if (!stores.apple && !stores.google) {
        const note = document.createElement("p");
        note.textContent = pending;
        card.append(note);
      }
      const again = document.createElement("button");
      again.textContent = replay;
      again.onclick = () => location.reload();
      card.append(again);
      panel.append(card);
      document.body.append(panel);
      document.querySelector("canvas").inert = true;
      title.focus();
    }
  };
})();
