# INSIDE. — Shaping Aesthetics
## Architecture Firm Website

A luxury architecture portfolio website built with Node.js + Express + EJS.

---

## 🚀 Setup & Run

### 1. Install dependencies
```bash
npm install
```

### 2. Start the server
```bash
npm start
```

Or for development with auto-reload:
```bash
npm install -g nodemon
npm run dev
```

### 3. Open in browser
- **Website:** http://localhost:3000
- **Admin Panel:** http://localhost:3000/x-admin/login

---

## 🔒 Admin Login

**Default credentials:**
- Username: `admin`
- Password: `password`

> ⚠️ Change your password immediately after first login via Admin → Change Password

---

## 📁 Project Structure

```
inside-architects/
├── server.js              # Main Express server
├── routes/
│   ├── public.js          # Public website routes
│   └── admin.js           # Admin panel routes (protected)
├── views/
│   ├── index.ejs          # Homepage
│   ├── projects.ejs       # Projects listing
│   ├── project-single.ejs # Individual project page
│   ├── contact.ejs        # Contact page
│   ├── partials/          # Shared header/footer
│   └── admin/             # Admin panel views
├── public/
│   ├── css/               # Stylesheets
│   ├── js/                # Client scripts
│   ├── images/            # Static images (logo, etc.)
│   └── uploads/           # User-uploaded project images
├── data/
│   ├── data.json          # All projects + site settings
│   └── admin.json         # Admin credentials (hashed)
└── package.json
```

---

## ✨ Features

### Public Website
- **Homepage** — Hero section, About strip, Featured projects, CTA
- **Projects** — Filterable portfolio grid by category
- **Project Detail** — Full project page with gallery
- **Contact** — Contact form with validation

### Admin Panel (`/x-admin`)
- Completely hidden from website navigation
- **Dashboard** — Overview of all projects with stats
- **Create Project** — Add title, category, year, location, description, cover image, gallery
- **Edit Project** — Update any field, replace images, remove gallery images individually
- **Delete Project** — With confirmation prompt
- **Site Settings** — Edit all text content: hero heading, about text, contact info, social links
- **Change Password** — Secure password update

---

## 🎨 Customization

### Change logo
Replace `public/images/logo.jpeg` with your logo file.

### Change admin URL (for extra security)
In `server.js`, change:
```js
app.use('/x-admin', adminRoutes);
```
to any path like `/studio-portal` or `/management`.

### Deploy to production
Set environment variable:
```bash
PORT=80 node server.js
```

For production, consider using PM2:
```bash
npm install -g pm2
pm2 start server.js --name inside-architects
```

---

## 📝 Notes

- All data is stored in `data/data.json` — back this up regularly
- Uploaded images go to `public/uploads/` — include this folder in backups
- The admin panel URL `/x-admin` is not linked anywhere on the public site
- Sessions expire after 24 hours
