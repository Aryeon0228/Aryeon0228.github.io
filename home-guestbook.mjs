/* Lucian UX/UI Prompt #113, #388, #467, #469 · MIT (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/ */
import { createStore, LIMITS } from './guestbook-store.mjs?v=1664cf207a16';
import { setupDrawing, SIZE as drawingSize } from './guestbook-drawing.mjs?v=fc8e4d984f39';
const root = document.getElementById('guestbook');
if (root) init(root);
function init(root) {
  const config = window.penumbraGuestbookConfig || {};
  const store = createStore(config, ['localhost','127.0.0.1','[::1]'].includes(location.hostname));
  const mobile = matchMedia('(max-width:640px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const copy = {
    write:['방명록 쓰기','Write a note'], close:['접기','Close'],
    preview:['미리보기 · 이 브라우저에만 저장됩니다.','Preview · Notes are saved only in this browser.'],
    unavailable:['방명록을 준비 중입니다.','The guestbook is not yet available.'], name:['작성자 이름 또는 닉네임','Name or nickname'], message:['방명록 내용','Your message'],
    remaining:['{n}자 남음','{n} left'], excess:['{n}자 초과','{n} over the limit'],
    picture:['픽셀 드로잉 · 선택','Pixel art · Optional'],
    color:['색상 선택','Pick a color'], eraser:['지우개','Eraser'],
    drawHelp:['방향키로 이동하고 스페이스바로 그립니다.','Use the arrow keys to move and Space to draw.'], clear:['모두 지우기','Clear all'],
    submit:['남기기','Leave note'], saving:['저장 중…','Saving…'], cancel:['취소','Cancel'], first:['아직 등록된 방명록이 없습니다.','There are no guestbook entries yet.'],
    emptyHint:['글과 픽셀 드로잉을 남길 수 있습니다.','You can post a note with optional pixel art.'], end:['방명록의 마지막 쪽입니다.','End of guestbook.'],
    previous:['이전 쪽','Previous page'], next:['다음 쪽','Next page'], saved:['방명록에 등록했습니다.','Your note has been posted to the guestbook.'],
    localSaved:['이 브라우저에만 저장했습니다. 다른 방문자에게는 보이지 않습니다.','Saved in this browser. Other visitors cannot see this note.'],
    network:['방명록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.','Could not load the guestbook. Please try again shortly.'],
    saveError:['저장하지 못했습니다. 작성한 내용은 그대로 남아 있습니다. 다시 시도해 주세요.','Could not save your note. Your draft is still available. Please try again.'],
    retry:['다시 불러오기','Retry'], rate:['같은 IP에서는 1분에 한 번, 하루 8개까지 등록할 수 있습니다.','Each IP can post once a minute, up to 8 times per UTC day.'],
    delete:['내 글 삭제','Delete my note'], confirm:['이 글을 삭제하시겠습니까?','Delete this note?'], deleted:['글을 삭제했습니다.','Note deleted.'],
    deleteError:['글을 삭제하지 못했습니다. 다시 시도해 주세요.','Could not delete the note. Please try again.'], required:['이름 또는 닉네임과 내용을 입력해 주세요.','Please enter your name or nickname and a message.'],
    info:['개인정보 안내','Privacy information'],
    moreInfo:['자세히 보기','Learn more'],
    brief:['글을 남기면 IP 주소와 작성 기록을 90일간 보관합니다.','When you post, we keep your IP address and posting records for 90 days.'],
    privacy:['IP 주소와 작성 기록은 90일간 암호화해 보관합니다.','We encrypt and keep your IP address and posting records for 90 days.'],
    details:['자세히 보기','Details'],
    visibility:['Studio Penumbra는 닉네임, 글, 그림(선택), 작성 시각을 글이 삭제되거나 서비스가 종료될 때까지 방명록에 공개합니다. 글은 작성한 브라우저에서 삭제할 수 있습니다.','Studio Penumbra displays your nickname, note, optional drawing and posting time until you remove the note or the service ends. Use this browser to delete your note.'],
    retention:['도배를 막고 게시물 신고와 분쟁에 대응하기 위해 원본 IP 주소, 게시물, 작성 시각, 동의 기록을 작성일부터 90일간 비공개로 암호화해 보관합니다. 글을 삭제해도 보관 기간은 같습니다. IP에서 만든 HMAC 값으로 등록 횟수를 제한합니다. 1분에 한 번, 하루 8개까지 남길 수 있습니다(UTC 기준).','To address abuse and legal claims, we privately store the original IP address, post, timestamp and consent in encrypted form for 90 days from posting, even if you delete the note. We use a keyed hash (HMAC) of your IP to limit posts to one per minute and eight per UTC day.'],
    overseas:['글을 남기는 즉시 위 정보를 HTTPS로 Supabase Pte. Ltd.의 인도 뭄바이 서버로 전송합니다. 방명록 운영과 보관을 위해 위 기간 동안 처리하며, 운영 로그는 EU에 저장합니다. 자세한 내용은 개인정보 처리방침을 확인해 주세요.','When you post, we send this information over HTTPS to Supabase Pte. Ltd. in Mumbai, India, to host the guestbook for the periods above. We store operational logs in the EU. See the privacy policy for details.'],
    read:['방명록 읽기','Read notes'],
    open:['방명록 열기','Open guestbook'],
    readHint:['방명록을 읽을 때 Supabase에 IP 주소가 전송됩니다.','When you read the guestbook, your IP address is sent to Supabase.'],
    policy:['개인정보 처리방침','Privacy policy'], contact:['문의','Contact'],
    refusal:['동의하지 않아도 읽을 수 있습니다. 글을 남기려면 세 항목을 모두 확인해 주세요.','You can read without agreeing. To post, check all three boxes.'],
    collect:['개인정보 수집·이용 동의','Data collection and use consent'],
    transfer:['국외 이전 동의 (Supabase)','Overseas transfer consent (Supabase)'],
    age:['만 14세 이상','I’m 14+'],
    temporary:['방명록에 등록했습니다. 브라우저 저장이 꺼져 있어 이 페이지를 닫거나 새로고침하면 글을 삭제할 수 없습니다.','Note posted. Browser storage is blocked, so you can only delete this note before you reload or close this page.'],
    loading:['방명록을 불러오는 중…','Loading guestbook…']
  };
  const t = key => copy[key]?.[document.documentElement.lang === 'en' ? 1 : 0] || key;
  const $ = s => root.querySelector(s);
  let entries = [], page = 0, more = false, loading = false, busy = false;
  let loaded = store.mode !== 'shared';
  const policyURL = () => 'guestbook-privacy.html#'+(document.documentElement.lang==='en'?'en':'ko');
  let turning = null, pointer = null, deleteId = null;
  const step = () => mobile.matches ? 1 : 2;
  const motion = () => !reduced.matches && document.documentElement.dataset.motion !== 'off';
  const node = (tag, cls, text) => { const el=document.createElement(tag); if(cls)el.className=cls; if(text!==undefined)el.textContent=text; return el; };
  root.insertAdjacentHTML('beforeend', `
    <p class="gb-notice"></p><div class="gb-book-wrap"><div class="gb-book" role="group" aria-labelledby="guestbook-title"><button type="button" class="gb-cover" hidden>
        <svg class="gb-emblem" viewBox="0 0 160 132" fill="none" stroke="currentColor" aria-hidden="true">
          <g transform="rotate(-26 80 66)">
            <path d="M48 59C-1 62-1 75 80 75S161 62 112 59"/>
            <circle cx="80" cy="66" r="32"/>
            <path d="M49 62C50 46 65 34 80 34" stroke-width="2"/>
            <path d="M51 79C7 77 3 69 14 66M109 79C149 77 156 70 147 66" opacity=".5"/>
          </g>
          <g fill="currentColor" stroke="none">
            <path d="M38 22q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M124 84q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7"/>
            <circle cx="51" cy="18" r="1.2"/><circle cx="27" cy="54" r="1"/>
            <circle cx="95" cy="110" r="1.4"/><circle cx="138" cy="78" r="1"/>
          </g>
        </svg>
        <span class="gb-cover-label"><span data-copy="open"></span><span aria-hidden="true">→</span></span>
      </button>
      <div class="gb-pages"></div>
      <div class="gb-riffle" aria-hidden="true" hidden><i></i><i></i><i></i><i></i></div>
      <button type="button" class="gb-edge prev" data-label="previous" tabindex="-1"></button><button type="button" class="gb-edge next" data-label="next" tabindex="-1"></button>
      <div class="gb-info" hidden>
        <button type="button" class="gb-info-toggle" data-label="info" aria-expanded="false" aria-controls="gb-info-panel">
          <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="8" stroke-width="1.4"/><path d="M10 9v5" stroke-width="1.6" stroke-linecap="round"/><circle cx="10" cy="6" r="1" fill="currentColor" stroke="none"/></svg>
        </button>
        <div id="gb-info-panel" hidden>
          <p data-copy="readHint"></p>
          <p data-copy="brief"></p>
          <a class="gb-read-policy" data-copy="moreInfo" target="_blank" rel="noopener"></a>
        </div>
      </div>
    </div></div>
    <button type="button" class="gb-button gb-read-more" data-copy="read" hidden></button>
    <div class="gb-controls"><button type="button" data-go="-1" data-label="previous">←</button><span class="gb-position" aria-hidden="true"></span><button type="button" data-go="1" data-label="next">→</button>
      <button type="button" id="gb-write" aria-expanded="false" aria-controls="gb-editor">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
          <path d="m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1 1-6Zm10-10 5 5M4 15l5 5"/>
        </svg>
      </button>
    </div>
    <div class="gb-owner-actions"></div><div class="gb-confirm" hidden><p data-copy="confirm"></p><div><button type="button" class="gb-button gb-keep" data-copy="cancel"></button><button type="button" class="gb-button primary gb-delete" data-copy="delete"></button></div></div>
    <p class="gb-status" role="status" aria-live="polite"></p><button type="button" class="gb-button gb-retry" data-copy="retry" hidden></button>
    <form class="gb-editor" id="gb-editor" hidden>
      <div class="gb-fields">
        <label for="gb-message" data-copy="message"></label>
        <div class="gb-message-box">
          <textarea id="gb-message" name="message" required rows="4" aria-describedby="gb-count"></textarea>
          <div class="gb-highlight" aria-hidden="true"></div>
        </div>
        <div class="gb-form-bottom">
          <span id="gb-count" aria-live="off" aria-atomic="true"></span>
          <span class="gb-ring" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 30 30">
              <circle cx="15" cy="15" r="12"/>
              <circle class="gb-progress" cx="15" cy="15" r="12" pathLength="${LIMITS.message}"/>
            </svg>
            <b></b>
          </span>
        </div>
        <label for="gb-name" data-copy="name"></label>
        <input id="gb-name" name="name" required maxlength="${LIMITS.name}" autocomplete="nickname">
        <div class="gb-trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      </div>
      <div class="gb-drawing">
        <div class="gb-draw-label"><span id="gb-draw-label" data-copy="picture"></span><span>${drawingSize} × ${drawingSize}</span></div>
        <div class="gb-grid-wrap">
          <canvas class="gb-grid" width="${drawingSize}" height="${drawingSize}" tabindex="0" aria-labelledby="gb-draw-label" aria-describedby="gb-draw-help"></canvas>
        </div>
        <span id="gb-draw-help" hidden data-copy="drawHelp"></span>
        <div class="gb-draw-tools">
          <label class="gb-color">
            <input type="color" value="#888888" data-label="color">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22a10 10 0 1 1 10-10c0 2.4-1.8 4-4 4h-3a2 2 0 0 0-1.7 3c.9 1.6.4 3-1.3 3Z"/>
              <g fill="currentColor" stroke="none"><circle cx="6.5" cy="11" r="1.4"/><circle cx="10" cy="6.8" r="1.4"/><circle cx="15.5" cy="7.5" r="1.4"/></g>
            </svg>
          </label>
          <button type="button" class="gb-eraser" aria-pressed="false" data-label="eraser">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 20-5-5a2 2 0 0 1 0-2.8l9.4-9.4a2 2 0 0 1 2.8 0l5 5a2 2 0 0 1 0 2.8L10.8 20H8Zm-1.5-11.3 7.8 7.8M10 20h11"/></svg>
          </button>
          <button type="button" class="gb-clear" data-label="clear">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5.5 6l1 14a1.5 1.5 0 0 0 1.5 1.4h8a1.5 1.5 0 0 0 1.5-1.4l1-14M10 10v7m4-7v7"/></svg>
          </button>
        </div>
      </div>
    <div class="gb-footer">
    <fieldset class="gb-privacy" hidden disabled>
      <legend data-copy="info"></legend>
      <details class="gb-policy-links">
        <summary><span data-copy="privacy"></span><span data-copy="details"></span></summary>
        <p data-copy="visibility"></p>
        <p data-copy="retention"></p>
        <p data-copy="overseas"></p>
        <p data-copy="refusal"></p>
        <p>Supabase Pte. Ltd. · <a href="mailto:privacy@supabase.io">privacy@supabase.io</a></p>
        <p><span data-copy="contact"></span> <a href="mailto:cloudysnowyday@gmail.com">cloudysnowyday@gmail.com</a></p>
        <a class="gb-policy" data-copy="policy" target="_blank" rel="noopener"></a>
      </details>
      <div class="gb-consents">${['collect','transfer','age'].map(key=>`<label><input type="checkbox" name="${key}" autocomplete="off" required><span data-copy="${key}"></span></label>`).join('')}</div>
    </fieldset>
    <div class="gb-submit-row"><button type="button" class="gb-button gb-cancel" data-copy="cancel"></button><button type="submit" class="gb-button primary gb-submit" data-copy="submit"></button></div></div></form>`);
  const info=$('.gb-info'), toggle=$('.gb-info-toggle'), panel=$('#gb-info-panel');
  info.hidden=store.mode!=='shared';
  function showInfo(open){
    panel.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
  }
  info.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showInfo(true);});
  info.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse'&&!info.contains(document.activeElement))showInfo(false);
  });
  toggle.addEventListener('focus',()=>{if(toggle.matches(':focus-visible'))showInfo(true);});
  toggle.addEventListener('click',e=>{
    if(e.detail===0 || e.pointerType==='mouse')showInfo(true);
    else showInfo(panel.hidden);
  });
  info.addEventListener('focusout',e=>{if(!info.contains(e.relatedTarget))showInfo(false);});
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!info.contains(e.target))showInfo(false);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!panel.hidden){
      if(info.contains(document.activeElement))toggle.focus({preventScroll:true});
      showInfo(false);
    }
  });
  function translate() {
    root.querySelectorAll('[data-copy]').forEach(el => el.textContent=t(el.dataset.copy));
    root.querySelectorAll('[data-label]').forEach(el => {
      const label = t(el.dataset.label);
      el.setAttribute('aria-label',label);
      if (el.closest('.gb-draw-tools')) el.title = label;
    });
    updatePen();
    updateCount();
    $('.gb-notice').textContent=store.mode==='shared'?'':t(store.mode);
    $('.gb-notice').hidden=store.mode!=='preview';
    $('.gb-privacy').disabled=$('.gb-privacy').hidden=store.mode!=='shared';
    $('.gb-read-policy').href=$('.gb-policy').href=policyURL();
    if (!turning) render(false);
  }
  // Use an image so the cloned strips of a turning page retain the bitmap.
  const drawings = new WeakMap();
  function art(points) {
    if (points[0] === -1) {
      if (!drawings.has(points)) {
        const canvas = document.createElement('canvas');
        const size = Math.sqrt(points.length - 1);
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        const bitmap = ctx.createImageData(size, size);
        for (let i = 0; i < size * size; i++) {
          const rgb = points[i + 1] - 1;
          if (rgb < 0) continue;
          bitmap.data[i * 4] = rgb >> 16;
          bitmap.data[i * 4 + 1] = (rgb >> 8) & 255;
          bitmap.data[i * 4 + 2] = rgb & 255;
          bitmap.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(bitmap, 0, 0);
        drawings.set(points, canvas.toDataURL());
      }
      const img = node('img', 'gb-art');
      img.alt = '';
      img.src = drawings.get(points);
      return img;
    }
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('viewBox','0 0 8 8'); svg.setAttribute('aria-hidden','true'); svg.classList.add('gb-art');
    svg.setAttribute('shape-rendering','crispEdges');
    for(const i of points){const r=document.createElementNS(svg.namespaceURI,'rect');r.setAttribute('x',i%8);r.setAttribute('y',Math.floor(i/8));r.setAttribute('width','1');r.setAttribute('height','1');r.setAttribute('fill','currentColor');svg.append(r);}
    return svg;
  }
  const star = [3,11,18,19,20,24,25,26,27,28,29,30,34,35,36,43,51];
  function leaf(index, reveal=false) {
    const entry=entries[index], el=node('article','gb-page');
    if(!entry){
      el.classList.add('empty');
      if(!entries.length && !mobile.matches && index===0){el.append(art(star));}
      else if(store.mode==='unavailable') el.append(art(star),node('p','gb-message',t('unavailable')));
      else {el.append(art(star),node('p','gb-message',t(entries.length?'end':'first')));if(!entries.length)el.append(node('small','',t('emptyHint')));}
      return el;
    }
    const body = node('div', 'gb-note');
    if (entry.pixels.length) body.append(art(entry.pixels));
    const message=node('p','gb-message');
    if(reveal && motion()) {
      let word=0;
      for(const part of entry.message.split(/(\s+)/)) {
        if(/\S/.test(part)){const s=node('span','gb-word',part);s.style.setProperty('--word-delay',`${Math.min(word++*25,180)}ms`);message.append(s);}else message.append(document.createTextNode(part));
      }
    } else message.textContent=entry.message;
    const signature = node('div', 'gb-signature', '— ' + entry.name);
    const date=node('time','',new Date(entry.created_at).toLocaleDateString(document.documentElement.lang==='en'?'en-GB':'ko-KR',{year:'numeric',month:'short',day:'numeric'}));date.dateTime=entry.created_at;
    body.append(message);
    el.append(date, body, signature, node('span', 'gb-page-number', String(index + 1)));
    return el;
  }
  function render(reveal=true) {
    page=Math.max(0,Math.min(page,Math.max(0,Math.ceil(entries.length/step())-1)));
    const offset = page * step();
    const closed = !loading && !loaded && !entries.length;
    $('.gb-riffle').hidden = !loading;
    $('.gb-book-wrap').classList.toggle('is-closed', closed);
    const opening = loading && !loaded && !entries.length && motion();
    $('.gb-book-wrap').classList.toggle('is-opening', opening);
    $('.gb-cover').hidden = !closed && !opening;
    $('.gb-cover').inert = !closed;
    $('.gb-pages').hidden = closed || loading;
    if (!closed && !loading) {
      $('.gb-pages').replaceChildren(leaf(offset, reveal), ...(mobile.matches ? [] : [leaf(offset + 1, reveal)]));
    }
    $('.gb-controls').hidden=!loaded || store.mode==='unavailable';
    $('.gb-read-more').hidden=loaded || !entries.length;
    $('.gb-position').textContent=`${page+1} / ${Math.max(1,Math.ceil(entries.length/step()))}${more?' +':''}`;
    const prev=page===0, next=(page+1)*step()>=entries.length&&!more;
    $('.gb-edge.prev').disabled=prev;$('.gb-edge.next').disabled=next;
    $('[data-go="-1"]').disabled=prev||loading;$('[data-go="1"]').disabled=next||loading;
    $('.gb-owner-actions').replaceChildren();
    entries.slice(offset,offset+step()).filter(e=>e.own).forEach(entry=>{
      const b=node('button','',`${t('delete')} · ${entry.name}`);b.type='button';b.addEventListener('click',()=>{deleteId=entry.id;$('.gb-confirm').hidden=false;$('.gb-keep').focus();});$('.gb-owner-actions').append(b);
    });
  }
  function status(key){$('.gb-status').textContent=key?t(key):'';}
  async function openBook() {
    if (busy || loading) return;
    showInfo(false);
    if (await load()) {
      $('.gb-book').tabIndex=-1;
      $('.gb-book').focus({preventScroll:true});
    } else $('.gb-retry').focus({preventScroll:true});
  }
  $('.gb-cover').addEventListener('click', openBook);
  $('.gb-read-more').addEventListener('click',openBook);
  async function load(append=false) {
    if (loading || busy) return false;
    loading = true;
    $('.gb-book').setAttribute('aria-busy', 'true');
    $('.gb-submit').disabled = true;
    $('.gb-retry').hidden = true;
    $('.gb-status').classList.add('gb-sr-only');
    status('loading');
    render(false);
    try {
      // Wait for the cover to settle, never for the looping page animation.
      const opening = $('.gb-book-wrap').getAnimations().find(a => a.animationName === 'gb-open');
      const [result] = await Promise.all([
        store.list(append ? entries.at(-1)?.id : undefined),
        opening?.finished.catch(() => {})
      ]);
      loaded = true;
      entries = append ? [...entries, ...result.rows] : result.rows;
      more = result.more;
      status('');
      return true;
    } catch {
      status('network');
      $('.gb-retry').hidden = false;
      return false;
    } finally {
      loading = false;
      $('.gb-status').classList.remove('gb-sr-only');
      $('.gb-book').removeAttribute('aria-busy');
      updateCount();
      render(false);
    }
  }
  function stopTurn(){if(!turning)return;cancelAnimationFrame(turning.raf);turning.el.remove();turning=null;pointer=null;render(false);}
  function setupTurn(direction){
    if(turning)return false;
    const target=page+direction;if(target<0 || target*step()>=entries.length)return false;
    if(!motion()){page=target;render();return false;}
    const width=$('.gb-book').clientWidth/step(), n=6, sw=width/n;
    const overlay=node('div','gb-leaf');overlay.setAttribute('aria-hidden','true');
    const old=page*step(), next=target*step();
    const front=leaf(direction>0?old+(step()-1):next+(step()-1));
    const back=leaf(direction>0?next:old);
    const strips=[];
    for(let i=0;i<n;i++){
      const strip=node('div','gb-strip');strip.style.width=`${sw}px`;
      for(const isBack of [false,true]){
        const face=node('div','gb-face'+(isBack?' back':'')), clone=(isBack?back:front).cloneNode(true),shade=node('i','gb-shade');
        clone.style.width=`${width}px`;clone.style.left=`-${(isBack?n-1-i:i)*sw}px`;face.append(clone,shade);strip.append(face);
      }overlay.append(strip);strips.push(strip);
    }
    turning={el:overlay,strips,width,sw,p:direction>0?0:1,target:direction>0?1:0,direction,page:target,raf:0};
    $('.gb-book').append(overlay);
    // Put the destination beneath the moving sheet; keep the opposite page until the turn ends.
    if(mobile.matches)$('.gb-pages').replaceChildren(leaf(next));
    else if(direction>0)$('.gb-pages').lastElementChild.replaceWith(leaf(next+1));
    else $('.gb-pages').firstElementChild.replaceWith(leaf(next));
    drawTurn();return true;
  }
  function drawTurn(){
    const a=turning;if(!a)return;const curl=-11*Math.sin(Math.PI*a.p)*a.direction;
    const base=Math.max(-180,Math.min(0,-180*a.p-curl*2.5));let chain=`perspective(${a.width*6.2}px) rotateY(${base}deg)`;
    a.strips.forEach((strip,i)=>{if(i)chain+=` translateX(${a.sw}px) rotateY(${curl}deg)`;strip.style.transform=chain;const c=Math.cos((base+i*curl)*Math.PI/180);strip.classList.toggle('backwards',c<0);strip.querySelectorAll('.gb-shade').forEach((s,j)=>s.style.setProperty('--shade',String((1+(j?c:-c))*.16)));});
  }
  function settle(complete=true){
    if(!turning)return;const a=turning,from=a.p,to=complete?a.target:1-a.target,start=performance.now();
    function frame(now){if(turning!==a)return;const x=Math.min(1,(now-start)/560),ease=1-(1-x)**3;a.p=from+(to-from)*ease;drawTurn();if(x<1)a.raf=requestAnimationFrame(frame);else{if(complete)page=a.page;a.el.remove();turning=null;render(true);status('');}}
    a.raf=requestAnimationFrame(frame);
  }
  async function go(direction){
    if(turning||loading||busy)return;
    if(direction>0&&(page+1)*step()>=entries.length&&more){if(!await load(true))return;}
    if(setupTurn(direction))settle();
  }
  root.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.go))));
  for(const [selector,direction] of [['.gb-edge.prev',-1],['.gb-edge.next',1]]){
    const edge=$(selector);
    edge.addEventListener('pointerdown',e=>{if(e.button!==0||turning||loading||busy)return;pointer={x:e.clientX,direction,id:e.pointerId,moved:false};edge.setPointerCapture(e.pointerId);});
    edge.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id)return;const delta=e.clientX-pointer.x;if(!pointer.moved&&Math.abs(delta)>8){pointer.moved=true;if(!setupTurn(direction)){pointer=null;return;}}if(turning){turning.p=Math.max(0,Math.min(1,(direction>0?0:1)-delta/turning.width));drawTurn();}});
    edge.addEventListener('pointerup',()=>{if(!pointer)return;const moved=pointer.moved;pointer=null;if(moved&&turning)settle(direction>0?turning.p>.2:turning.p<.8);else go(direction);});
    edge.addEventListener('pointercancel',()=>{pointer=null;settle(false);});
    edge.addEventListener('lostpointercapture',()=>{if(pointer){pointer=null;settle(false);}});
    edge.addEventListener('click',e=>{if(e.detail===0)go(direction);});
  }
  // Arrow keys turn pages only while focus is in the reader, never while writing.
  $('.gb-controls').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(e.key==='ArrowRight'?1:-1);}});
  const drawing = setupDrawing($('.gb-grid'), $('.gb-color input'), $('.gb-eraser'));
  $('.gb-clear').addEventListener('click', () => drawing.clear());
  function updatePen() {
    const pen = $('#gb-write');
    const open = !$('#gb-editor').hidden;
    pen.title = t(open ? 'close' : 'write');
    pen.setAttribute('aria-label', pen.title);
    pen.setAttribute('aria-expanded', String(open));
  }
  function editor(open) {
    if (busy) return;
    $('#gb-editor').hidden = !open;
    updatePen();
    if (open) $('#gb-message').focus();
    else {
      root.querySelectorAll('.gb-consents input').forEach(input=>input.checked=false);
      $('.gb-privacy details').open=false;
      $('#gb-write').focus();
    }
  }
  $('#gb-write').addEventListener('click',()=>editor($('#gb-editor').hidden));$('.gb-cancel').addEventListener('click',()=>editor(false));
  const messageInput = $('#gb-message');
  const highlight = $('.gb-highlight');
  const messageFields = $('.gb-fields');
  function syncHighlight() {
    if (messageFields.dataset.limit !== 'over') return;
    highlight.style.width = messageInput.clientWidth + 'px';
    highlight.scrollTop = messageInput.scrollTop;
  }
  function updateCount() {
    const chars = Array.from(messageInput.value);
    const max = LIMITS.message;
    const left = max - chars.length;
    const over = left < 0;
    const state = over ? 'over' : left <= 8 ? 'warn' : 'ok';
    const changed = messageFields.dataset.limit !== state;
    messageFields.dataset.limit = state;
    messageInput.setAttribute('aria-invalid', String(over));
    $('.gb-submit').disabled = loading || busy || over;
    const progress = $('.gb-progress');
    progress.style.strokeDasharray = Math.min(chars.length, max) + ' ' + max;
    progress.style.visibility = chars.length ? 'visible' : 'hidden';
    $('#gb-count').setAttribute('aria-live', state === 'ok' ? 'off' : 'polite');
    $('.gb-ring b').textContent = left <= 8 && left >= -99 ? String(left) : '';
    $('#gb-count').textContent = state === 'ok' ? chars.length + ' / ' + max
      : t(over ? 'excess' : 'remaining').replace('{n}', Math.abs(left));
    highlight.replaceChildren();
    if (over) {
      highlight.append(chars.slice(0, max).join(''), node('mark', '', chars.slice(max).join('')), '\u200b');
      syncHighlight();
      if (changed && motion()) {
        $('.gb-message-box').animate([0,-6,5,-3,2,0].map(x => ({
          transform: `translateX(${x}px)`
        })), { duration:420, easing:'cubic-bezier(.36,.07,.19,.97)' });
      }
    }
    return !over;
  }
  messageInput.addEventListener('input', updateCount);
  messageInput.addEventListener('scroll', syncHighlight);
  new ResizeObserver(syncHighlight).observe(messageInput);
  $('#gb-editor').addEventListener('submit',async e=>{
    e.preventDefault();if(busy||loading||!updateCount())return;if($('#gb-editor').elements.website.value)return;
    const name=$('#gb-name').value.trim(),message=$('#gb-message').value.trim();if(!name||!message){status('required');return;}
    busy=true;$('.gb-submit').disabled=true;$('.gb-submit').textContent=t('saving');
    const fields=e.currentTarget.elements;
    const consent={collect:fields.collect.checked,transfer:fields.transfer.checked,age:fields.age.checked};
    try{const entry=await store.add({name,message,pixels:drawing.pixels()},consent);stopTurn();entries.unshift(entry);page=0;render();messageInput.value='';drawing.clear();busy=false;editor(false);status(store.mode==='preview'?'localSaved':entry.temporary?'temporary':'saved');}
    catch(err){status(err.message==='rate'?'rate':'saveError');}
    finally{busy=false;updateCount();$('.gb-submit').textContent=t('submit');}
  });
  $('.gb-keep').addEventListener('click',()=>{deleteId=null;$('.gb-confirm').hidden=true;$('.gb-owner-actions button')?.focus();});
  $('.gb-delete').addEventListener('click',async()=>{
    if(busy||!deleteId)return;busy=true;$('.gb-delete').disabled=true;
    try{await store.remove(deleteId);entries=entries.filter(e=>e.id!==deleteId);deleteId=null;$('.gb-confirm').hidden=true;stopTurn();render();status('deleted');$('#gb-write').focus();}catch{status('deleteError');}finally{busy=false;$('.gb-delete').disabled=false;}
  });
  $('.gb-retry').addEventListener('click', openBook);
  mobile.addEventListener('change',()=>{const first=page*(mobile.matches?2:1);stopTurn();page=Math.floor(first/step());render(false);});
  window.addEventListener('resize',()=>{if(turning)stopTurn();});
  window.addEventListener('penumbra-language-change',()=>{stopTurn();translate();});
  reduced.addEventListener('change',()=>{stopTurn();render(false);});
  window.penumbraMotion?.subscribe(()=>{stopTurn();render(false);});
  window.addEventListener('storage',e=>{if(store.mode==='preview'&&e.key==='penumbra-guestbook-preview-v1')load();});
  if(store.mode==='unavailable') {
    $('.gb-controls').hidden=true;
    $('.gb-status').hidden=true;
  }
  translate();
  if(store.mode==='preview')load();
}
