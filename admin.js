
document.addEventListener("DOMContentLoaded", async () => {

  // =====================================
  // SUPABASE CONNECTION
  // =====================================

  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  // Your authorized admin account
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
  // CREATE CANCEL EDIT BUTTON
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

  const {
    data: { session },
    error: sessionError
  } = await supabaseClient.auth.getSession();

  if (sessionError) {

    showMessage(loginMessage, sessionError.message);

  } else if (session) {

    await showDashboard(session.user);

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

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    loginBtn.disabled = false;
    loginBtn.textContent = "Login ↗";

    if (error) {

      showMessage(loginMessage, error.message);

      return;
    }

    await showDashboard(data.user);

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

    const { error } =
      await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo:
          "https://karthikparri2013.github.io/editcrate/update-password.html"
      });

    forgotPasswordBtn.disabled = false;

    if (error) {

      showMessage(loginMessage, error.message);

      return;
    }

    showMessage(
      loginMessage,
      "Password reset email sent. Check your inbox."
    );

  });


  // =====================================
  // LOGOUT
  // =====================================

  logoutBtn.addEventListener("click", async () => {

    logoutBtn.disabled = true;

    const { error } = await supabaseClient.auth.signOut();

    logoutBtn.disabled = false;

    if (error) {
      alert(error.message);
      return;
    }

    resetResourceForm();

    adminResources = [];
    adminResourceList.innerHTML = "";

    showLogin();

    showMessage(
      loginMessage,
      "Logged out successfully."
    );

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

    const {
      data,
      error
    } = await supabaseClient
      .from("resources")
      .select(
        "id, name, description, category, software, file_url, file_name, is_published, created_at"
      )
      .order("created_at", { ascending: false });

    refreshResourcesBtn.disabled = false;

    if (error) {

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

      return;
    }

    adminResources = data || [];

    renderAdminResources();

    showMessage(
      manageMessage,
      `${adminResources.length} resource(s) found.`
    );

  }


  // =====================================
  // RENDER RESOURCE MANAGEMENT CARDS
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

      // Resource name
      const title = createTextElement(
        "h3",
        "",
        resource.name
      );

      // Description
      const description = createTextElement(
        "p",
        "",
        resource.description
      );

      // Software
      const software = createTextElement(
        "p",
        "",
        "Software: " + resource.software
      );

      // Category
      const category = createTextElement(
        "p",
        "",
        "Category: " + resource.category
      );

      // File name
      const fileName = createTextElement(
        "p",
        "",
        "File: " + (resource.file_name || "Not specified")
      );

      // Status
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

      // Drive link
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

    addResourceBtn.textContent =
      editingResourceId ? "Updating..." : "Saving...";

    showMessage(resourceMessage, "Please wait...");


    let error;

    if (editingResourceId) {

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


    addResourceBtn.disabled = false;

    addResourceBtn.textContent =
      editingResourceId ? "Update Resource" : "Add Resource +";


    if (error) {

      showMessage(
        resourceMessage,
        "Could not save resource: " + error.message
      );

      return;
    }


    const wasEditing = Boolean(editingResourceId);

    resetResourceForm();

    showMessage(
      resourceMessage,
      wasEditing
        ? "Resource updated successfully!"
        : "Resource added successfully!"
    );

    await loadAdminResources();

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

    const {
      error
    } = await supabaseClient
      .from("resources")
      .update({
        is_published: newStatus
      })
      .eq("id", resource.id);

    if (error) {

      showMessage(
        manageMessage,
        "Could not change status: " + error.message
      );

      return;
    }

    showMessage(
      manageMessage,
      newStatus
        ? "Resource published successfully!"
        : "Resource unpublished successfully!"
    );

    await loadAdminResources();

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

    const {
      error
    } = await supabaseClient
      .from("resources")
      .delete()
      .eq("id", resource.id);

    if (error) {

      showMessage(
        manageMessage,
        "Could not delete resource: " + error.message
      );

      return;
    }

    if (editingResourceId === resource.id) {
      resetResourceForm();
    }

    showMessage(
      manageMessage,
      "Resource deleted successfully!"
    );

    await loadAdminResources();

  }


  // =====================================
  // RESOURCE MANAGEMENT BUTTON CLICKS
  // =====================================

  adminResourceList.addEventListener("click", async event => {

    const button = event.target.closest("button[data-action]");

    if (!button) {
      return;
    }

    const resource = adminResources.find(item =>
      item.id === button.dataset.id
    );

    if (!resource) {
      return;
    }

    const action = button.dataset.action;

    if (action === "edit") {

      editResource(resource);

    } else if (action === "toggle") {

      button.disabled = true;

      await togglePublish(resource);

    } else if (action === "delete") {

      button.disabled = true;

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
