const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs-extra');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session
app.use(session({
  secret: 'inside-architects-secret-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Ensure uploads folder exists
fs.ensureDirSync(path.join(__dirname, 'public/uploads'));

// Data helpers
function getData() {
  return fs.readJsonSync(path.join(__dirname, 'data/data.json'));
}

function saveData(data) {
  fs.writeJsonSync(path.join(__dirname, 'data/data.json'), data, { spaces: 2 });
}

function getAdmin() {
  return fs.readJsonSync(path.join(__dirname, 'data/admin.json'));
}

function saveAdmin(data) {
  fs.writeJsonSync(path.join(__dirname, 'data/admin.json'), data, { spaces: 2 });
}

// Auth middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.admin) return next();
  res.redirect('/x-admin/login');
}

// Make getData available globally to routes
app.locals.getData = getData;
app.locals.saveData = saveData;
app.locals.getAdmin = getAdmin;
app.locals.saveAdmin = saveAdmin;

// Routes
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');

app.use('/', publicRoutes);
app.use('/x-admin', adminRoutes);

// 404
app.use((req, res) => {
  res.status(404).render('404');
});

app.listen(PORT, () => {
  console.log(`\n✅ INSIDE. Architecture Website running at http://localhost:${PORT}`);
  console.log(`🔒 Admin panel: http://localhost:${PORT}/x-admin/login`);
  console.log(`   Username: admin | Password: password\n`);
});
