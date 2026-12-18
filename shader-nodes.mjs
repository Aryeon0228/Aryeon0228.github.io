// An ordered input stores its upstream ID, so fan-out needs no separate edge table.
const MAX_NODES = 32, WIDTH = 144, HEAD = 52, ROW = 40, CONTROL = 44, GAP = 58;
const MINI_W = 108, MINI_H = 72;
const Y_TO_X = .93, X_TO_Y = 108 / (WIDTH + GAP);
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const copy = v => JSON.parse(JSON.stringify(v));
const nodeHeight = spec => HEAD + spec.ports.length * ROW + (spec.control ? CONTROL : 0);
const portY = index => index < 0 ? HEAD / 2 : HEAD + (index + .5) * ROW;
const svgNS = 'http://www.w3.org/2000/svg';
const icons = {
  add: 'M12 4v16M4 12h16',
  undo: 'm9 4-6 6 6 6M3 10h11a7 7 0 0 1 7 7v2',
  redo: 'm15 4 6 6-6 6m6-6H10a7 7 0 0 0-7 7v2',
  sort: 'M3 3h6v6H3zM3 15h6v6H3zM15 9h6v6h-6zM9 6h3v12H9m3-6h3',
  fit: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5m5-6h6v6H9z',
  minus: 'M4 12h16',
  close: 'm6 6 12 12M6 18 18 6',
  remove: 'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 7v7m4-7v7',
  send: 'M4 12h15m-6-6 6 6-6 6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
  wire: 'M7 16H5a2 2 0 1 0 0 4 2 2 0 0 0 2-2v-2c0-8 10 0 10-8V6a2 2 0 1 1 2 2h-2'
};
function make(tag, cls, parent, text) {
  const el = document.createElement(tag);
  if (cls) el.className = 'sn-' + cls;
  if (text != null) el.textContent = text;
  parent?.append(el);
  return el;
}
function icon(parent, type) {
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'sn-icon');
  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', icons[type]);
  svg.append(path);
  parent.append(svg);
}
function button(parent, cls, label, symbol, action) {
  const el = make('button', cls, parent);
  el.type = 'button';
  el.setAttribute('aria-label', label);
  el.title = label;
  if (symbol) icon(el, symbol);
  if (action) el.addEventListener('click', action);
  return el;
}
function dropDown(parent, label) {
  const input = make('select','select',parent);
  input.setAttribute('aria-label', label);
  return input;
}
function field(parent, type, label) {
  const el = make('input',type,parent);
  el.type = type;
  el.setAttribute('aria-label', label);
  return el;
}

// Longest distance from the result, in input order. Shared sources appear once.
function arrange(nodes, catalog) {
  const depths = new Map(), byId = new Map(nodes.map(n => [n.id, n]));
  const visit = (node, depth) => {
    if (!node || (depths.get(node) ?? -1) >= depth) return;
    depths.set(node, depth);
    for (const id of node.inputs) visit(byId.get(id), depth + 1);
  };
  const used = new Set(nodes.flatMap(n => n.inputs));
  visit(nodes.find(n => n.op === 'out'), 0);
  for (const n of nodes) if (!used.has(n.id)) visit(n, n.op === 'out' ? 0 : 1);
  const maxDepth = Math.max(...depths.values());
  // Move extra sources into spare slots before a crowded column.
  const at = depth => [...depths.keys()].filter(n => depths.get(n) === depth);
  for (let d = 1; d < maxDepth; d++) {
    if (at(d).length < 4 || at(d+1).length >= 3) continue;
    const spare = at(d).reverse().find(n => !n.inputs.length);
    if (spare) depths.set(spare,d+1);
  }
  for (let depth = 0; depth <= maxDepth; depth++) {
    const column = at(depth);
    const heights = column.map(n => Math.max(104,nodeHeight(catalog[n.op])));
    let y = -heights.reduce((h,v) => h + v + 28, -28) / 2;
    column.forEach((node, row) => {
      node.x = (maxDepth - depth) * (WIDTH + GAP);
      node.y = Math.round(y + (heights[row] - nodeHeight(catalog[node.op]))/2);
      y += heights[row] + 28;
    });
  }
}

export function mountNodes(container, { catalog, graph, onChange }) {
  const root = make('div','editor');
  container.replaceChildren(root);
  const tools = make('div','tools',root);
  tools.setAttribute('role', 'group');
  tools.setAttribute('aria-label', '노드 편집 도구');
  const add = button(tools, 'add', '노드 추가', 'add', openPalette);
  const addLabel = make('span','caption',add);
  make('span','wide',addLabel,'노드 ');
  addLabel.append('추가');
  const undo = button(tools,'undo','실행 취소','undo', () => restore(past, future));
  const redo = button(tools,'redo','다시 실행','redo', () => restore(future, past));
  const organize = button(tools,'sort','자동 정렬','sort', () => {
    const before = copy(data);
    arrange(data.nodes, catalog);
    commit(before, '입력에서 결과 순으로 정렬했어요.', true);
  });
  make('span','tool-label',organize,'자동 정렬');
  make('span','space',tools);
  const minus = button(tools,'minus','축소','minus', () => zoom(view.k / 1.25));
  const center = button(tools,'fit','전체 보기','fit',() => fit(true));
  const percent = make('span','percent',center);
  const plus = button(tools,'plus','확대','add', () => zoom(view.k * 1.25));

  const board = make('div','board',root);
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', '노드 연결. 빈 곳을 끌어 이동하고, 노드를 선택한 뒤 방향키로 옮길 수 있어요.');
  const world = make('div','world',board);
  const wires = document.createElementNS(svgNS,'svg');
  wires.setAttribute('aria-hidden','true');
  wires.setAttribute('class','sn-wires');
  world.append(wires);

  const status = make('div','status',root);
  icon(status, 'wire');
  const note = make('span','note',status);
  note.setAttribute('role','status');
  const cancel = button(status,'cancel','연결 취소','close', () => dropLink());
  const inspector = make('div','inspector',root);
  const modal = make('dialog','palette',root);
  modal.setAttribute('aria-label','노드 추가');
  const top = make('div','top',modal);
  make('strong','title',top,'노드 추가');
  button(top,'close','닫기','close', () => modal.close());
  const searchBox = make('div','search-box',modal);
  icon(searchBox,'search');
  const search = field(searchBox,'search','노드 검색');
  search.placeholder = '노드 이름 또는 연산 검색';
  search.autofocus = true;
  const choices = make('div','choices',modal);
  const groups = [...new Set(Object.values(catalog).map(s => s.group))];
  const palette = new Map();
  for (const group of groups) {
    const options = Object.entries(catalog).filter(([op, spec]) => op !== 'out' && spec.group === group);
    if (!options.length) continue;
    const section = make('div','group',choices);
    make('strong','group-title',section,group);
    for (const [op, spec] of options) {
      const option = button(section,'option',spec.label,null, () => insert(op));
      make('span','label',option, spec.label);
      make('small','symbol',option, spec.symbol);
      option.removeAttribute('aria-label');
      option.dataset.op = op;
      option.dataset.tone = tone(op);
      palette.set(option, [spec.label, spec.symbol, spec.group, op].join(' ').toLowerCase());
    }
  }
  const noMatches = make('p','empty',choices,'검색 결과가 없어요.');
  function filter() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const [option, txt] of palette) {
      option.hidden = !txt.includes(query);
      if (!option.hidden) count++;
    }
    for (const section of choices.querySelectorAll('.sn-group')) {
      section.hidden = !section.querySelector('button:not([hidden])');
    }
    noMatches.hidden = count > 0;
    choices.scrollTop = 0;
  }
  search.addEventListener('input',filter);
  search.addEventListener('keydown',e => {
    if (e.key === 'Enter' && !e.isComposing) choices.querySelector('button:not([hidden])')?.click();
  });
  modal.addEventListener('click',e => {
    if (e.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  });
  function openPalette() {
    search.value = '';
    filter();
    modal.showModal();
  }

  const view = {x:0,y:0,k:1};
  const cards = new Map(), past = [], future = [];
  let compact = false;
  const fromSide = () => compact ? '아래쪽' : '오른쪽';
  const toSide = () => compact ? '위쪽' : '왼쪽';
  const hint = () => fromSide()+' 점과 '+toSide()+' 점을 차례로 눌러 연결하세요.';
  let data, selected, link, drag, editing;
  const get = id => data.nodes.find(n => n.id === id);
  const out = () => data.nodes.find(n => n.op === 'out');
  const emit = () => onChange?.(copy(data));
  function name(node) {
    const duplicates = data.nodes.filter(n => n.op === node.op);
    return catalog[node.op].label + (duplicates.length > 1 ? ' ' + (1 + duplicates.indexOf(node)) : '');
  }
  function tone(op) {
    const spec = catalog[op];
    if (op === 'out') return 'final';
    if (spec.control === 'color' || /color|mix|lerp/i.test(op)) return 'color';
    if (spec.control) return 'number';
    if (!spec.ports.length) return 'source';
    return 'operation';
  }
  function setGraph(next) {
    if (modal.open) modal.close();
    data = copy(next);
    past.length = future.length = 0;
    selected = out().id;
    if (data.nodes.some(n => !Number.isFinite(n.x) || !Number.isFinite(n.y))) arrange(data.nodes, catalog);
    render();
    fit();
  }
  function historyState() {
    undo.disabled = !past.length;
    redo.disabled = !future.length;
    add.disabled = data.nodes.length >= MAX_NODES;
    add.title = add.disabled ? '노드는 최대 32개까지 추가할 수 있어요.' : '노드 추가';
  }
  function remember(before) {
    past.push(before);
    if (past.length > 60) past.shift();
    future.length = 0;
    historyState();
  }
  function commit(before, message, adjust = false) {
    if (JSON.stringify(before) !== JSON.stringify(data)) {
      remember(before);
      emit();
    }
    render(message);
    if (adjust) fit();
  }
  function restore(source, dest) {
    if (!source.length) return;
    dest.push(data);
    data = source.pop();
    selected = get(selected)?.id ?? out().id;
    render(source === past ? '편집을 취소했어요.' : '다시 적용했어요.');
    fit();
    emit();
  }

  // A source cannot already depend on the target, even through a detached branch.
  function valid(source, target) {
    if (!source || !target || source.op === 'out') return false;
    const seen = new Set();
    const includes = n => {
      if (n === target) return true;
      if (!n || seen.has(n)) return false;
      seen.add(n);
      return n.inputs.some(id => includes(get(id)));
    };
    return !includes(source);
  }
  function connect(source, dest, index) {
    const a = source ? get(source) : null, b = get(dest);
    if (a && !valid(a,b)) {
      dropLink('입력이 자기 자신으로 돌아와요. 다른 노드를 골라 주세요.');
      return;
    }
    const before = copy(data);
    b.inputs[index] = source;
    selected = dest;
    commit(before, name(b) + '의 ' + catalog[b.op].ports[index] + (a ? ' 입력에 ' + name(a) + ' 연결' : ' 연결 해제'));
  }
  function insert(op) {
    if (data.nodes.length >= MAX_NODES) return;
    modal.close();
    const before = copy(data), spec = catalog[op];
    let num = 1;
    while (get('n' + num)) num++;
    const node = {id:'n' + num, op, inputs:spec.ports.map(() => null)};
    if (spec.control) node.value = spec.initial ?? (spec.control === 'color' ? '#ffffff' : .5);
    const target = get(link?.id) || get(selected);
    const prepend = link?.index >= 0;
    const append = link && link.index === -1 && node.inputs.length;
    if (prepend) target.inputs[link.index] = node.id;
    if (append) node.inputs[0] = target.id;
    node.x = target.x + (append ? WIDTH + GAP : target.op === 'out' || prepend ? -WIDTH - GAP : 0);
    node.y = target.y;
    const occupied = y => data.nodes.some(n => {
      const h = nodeHeight(catalog[n.op]);
      const overlap = n.y < y+nodeHeight(spec)+24 && n.y+h+24 > y;
      const tooClose = Math.abs(n.y + h/2 - y - nodeHeight(spec)/2) < 130;
      return Math.abs(n.x-node.x) < WIDTH+32 && (overlap || tooClose);
    });
    let i = 0;
    while (occupied(node.y)) {
      i++;
      node.y = target.y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.max(132,nodeHeight(spec) + 28);
    }
    data.nodes.push(node);
    selected = node.id;
    const message = data.nodes.length === MAX_NODES ? '노드 32개를 모두 사용했어요.' : append || prepend
        ? name(node)+' 노드를 연결했어요.' : name(node)+' 추가 완료. ' + hint();
    commit(before, message, true);
    cards.get(selected).grip.focus({preventScroll:true});
  }
  function remove() {
    const node = get(selected);
    if (!node || node.op === 'out') return;
    const before = copy(data), old = name(node);
    data.nodes = data.nodes.filter(n => n !== node);
    for (const n of data.nodes) n.inputs = n.inputs.map(id => id === selected ? null : id);
    selected = out().id;
    commit(before, old + ' 삭제 완료. 실행 취소로 복원할 수 있어요.', true);
    cards.get(selected).grip.focus({preventScroll:true});
  }

  function transform() {
    board.classList.toggle('sn-tiny', view.k < .78);
    world.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.k + ')';
    board.style.backgroundPosition = view.x + 'px ' + view.y + 'px';
    board.style.backgroundSize = (20 * clamp(view.k,.72,1.6)) + 'px ' + (20 * clamp(view.k,.72,1.6)) + 'px';
    percent.textContent = Math.round(view.k * 100) + '%';
    center.title = '전체 보기 · 현재 ' + percent.textContent;
    center.setAttribute('aria-label',center.title);
    plus.disabled = view.k >= 1.8;
    minus.disabled = view.k <= .1;
  }
  function zoom(k, x = board.clientWidth/2, y = board.clientHeight/2) {
    const ratio = clamp(k, .1, 1.8) / view.k;
    view.x = x - (x - view.x) * ratio;
    view.y = y - (y - view.y) * ratio;
    view.k *= ratio;
    transform();
  }
  function fit(all = false) {
    const w = board.clientWidth, h = board.clientHeight;
    if (w < 120 || h < 120) return;
    if (compact !== (w < 640)) {
      compact = !compact;
      board.classList.toggle('sn-compact',compact);
      for (const node of data.nodes) place(node);
      dropLink();
    }
    const boxes = data.nodes.map(box);
    const left = Math.min(...boxes.map(b => b.x)), top = Math.min(...boxes.map(b => b.y));
    const width = Math.max(...boxes.map(b => b.x + b.w)) - left;
    const height = Math.max(...boxes.map(b => b.y + b.h)) - top;
    const whole = Math.min(1.12, (w-(compact?20:40))/width, (h-36)/height);
    view.k = whole;
    if (all) dropLink();
    // Keep long recipes legible on first visit. Use whole rows or columns
    // when possible, so the viewport cuts a wire rather than a node title.
    if (!all && whole < (compact ? .68 : .63)) {
      const side = compact ? (w-28)/width : (h-32)/height;
      const k = clamp(side,.7,.99);
      const run = compact ? h-38 : w-44;
      const length = compact ? MINI_H : WIDTH;
      const pitch = compact ? X_TO_Y * (WIDTH+GAP) : WIDTH+GAP;
      const count = Math.max(1, Math.ceil((run/k-length)/pitch) + 1);
      const aligned = run/((count-1)*pitch + length);
      view.k = clamp(Math.min(aligned,side),.69,1);
      if (note.textContent === hint()) note.textContent = '빈 곳을 끌어 나머지 노드를 살펴보세요.';
    }
    const focus = box(get(selected));
    const anchor = (edge,extent,size,middle,margin) => {
      if (whole >= view.k || extent*view.k <= size-2*margin) return size/2-(edge+extent/2)*view.k;
      return clamp(size/2-middle*view.k, size-margin-(edge+extent)*view.k,margin-edge*view.k);
    };
    view.x = anchor(left,width,w,focus.x+focus.w/2,compact?14:22);
    view.y = anchor(top,height,h,focus.y+focus.h/2,compact?19:16);
    transform();
  }
  function reveal(node, magnify = false) {
    const b = box(node), w = board.clientWidth, height = board.clientHeight;
    if (magnify && view.k < .86) view.k = Math.min(1, (w - 30)/WIDTH);
    const x = b.x * view.k + view.x, y = b.y * view.k + view.y;
    if (magnify || x < 14 || y < 8 || x + b.w * view.k > w-14 || y + b.h * view.k > height-8) {
      view.x = w/2 - (b.x + b.w/2)*view.k;
      view.y = height/2 - (b.y + b.h/2)*view.k;
      transform();
    }
  }
  // Rotate the layout on a narrow canvas, while retaining one set of saved positions.
  function box(n) {
    const h = nodeHeight(catalog[n.op]);
    if (compact) return {x:(n.y + h/2)*Y_TO_X - MINI_W/2, y:n.x*X_TO_Y, w:MINI_W, h:MINI_H};
    return {x:n.x, y:n.y, w:WIDTH, h};
  }
  function place(node) {
    const card = cards.get(node.id).element;
    const {x,y,w,h} = box(node);
    card.style.width = w+'px';
    card.style.height = h+'px';
    card.style.transform = 'translate('+x+'px,'+y+'px)';
  }
  function point({id, index}) {
    const node = get(id);
    if (!compact) return {id,x:node.x + (index < 0 ? WIDTH : 0), y:node.y + portY(index)};
    const b = box(node);
    const u = index < 0 ? .5 : (index+.5)/node.inputs.length;
    return {id,x:b.x+b.w*u, y:b.y+(index < 0 ? b.h : 0)};
  }
  // Route a back-facing link around both endpoints and a long link around intervening nodes.
  function route(a,b) {
    const xy = (x,y) => compact ? y+' '+x : x+' '+y;
    const [x1,y1,x2,y2] = compact ? [a.y,a.x,b.y,b.x] : [a.x,a.y,b.x,b.y];
    const dx = compact ? 16 : 26;
    if (x2 < x1 && a.id && b.id) {
      const edges = point => {
        const r = box(get(point.id));
        return compact ? [r.x,r.x + r.w] : [r.y,r.y + r.h];
      };
      const [u,v] = edges(a), [s,t] = edges(b);
      const via = v < s ? (v+s)/2 : t < u ? (t+u)/2 : Math.max(v,t)+12;
      return 'M'+xy(x1,y1)+' C'+xy(x1+dx*1.4,y1)+' '+xy(x1+dx*1.4,via)+' '+xy(x1,via)+
        ' L'+xy(x2,via)+' C'+xy(x2-dx*1.4,via)+' '+xy(x2-dx*1.4,y2)+' '+xy(x2,y2);
    }
    if (x2 - x1 > (compact ? 104 : 224)) {
      let min = Infinity, max = -Infinity;
      for (const n of data.nodes) {
        const r = box(n);
        const [x,y,w,h] = compact ? [r.y,r.x,r.h,r.w] : [r.x,r.y,r.w,r.h];
        if (x > x1+dx && x+w < x2-dx) {
          min = Math.min(min,y);
          max = Math.max(max,y+h);
        }
      }
      if (max > min && Math.max(y1,y2) > min-10 && Math.min(y1,y2) < max+10) {
        const via = (y1+y2 < min+max) ? min-14 : max+14;
        return 'M'+xy(x1,y1)+' C'+xy(x1+dx*1.5,y1)+' '+xy(x1,via)+' '+xy(x1+dx*2,via)+
          ' L'+xy(x2-dx*2,via)+' C'+xy(x2,via)+' '+xy(x2-dx*1.5,y2)+' '+xy(x2,y2);
      }
    }
    const bend = Math.max(dx,Math.min(200,Math.abs(x2-x1)*.47));
    return 'M'+xy(x1,y1)+' C'+xy(x1+bend,y1)+' '+xy(x2-bend,y2)+' '+xy(x2,y2);
  }
  function wiresForGraph(ghost) {
    const paths = document.createDocumentFragment();
    const draw = (a,b,toneId,chosen) => {
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d',route(a,b));
      path.setAttribute('vector-effect','non-scaling-stroke');
      path.dataset.tone = toneId;
      if (chosen) path.classList.add('sn-active');
      paths.append(path);
    };
    for (const n of data.nodes) n.inputs.forEach((id, index) => {
      if (!id) return;
      draw(point({id,index:-1}),point({id:n.id,index}),tone(get(id).op), n.id === selected || id === selected);
    });
    if (ghost && link) {
      const p = point(link), forward = link.index < 0;
      draw(forward ? p : ghost, forward ? ghost : p, tone(get(link.id).op), true);
    }
    wires.replaceChildren(paths);
  }


  function defaultText(spec,i) {
    const value = spec.defaults?.[i] ?? 0;
    return value === 'uv' ? 'UV' : String(value);
  }
  function editor(node, parent, type) {
    const {control} = catalog[node.op];
    const input = field(parent,type,name(node)+' 값');
    if (type === 'number' || type === 'range') {
      input.min = control.min;
      input.max = control.max;
      input.step = control.step;
    }
    input.value = node.value;
    input.addEventListener('input', () => {
      if (type !== 'color' && !Number.isFinite(input.valueAsNumber)) return;
      if (link) dropLink();
      const next = type === 'color' ? input.value : clamp(input.valueAsNumber,control.min,control.max);
      if (next === node.value) return;
      if (editing !== input) {
        remember(copy(data));
        editing = input;
      }
      node.value = next;
      const card = cards.get(node.id);
      for (const other of [card.field, ...inspector.querySelectorAll('input')]) {
        if (input !== other && (other === card.field || selected === node.id)) other.value = next;
      }
      card.reading.textContent = next;
      if (control === 'color') card.reading.style.setProperty('--sn-swatch',next);
      emit();
    });
    const finish = () => {
      input.value = node.value;
      if (editing === input) editing = null;
    };
    input.addEventListener('change',finish);
    input.addEventListener('blur',finish);
    return input;
  }
  function inspect() {
    const current = get(selected), spec = catalog[current.op];
    inspector.replaceChildren();
    const title = make('div','edit-head',inspector);
    const label = make('label','choose',title);
    make('span','label',label,'편집할 노드');
    const select = dropDown(label, '편집할 노드');
    for (const n of data.nodes) select.add(new Option(name(n), n.id));
    select.value = selected;
    select.addEventListener('change', () => {
      selectNode(select.value);
      reveal(get(selected),true);
      inspector.querySelector('select').focus({preventScroll:true});
    });
    if (current.op !== 'out') {
      const send = button(title,'send','결과에 연결','send',() => connect(selected,out().id,0));
      const connected = out().inputs[0] === current.id;
      make('span','caption',send, connected ? '결과에 연결됨' : '결과에 연결');
      send.disabled = connected;
      send.setAttribute('aria-label',send.textContent);
      button(title,'remove','선택한 노드 삭제','remove', remove);
    }
    if (spec.control) {
      const row = make('div','edit-values',inspector);
      make('span','label',row,spec.control === 'color' ? '색상' : '값');
      if (spec.control === 'color') {
        editor(current,row,'color');
      } else {
        editor(current,row,'range');
        editor(current,row,'number');
      }
    }
    if (spec.help) make('p','help',inspector,spec.help);
    if (!spec.ports.length) return;
    const inputs = make('div','inputs',inspector);
    inputs.style.setProperty('--sn-chars', Math.max(...spec.ports.map(port => port.length)));
    spec.ports.forEach((port, i) => {
      const row = make('div','row',inputs);
      const label = make('label','port-label',row);
      make('span','label',label, port);
      const select = dropDown(label, name(current)+' '+port+' 입력');
      select.add(new Option('기본값 ' + defaultText(spec,i),''));
      for (const n of data.nodes) {
        if (valid(n,current)) select.add(new Option(name(n),n.id));
      }
      select.value = current.inputs[i] || '';
      select.addEventListener('change', () => {
        connect(select.value || null, selected, i);
        inspector.querySelectorAll('.sn-row select')[i].focus({preventScroll:true});
      });
      const cut = button(row,'cut',port+' 연결 해제','close', () => {
        connect(null,selected,i);
        inspector.querySelectorAll('.sn-row select')[i].focus({preventScroll:true});
      });
      cut.disabled = !current.inputs[i];
    });
  }
  function socket(card,node,index,label) {
    const el = button(card,index < 0 ? 'output' : 'input', label);
    el.classList.add('sn-port');
    el.dataset.port = index;
    el.addEventListener('click', e => {
      if (e.detail === 0) choosePort({id:node.id,index});
    });
    return el;
  }
  function render(message = hint()) {
    touches.clear();
    board.classList.remove('sn-moving');
    link = drag = editing = null;
    world.replaceChildren(wires);
    cards.clear();
    for (const n of data.nodes) {
      const spec = catalog[n.op];
      const el = make('div','card',world);
      el.dataset.id = n.id;
      if (spec.ports.length > 1) el.classList.add('sn-multi');
      el.dataset.tone = tone(n.op);
      const grip = button(el,'grip',name(n)+' 편집');
      grip.removeAttribute('aria-label');
      grip.setAttribute('aria-description','노드 편집');
      const title = make('span','node-label',grip,name(n));
      title.dataset.chars = Math.max(1, title.textContent.length);
      make('span','symbol',grip,spec.symbol);
      grip.addEventListener('click',e => {
        if (e.detail === 0) selectNode(n.id);
      });
      const entry = {element:el, grip};
      cards.set(n.id,entry);
      if (n.op !== 'out') socket(el,n,-1,name(n)+' 출력');
      if (spec.control) {
        const control = make('div','control',el);
        entry.field = editor(n,control,spec.control === 'color' ? 'color' : 'range');
        entry.reading = make('span','reading',control,n.value);
        if (spec.control === 'color') {
          entry.reading.classList.add('sn-swatch');
          entry.reading.style.setProperty('--sn-swatch',n.value);
        }
      }
      spec.ports.forEach((label,i) => {
        const from = get(n.inputs[i]);
        const value = from ? name(from) : defaultText(spec,i);
        const input = socket(el,n,i,name(n)+' 입력 · '+label+' '+value);
        input.style.setProperty('--sn-port-w',100/spec.ports.length+'%');
        input.style.setProperty('--sn-port-x',(i+.5)/spec.ports.length*100+'%');
        make('span','port-title',input,label+' ');
        make('span','port-value',input,value);
        if (from) {
          input.classList.add('sn-connected');
          input.dataset.tone = tone(from.op);
        }
      });
      place(n);
    }
    selectNode(selected,message);
    historyState();
  }
  function selectNode(id, message = hint()) {
    selected = id;
    for (const [key,card] of cards) {
      card.element.classList.toggle('sn-selected',key === id);
      card.grip.setAttribute('aria-pressed',String(key === id));
    }
    const spec = catalog[get(id).op];
    if (compact && spec.control && message === hint()) {
      message = spec.control === 'color' ? '아래 색상 칸을 눌러 색을 바꿔 보세요.' : '아래 슬라이더를 움직이거나 값을 입력하세요.';
    }
    dropLink(message);
    inspect();
  }
  function displayLink() {
    const node = get(link?.id);
    cancel.hidden = !node;
    for (const [id,card] of cards) {
      for (const socket of card.element.querySelectorAll('.sn-port')) {
        const index = +socket.dataset.port;
        socket.classList.toggle('sn-pending',id === link?.id && index === link?.index);
        socket.classList.toggle('sn-target', !!node && (link.index < 0 ?
          index >= 0 && valid(node,get(id)) : index < 0 && valid(get(id),node)));
      }
    }
    if (node) {
      note.textContent = name(node) + (link.index < 0 ? '의 출력을 받을 '+toSide()+' 점을 눌러 주세요.'
        : ' · ' + catalog[node.op].ports[link.index] + ' 입력에 연결할 '+fromSide()+' 점을 눌러 주세요.');
    }
    wiresForGraph();
  }
  function dropLink(message = hint()) {
    link = null;
    displayLink();
    note.textContent = message;
  }
  function choosePort(p) {
    const prev = link;
    if (prev && ((prev.index < 0) !== (p.index < 0))) {
      const [a,b] = prev.index < 0 ? [prev,p] : [p,prev];
      connect(a.id,b.id,b.index);
      const focusCard = cards.get(b.id);
      focusCard.element.querySelector('[data-port="' + b.index + '"]').focus({preventScroll:true});
      return;
    }
    if (prev?.id === p.id && prev.index === p.index) return dropLink();
    selectNode(p.id);
    link = p;
    displayLink();
  }
  function socketAt(el) {
    const port = el?.closest('.sn-port');
    return port && board.contains(port) ? {id:port.closest('.sn-card').dataset.id,index:+port.dataset.port} : null;
  }
  function local(e) {
    const r = board.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top};
  }
  function moveBy(node, x, y, dx, dy) {
    move(node, x+(compact ? dy/X_TO_Y : dx), y+(compact ? dx/Y_TO_X : dy));
  }
  function move(node,x,y) {
    node.x = clamp(Math.round(x),-15000,15000);
    node.y = clamp(Math.round(y),-15000,15000);
    place(node);
    wiresForGraph();
  }
  const touches = new Map();
  function pinchInfo() {
    const [p,q] = touches.values();
    return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.max(1, Math.hypot(p.x-q.x,p.y-q.y))};
  }
  function stopDrag() {
    if (drag?.node && drag.moved) move(drag.node,drag.x,drag.y);
    drag = null;
    board.classList.remove('sn-moving');
    wiresForGraph();
  }
  board.addEventListener('pointerdown',e => {
    if (e.button !== 0) return;
    const pos = local(e);
    if (e.target.closest('input')) {
      const id = e.target.closest('.sn-card').dataset.id;
      if (id !== selected || link) selectNode(id);
      return;
    }
    board.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,pos);
    if (touches.size > 1) {
      stopDrag();
      drag = {pinch:pinchInfo()};
      return;
    }
    const card = e.target.closest('.sn-card'), port = socketAt(e.target);
    const node = !port && card ? get(card.dataset.id) : null;
    if (node) selectNode(node.id);
    drag = {pos,node,port,x:node?.x ?? view.x,y:node?.y ?? view.y};
  });
  board.addEventListener('pointermove',e => {
    if (!drag || !touches.has(e.pointerId)) return;
    const pos = local(e);
    touches.set(e.pointerId,pos);
    if (drag.pinch) {
      if (touches.size !== 2) return;
      const pair = pinchInfo();
      view.x += pair.x-drag.pinch.x;
      view.y += pair.y-drag.pinch.y;
      zoom(view.k*pair.d/drag.pinch.d,pair.x,pair.y);
      drag.pinch = pair;
      return;
    }
    const dx = pos.x-drag.pos.x, dy = pos.y-drag.pos.y;
    if (!drag.moved) {
      if (Math.hypot(dx,dy) < 5) return;
      drag.moved = true;
      if (drag.node) drag.before = copy(data);
      if (drag.port) {
        link = drag.port;
        displayLink();
      }
      board.classList.add('sn-moving');
    }
    if (drag.node) moveBy(drag.node,drag.x,drag.y,dx/view.k,dy/view.k);
    else if (drag.port) wiresForGraph({x:(pos.x-view.x)/view.k,y:(pos.y-view.y)/view.k});
    else {
      view.x = drag.x + dx;
      view.y = drag.y + dy;
      transform();
    }
  });
  board.addEventListener('pointerup',e => {
    if (!touches.delete(e.pointerId) || !drag) return;
    if (drag.pinch && touches.size) return;
    const d = drag;
    drag = null;
    board.classList.remove('sn-moving');
    if (d.pinch) return;
    if (d.port) {
      const p = d.moved ? socketAt(document.elementFromPoint(e.clientX,e.clientY)) : d.port;
      if (p) choosePort(p);
      else dropLink();
    } else if (d.node && d.moved) {
      remember(d.before);
      emit();
    } else if (!d.moved && !d.node) dropLink();
  });
  board.addEventListener('lostpointercapture',e => {
    if (touches.delete(e.pointerId)) stopDrag();
  });
  board.addEventListener('wheel',e => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const p = local(e);
    zoom(view.k * Math.exp(clamp(-e.deltaY*.01,-.35,.35)),p.x,p.y);
  },{passive:false});
  board.addEventListener('focusin',e => {
    const card = e.target.closest('.sn-card');
    if (card && e.target.matches(':focus-visible')) reveal(get(card.dataset.id));
    board.scrollLeft = board.scrollTop = 0;
  });
  root.addEventListener('keydown',e => {
    if (modal.open || e.isComposing || e.target.closest('input,select,textarea')) return;
    const card = e.target.closest('.sn-card');
    if (e.key === 'Escape' && link) {
      e.stopPropagation();
      dropLink();
    }
    if ((e.metaKey || e.ctrlKey) && ['z','y'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      if (e.shiftKey || e.key.toLowerCase() === 'y') restore(future,past);
      else restore(past,future);
      cards.get(selected).grip.focus({preventScroll:true});
      return;
    }
    if (!card) return;
    const n = get(card.dataset.id);
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      const pending = socketAt(e.target);
      if (pending && pending.index >= 0) connect(null,pending.id,pending.index);
      else {
        selected = n.id;
        remove();
      }
    }
    if (!e.target.closest('.sn-grip')) return;
    const dir = {ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!dir) return;
    e.preventDefault();
    if (!e.repeat) remember(copy(data));
    if (selected !== n.id || link) selectNode(n.id);
    const step = (e.shiftKey ? 24 : 8)/view.k;
    moveBy(n,n.x,n.y,dir[0]*step,dir[1]*step);
    reveal(n);
    emit();
  });
  const observer = new ResizeObserver(() => fit());
  observer.observe(board);
  setGraph(graph);
  return {
    setGraph, fit,
    destroy() {
      observer.disconnect();
      if (modal.open) modal.close();
      root.remove();
    }
  };
}
