// Galeride otomatik ve kullanıcı kontrollü yatay kaydırma.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.collection').forEach(section => {
  const track = section.querySelector('.book-track');
  const prev = section.querySelector('.prev');
  const next = section.querySelector('.next');
  const pause = section.querySelector('.pause');
  let paused = reducedMotion.matches;
  let hovering = false, focused = false, visible = true;
  const move = (direction, wrap = false) => {
    const card = track.querySelector('.kitap-kart');
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const step = card.getBoundingClientRect().width + gap;
    const end = Math.max(0, track.scrollWidth - track.clientWidth);
    const position = track.scrollLeft;
    const target = direction > 0 && wrap && end - position < 5 ? 0 :
      Math.max(0, Math.min(end, position + direction * step));
    track.scrollTo({left: target, behavior: reducedMotion.matches ? 'auto' : 'smooth'});
  };
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', event => {
    if (event.target !== track) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  if (!pause) return;
  const syncPause = () => {
    pause.textContent = paused ? '▶' : 'Ⅱ';
    const label = paused ? 'Otomatik kaydırmayı başlat' : 'Otomatik kaydırmayı durdur';
    pause.setAttribute('aria-label', label);
    pause.title = label;
  };
  syncPause();
  pause.addEventListener('click', () => {paused = !paused; syncPause();});
  section.addEventListener('mouseenter', () => {hovering = true;});
  section.addEventListener('mouseleave', () => {hovering = false;});
  section.addEventListener('focusin', () => {focused = true;});
  section.addEventListener('focusout', event => {if (!section.contains(event.relatedTarget)) focused = false;});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {visible = entries[0].isIntersecting;}, {threshold:0.25}).observe(section);
  }
  reducedMotion.addEventListener('change', event => {if (event.matches) {paused = true; syncPause();}});
  window.setInterval(() => {
    if (!paused && !hovering && !focused && visible && !document.hidden) move(1, true);
  }, 3600);
});
// Kitap ayrıntı penceresi: klavye ve dokunmatik kullanım destekli.
const dialog = document.querySelector('#book-dialog');
let lastBook = null;
document.querySelectorAll('.book-open').forEach(button => {
  button.addEventListener('click', () => {
    lastBook = button;
    const data = button.dataset;
    dialog.querySelector('#detail-title').textContent = data.title;
    dialog.querySelector('#detail-author').textContent = data.author;
    dialog.querySelector('#detail-category').textContent = data.category;
    dialog.querySelector('#detail-desc').textContent = data.desc;
    const image = dialog.querySelector('#detail-image');
    image.src = data.image; image.alt = data.title;
    dialog.showModal();
  });
});
dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {if (event.target === dialog) dialog.close();});
dialog.addEventListener('close', () => lastBook?.focus({preventScroll:true}));
// Statik sitedeki örnek mesaj formu: sunucuya veri göndermez.
const form = document.querySelector('#feedback-form');
if (form) {
  const result = document.querySelector('#message-result');
  const preview = document.querySelector('#message-preview');
  const copyStatus = document.querySelector('#copy-status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    preview.textContent = 'Ad: ' + data.get('name') + '\nE-posta: ' + data.get('email') + '\nKonu: ' + data.get('topic') + '\n\n' + data.get('message');
    copyStatus.textContent = '';
    result.hidden = false;
    result.scrollIntoView({block:'nearest',behavior:reducedMotion.matches?'auto':'smooth'});
  });
  document.querySelector('#copy-message').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.textContent);
      copyStatus.textContent = 'Mesaj kopyalandı.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(preview);
      window.getSelection().removeAllRanges(); window.getSelection().addRange(range);
      copyStatus.textContent = 'Metin seçildi. Kopyalamak için Ctrl+C veya Kopyala seçeneğini kullanın.';
    }
  });
}
