(function () {
  var searchInput = document.getElementById("blog-search");
  var categoryNav = document.getElementById("category-nav");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
  var emptyState = document.getElementById("empty-state");
  var resultsMeta = document.getElementById("results-meta");
  var params = new URLSearchParams(window.location.search);
  var currentCategory = params.get("category") || "all";
  var currentQuery = params.get("q") || "";

  if (searchInput && currentQuery) searchInput.value = currentQuery;

  function setActiveCategory(category) {
    currentCategory = category || "all";
    if (!categoryNav) return;
    categoryNav.querySelectorAll("[data-category]").forEach(function (el) {
      var active = el.getAttribute("data-category") === currentCategory;
      el.classList.toggle("is-active", active);
      if (active) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
  }

  function updateUrl() {
    var next = new URLSearchParams();
    if (currentCategory && currentCategory !== "all") next.set("category", currentCategory);
    if (currentQuery) next.set("q", currentQuery);
    var query = next.toString();
    var url = window.location.pathname + (query ? "?" + query : "");
    window.history.replaceState({}, "", url);
  }

  function applyFilters() {
    var visible = 0;
    cards.forEach(function (card) {
      var haystack = (card.getAttribute("data-search") || "").toLowerCase();
      var categories = (card.getAttribute("data-categories") || "").split(/\s+/);
      var matchesQuery = !currentQuery || haystack.indexOf(currentQuery.toLowerCase()) !== -1;
      var matchesCategory = currentCategory === "all" || categories.indexOf(currentCategory) !== -1;
      var show = matchesQuery && matchesCategory;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (resultsMeta) {
      resultsMeta.textContent = visible + (visible === 1 ? " guide" : " guides");
    }
    if (emptyState) emptyState.classList.toggle("is-visible", visible === 0);
    updateUrl();
  }

  if (categoryNav) {
    categoryNav.addEventListener("click", function (event) {
      var target = event.target.closest("[data-category]");
      if (!target) return;
      event.preventDefault();
      setActiveCategory(target.getAttribute("data-category"));
      applyFilters();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      currentQuery = searchInput.value.trim();
      applyFilters();
    });
  }

  setActiveCategory(currentCategory);
  applyFilters();
})();
