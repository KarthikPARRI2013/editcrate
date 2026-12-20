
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
  const forgotPasswordBtn =
    document.getElementById("forgotPasswordBtn");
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

  // Check existing session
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
      loginMessage.textContent = "Enter your email and password.";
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
      "Password reset email sent! Check your inbox.";
  });

  // LOGOUT
  logoutBtn.addEventListener("click", async () => {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    showLogin();
    loginMessage.textContent = "Logged out successfully.";
  });

});
