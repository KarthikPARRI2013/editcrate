
document.addEventListener("DOMContentLoaded", async () => {

  // =====================================
  // SUPABASE CONNECTION
  // =====================================

  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  const ADMIN_USER_ID =
    "e0b31771-caea-4cbd-a1b3-90a71a34e73d";


  // =====================================
  // HTML ELEMENTS
  // =====================================

  const loginSection = document.getElementById("loginSection");
  const dashboard = document.getElementById("dashboard");

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  const loginBtn = document.getElementById("loginBtn");
  const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  const loginMessage = document.getElementById("loginMessage");
  const adminEmail = document.getElementById("adminEmail");

  const resourceForm = document.getElementById("resourceForm");
  const addResourceBtn = document.getElementById("addResourceBtn");
  const resourceMessage = document.getElementById("resourceMessage");

  const resourceAccessType = document.getElementById("resourceAccessType");
  const resourcePrice = document.getElementById("resourcePrice");

  const freeURL = document.getElementById("resourceURL");
  const premiumURL = document.getElementById("premiumResourceURL");

  const freeFields = document.getElementById("freeResourceFields");
  const premiumFields = document.getElementById("premiumResourceFields");

  const adminResourceList = document.getElementById("adminResourceList");
  const refreshResourcesBtn = document.getElementById("refreshResourcesBtn");
  const manageMessage = document.getElementById("manageMessage");


  // =====================================
  // STATE
  // =====================================

  let editingResourceId = null;
  let adminResources = [];


  // =====================================
  // CANCEL EDIT BUTTON
  // =====================================

  const cancelEditBtn = document.createElement("button");

  cancelEditBtn.type = "button";
  cancelEditBtn.textContent = "Cancel Editing";
  cancelEditBtn.className = "secondary-btn";
  cancelEditBtn.hidden = true;

  addResourceBtn.insertAdjacentElement(
    "afterend",
    cancelEditBtn
  );


  // =====================================
  // ACCESS TYPE VISIBILITY
  // =====================================

  function syncAccessFields() {

    const isPremium = resourceAccessType.value === "premium";

    freeFields.hidden = isPremium;
    premiumFields.hidden = !isPremium;

    freeURL.required = !isPremium;
    freeURL.disabled = isPremium;

    premiumURL.required = isPremium;
    premiumURL.disabled = !isPremium;

    resourcePrice.required = isPremium;
    resourcePrice.disabled = !isPremium;

  }

  resourceAccessType.addEventListener(
    "change",
    syncAccessFields
  );

  syncAccessFields();


  // =====================================
  // HELPER FUNCTIONS
  // =====================================

  function showMessage(element, message) {
    element.textContent = message;
  }


  function showLogin() {
    loginSection.hidden = false;
    dashboard.hidden = true;
    passwordInput.value = "";
  }


  function resetResourceForm() {

    resourceForm.reset();

    editingResourceId = null;

    addResourceBtn.textContent = "Add Resource +";
    cancelEditBtn.hidden = true;

    resourceAccessType.value = "free";

    premiumURL.value = "";
    resourcePrice.value = "";

    syncAccessFields();
  }


  function isAdmin(user) {
    return Boolean(user && user.id === ADMIN_USER_ID);
  }


  function isValidDriveURL(value) {

    try {

      const url = new URL(value);

      return (
        url.protocol === "https:" &&
        (
          url.hostname === "drive.google.com" ||
          url.hostname === "docs.google.com"
        )
      );

    } catch {
      return false;
    }

  }


  function createTextElement(tag, className, content) {

    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    element.textContent = content ?? "";

    return element;
  }


  async function showDashboard(user) {

    if (!isAdmin(user)) {

      await supabaseClient.auth.signOut();

      showLogin();

      showMessage(
        loginMessage,
        "Access denied. This account is not an authorized admin."
      );

      return;
    }

    loginSection.hidden = true;
    dashboard.hidden = false;

    adminEmail.textContent = "Logged in as: " + user.email;

    await loadAdminResources();
  }


  // =====================================
  // CHECK EXISTING SESSION
  // =====================================

  try {

    const {
      data: { session },
      error
    } = await supabaseClient.auth.getSession();

    if (error) {
      throw error;
    }

    if (session) {
      await showDashboard(session.user);
    }

  } catch (error) {

    showMessage(loginMessage, error.message);

  }


  // =====================================
  // LOGIN
  // =====================================

  loginBtn.addEventListener("click", async () => {

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {

      showMessage(loginMessage, "Enter your email and password.");

      return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";

    try {

      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) {
        throw error;
      }

      await showDashboard(data.user);

    } catch (error) {

      showMessage(loginMessage, error.message);

    } finally {

      loginBtn.disabled = false;
      loginBtn.textContent = "Login ↗";

    }

  });


  // =====================================
  // FORGOT PASSWORD
  // =====================================

  forgotPasswordBtn.addEventListener("click", async () => {

    const email = emailInput.value.trim();

    if (!email) {

      showMessage(
        loginMessage,
        "Enter your admin email first."
      );

      return;
    }

    forgotPasswordBtn.disabled = true;

    try {

      const { error } =
        await supabaseClient.auth.resetPasswordForEmail(email, {
          redirectTo:
            "https://karthikparri2013.github.io/editcrate/update-password.html"
        });

      if (error) {
        throw error;
      }

      showMessage(
        loginMessage,
        "Password reset email sent. Check your inbox."
      );

    } catch (error) {

      showMessage(loginMessage, error.message);

    } finally {

      forgotPasswordBtn.disabled = false;

    }

  });


  // =====================================
  // LOGOUT
  // =====================================

  logoutBtn.addEventListener("click", async () => {

    logoutBtn.disabled = true;

    try {

      const { error } = await supabaseClient.auth.signOut();

      if (error) {
        throw error;
      }

      resetResourceForm();

      adminResources = [];
      adminResourceList.innerHTML = "";

      showLogin();

      showMessage(loginMessage, "Logged out successfully.");

    } catch (error) {

      alert(error.message);

    } finally {

      logoutBtn.disabled = false;

    }

  });


  // =====================================
  // LOAD RESOURCES
  // =====================================

  async function loadAdminResources() {

    refreshResourcesBtn.disabled = true;

    showMessage(manageMessage, "Loading resources...");

    adminResourceList.innerHTML = "";

    try {

      const { data, error } = await supabaseClient
        .from("resources")
        .select(
          "id, name, description, category, software, file_url, file_name, is_published, is_premium, price, created_at"
        )
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      adminResources = data || [];

      renderAdminResources();

      showMessage(
        manageMessage,
        `${adminResources.length} resource(s) found.`
      );

    } catch (error) {

      console.error("LOAD ERROR:", error);

      showMessage(
        manageMessage,
        "Could not load resources: " + error.message
      );

    } finally {

      refreshResourcesBtn.disabled = false;

    }

  }


  // =====================================
  // RENDER RESOURCE CARDS
  // =====================================

  function renderAdminResources() {

    adminResourceList.innerHTML = "";

    if (adminResources.length === 0) {

      adminResourceList.appendChild(
        createTextElement(
          "p",
          "empty-admin-state",
          "No resources found. Add your first resource above!"
        )
      );

      return;
    }

    adminResources.forEach(resource => {

      const card = document.createElement("article");
      card.className = "admin-resource-card";

      const title = createTextElement(
        "h3",
        "",
        resource.name
      );

      const description = createTextElement(
        "p",
        "",
        resource.description
      );

      const software = createTextElement(
        "p",
        "",
        "Software: " + resource.software
      );

      const category = createTextElement(
        "p",
        "",
        "Category: " + resource.category
      );

      const access = createTextElement(
        "span",
        resource.is_premium
          ? "premium-badge"
          : "free-badge",
        resource.is_premium
          ? `PREMIUM · ₹${Number(resource.price).toFixed(2)}`
          : "FREE"
      );

      const status = createTextElement(
        "span",
        "resource-status",
        resource.is_published
          ? "PUBLISHED"
          : "UNPUBLISHED"
      );

      status.classList.add(
        resource.is_published
          ? "status-published"
          : "status-unpublished"
      );

      const fileInfo = createTextElement(
        "p",
        "",
        "File: " + (resource.file_name || "Not specified")
      );

      // Never display a premium download URL here.
      let linkInfo;

      if (resource.is_premium) {

        linkInfo = createTextElement(
          "p",
          "access-note",
          "Premium download link is stored privately."
        );

      } else {

        linkInfo = document.createElement("a");

        linkInfo.href = resource.file_url || "#";
        linkInfo.target = "_blank";
        linkInfo.rel = "noopener noreferrer";
        linkInfo.textContent = "Open Google Drive link ↗";

      }

      const actions = document.createElement("div");
      actions.className = "resource-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "edit-btn";
      editBtn.textContent = "Edit";
      editBtn.dataset.action = "edit";
      editBtn.dataset.id = resource.id;

      const publishBtn = document.createElement("button");
      publishBtn.type = "button";
      publishBtn.className = "secondary-btn";

      publishBtn.textContent = resource.is_published
        ? "Unpublish"
        : "Publish";

      publishBtn.dataset.action = "toggle";
      publishBtn.dataset.id = resource.id;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "danger-btn";
      deleteBtn.textContent = "Delete";
      deleteBtn.dataset.action = "delete";
      deleteBtn.dataset.id = resource.id;

      actions.append(editBtn, publishBtn, deleteBtn);

      card.append(
        title,
        description,
        software,
        category,
        access,
        document.createElement("br"),
        status,
        document.createElement("br"),
        fileInfo,
        linkInfo,
        actions
      );

      adminResourceList.appendChild(card);

    });

  }


  // =====================================
  // SAVE PRIVATE PREMIUM DOWNLOAD LINK
  // =====================================

  async function savePremiumFile(resourceId, driveURL) {

    const { error } = await supabaseClient
      .from("premium_resource_files")
      .upsert(
        {
          resource_id: resourceId,
          drive_url: driveURL
        },
        {
          onConflict: "resource_id"
        }
      );

    if (error) {
      throw error;
    }

  }


  // =====================================
  // REMOVE PRIVATE PREMIUM DOWNLOAD LINK
  // =====================================

  async function removePremiumFile(resourceId) {

    const { error } = await supabaseClient
      .from("premium_resource_files")
      .delete()
      .eq("resource_id", resourceId);

    if (error) {
      throw error;
    }

  }


  // =====================================
  // ADD OR UPDATE RESOURCE
  // =====================================

  resourceForm.addEventListener("submit", async event => {

    event.preventDefault();

    const {
      data: { user },
      error: userError
    } = await supabaseClient.auth.getUser();

    if (userError || !isAdmin(user)) {

      showMessage(
        resourceMessage,
        "Admin authentication required. Please log in again."
      );

      showLogin();

      return;
    }

    const name =
      document.getElementById("resourceName").value.trim();

    const description =
      document.getElementById("resourceDescription").value.trim();

    const software =
      document.getElementById("resourceSoftware").value;

    const category =
      document.getElementById("resourceCategory").value;

    const fileName =
      document.getElementById("resourceFileName").value.trim();

    const isPublished =
      document.getElementById("resourcePublished").checked;

    const isPremium =
      resourceAccessType.value === "premium";

    const driveURL = isPremium
      ? premiumURL.value.trim()
      : freeURL.value.trim();

    const price = isPremium
      ? Number(resourcePrice.value)
      : 0;


    // Validate the Drive URL.
    if (!isValidDriveURL(driveURL)) {

      showMessage(
        resourceMessage,
        "Please enter a valid HTTPS Google Drive share link."
      );

      return;
    }


    // Validate premium price.
    if (
      isPremium &&
      (!Number.isFinite(price) || price <= 0 || price > 100000)
    ) {

      showMessage(
        resourceMessage,
        "Enter a valid premium price between ₹1 and ₹100000."
      );

      return;
    }


    const resourceData = {

      name,
      description,
      software,
      category,
      file_name: fileName,
      file_url: isPremium ? null : driveURL,
      is_premium: isPremium,
      price,
      is_published: isPublished

    };


    addResourceBtn.disabled = true;

    const wasEditing = Boolean(editingResourceId);
    const oldResourceId = editingResourceId;

    addResourceBtn.textContent =
      wasEditing ? "Updating..." : "Saving...";

    showMessage(resourceMessage, "Saving resource...");


    let savedResourceId = oldResourceId;
    let newResourceCreated = false;

    try {

      // Save public resource information.
      if (wasEditing) {

        const { data, error } = await supabaseClient
          .from("resources")
          .update(resourceData)
          .eq("id", oldResourceId)
          .select("id")
          .single();

        if (error) {
          throw error;
        }

        savedResourceId = data.id;

      } else {

        const { data, error } = await supabaseClient
          .from("resources")
          .insert(resourceData)
          .select("id")
          .single();

        if (error) {
          throw error;
        }

        savedResourceId = data.id;
        newResourceCreated = true;

      }


      // Save or remove the private download link.
      try {

        if (isPremium) {

          await savePremiumFile(
            savedResourceId,
            driveURL
          );

        } else {

          await removePremiumFile(savedResourceId);

        }

      } catch (privateError) {

        // Clean up a newly inserted resource if its
        // private file record could not be created.
        if (newResourceCreated) {

          await supabaseClient
            .from("resources")
            .delete()
            .eq("id", savedResourceId);

        }

        throw new Error(
          "Resource details could not be fully saved. Private download link error: " +
          privateError.message
        );

      }


      resetResourceForm();

      showMessage(
        resourceMessage,
        wasEditing
          ? "Resource updated successfully!"
          : "Resource added successfully!"
      );

      await loadAdminResources();

    } catch (error) {

      console.error("RESOURCE SAVE ERROR:", error);

      showMessage(
        resourceMessage,
        "Could not save resource: " + error.message
      );

    } finally {

      addResourceBtn.disabled = false;

      addResourceBtn.textContent =
        editingResourceId ? "Update Resource" : "Add Resource +";

    }

  });


  // =====================================
  // CANCEL EDITING
  // =====================================

  cancelEditBtn.addEventListener("click", () => {

    resetResourceForm();

    showMessage(
      resourceMessage,
      "Editing cancelled."
    );

  });


  // =====================================
  // LOAD RESOURCE INTO EDIT FORM
  // =====================================

  async function editResource(resource) {

    editingResourceId = resource.id;

    document.getElementById("resourceName").value =
      resource.name;

    document.getElementById("resourceDescription").value =
      resource.description || "";

    document.getElementById("resourceSoftware").value =
      resource.software;

    document.getElementById("resourceCategory").value =
      resource.category;

    document.getElementById("resourceFileName").value =
      resource.file_name || "";

    document.getElementById("resourcePublished").checked =
      resource.is_published;

    if (resource.is_premium) {

      resourceAccessType.value = "premium";

      syncAccessFields();

      resourcePrice.value = resource.price || "";

      showMessage(
        resourceMessage,
        "Loading private premium download link..."
      );

      const { data, error } = await supabaseClient
        .from("premium_resource_files")
        .select("drive_url")
        .eq("resource_id", resource.id)
        .maybeSingle();

      if (error) {

        showMessage(
          resourceMessage,
          "Could not load private Drive link: " + error.message
        );

        premiumURL.value = "";

      } else {

        premiumURL.value = data?.drive_url || "";

      }

    } else {

      resourceAccessType.value = "free";

      syncAccessFields();

      freeURL.value = resource.file_url || "";

      resourcePrice.value = "";

      premiumURL.value = "";

    }

    addResourceBtn.textContent = "Update Resource";
    cancelEditBtn.hidden = false;

    if (!resource.is_premium || premiumURL.value) {

      showMessage(
        resourceMessage,
        "Editing: " + resource.name
      );

    }

    resourceForm.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  }


  // =====================================
  // PUBLISH / UNPUBLISH
  // =====================================

  async function togglePublish(resource) {

    const newStatus = !resource.is_published;

    showMessage(
      manageMessage,
      "Updating resource status..."
    );

    try {

      const { error } = await supabaseClient
        .from("resources")
        .update({
          is_published: newStatus
        })
        .eq("id", resource.id);

      if (error) {
        throw error;
      }

      showMessage(
        manageMessage,
        newStatus
          ? "Resource published successfully!"
          : "Resource unpublished successfully!"
      );

      await loadAdminResources();

    } catch (error) {

      showMessage(
        manageMessage,
        "Could not change status: " + error.message
      );

    }

  }


  // =====================================
  // DELETE RESOURCE
  // =====================================

  async function deleteResource(resource) {

    const confirmed = window.confirm(
      `Delete "${resource.name}" permanently? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    showMessage(manageMessage, "Deleting resource...");

    try {

      const { data, error } = await supabaseClient
        .from("resources")
        .delete()
        .eq("id", resource.id)
        .select("id");

      if (error) {
        throw error;
      }

      if (!data || data.length === 0) {

        showMessage(
          manageMessage,
          "Nothing was deleted. Check the admin DELETE policy."
        );

        return;
      }

      if (editingResourceId === resource.id) {
        resetResourceForm();
      }

      adminResources = adminResources.filter(
        item => item.id !== resource.id
      );

      renderAdminResources();

      showMessage(
        manageMessage,
        "Resource deleted successfully!"
      );

      await loadAdminResources();

    } catch (error) {

      console.error("DELETE ERROR:", error);

      showMessage(
        manageMessage,
        "Delete failed: " + error.message
      );

    }

  }


  // =====================================
  // RESOURCE MANAGEMENT BUTTONS
  // =====================================

  adminResourceList.addEventListener("click", async event => {

    const button = event.target.closest(
      "button[data-action]"
    );

    if (!button || button.disabled) {
      return;
    }

    const resource = adminResources.find(
      item => item.id === button.dataset.id
    );

    if (!resource) {

      showMessage(
        manageMessage,
        "Resource not found. Refresh the list."
      );

      return;
    }

    const action = button.dataset.action;

    if (action === "edit") {

      await editResource(resource);

    } else if (action === "toggle") {

      button.disabled = true;

      await togglePublish(resource);

    } else if (action === "delete") {

      await deleteResource(resource);

    }

  });


  // =====================================
  // REFRESH RESOURCE LIST
  // =====================================

  refreshResourcesBtn.addEventListener("click", async () => {
    await loadAdminResources();
  });


  console.log("EDITCRATE Admin loaded successfully!");

});
