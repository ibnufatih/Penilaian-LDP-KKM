// ============================================================
// AUTH MODULE — js/auth.js
// ============================================================

const Auth = (() => {
  let currentUser = null;

  function init() {
    const stored = sessionStorage.getItem(CONFIG.SESSION_KEY);
    if (stored) {
      try { currentUser = JSON.parse(stored); }
      catch { currentUser = null; }
    }
  }

  function isLoggedIn() {
    return !!currentUser;
  }

  function getUser() {
    return currentUser;
  }

  function hasRole(...roles) {
    return currentUser && roles.includes(currentUser.peranan);
  }

  async function login(nopekerja, password) {
    const res = await API.login(nopekerja, password);
    if (res.success) {
      currentUser = res.user;
      sessionStorage.setItem(CONFIG.SESSION_KEY, JSON.stringify(currentUser));
    }
    return res;
  }

  function logout() {
    currentUser = null;
    sessionStorage.removeItem(CONFIG.SESSION_KEY);
  }

  return { init, isLoggedIn, getUser, hasRole, login, logout };
})();
