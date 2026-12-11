// Login page. There is no server, so the check is a simple comparison with
// the demo account that is printed on the card itself.

var DEMO_EMAIL = 'admin@company.com';
var DEMO_PASSWORD = 'admin123';

document.querySelector('.login-mark').innerHTML = ICONS.logo;

if (isLoggedIn()) {
  location.replace('dashboard.html');
}

var langSelect = document.getElementById('loginLang');
langSelect.value = getLang();
langSelect.onchange = function () {
  saveLang(this.value);
  applyLanguage();
};

applyLanguage();

var eyeButton = document.getElementById('eyeBtn');
eyeButton.onclick = function () {
  var password = document.getElementById('password');
  if (password.type === 'password') {
    password.type = 'text';
    this.textContent = 'hide';
  } else {
    password.type = 'password';
    this.textContent = 'show';
  }
};

document.getElementById('forgotLink').onclick = function (event) {
  event.preventDefault();
  alert(t('login.forgotNote'));
};

document.getElementById('loginForm').onsubmit = function (event) {
  event.preventDefault();
  var email = document.getElementById('email').value.trim().toLowerCase();
  var password = document.getElementById('password').value;
  var errorBox = document.getElementById('loginError');

  if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
    logIn(email);
    location.href = 'dashboard.html';
  } else {
    errorBox.style.display = 'block';
  }
};
