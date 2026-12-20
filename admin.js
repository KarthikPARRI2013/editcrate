
document.addEventListener("DOMContentLoaded", async () => {

  // SUPABASE CONNECTION
  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  // ELEMENTS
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

  // DASHBOARD
  function showDashboard(user) {
    loginSection.hidden = true;
    dashboard.hidden = false;
    adminEmail.textContent = "Logged in as: " + user.email;
  }

  function showLogin() {
    loginSection.hidden = false;
    dashboard.hidden = true;
    passwordInput.value = "";
  }

  // CHECK EXISTING SESSION
  const {
    data: { session },
    error: sessionError
  } = await supabaseClient.auth.getSession();

  if (sessionError) {
    loginMessage.textContent = sessionError.message;
  } else if (session) {
    showDashboard(session.user);
  }

  // LOGIN
  loginBtn.addEventListener("click", async () => {

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      loginMessage.textContent =
        "Enter your email and password.";
      return;
    }

    loginBtn.disabled = true;
    loginMessage.textContent = "Logging in...";

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    loginBtn.disabled = false;

    if (error) {
      loginMessage.textContent = error.message;
      return;
    }

    loginMessage.textContent = "";
    showDashboard(data.user);
  });

  // FORGOT PASSWORD
  forgotPasswordBtn.addEventListener("click", async () => {

    const email = emailInput.value.trim();

    if (!email) {
      loginMessage.textContent =
        "Enter your admin email first.";
      return;
    }

    forgotPasswordBtn.disabled = true;
    loginMessage.textContent = "Sending reset email...";

    const { error } =
      await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo:
          "https://karthikparri2013.github.io/editcrate/update-password.html"
      });

    forgotPasswordBtn.disabled = false;

    if (error) {
      loginMessage.textContent = error.message;
      return;
    }

    loginMessage.textContent =
      "Password reset email sent. Check your inbox.";
  });

  // LOGOUT
  logoutBtn.addEventListener("click", async () => {

    logoutBtn.disabled = true;

    const { error } = await supabaseClient.auth.signOut();

    logoutBtn.disabled = false;

    if (error) {
      alert(error.message);
      return;
    }

    showLogin();
    loginMessage.textContent = "Logged out successfully.";
  });

  // ADD RESOURCE TO SUPABASE
  resourceForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const {
      data: { user },
      error: userError
    } = await supabaseClient.auth.getUser();

    if (userError || !user) {
      resourceMessage.textContent =
        "Please log in again before adding resources.";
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

    // ACCEPT GOOGLE DRIVE LINKS ONLY
    let driveURL;

    try {
      driveURL = new URL(fileURL);
    } catch {
      resourceMessage.textContent = "Enter a valid Google Drive link.";
      return;
    }

    if (
      driveURL.hostname !== "drive.google.com" &&
      driveURL.hostname !== "docs.google.com"
    ) {
      resourceMessage.textContent =
        "Please use a Google Drive share link.";
      return;
    }

    addResourceBtn.disabled = true;
    addResourceBtn.textContent = "Saving...";
    resourceMessage.textContent = "Adding your resource...";

    const { error } = await supabaseClient
      .from("resources")
      .insert({
        name: name,
        description: description,
        software: software,
        category: category,
        file_url: fileURL,
        file_name: fileName,
        is_published: isPublished
      });

    addResourceBtn.disabled = false;
    addResourceBtn.textContent = "Add Resource +";

    if (error) {
      resourceMessage.textContent =
        "Could not save resource: " + error.message;
      return;
    }

    resourceForm.reset();

    resourceMessage.textContent =
      "Resource added successfully!";
  });

});
