document.addEventListener("DOMContentLoaded", () => {

  // EDITCRATE RESOURCE DATA
  // Add verified resources here when they are ready.

  const resources = [
    // Example:
    // {
    //   name: "Free Resource Name",
    //   category: "plugins",
    //   description: "Describe what this resource does.",
    //   url: "https://official-website.com"
    // }
  ];

  const searchInput = document.getElementById("resourceSearch");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const categoryLinks = document.querySelectorAll("[data-category-link]");
  const resourceGrid = document.getElementById("resourceGrid");
  const emptyState = document.getElementById("emptyState");
  const resultCount = document.getElementById("resultCount");

  let activeFilter = "all";
  let searchTerm = "";

  function renderResources() {
    resourceGrid.innerHTML = "";

    const filteredResources = resources.filter(resource => {
      const matchesCategory =
        activeFilter === "all" || resource.category === activeFilter;

      const searchableText =
        `${resource.name} ${resource.description} ${resource.category}`.toLowerCase();

      const matchesSearch = searchableText.includes(searchTerm);

      return matchesCategory && matchesSearch;
    });

    filteredResources.forEach(resource => {
      const card = document.createElement("article");
      card.className = "resource-card";

      const category = document.createElement("span");
      category.className = "resource-category";
      category.textContent = resource.category.replace("-", " ");

      const title = document.createElement("h3");
      title.textContent = resource.name;

      const description = document.createElement("p");
      description.textContent = resource.description;

      const link = document.createElement("a");
      link.className = "resource-link";
      link.textContent = "Visit resource ↗";
      link.href = resource.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      card.append(category, title, description, link);
      resourceGrid.appendChild(card);
    });

    emptyState.hidden = filteredResources.length > 0;

    resultCount.textContent = filteredResources.length
      ? `${filteredResources.length} resource(s) found`
      : "";
  }

  function setFilter(category) {
    activeFilter = category;

    filterButtons.forEach(button => {
      const isActive = button.dataset.filter === category;
      button.classList.toggle("active", isActive);
    });

    renderResources();
  }

  // SEARCH
  searchInput.addEventListener("input", event => {
    searchTerm = event.target.value.trim().toLowerCase();
    renderResources();
  });

  // FILTER BUTTONS
  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      setFilter(button.dataset.filter);
    });
  });

  // CATEGORY NAVIGATION
  categoryLinks.forEach(link => {
    link.addEventListener("click", () => {
      const category = link.dataset.categoryLink;
      setFilter(category);
    });
  });

  // NAVIGATION ACTIVE STATE
  const navigationLinks = document.querySelectorAll(
    '.site-header nav a'
  );

  const sections = document.querySelectorAll(
    'main section[id]'
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navigationLinks.forEach(link => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        }
      });
    }, {
      rootMargin: "-30% 0px -60% 0px"
    });

    sections.forEach(section => observer.observe(section));
  }

  // INITIAL LOAD
  renderResources();

  console.log("EDITCRATE loaded successfully!");
});
