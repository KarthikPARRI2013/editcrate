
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
  const forgotPasswordBtn =
    document.getElementById("forgotPasswordBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  const loginMessage = document.getElementById("loginMessage");
  const adminEmail = document.getElementById("adminEmail");

  const resourceForm = document.getElementById("resourceForm");
  const addResourceBtn = document.getElementById("addResourceBtn");
  const resourceMessage =
    document.getElementById("resourceMessage");

  const adminResourceList =
    document.getElementById("adminResourceList");

  const refreshResourcesBtn =
    document.getElementById("refreshResourcesBtn");

  const manageMessage =
    document.getElementById("manageMessage");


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
  // HELPER FUNCTIONS
  // =====================================

  function showLogin() {
    loginSection.hidden = false;
    dashboard.hidden = true;
    passwordInput.value = "";
  }


  async function showDashboard(user) {

    if (user.id !== ADMIN_USER_ID) {

      await supabaseClient.auth.signOut();

      showLogin();

      loginMessage.textContent =
        "Access denied. This account is not an authorized admin.";

      return;
    }

    loginSection.hidden = true;
    dashboard.hidden = false;

    adminEmail.textContent =
      "Logged in as: " + user.email;

    await loadAdminResources();
  }


  function resetResourceForm() {

    resourceForm.reset();

    editingResourceId = null;

    addResourceBtn.textContent = "Add Resource +";

    cancelEditBtn.hidden = true;
  }


  function showMessage(element, message) {
    element.textContent = message;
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

    element.textContent = content || "";

    return element;
  }


  // =====================================
  // CHECK EXISTING SESSION
  // =====================================

  try {

    const {
      data: { session },
      error: sessionError
    } = await supabaseClient.auth.getSession();

    if (sessionError) {

      showMessage(loginMessage, sessionError.message);

    } else if (session) {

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

      showMessage(
        loginMessage,
        "Enter your email and password."
      );

      return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";

    showMessage(loginMessage, "");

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

    showMessage(
      loginMessage,
      "Sending reset email..."
    );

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

      showMessage(
        loginMessage,
        "Logged out successfully."
      );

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

    showMessage(
      manageMessage,
      "Loading resources..."
    );

    adminResourceList.innerHTML = "";

    try {

      const { data, error } = await supabaseClient
        .from("resources")
        .select(
          "id, name, description, category, software, file_url, file_name, is_published, created_at"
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

      adminResourceList.appendChild(
        createTextElement(
          "p",
          "empty-admin-state",
          "Unable to load resources."
        )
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

      const fileName = createTextElement(
        "p",
        "",
        "File: " + (resource.file_name || "Not specified")
      );

      const status = createTextElement(
        "span",
        "resource-status",
        resource.is_published ? "PUBLISHED" : "UNPUBLISHED"
      );

      status.classList.add(
        resource.is_published
          ? "status-published"
          : "status-unpublished"
      );

      // Google Drive link
      const driveLink = document.createElement("a");

      driveLink.href = resource.file_url;
      driveLink.target = "_blank";
      driveLink.rel = "noopener noreferrer";
      driveLink.textContent = "Open Google Drive link ↗";

      // Action buttons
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

      actions.append(
        editBtn,
        publishBtn,
        deleteBtn
      );

      card.append(
        title,
        description,
        software,
        category,
        fileName,
        status,
        document.createElement("br"),
        driveLink,
        actions
      );

      adminResourceList.appendChild(card);

    });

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

    if (
      userError ||
      !user ||
      user.id !== ADMIN_USER_ID
    ) {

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

    const fileURL =
      document.getElementById("resourceURL").value.trim();

    const fileName =
      document.getElementById("resourceFileName").value.trim();

    const isPublished =
      document.getElementById("resourcePublished").checked;

    if (!isValidDriveURL(fileURL)) {

      showMessage(
        resourceMessage,
        "Please enter a valid HTTPS Google Drive share link."
      );

      return;
    }

    const resourceData = {
      name,
      description,
      software,
      category,
      file_url: fileURL,
      file_name: fileName,
      is_published: isPublished
    };

    addResourceBtn.disabled = true;

    const wasEditing = Boolean(editingResourceId);

    addResourceBtn.textContent =
      wasEditing ? "Updating..." : "Saving...";

    showMessage(resourceMessage, "Please wait...");

    try {

      let error;

      if (wasEditing) {

        const result = await supabaseClient
          .from("resources")
          .update(resourceData)
          .eq("id", editingResourceId);

        error = result.error;

      } else {

        const result = await supabaseClient
          .from("resources")
          .insert(resourceData);

        error = result.error;

      }

      if (error) {
        throw error;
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
  // EDIT RESOURCE
  // =====================================

  function editResource(resource) {

    editingResourceId = resource.id;

    document.getElementById("resourceName").value =
      resource.name;

    document.getElementById("resourceDescription").value =
      resource.description || "";

    document.getElementById("resourceSoftware").value =
      resource.software;

    document.getElementById("resourceCategory").value =
      resource.category;

    document.getElementById("resourceURL").value =
      resource.file_url;

    document.getElementById("resourceFileName").value =
      resource.file_name || "";

    document.getElementById("resourcePublished").checked =
      resource.is_published;

    addResourceBtn.textContent = "Update Resource";

    cancelEditBtn.hidden = false;

    showMessage(
      resourceMessage,
      "Editing: " + resource.name
    );

    resourceForm.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  }


  // =====================================
  // PUBLISH / UNPUBLISH RESOURCE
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

      console.error("PUBLISH ERROR:", error);

      showMessage(
        manageMessage,
        "Could not change status: " + error.message
      );

    }

  }


  // =====================================
  // DELETE RESOURCE - IMPROVED
  // =====================================

  async function deleteResource(resource) {

    const confirmed = window.confirm(
      `Delete "${resource.name}" permanently? This cannot be undone.`
    );

    if (!confirmed) {
      showMessage(manageMessage, "Deletion cancelled.");
      return;
    }

    showMessage(
      manageMessage,
      "Deleting resource..."
    );

    console.log(
      "EDITCRATE: Attempting to delete:",
      resource.id
    );

    try {

      // Request deletion and return the deleted ID.
      const { data, error } = await supabaseClient
        .from("resources")
        .delete()
        .eq("id", resource.id)
        .select("id");

      if (error) {
        throw error;
      }

      // Supabase may return no rows if RLS prevents
      // the operation or the matching row is unavailable.
      if (!data || data.length === 0) {

        showMessage(
          manageMessage,
          "Nothing was deleted. Check the admin DELETE policy and resource ID."
        );

        console.warn(
          "EDITCRATE: Delete returned zero rows."
        );

        return;
      }

      console.log(
        "EDITCRATE: Deleted resource:",
        data[0].id
      );

      if (editingResourceId === resource.id) {
        resetResourceForm();
      }

      // Remove it from the local list immediately.
      adminResources = adminResources.filter(
        item => item.id !== resource.id
      );

      renderAdminResources();

      showMessage(
        manageMessage,
        "Resource deleted successfully!"
      );

      // Reload from database to verify the result.
      await loadAdminResources();

    } catch (error) {

      console.error(
        "EDITCRATE DELETE ERROR:",
        error
      );

      showMessage(
        manageMessage,
        "Delete failed: " + error.message
      );

    }

  }


  // =====================================
  // RESOURCE MANAGEMENT BUTTON CLICKS
  // =====================================

  adminResourceList.addEventListener("click", async event => {

    const button = event.target.closest(
      "button[data-action]"
    );

    if (!button || button.disabled) {
      return;
    }

    const resource = adminResources.find(item =>
      item.id === button.dataset.id
    );

    if (!resource) {

      showMessage(
        manageMessage,
        "Resource not found. Please refresh the list."
      );

      return;
    }

    const action = button.dataset.action;

    if (action === "edit") {

      editResource(resource);

    } else if (action === "toggle") {

      button.disabled = true;

      await togglePublish(resource);

    } else if (action === "delete") {

      // Do not disable before confirmation.
      // deleteResource handles the confirmation itself.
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
