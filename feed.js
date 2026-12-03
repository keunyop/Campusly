const postPrefix = "campusly.post.";
const params = new URLSearchParams(location.search);
const sampleCard = document.getElementById("class-update")?.cloneNode(true);

function readPost(id) {
  try {
    const post = JSON.parse(localStorage.getItem(postPrefix + id));
    if (post && typeof post.title === "string" && typeof post.body === "string"
        && Number.isFinite(post.created)) {
      return { ...post, id };
    }
  } catch {
    // The three sample posts remain available without browser storage.
  }
  return null;
}

function fillPost(article, post) {
  article.id = post.id;
  article.querySelector(".byline small").textContent =
    new Date(post.created).toLocaleDateString("en", { month: "short", day: "numeric" }) + " · Campus";
  article.querySelector(".post-body").textContent = post.body;
  const count = article.querySelector(".like-count");
  count.textContent = "0";
  count.parentElement.id = post.id + "-likes";
  const button = article.querySelector(".like-button");
  button.setAttribute("aria-label", "Like your post");
  button.setAttribute("aria-describedby", count.parentElement.id);
  initializeLike(button);
}

function makeCard(post) {
  const card = sampleCard.cloneNode(true);
  card.hidden = false;
  card.querySelector(".avatar").textContent = "Y";
  card.querySelector(".byline strong").textContent = "You";
  const link = card.querySelector(".post-link");
  link.textContent = post.title;
  link.href = "post.html?id=" + encodeURIComponent(post.id);
  fillPost(card, post);
  return card;
}

function showSavedPosts() {
  let keys;
  try {
    keys = Object.keys(localStorage);
  } catch {
    return;
  }
  const posts = keys.filter(key => key.startsWith(postPrefix))
    .map(key => readPost(key.slice(postPrefix.length)))
    .filter(Boolean)
    .sort((a, b) => b.created - a.created);

  for (const post of posts) {
    document.getElementById("saved-posts").append(makeCard(post));
  }
}

function filterFeed() {
  const query = (params.get("q") || "").trim();
  document.querySelector(".site-search input").value = query;
  if (!query) return;

  let matches = 0;
  for (const card of document.querySelectorAll(".feed article")) {
    const fields = [".byline", "h2", ".post-body"];
    const found = fields.some(selector =>
      card.querySelector(selector).textContent.toLowerCase().includes(query.toLowerCase())
    );
    card.hidden = !found;
    if (found) matches++;
  }
  const result = document.getElementById("search-results");
  result.querySelector("span").textContent =
    matches + (matches === 1 ? " post" : " posts") + " found for “" + query + "”.";
  result.hidden = false;
}

function setupComposer() {
  const dialog = document.getElementById("composer");
  const form = document.getElementById("post-form");
  const title = document.getElementById("post-title");
  const body = document.getElementById("post-body");
  const error = document.getElementById("post-error");
  document.getElementById("open-composer").addEventListener("click", () => dialog.showModal());
  document.getElementById("cancel-post").addEventListener("click", () => dialog.close());
  form.addEventListener("input", event => event.target.setCustomValidity(""));
  form.addEventListener("submit", event => {
    event.preventDefault();
    for (const field of [title, body]) {
      if (!field.value.trim()) {
        field.setCustomValidity("Please enter some text.");
        field.reportValidity();
        return;
      }
    }
    const id = "post-" + crypto.getRandomValues(new Uint32Array(3)).join("-");
    const post = { title: title.value.trim(), body: body.value.trim(), created: Date.now() };
    try {
      localStorage.setItem(postPrefix + id, JSON.stringify(post));
    } catch {
      error.textContent = "Could not save this post. Check your browser storage and try again.";
      error.hidden = false;
      return;
    }
    dialog.close();
    form.reset();
    error.hidden = true;
    if (location.search) {
      location.assign("index.html#" + id);
      return;
    }
    const card = makeCard({ ...post, id });
    document.getElementById("saved-posts").prepend(card);
    initializeComments(card);
    card.querySelector(".post-link").focus();
  });
}

if (document.getElementById("home")) {
  showSavedPosts();
  filterFeed();
  setupComposer();
} else {
  const post = readPost(params.get("id"));
  if (post) {
    const template = document.getElementById("detail-template");
    const article = template.content.querySelector("article").cloneNode(true);
    fillPost(article, post);
    article.querySelector("h1").textContent = post.title;
    template.after(article);
    document.title = post.title + " | Campusly";
    document.querySelector(".post-page > a").href = "index.html#" + post.id;
  } else {
    document.getElementById("missing-post").hidden = false;
  }
}
