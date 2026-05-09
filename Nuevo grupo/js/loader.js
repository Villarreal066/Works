let pageLoaded = false;

window.addEventListener("load", () => {
  pageLoaded = true;

  const loader = document.getElementById("page-loader");
  if (loader) hideLoader(loader);
});

document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("loading");

  fetch("/loader.html")
    .then(r => r.text())
    .then(html => {
      document.body.insertAdjacentHTML("afterbegin", html);

      const loader = document.getElementById("page-loader");

      if (pageLoaded && loader) {
        hideLoader(loader);
      }
    })
    .catch(err => console.error("Loader error:", err));
});

function hideLoader(loader) {
  loader.style.opacity = "0";
  loader.style.transition = "opacity .3s ease";

  setTimeout(() => {
    loader.remove();
    document.body.classList.remove("loading");
  }, 300);
}