// Highlight active sidebar link
const currentPath = window.location.pathname;
document.querySelectorAll('.admin-sidebar__link').forEach(link => {
  if (link.getAttribute('href') === currentPath) {
    link.style.color = '#fff';
    link.style.background = 'rgba(255,255,255,0.08)';
  }
});

// Image preview before upload
document.querySelectorAll('input[type="file"]').forEach(input => {
  input.addEventListener('change', function() {
    const files = Array.from(this.files);
    const existing = this.previousElementSibling;
    if (files.length === 0) return;
    const preview = document.createElement('div');
    preview.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;';
    files.slice(0,6).forEach(file => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = document.createElement('img');
        img.src = e.target.result;
        img.style.cssText = 'width:80px;height:60px;object-fit:cover;border:1px solid #e2e0dc;';
        preview.appendChild(img);
      };
      reader.readAsDataURL(file);
    });
    const old = this.nextElementSibling;
    if (old && old.classList && old.classList.contains('file-preview')) old.remove();
    preview.classList.add('file-preview');
    this.insertAdjacentElement('afterend', preview);
  });
});
