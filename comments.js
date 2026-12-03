const homeworkComments = [
  ["Alex Chen", "I got through the first two questions. Which one are you on?"],
  ["Daniel Park", "Question three took me a while. Drawing a diagram helped."],
  ["Sofia Kim", "Thanks, Daniel! I’ll try that before our study session."],
  ["Maya Lee", "I’ll be in the library after class if anyone wants to compare notes."]
];

function initializeComments(article) {
  const inline = Boolean(article.querySelector(".post-link"));
  const panel = document.createElement(inline ? "div" : "section");
  panel.id = article.id + "-comments";
  panel.innerHTML = `
    <form class="comment-form">
      <input type="text" required aria-label="Comment" placeholder="Comment…" enterkeyhint="send">
      <button type="submit" aria-label="Send comment" title="Send comment">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
          <path d="m3 3 19 9-19 9 3-9-3-9zm3 9h16"/>
        </svg>
      </button>
    </form>
    <ul class="comments" aria-live="polite" aria-relevant="additions"></ul>`;
  const input = panel.querySelector("input");
  const list = panel.querySelector(".comments");
  const count = document.createElement("span");

  if (inline) {
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "comment-toggle";
    toggle.setAttribute("aria-controls", panel.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
      <path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2z"/>
    </svg>`;
    toggle.append(count);
    article.querySelector(".reactions").append(toggle);
    panel.className = "inline-thread";
    panel.hidden = true;
    article.append(panel);
    toggle.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute("aria-expanded", String(!panel.hidden));
      if (!panel.hidden) input.focus();
    });
  } else {
    const heading = document.createElement("h2");
    heading.append("Comments (", count, ")");
    panel.prepend(heading);
    article.after(panel);
  }

  const key = "campusly.comments." + article.id;
  const samples = article.id === "homework" ? homeworkComments : [];
  let messages = [];

  function addItem(author, message, prepend = false) {
    const item = document.createElement("li");
    const name = document.createElement("strong");
    name.textContent = author;
    const body = document.createElement("p");
    body.textContent = message;
    item.append(name, body);
    if (prepend) list.prepend(item);
    else list.append(item);
  }

  function updateCount() {
    const total = list.childElementCount;
    count.textContent = total;
    if (inline) count.parentElement.setAttribute("aria-label", total + (total === 1 ? " comment" : " comments"));
  }

  function loadComments() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      if (Array.isArray(saved)) messages = saved.filter(message => typeof message === "string");
    } catch {
      // Keep this page's comments if browser storage is unavailable.
    }
    list.replaceChildren();
    for (const message of messages) addItem("You", message);
    for (const [author, message] of samples) addItem(author, message);
    updateCount();
  }

  panel.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) {
      input.focus();
      return;
    }
    messages.unshift(message);
    try {
      sessionStorage.setItem(key, JSON.stringify(messages));
    } catch {
      // The submitted comment is still visible on this page.
    }
    addItem("You", message, true);
    updateCount();
    input.value = "";
    input.focus();
  });
  loadComments();
  window.addEventListener("pageshow", event => {
    if (event.persisted) loadComments();
  });
}

document.querySelectorAll(".feed article, .post-page article").forEach(initializeComments);
