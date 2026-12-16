
document.addEventListener("DOMContentLoaded", () => {

  // EDITCRATE RESOURCES
  const resources = [
    {
      name: "Free Premiere Pro Templates",
      description: "Download editable titles, openers, transitions and project templates.",
      category: "templates",
      url: "https://mixkit.co/free-premiere-pro-templates/"
    },
    {
      name: "Free Sound Effects",
      description: "Find whooshes, impacts, ambience and other editing sounds.",
      category: "sound-effects",
      url: "https://mixkit.co/free-sound-effects/"
    },
    {
      name: "ProductionCrate Free Plugins",
      description: "Explore plugins for Premiere Pro and other editing software. Check which plugins are free.",
      category: "plugins",
      url: "https://www.productioncrate.com/plugins"
    },
    {
      name: "Free Premiere Pro Presets",
      description: "Explore free presets for creative video editing.",
      category: "presets",
      url: "https://www.shadowcaststudios.com/free-premiere-presets.html"
    },
    {
      name: "Adobe Lumetri Presets Guide",
      description: "Learn about Premiere Pro's built-in color and video filter presets.",
      category: "luts",
      url: "https://www.adobe.com/creativecloud/video/discover/video-filters.html"
    }
  ];

  // HTML ELEMENTS
  const searchInput = document.getElementById("resourceSearch");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const categoryLinks = document.querySelectorAll("[data-category-link]");
  const resourceGrid = document.getElementById("resourceGrid");
  const emptyState = document.getElementById("emptyState");
  const resultCount = document.getElementById("resultCount");

  // CHECK REQUIRED ELEMENTS
  if (!searchInput || !resourceGrid || !emptyState || !resultCount) {
    console.error("EDITCRATE: A required HTML element is missing.");
    return;
  }

  let activeFilter = "all";
  let searchTerm = "";

  // DISPLAY RESOURCES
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

  // FILTER RESOURCES
  function setFilter(category) {

    activeFilter = category;

    filterButtons.forEach(button => {

      button.classList.toggle(
        "active",
        button.dataset.filter === category
      );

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

  // CATEGORY CARDS
  categoryLinks.forEach(link => {

    link.addEventListener("click", () => {

      setFilter(link.dataset.categoryLink);

    });

  });

  // ACTIVE NAVIGATION
  const navigationLinks = document.querySelectorAll(".site-header nav a");
  const sections = document.querySelectorAll("main section[id]");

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

  // INITIAL DISPLAY
  renderResources();

  console.log("EDITCRATE loaded successfully!");

});
