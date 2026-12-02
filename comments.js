const form = document.getElementById("comment-form");
const input = document.getElementById("comment");
const list = document.getElementById("comment-list");
const count = document.getElementById("comment-count");

input.addEventListener("input", () => input.setCustomValidity(""));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message) {
    input.setCustomValidity("Write a comment before posting.");
    input.reportValidity();
    return;
  }

  const item = document.createElement("li");
  const author = document.createElement("strong");
  author.textContent = "You";
  const body = document.createElement("p");
  body.textContent = message;
  item.append(author, body);
  list.prepend(item);

  document.getElementById("empty-comments")?.remove();
  count.textContent = list.children.length;
  form.reset();
  input.focus();
});
