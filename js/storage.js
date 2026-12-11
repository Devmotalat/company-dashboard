// Everything that touches the browser storage lives here.
// The app keeps one JSON object in localStorage: products, customers and sales.
// A page reads it on load, changes it, and writes it back with saveDb().

var DB_KEY = 'cps_database_v1';
var SESSION_KEY = 'cps_session';
var LANG_KEY = 'cps_language';

// The one demo account. The login page compares what is typed with these
// values, and a stored session only counts if it carries this email.
var DEMO_ACCOUNT = 'admin@company.com';

function copyObject(value) {
  return JSON.parse(JSON.stringify(value));
}

function seedDatabase() {
  return {
    products: copyObject(SEED_PRODUCTS),
    customers: copyObject(SEED_CUSTOMERS),
    sales: copyObject(SEED_SALES)
  };
}

function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (err) {
    // Private browsing or a full disk. The page still works, it just forgets.
    console.warn('Could not save the data in this browser: ' + err.message);
  }
}

function loadDb() {
  var raw = null;
  try {
    raw = localStorage.getItem(DB_KEY);
  } catch (err) {
    raw = null;
  }

  if (raw) {
    try {
      var db = JSON.parse(raw);
      if (db && db.products && db.customers && db.sales) {
        return db;
      }
    } catch (err) {
      // A broken value is replaced by a fresh copy below.
    }
  }

  var fresh = seedDatabase();
  saveDb(fresh);
  return fresh;
}

// Used by the "Reset demo data" button in the Reports page footer.
function resetDb() {
  localStorage.removeItem(DB_KEY);
  return loadDb();
}

// A session only counts when it is the record this app wrote: a stored object
// carrying the demo email. A missing, broken or hand-made value means the
// visitor is not logged in.
function isLoggedIn() {
  try {
    var raw = localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return false;
    }
    var session = JSON.parse(raw);
    return !!session && session.email === DEMO_ACCOUNT;
  } catch (err) {
    return false;
  }
}

function logIn(email) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ email: email, at: new Date().toISOString() }));
  } catch (err) {
    // ignore, the session simply will not survive a refresh
  }
}

function logOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (err) {
    // ignore
  }
}

function currentUser() {
  try {
    var raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function getLang() {
  try {
    return localStorage.getItem(LANG_KEY) || 'en';
  } catch (err) {
    return 'en';
  }
}

function saveLang(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch (err) {
    // ignore
  }
}
