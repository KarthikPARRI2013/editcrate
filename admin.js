
document.addEventListener("DOMContentLoaded", async () => {

  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  const loginSection = document.getElementById("loginSection");
  const dashboard = document.getElementById("dashboard");

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  const loginMessage = document.getElementById("loginMessage");
  const adminEmail = document.getElementById("adminEmail");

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

  // Check existing login
  const { data: { session }, error } =
    await supabaseClient.auth.getSession();

  if (error) {
    loginMessage.textContent = error.message;
  } else if (session) {
    showDashboard(session.user);
  }

  // LOGIN
  loginBtn.addEventListener("click", async () => {

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      loginMessage.textContent = "Please enter email and password.";
      return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";
    loginMessage.textContent = "";

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    loginBtn.disabled = false;
    loginBtn.textContent = "Login ↗";

    if (error) {
      loginMessage.textContent = error.message;
      return;
    }

    showDashboard(data.user);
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

});
