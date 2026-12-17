// Controls remain in the page. In full screen, reuse the renderer and its
// controls so that the edited values, event handlers and canvas stay intact.
(() => {
  const panel = document.querySelector('[data-lab-sheet]');
  const preview = document.querySelector('[data-lab-preview]');
  const opener = document.querySelector('[data-lab-expand]');
  if (!panel || !preview || !opener) return;

  const phone = window.matchMedia('(max-width: 760px)');
  const sheet = document.createElement('dialog');
  sheet.className = 'lab-sheet';
  sheet.setAttribute('aria-label', panel.dataset.labSheet || '실험 조절');
  sheet.innerHTML = `
    <div class="lab-sheet-toolbar">
      <button type="button" class="lab-sheet-resize" aria-pressed="false">미리보기 확대</button>
      <button type="button" class="lab-sheet-handle" autofocus>닫기 ×</button>
    </div>
    <p class="lab-sheet-question" hidden></p>
    <div class="lab-sheet-preview"></div>`;
  const view = sheet.querySelector('.lab-sheet-preview');
  const question = sheet.querySelector('.lab-sheet-question');
  const resize = sheet.querySelector('.lab-sheet-resize');
  const previewHome = document.createComment('lab preview');
  const panelHome = document.createComment('lab controls');
  let overflow;
  let scrollTop;
  const remeasure = () => requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  const setLarge = large => {
    sheet.classList.toggle('is-preview-large', large);
    resize.setAttribute('aria-pressed', String(large));
    resize.textContent = large ? '미리보기 축소' : '미리보기 확대';
    remeasure();
  };

  opener.setAttribute('aria-haspopup', 'dialog');
  opener.addEventListener('click', () => {
    if (!phone.matches || sheet.isConnected) return;
    scrollTop = window.scrollY;
    overflow = document.body.style.overflow;
    preview.before(previewHome);
    panel.before(panelHome);
    view.append(preview);
    sheet.append(panel);
    question.textContent = document.getElementById('experiment-question')?.textContent || '';
    question.hidden = !question.textContent;
    document.body.append(sheet);
    document.body.style.overflow = 'hidden';
    sheet.showModal();
    panel.scrollTop = 0;
    setLarge(false);
  });
  resize.addEventListener('click', () => setLarge(!sheet.classList.contains('is-preview-large')));
  sheet.querySelector('.lab-sheet-handle').addEventListener('click', () => sheet.close());
  function restore(returnFocus) {
    if (!sheet.isConnected || sheet.open) return;
    previewHome.replaceWith(preview);
    panelHome.replaceWith(panel);
    sheet.remove();
    document.body.style.overflow = overflow;
    if (returnFocus && phone.matches && opener.getClientRects().length) {
      window.scrollTo({ top: scrollTop, behavior: 'instant' });
      opener.focus({ preventScroll: true });
    }
    remeasure();
  }
  sheet.addEventListener('close', () => restore(true));
  phone.addEventListener('change', () => { if (sheet.open) sheet.close(); });
  // Native close fires asynchronously. Restore the original DOM before a lab
  // changes tabs, reorders a timed exercise or sets focus on the new controls.
  window.addEventListener('hashchange', () => {
    if (!sheet.isConnected) return;
    sheet.close();
    restore(false);
  }, true);
})();
