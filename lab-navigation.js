// Keep the current lab visible, with a simple picker on narrow screens.
for (const nav of document.querySelectorAll('.lab-navigation')) {
  // Add the new experiment before building either the desktop list or mobile picker.
  if (![...nav.querySelectorAll('a')].some(link => new URL(link.href).pathname.endsWith('/impact-lab.html'))) {
    const impact = document.createElement('a');
    impact.href = 'impact-lab.html';
    impact.textContent = 'Game Feel Lab';
    if (window.location.pathname.endsWith('/impact-lab.html')) impact.setAttribute('aria-current', 'page');
    nav.append(impact);
  }
  if (!nav.querySelector('a[href="shader-lab.html"]')) {
    const shader = document.createElement('a');
    shader.href = 'shader-lab.html'; shader.textContent = 'Shader Lab';
    if (window.location.pathname.endsWith('/shader-lab.html')) shader.setAttribute('aria-current', 'page');
    const pbr = [...nav.querySelectorAll('a')].find(link => new URL(link.href).pathname.endsWith('/brdf-viewer.html'));
    if (pbr) pbr.before(shader); else nav.append(shader);
  }
  const links = [...nav.querySelectorAll('a')];
  const current = links.find(link => link.getAttribute('aria-current') === 'page');

  const picker = document.createElement('label');
  picker.className = 'lab-picker';
  const label = document.createElement('span');
  label.textContent = '랩 이동';
  const select = document.createElement('select');
  select.setAttribute('aria-label', '랩 이동');
  // A study outside the public list still needs a way to switch labs.
  if (!current) {
    const prompt = new Option(label.textContent, '', true, true);
    prompt.disabled = true;
    select.add(prompt);
  }
  const all = new Option('모든 Lab', 'https://studio-penumbra.com/#lab-experiments');
  select.add(all);
  for (const link of links) {
    const option = document.createElement('option');
    option.value = link.href;
    option.textContent = link.textContent.trim();
    option.selected = link === current;
    select.append(option);
  }
  select.addEventListener('change', () => {
    if (select.value === all.value) return window.location.assign(all.value);
    const destination = links.find(link => link.href === select.value);
    if (destination && destination !== current) window.location.assign(destination.href);
  });
  picker.append(label, select);
  nav.after(picker);
  nav.parentElement.classList.add('has-lab-picker');

  const revealCurrent = () => {
    if (!current || !nav.clientWidth) return;
    const bounds = nav.getBoundingClientRect();
    const link = current.getBoundingClientRect();
    const style = getComputedStyle(nav);
    const left = bounds.left + parseFloat(style.paddingLeft);
    const right = bounds.right - parseFloat(style.paddingRight);
    if (link.right > right) nav.scrollLeft += link.right - right;
    else if (link.left < left) nav.scrollLeft -= left - link.left;
  };
  revealCurrent();
  document.fonts.ready.then(revealCurrent);
  window.addEventListener('resize', revealCurrent);
  window.addEventListener('pageshow', () => {
    select.value = current?.href ?? '';
    revealCurrent();
  });
}
