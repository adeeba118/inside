const express = require('express');
const router = express.Router();

// Home page
router.get('/', (req, res) => {
  const data = req.app.locals.getData();
  res.render('index', { settings: data.settings, projects: data.projects });
});

// Projects listing
router.get('/projects', (req, res) => {
  const data = req.app.locals.getData();
  const category = req.query.category || 'all';
  let projects = data.projects;
  if (category !== 'all') {
    projects = projects.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  res.render('projects', { settings: data.settings, projects, allProjects: data.projects, category });
});

// Single project
router.get('/projects/:id', (req, res) => {
  const data = req.app.locals.getData();
  const project = data.projects.find(p => p.id === req.params.id);
  if (!project) return res.redirect('/projects');
  res.render('project-single', { settings: data.settings, project, projects: data.projects });
});

// Contact
router.get('/contact', (req, res) => {
  const data = req.app.locals.getData();
  res.render('contact', { settings: data.settings, sent: false, error: false });
});

router.post('/contact', (req, res) => {
  const data = req.app.locals.getData();
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.render('contact', { settings: data.settings, sent: false, error: true });
  }

  // Save message to data.json
  if (!data.messages) data.messages = [];
  data.messages.unshift({
    id: Date.now().toString(),
    name,
    email,
    message,
    date: new Date().toISOString(),
    read: false
  });
  req.app.locals.saveData(data);

  res.render('contact', { settings: data.settings, sent: true, error: false });
});

module.exports = router;
