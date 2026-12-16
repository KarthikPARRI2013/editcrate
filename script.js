
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // EDITCRATE RESOURCE LIBRARY
  // =====================================

  const resources = [

    // PREMIERE PRO RESOURCES
    {
      name: "Free Premiere Pro Templates",
      description: "Download editable titles, openers, transitions and project templates.",
      category: "templates",
      software: "premiere",
      url: "https://mixkit.co/free-premiere-pro-templates/"
    },
    {
      name: "Free Sound Effects",
      description: "Find whooshes, impacts, ambience and other editing sounds.",
      category: "sound-effects",
      software: "premiere",
      url: "https://mixkit.co/free-sound-effects/"
    },
    {
      name: "ProductionCrate Plugins",
      description: "Explore plugins for video editing and motion graphics. Check free availability.",
      category: "plugins",
      software: "premiere",
      url: "https://www.productioncrate.com/plugins"
    },
    {
      name: "Free Premiere Pro Presets",
      description: "Explore free presets for creative video editing.",
      category: "presets",
      software: "premiere",
      url: "https://www.shadowcaststudios.com/free-premiere-presets.html"
    },
    {
      name: "Adobe Lumetri Presets Guide",
      description: "Learn about Premiere Pro color effects and video filters.",
      category: "luts",
      software: "premiere",
      url: "https://www.adobe.com/creativecloud/video/discover/video-filters.html"
    },

    // AFTER EFFECTS RESOURCES
    {
      name: "Video Copilot",
      description: "Explore After Effects tutorials, tools and resources.",
      category: "plugins",
      software: "aftereffects",
      url: "https://www.videocopilot.net/"
    },
    {
      name: "Adobe After Effects Tutorials",
      description: "Learn animation, visual effects and motion graphics.",
      category: "templates",
      software: "aftereffects",
      url: "https://helpx.adobe.com/after-effects/tutorials.html"
    },
    {
      name: "ProductionCrate Visual Effects",
      description: "Explore visual effects, elements and motion graphics assets.",
      category: "overlays",
      software: "aftereffects",
      url: "https://www.productioncrate.com/"
    },
    {
      name: "Mixkit Free Stock Video",
      description: "Find free video clips for motion graphics and creative projects.",
      category: "overlays",
      software: "aftereffects",
      url: "https://mixkit.co/free-stock-video/"
    },

    // DAVINCI RESOLVE RESOURCES
    {
      name: "Blackmagic Design Training",
      description: "Official DaVinci Resolve training guides and lessons.",
      category: "templates",
      software: "davinci",
      url: "https://www.blackmagicdesign.com/products/davinciresolve/training"
    },
    {
      name: "Mixkit Free Stock Music",
      description: "Explore music for video editing projects.",
      category: "sound-effects",
      software: "davinci",
      url: "https://mixkit.co/free-stock-music/"
    }

  ];


  // =====================================
  // HTML ELEMENTS
  // =====================================

  const searchInput = document.getElementById("resourceSearch");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const categoryLinks = document.querySelectorAll("[data-category-link]");
  const resourceGrid = document.getElementById("resourceGrid");
  const emptyState = document.getElementById("emptyState");
  const resultCount = document.getElementById("resultCount");


  // =====================================
  // CHECK HTML ELEMENTS
  // =====================================

  if (!searchInput || !resourceGrid || !emptyState || !resultCount) {
    console.error("EDITCRATE: Required HTML elements are missing.");
    return;
  }


  // =====================================
  // FILTER STATE
  // =====================================

  let activeFilter = "all";
  let activeSoftware = "premiere";
  let searchTerm = "";


  // =====================================
  // RENDER RESOURCES
  // =====================================

  function renderResources() {

    resourceGrid.innerHTML = "";

    const filteredResources = resources.filter(resource => {

      const matchesSoftware =
        resource.software === activeSoftware;

      const matchesCategory =
        activeFilter === "all" ||
        resource.category === activeFilter;

      const searchableText =
        `${resource.name} ${resource.description} ${resource.category} ${resource.software}`.toLowerCase();

      const matchesSearch =
        searchableText.includes(searchTerm);

      return matchesSoftware && matchesCategory && matchesSearch;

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


    // EMPTY STATE
    emptyState.hidden = filteredResources.length > 0;

    // RESULT COUNT
    resultCount.textContent = filteredResources.length
      ? `${filteredResources.length} resource(s) found`
      : "No resources found";

  }


  // =====================================
  // CATEGORY FILTER
  // =====================================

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


  // =====================================
  // SOFTWARE SWITCHING
  // =====================================

  function setSoftware(software) {

    activeSoftware = software;
    activeFilter = "all";
    searchTerm = "";

    searchInput.value = "";

    filterButtons.forEach(button => {

      button.classList.toggle(
        "active",
        button.dataset.filter === "all"
      );

    });

    renderResources();

  }


  // =====================================
  // SEARCH
  // =====================================

  searchInput.addEventListener("input", event => {

    searchTerm = event.target.value.trim().toLowerCase();

    renderResources();

  });


  // =====================================
  // FILTER BUTTONS
  // =====================================

  filterButtons.forEach(button => {

    button.addEventListener("click", () => {

      setFilter(button.dataset.filter);

    });

  });


  // =====================================
  // CATEGORY CARDS
  // =====================================

  categoryLinks.forEach(link => {

    link.addEventListener("click", () => {

      setFilter(link.dataset.categoryLink);

    });

  });


  // =====================================
  // SOFTWARE CARDS
  // =====================================

  const softwareCards = document.querySelectorAll("[data-software]");

  softwareCards.forEach(card => {

    card.addEventListener("click", () => {

      const software = card.dataset.software;

      if (
        software === "premiere" ||
        software === "aftereffects" ||
        software === "davinci"
      ) {

        setSoftware(software);

      }

    });

  });


  // =====================================
  // ACTIVE NAVIGATION
  // =====================================

  const navigationLinks =
    document.querySelectorAll(".site-header nav a");

  const sections =
    document.querySelectorAll("main section[id]");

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


  // =====================================
  // INITIAL DISPLAY
  // =====================================

  setSoftware("premiere");

  console.log("EDITCRATE loaded successfully!");

});
