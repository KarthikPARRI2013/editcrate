
document.addEventListener("DOMContentLoaded", async () => {

  // =====================================
  // EDITCRATE RESOURCE DATABASE
  // =====================================

  let resources = [

    // EDITCRATE ORIGINAL UPLOADS
    {
      name: "EDITCRATE Warm LUT",
      description: "A warm color-grading LUT for compatible video editing software.",
      category: "luts",
      software: "premiere",
      url: "https://drive.google.com/file/d/1BAvo3xf84qkn0QIBKuQ_yzmiC9cmCCE2/view?usp=sharing",
      download: true,
      fileName: "EditCrate_Warm.cube"
    },

    // PREMIERE PRO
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

    // AFTER EFFECTS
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

    // DAVINCI RESOLVE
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
  // SOFTWARE CATEGORY DATABASE
  // =====================================

  const softwareCategories = {

    premiere: {
      title: "ADOBE PREMIERE PRO",
      description: "Find the right resources for your next edit.",

      categories: [
        {
          id: "plugins",
          name: "Plugins",
          icon: "🧩",
          description: "Powerful editing tools."
        },
        {
          id: "presets",
          name: "Presets",
          icon: "🎬",
          description: "Speed up your workflow."
        },
        {
          id: "luts",
          name: "LUTs",
          icon: "🎨",
          description: "Creative color grading."
        },
        {
          id: "transitions",
          name: "Transitions",
          icon: "✨",
          description: "Smooth video transitions."
        },
        {
          id: "sound-effects",
          name: "Sound Effects",
          icon: "🔊",
          description: "Sounds for your edits."
        },
        {
          id: "overlays",
          name: "Overlays",
          icon: "🖼️",
          description: "Creative visual elements."
        },
        {
          id: "templates",
          name: "Templates",
          icon: "📦",
          description: "Ready-to-use projects."
        },
        {
          id: "fonts",
          name: "Fonts",
          icon: "🔤",
          description: "Typography for creators."
        }
      ]
    },

    aftereffects: {
      title: "ADOBE AFTER EFFECTS",
      description: "Discover tools for animation and motion graphics.",

      categories: [
        {
          id: "plugins",
          name: "Plugins",
          icon: "🧩",
          description: "Powerful creative tools."
        },
        {
          id: "presets",
          name: "Animation Presets",
          icon: "🎬",
          description: "Create animations faster."
        },
        {
          id: "templates",
          name: "Templates",
          icon: "📦",
          description: "Ready-made motion projects."
        },
        {
          id: "overlays",
          name: "Overlays",
          icon: "🖼️",
          description: "Visual effects and elements."
        },
        {
          id: "transitions",
          name: "Transitions",
          icon: "✨",
          description: "Dynamic scene transitions."
        }
      ]
    },

    davinci: {
      title: "DAVINCI RESOLVE",
      description: "Explore tools for editing and color grading.",

      categories: [
        {
          id: "luts",
          name: "LUTs",
          icon: "🎨",
          description: "Creative color looks."
        },
        {
          id: "color-grading",
          name: "Color Grading",
          icon: "🌈",
          description: "Enhance your footage."
        },
        {
          id: "transitions",
          name: "Transitions",
          icon: "✨",
          description: "Smooth editing transitions."
        },
        {
          id: "effects",
          name: "Effects",
          icon: "⚡",
          description: "Creative visual effects."
        },
        {
          id: "templates",
          name: "Templates",
          icon: "📦",
          description: "Ready-to-use projects."
        },
        {
          id: "sound-effects",
          name: "Sound Effects",
          icon: "🔊",
          description: "Audio for your edits."
        }
      ]
    }

  };


  // =====================================
  // HTML ELEMENTS
  // =====================================

  const searchInput =
    document.getElementById("resourceSearch");

  const resourceGrid =
    document.getElementById("resourceGrid");

  const emptyState =
    document.getElementById("emptyState");

  const resultCount =
    document.getElementById("resultCount");

  const categoryGrid =
    document.getElementById("categoryGrid");

  const filterButtons =
    document.getElementById("filterButtons");

  const categoryTitle =
    document.getElementById("categorySoftwareTitle");

  const categoryDescription =
    document.getElementById("categoryDescription");


  // =====================================
  // CHECK REQUIRED ELEMENTS
  // =====================================

  if (
    !searchInput ||
    !resourceGrid ||
    !emptyState ||
    !resultCount ||
    !categoryGrid ||
    !filterButtons ||
    !categoryTitle ||
    !categoryDescription
  ) {
    console.error(
      "EDITCRATE: Required HTML elements are missing."
    );
    return;
  }


  // =====================================
  // CURRENT STATE
  // =====================================

  let activeSoftware = "premiere";
  let activeFilter = "all";
  let searchTerm = "";


  // =====================================
  // LOAD PUBLISHED RESOURCES FROM SUPABASE
  // =====================================

  async function loadSupabaseResources() {

    try {

      if (
        !window.supabase ||
        typeof SUPABASE_URL === "undefined" ||
        typeof SUPABASE_ANON_KEY === "undefined"
      ) {
        throw new Error(
          "Supabase configuration is missing."
        );
      }

      const supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
      );

      const { data, error } = await supabaseClient
        .from("resources")
        .select(
          "name, description, category, software, file_url, file_name"
        )
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      const databaseResources = (data || []).map(resource => {

        // Make After Effects animation presets
        // work with the existing Presets filter.
        const normalizedCategory =
          resource.category === "animation-presets"
            ? "presets"
            : resource.category;

        return {
          name: resource.name,
          description: resource.description || "",
          category: normalizedCategory,
          software: resource.software,
          url: resource.file_url,
          download: true,
          fileName: resource.file_name || ""
        };

      }).filter(resource => {

        return (
          resource.name &&
          resource.category &&
          resource.software &&
          resource.url &&
          softwareCategories[resource.software]
        );

      });

      // Avoid duplicate resource names for the same software.
      const existingResources = new Set(
        resources.map(resource =>
          `${resource.name.toLowerCase()}-${resource.software}`
        )
      );

      const uniqueResources = databaseResources.filter(resource => {

        const key =
          `${resource.name.toLowerCase()}-${resource.software}`;

        if (existingResources.has(key)) {
          return false;
        }

        existingResources.add(key);

        return true;
      });

      resources.push(...uniqueResources);

      console.log(
        "EDITCRATE: Supabase resources loaded:",
        uniqueResources.length
      );

    } catch (error) {

      console.error(
        "EDITCRATE: Could not load Supabase resources:",
        error.message
      );

    }

  }


  // =====================================
  // RENDER CATEGORY CARDS
  // =====================================

  function renderCategories() {

    const currentSoftware =
      softwareCategories[activeSoftware];

    categoryGrid.innerHTML = "";

    categoryTitle.textContent =
      currentSoftware.title;

    categoryDescription.textContent =
      currentSoftware.description;

    currentSoftware.categories.forEach(category => {

      const card = document.createElement("a");

      card.href = "#resource-library";
      card.className = "category-card";
      card.dataset.categoryLink = category.id;

      const icon = document.createElement("span");
      icon.className = "category-icon";
      icon.textContent = category.icon;

      const title = document.createElement("h3");
      title.textContent = category.name;

      const description = document.createElement("p");
      description.textContent = category.description;

      const arrow = document.createElement("span");
      arrow.className = "category-arrow";
      arrow.textContent = "↗";

      card.append(
        icon,
        title,
        description,
        arrow
      );

      categoryGrid.appendChild(card);

    });

  }


  // =====================================
  // RENDER FILTER BUTTONS
  // =====================================

  function renderFilters() {

    const currentSoftware =
      softwareCategories[activeSoftware];

    filterButtons.innerHTML = "";

    const allButton =
      document.createElement("button");

    allButton.className = "filter-btn active";
    allButton.dataset.filter = "all";
    allButton.textContent = "All";

    filterButtons.appendChild(allButton);

    currentSoftware.categories.forEach(category => {

      const button =
        document.createElement("button");

      button.className = "filter-btn";
      button.dataset.filter = category.id;
      button.textContent = category.name;

      filterButtons.appendChild(button);

    });

  }


  // =====================================
  // RENDER RESOURCE CARDS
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

      return (
        matchesSoftware &&
        matchesCategory &&
        matchesSearch
      );

    });


    filteredResources.forEach(resource => {

      const card =
        document.createElement("article");

      card.className = "resource-card";

      const category =
        document.createElement("span");

      category.className = "resource-category";

      category.textContent =
        resource.category.replace("-", " ");

      const title =
        document.createElement("h3");

      title.textContent = resource.name;

      const description =
        document.createElement("p");

      description.textContent =
        resource.description;

      const link =
        document.createElement("a");

      link.className = "resource-link";

      if (resource.download) {

        link.textContent = "Download ↓";
        link.href = resource.url;

      } else {

        link.textContent = "Visit resource ↗";
        link.href = resource.url;

      }

      link.target = "_blank";
      link.rel = "noopener noreferrer";

      card.append(
        category,
        title,
        description,
        link
      );

      resourceGrid.appendChild(card);

    });


    // EMPTY STATE
    emptyState.hidden =
      filteredResources.length > 0;

    // RESULT COUNT
    resultCount.textContent =
      filteredResources.length
        ? `${filteredResources.length} resource(s) found`
        : "No resources found";

  }


  // =====================================
  // CHANGE CATEGORY FILTER
  // =====================================

  function setFilter(category) {

    activeFilter = category;

    filterButtons
      .querySelectorAll(".filter-btn")
      .forEach(button => {

        button.classList.toggle(
          "active",
          button.dataset.filter === category
        );

      });

    renderResources();

  }


  // =====================================
  // CHANGE SOFTWARE
  // =====================================

  function setSoftware(software) {

    if (!softwareCategories[software]) {
      return;
    }

    activeSoftware = software;
    activeFilter = "all";
    searchTerm = "";

    searchInput.value = "";

    renderCategories();
    renderFilters();
    renderResources();

  }


  // =====================================
  // SEARCH
  // =====================================

  searchInput.addEventListener("input", event => {

    searchTerm =
      event.target.value.trim().toLowerCase();

    renderResources();

  });


  // =====================================
  // FILTER BUTTON CLICKS
  // =====================================

  filterButtons.addEventListener("click", event => {

    const button =
      event.target.closest(".filter-btn");

    if (!button) {
      return;
    }

    setFilter(button.dataset.filter);

  });


  // =====================================
  // CATEGORY CARD CLICKS
  // =====================================

  categoryGrid.addEventListener("click", event => {

    const card =
      event.target.closest("[data-category-link]");

    if (!card) {
      return;
    }

    setFilter(card.dataset.categoryLink);

  });


  // =====================================
  // SOFTWARE CARD CLICKS
  // =====================================

  const softwareCards =
    document.querySelectorAll("[data-software]");

  softwareCards.forEach(card => {

    card.addEventListener("click", () => {

      setSoftware(card.dataset.software);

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

    const observer =
      new IntersectionObserver(entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            navigationLinks.forEach(link => {

              link.classList.toggle(
                "active",
                link.getAttribute("href") ===
                  `#${entry.target.id}`
              );

            });

          }

        });

      }, {
        rootMargin: "-30% 0px -60% 0px"
      });

    sections.forEach(section => {
      observer.observe(section);
    });

  }


  // =====================================
  // INITIALIZE EDITCRATE
  // =====================================

  // Load database resources before rendering.
  await loadSupabaseResources();

  // Render the default Premiere Pro library.
  setSoftware("premiere");

  console.log("EDITCRATE loaded successfully!");

});
