// Keep the current lab visible, with a simple picker on narrow screens.
for (const nav of document.querySelectorAll('.lab-navigation')) {
  // Complete the shared list before building the desktop links and mobile picker.
  function ensureLab(path, title, before) {
    let link = [...nav.querySelectorAll('a')].find(item => new URL(item.href).pathname.endsWith('/' + path));
    if (!link) {
      link = document.createElement('a');
      link.href = path;
      link.textContent = title;
      nav.insertBefore(link, before || null);
    }
    if (window.location.pathname.endsWith('/' + path)) link.setAttribute('aria-current', 'page');
    return link;
  }
  const animation = ensureLab('animation-lab.html', 'Animation Lab');
  ensureLab('impact-lab.html', 'Game Feel Lab', animation);
  ensureLab('shader-lab.html', 'Shader Lab', nav.querySelector('a[href$="brdf-viewer.html"]'));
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
