const domain = location.hostname.replace("www.", "");

chrome.storage.local.get(domain, (data) => {
  initNote(data[domain] || {});
});

function initNote(saved) {
  const panel = document.createElement("div");
  panel.className = "note-panel";

  panel.innerHTML = `
    <div class="note-header">
      <span>Site Notes</span>
      <button id="minBtn">—</button>
    </div>
    <textarea id="editor" placeholder="Write site notes here..."></textarea>
    <div id="preview"></div>
  `;

  document.body.appendChild(panel);

  const editor = panel.querySelector("#editor");
  const preview = panel.querySelector("#preview");
  const minBtn = panel.querySelector("#minBtn");

  editor.value = saved.text || "";
  updateMarkdown();

  // restore position
  if (saved.pos) {
    panel.style.left = saved.pos.x + "px";
    panel.style.top = saved.pos.y + "px";
  }

  // restore minimized
  if (saved.min) toggleMin();

  editor.addEventListener("input", () => {
    updateMarkdown();
    save();
  });

  minBtn.onclick = () => {
    toggleMin();
    save();
  };

  // markdown rendering (simple parser)
  function updateMarkdown() {
    let text = editor.value
      .replace(/^### (.*$)/gim, "<h3>$1</h3>")
      .replace(/^## (.*$)/gim, "<h2>$1</h2>")
      .replace(/^# (.*$)/gim, "<h1>$1</h1>")
      .replace(/\*\*(.*?)\*\*/gim, "<b>$1</b>")
      .replace(/\*(.*?)\*/gim, "<i>$1</i>")
      .replace(/\n/g, "<br>");

    preview.innerHTML = text;
  }

  function toggleMin() {
    panel.classList.toggle("minimized");
  }

  function save() {
    chrome.storage.local.set({
      [domain]: {
        text: editor.value,
        pos: {
          x: panel.offsetLeft,
          y: panel.offsetTop
        },
        min: panel.classList.contains("minimized")
      }
    });
  }

  // drag system
  let dragging = false, offsetX, offsetY;

  panel.querySelector(".note-header").onmousedown = e => {
    dragging = true;
    offsetX = e.clientX - panel.offsetLeft;
    offsetY = e.clientY - panel.offsetTop;
  };

  document.onmousemove = e => {
    if (!dragging) return;
    panel.style.left = e.clientX - offsetX + "px";
    panel.style.top = e.clientY - offsetY + "px";
  };

  document.onmouseup = () => {
    dragging = false;
    save();
  };
}
