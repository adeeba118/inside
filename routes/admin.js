const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../public/uploads')),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

function requireAuth(req, res, next) {
  if (req.session && req.session.admin) return next();
  res.redirect('/x-admin/login');
}

// Login
router.get('/login', (req, res) => {
  if (req.session.admin) return res.redirect('/x-admin');
  res.render('admin/login', { error: false });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const admin = req.app.locals.getAdmin();
  const valid = username === admin.username && await bcrypt.compare(password, admin.password);
  if (valid) {
    req.session.admin = true;
    res.redirect('/x-admin');
  } else {
    res.render('admin/login', { error: true });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/x-admin/login');
});

// Dashboard
router.get('/', requireAuth, (req, res) => {
  const data = req.app.locals.getData();
  const unreadCount = (data.messages || []).filter(m => !m.read).length;
  res.render('admin/dashboard', { settings: data.settings, projects: data.projects, msg: req.query.msg || '', unreadCount });
});

// --- PROJECTS ---
router.get('/projects/new', requireAuth, (req, res) => {
  res.render('admin/project-form', { project: null, action: '/x-admin/projects/create', error: false });
});

router.post('/projects/create', requireAuth, upload.fields([{ name: 'coverImage' }, { name: 'images', maxCount: 20 }]), (req, res) => {
  const data = req.app.locals.getData();
  const { title, category, year, location, description, featured } = req.body;
  const id = Date.now().toString();
  let coverImage = '/images/placeholder1.jpg';
  if (req.files['coverImage'] && req.files['coverImage'][0]) {
    coverImage = '/uploads/' + req.files['coverImage'][0].filename;
  }
  let images = [];
  if (req.files['images']) {
    images = req.files['images'].map(f => '/uploads/' + f.filename);
  }
  data.projects.push({ id, title, category, year, location, description, coverImage, images, featured: featured === 'on' });
  req.app.locals.saveData(data);
  res.redirect('/x-admin?msg=Project+created+successfully');
});

router.get('/projects/:id/edit', requireAuth, (req, res) => {
  const data = req.app.locals.getData();
  const project = data.projects.find(p => p.id === req.params.id);
  if (!project) return res.redirect('/x-admin');
  res.render('admin/project-form', { project, action: '/x-admin/projects/' + req.params.id + '/update', error: false });
});

router.post('/projects/:id/update', requireAuth, upload.fields([{ name: 'coverImage' }, { name: 'images', maxCount: 20 }]), (req, res) => {
  const data = req.app.locals.getData();
  const idx = data.projects.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.redirect('/x-admin');
  const { title, category, year, location, description, featured } = req.body;
  let coverImage = data.projects[idx].coverImage;
  if (req.files['coverImage'] && req.files['coverImage'][0]) {
    coverImage = '/uploads/' + req.files['coverImage'][0].filename;
  }
  let images = data.projects[idx].images || [];
  if (req.files['images'] && req.files['images'].length > 0) {
    images = req.files['images'].map(f => '/uploads/' + f.filename);
  }
  data.projects[idx] = { ...data.projects[idx], title, category, year, location, description, coverImage, images, featured: featured === 'on' };
  req.app.locals.saveData(data);
  res.redirect('/x-admin?msg=Project+updated+successfully');
});

router.post('/projects/:id/delete', requireAuth, (req, res) => {
  const data = req.app.locals.getData();
  data.projects = data.projects.filter(p => p.id !== req.params.id);
  req.app.locals.saveData(data);
  res.redirect('/x-admin?msg=Project+deleted');
});

// Remove single gallery image
router.post('/projects/:id/remove-image', requireAuth, (req, res) => {
  const data = req.app.locals.getData();
  const idx = data.projects.findIndex(p => p.id === req.params.id);
  const { imgPath } = req.body;
  if (idx !== -1) {
    data.projects[idx].images = data.projects[idx].images.filter(i => i !== imgPath);
    req.app.locals.saveData(data);
  }
  res.redirect('/x-admin/projects/' + req.params.id + '/edit');
});

// --- SETTINGS ---
router.get('/settings', requireAuth, (req, res) => {
  const data = req.app.locals.getData();
  res.render('admin/settings', { settings: data.settings, msg: req.query.msg || '' });
});

router.post('/settings', requireAuth, (req, res) => {
  const data = req.app.locals.getData();
  const { firmName, tagline, heroHeading, heroSubtext, aboutText, contactEmail, contactPhone, contactAddress, instagram, behance } = req.body;
  data.settings = { firmName, tagline, heroHeading, heroSubtext, aboutText, contactEmail, contactPhone, contactAddress, instagram, behance };
  req.app.locals.saveData(data);
  res.redirect('/x-admin/settings?msg=Settings+saved+successfully');
});

// --- CHANGE PASSWORD ---
router.get('/change-password', requireAuth, (req, res) => {
  res.render('admin/change-password', { msg: '', error: '' });
});

router.post('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const admin = req.app.locals.getAdmin();
  const valid = await bcrypt.compare(currentPassword, admin.password);
  if (!valid) return res.render('admin/change-password', { msg: '', error: 'Current password is incorrect.' });
  if (newPassword !== confirmPassword) return res.render('admin/change-password', { msg: '', error: 'Passwords do not match.' });
  if (newPassword.length < 6) return res.render('admin/change-password', { msg: '', error: 'Password must be at least 6 characters.' });
  admin.password = await bcrypt.hash(newPassword, 10);
  req.app.locals.saveAdmin(admin);
  res.render('admin/change-password', { msg: 'Password changed successfully!', error: '' });
});

module.exports = router;

// --- MESSAGES ---
router.get('/messages', requireAuth, (req, res) => {
  const data = req.app.locals.getData();
  const messages = data.messages || [];
  res.render('admin/messages', { messages, msg: req.query.msg || '' });
});

router.post('/messages/:id/read', requireAuth, (req, res) => {
  const data = req.app.locals.getData();
  if (!data.messages) data.messages = [];
  const idx = data.messages.findIndex(m => m.id === req.params.id);
  if (idx !== -1) {
    data.messages[idx].read = true;
    req.app.locals.saveData(data);
  }
  res.redirect('/x-admin/messages');
});

router.post('/messages/:id/delete', requireAuth, (req, res) => {
  const data = req.app.locals.getData();
  data.messages = (data.messages || []).filter(m => m.id !== req.params.id);
  req.app.locals.saveData(data);
  res.redirect('/x-admin/messages?msg=Message+deleted');
});
