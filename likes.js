function initializeLike(button) {
  const key = "campusly.like." + button.closest("article").id;
  const heart = button.querySelector(".heart");
  const count = button.querySelector(".like-count");
  const originalCount = Number(count.textContent);

  function showLike(liked) {
    button.setAttribute("aria-pressed", String(liked));
    heart.textContent = liked ? "♥" : "♡";
    count.textContent = originalCount + (liked ? 1 : 0);
  }

  function readLike() {
    try {
      showLike(localStorage.getItem(key) === "true");
    } catch {
      // The button still works on this page when storage is unavailable.
    }
  }

  button.addEventListener("click", () => {
    const liked = button.getAttribute("aria-pressed") !== "true";
    showLike(liked);
    try {
      if (liked) {
        localStorage.setItem(key, "true");
      } else {
        localStorage.removeItem(key);
      }
    } catch {
      // Keep the current page's selection.
    }
  });

  window.addEventListener("pageshow", readLike);
  window.addEventListener("storage", readLike);
  readLike();
}

document.querySelectorAll(".like-button").forEach(initializeLike);
