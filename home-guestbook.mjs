/* Lucian UX/UI Prompt #113, #388, #469 · MIT (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/ */
import { createStore, LIMITS } from './guestbook-store.mjs?v=35198b9e4a03';
const root = document.getElementById('guestbook');
if (root) init(root);
function init(root) {
  const config = window.penumbraGuestbookConfig || {};
  const store = createStore(config, ['localhost','127.0.0.1','[::1]'].includes(location.hostname));
  const mobile = matchMedia('(max-width:640px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const copy = {
    write:['한마디 남기기','Leave a note'], close:['접기','Close'],
    preview:['미리보기 · 이 브라우저에만 저장됩니다.','Preview · Notes are saved only in this browser.'],
    unavailable:['방명록을 준비하고 있어요.','The guestbook is coming soon.'], name:['닉네임','Name'], message:['한마디','Your note'],
    picture:['픽셀 그림 · 선택','Pixel drawing · Optional'], drawHelp:['누르거나 끌어서 그리기','Tap or drag to draw'], clear:['모두 지우기','Clear'],
    submit:['남기기','Leave note'], saving:['저장 중…','Saving…'], cancel:['취소','Cancel'], first:['첫 발자국을 남겨주세요.','Leave the first footprint.'],
    emptyHint:['작은 그림 하나, 짧은 한마디.','A little drawing. A little note.'], end:['다음 이야기를 기다립니다.','Waiting for the next story.'],
    previous:['이전 쪽','Previous page'], next:['다음 쪽','Next page'], saved:['한마디를 남겼어요.','Your note has been saved.'],
    localSaved:['이 브라우저에 저장했어요. 다른 방문자에게는 보이지 않습니다.','Saved in this browser. Other visitors cannot see this note.'],
    network:['불러오지 못했어요. 잠시 후 다시 시도해 주세요.','Could not load the guestbook. Please try again.'],
    saveError:['저장하지 못했어요. 쓴 내용은 그대로 두었으니 다시 시도해 주세요.','Could not save. Your draft is still here; please try again.'],
    retry:['다시 불러오기','Retry'], rate:['같은 IP에서는 1분에 한 번, 하루 8개까지 남길 수 있어요.','Each IP can post once a minute, up to 8 times per UTC day.'],
    delete:['내 글 삭제','Delete my note'], confirm:['이 글을 지울까요?','Delete this note?'], deleted:['글을 지웠어요.','Note deleted.'],
    deleteError:['지우지 못했어요. 다시 시도해 주세요.','Could not delete. Please try again.'], required:['닉네임과 한마디를 적어주세요.','Please enter your name and note.'],
    info:['개인정보 안내','Privacy information'],
    moreInfo:['자세히 보기','Learn more'],
    brief:['글을 남기면 IP 주소와 작성 기록을 90일간 보관해요.','We keep your IP address and post details for 90 days.'],
    privacy:['게시물 신고와 분쟁에 대응하기 위해 IP 주소와 글, 작성 시각, 동의 내역을 암호화해 90일간 보관해요. 글을 지워도 보관 기간은 같아요.','To handle reports and disputes, we keep an encrypted copy of your IP address, note, posting time and consent for 90 days after posting, even if you delete the note.'],
    details:['공개 범위와 국외 이전 안내','What we share and where we store it'],
    visibility:['Studio Penumbra는 닉네임, 글, 그림(선택), 작성 시각을 글이 삭제되거나 서비스가 종료될 때까지 방명록에 공개합니다. 글은 작성한 브라우저에서 삭제할 수 있습니다.','Studio Penumbra displays your nickname, note, optional drawing and posting time until you remove the note or the service ends. Use this browser to delete your note.'],
    retention:['도배를 막고 게시물 신고와 분쟁에 대응하기 위해 원본 IP 주소, 게시물, 작성 시각, 동의 기록을 작성일부터 90일간 비공개로 암호화해 보관합니다. IP에서 만든 HMAC 값으로 등록 횟수를 제한합니다. 1분에 한 번, 하루 8개까지 남길 수 있습니다(UTC 기준).','To address abuse and legal claims, we privately store the original IP address, post, timestamp and consent in encrypted form for 90 days from posting. We use a keyed hash (HMAC) of your IP to limit posts to one per minute and eight per UTC day.'],
    overseas:['글을 남기는 즉시 위 정보를 HTTPS로 Supabase Pte. Ltd.의 인도 뭄바이 서버로 전송합니다. 방명록 운영과 보관을 위해 위 기간 동안 처리하며, 운영 로그는 EU에 저장합니다. 자세한 내용은 개인정보 처리방침을 확인해 주세요.','When you post, we send this information over HTTPS to Supabase Pte. Ltd. in Mumbai, India, to host the guestbook for the periods above. We store operational logs in the EU. See the privacy policy for details.'],
    read:['방명록 읽기','Read notes'],
    open:['방명록 열기','Open guestbook'],
    readHint:['방명록을 읽을 때 Supabase에 IP 주소가 전송돼요.','Reading notes connects to Supabase and sends your IP address.'],
    policy:['개인정보 처리방침','Privacy policy'], contact:['문의','Contact'],
    refusal:['동의하지 않아도 글을 읽을 수 있어요. 글을 남기려면 아래 세 항목을 확인해 주세요.','You can read without agreeing. To post, check all three boxes below.'],
    collect:['개인정보 수집·이용에 동의합니다.','I agree to the collection and use of my personal data.'],
    transfer:['개인정보 국외 이전에 동의합니다.','I agree to the overseas transfer of my personal data.'],
    age:['만 14세 이상입니다.','I am at least 14 years old.'],
    temporary:['글을 남겼어요. 브라우저 저장이 꺼져 있어 이 페이지를 닫거나 새로고침하면 삭제할 수 없어요.','Note saved. Browser storage is blocked, so you can only delete it before you reload or close this page.'],
    loading:['방명록을 불러오는 중…','Loading guestbook…']
  };
  const t = key => copy[key]?.[document.documentElement.lang === 'en' ? 1 : 0] || key;
  const $ = s => root.querySelector(s);
  let entries = [], page = 0, more = false, loading = false, busy = false, drawing = false, paintOn = true, pixels = new Set();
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
      <div class="gb-pages"></div><button type="button" class="gb-edge prev" data-label="previous" tabindex="-1"></button><button type="button" class="gb-edge next" data-label="next" tabindex="-1"></button>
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
    <div class="gb-controls"><button type="button" data-go="-1" data-label="previous">←</button><span class="gb-position" aria-hidden="true"></span><button type="button" data-go="1" data-label="next">→</button></div>
    <div class="gb-owner-actions"></div><div class="gb-confirm" hidden><p data-copy="confirm"></p><div><button type="button" class="gb-button gb-keep" data-copy="cancel"></button><button type="button" class="gb-button primary gb-delete" data-copy="delete"></button></div></div>
    <p class="gb-status" role="status" aria-live="polite"></p><button type="button" class="gb-button gb-retry" data-copy="retry" hidden></button>
    <form class="gb-editor" id="gb-editor" hidden><div class="gb-drawing"><p class="gb-draw-label" id="gb-draw-label" data-copy="picture"></p><div class="gb-grid" role="group" aria-labelledby="gb-draw-label"></div><div class="gb-draw-tools"><span data-copy="drawHelp"></span><button type="button" class="gb-clear" data-copy="clear"></button></div></div>
    <div><label for="gb-name" data-copy="name"></label><input id="gb-name" name="name" required maxlength="20" autocomplete="nickname"><label for="gb-message" data-copy="message"></label><textarea id="gb-message" name="message" required maxlength="160" rows="3" aria-describedby="gb-count"></textarea><div class="gb-form-bottom"><span id="gb-count">0 / 160</span></div><div class="gb-trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div></div>
    <fieldset class="gb-privacy" hidden disabled>
      <legend data-copy="privacy"></legend>
      <div class="gb-policy-links">
        <details><summary data-copy="details"></summary>
          <p data-copy="visibility"></p><p data-copy="retention"></p><p data-copy="overseas"></p>
          <p>Supabase Pte. Ltd. · <a href="mailto:privacy@supabase.io">privacy@supabase.io</a></p>
          <p><span data-copy="contact"></span> <a href="mailto:cloudysnowyday@gmail.com">cloudysnowyday@gmail.com</a></p>
        </details>
        <a class="gb-policy" data-copy="policy" target="_blank" rel="noopener"></a>
      </div>
      <p data-copy="refusal"></p>
      <div class="gb-consents">${['collect','transfer','age'].map(key=>`<label><input type="checkbox" name="${key}" autocomplete="off" required><span data-copy="${key}"></span></label>`).join('')}</div>
    </fieldset>
    <div class="gb-submit-row"><button type="button" class="gb-button gb-cancel" data-copy="cancel"></button><button type="submit" class="gb-button primary gb-submit" data-copy="submit"></button></div></form>`);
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
    root.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label',t(el.dataset.label)));
    $('#gb-write').textContent=t($('#gb-editor').hidden ? 'write':'close');
    $('.gb-notice').textContent=store.mode==='shared'?'':t(store.mode);
    $('.gb-notice').hidden=store.mode!=='preview';
    $('.gb-privacy').disabled=$('.gb-privacy').hidden=store.mode!=='shared';
    $('.gb-read-policy').href=$('.gb-policy').href=policyURL();
    cells.forEach((cell,i)=>cell.setAttribute('aria-label',document.documentElement.lang==='en'?`Row ${Math.floor(i/8)+1}, column ${i%8+1}`:`${Math.floor(i/8)+1}행 ${i%8+1}열`));
    if (!turning) render(false);
  }
  function art(points) {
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
      if(!entries.length && !mobile.matches && index===0){const emblem=art(star);emblem.style.width='88px';emblem.style.height='88px';emblem.style.margin='0';el.append(emblem);}
      else if(store.mode==='unavailable') el.append(art(star),node('p','gb-message',t('unavailable')));
      else {el.append(art(star),node('p','gb-message',t(entries.length?'end':'first')));if(!entries.length)el.append(node('small','',t('emptyHint')));}
      return el;
    }
    el.append(art(entry.pixels));
    const message=node('p','gb-message');
    if(reveal && motion()) {
      let word=0;
      for(const part of entry.message.split(/(\s+)/)) {
        if(/\S/.test(part)){const s=node('span','gb-word',part);s.style.setProperty('--word-delay',`${Math.min(word++*25,180)}ms`);message.append(s);}else message.append(document.createTextNode(part));
      }
    } else message.textContent=entry.message;
    const signature=node('div','gb-signature');signature.append(node('b','',entry.name));
    const date=node('time','',new Date(entry.created_at).toLocaleDateString(document.documentElement.lang==='en'?'en-GB':'ko-KR',{year:'numeric',month:'short',day:'numeric'}));date.dateTime=entry.created_at;signature.append(date);
    el.append(message,signature,node('span','gb-page-number',String(index+1)));return el;
  }
  function render(reveal=true) {
    page=Math.max(0,Math.min(page,Math.max(0,Math.ceil(entries.length/step())-1)));
    const offset = page * step();
    const closed = !loaded && !entries.length;
    $('.gb-book-wrap').classList.toggle('is-closed', closed);
    $('.gb-cover').hidden = !closed;
    $('.gb-pages').hidden = closed;
    if (!closed) {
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
    const fromCover = !$('.gb-cover').hidden;
    if (await load()) {
      if (fromCover && motion()) {
        $('.gb-book').animate([
          { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 },
          { clipPath: 'inset(-12px -12px -12px -12px)', opacity: 1 }
        ], { duration: 380, easing: 'ease-out' });
      }
      $('.gb-book').tabIndex=-1;
      $('.gb-book').focus({preventScroll:true});
    } else $('.gb-retry').focus({preventScroll:true});
  }
  $('.gb-cover').addEventListener('click', openBook);
  $('.gb-read-more').addEventListener('click',openBook);
  async function load(append=false) {
    if (loading || busy) return false;
    $('.gb-cover').setAttribute('aria-busy', 'true');
    loading=true;$('.gb-submit').disabled=true;$('.gb-retry').hidden=true;status('loading');
    try {const result=await store.list(append?entries.at(-1)?.id:undefined);loaded=true;entries=append?[...entries,...result.rows]:result.rows;more=result.more;status('');return true;}
    catch {status('network');$('.gb-retry').hidden=false;return false;}
    finally{$('.gb-cover').removeAttribute('aria-busy');loading=false;$('.gb-submit').disabled=false;render(false);}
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
  const cells=Array.from({length:64},(_,i)=>{
    const b=node('button');b.type='button';b.dataset.pixel=i;b.tabIndex=i? -1:0;b.setAttribute('aria-pressed','false');$('.gb-grid').append(b);return b;
  });
  function paint(i){if(!Number.isInteger(i)||i<0||i>63)return;paintOn?pixels.add(i):pixels.delete(i);cells[i].setAttribute('aria-pressed',String(pixels.has(i)));}
  function clear(){pixels.clear();cells.forEach(c=>c.setAttribute('aria-pressed','false'));}
  $('.gb-grid').addEventListener('pointerdown',e=>{const cell=e.target.closest('[data-pixel]');if(e.button!==0||!cell)return;drawing=true;paintOn=!pixels.has(+cell.dataset.pixel);cell.setPointerCapture(e.pointerId);paint(+cell.dataset.pixel);});
  $('.gb-grid').addEventListener('pointermove',e=>{if(!drawing)return;const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pixel]');if(cell&&root.contains(cell))paint(+cell.dataset.pixel);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])$('.gb-grid').addEventListener(event,()=>drawing=false);
  $('.gb-grid').addEventListener('click',e=>{if(e.detail!==0)return;const cell=e.target.closest('[data-pixel]');if(cell){paintOn=!pixels.has(+cell.dataset.pixel);paint(+cell.dataset.pixel);}});
  $('.gb-grid').addEventListener('keydown',e=>{const i=Number(e.target.dataset.pixel),delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.key];if(delta){e.preventDefault();const next=Math.max(0,Math.min(63,i+delta));cells.forEach(c=>c.tabIndex=-1);cells[next].tabIndex=0;cells[next].focus();}});
  $('.gb-clear').addEventListener('click',clear);
  function editor(open){if(busy)return;$('#gb-editor').hidden=!open;$('#gb-write').setAttribute('aria-expanded',String(open));$('#gb-write').textContent=t(open?'close':'write');if(open)$('#gb-name').focus();else {
      root.querySelectorAll('.gb-consents input').forEach(input=>input.checked=false);
      $('.gb-privacy details').open=false;
      $('#gb-write').focus();
    }
  }
  $('#gb-write').addEventListener('click',()=>editor($('#gb-editor').hidden));$('.gb-cancel').addEventListener('click',()=>editor(false));
  $('#gb-message').addEventListener('input',()=>$('#gb-count').textContent=`${[...$('#gb-message').value].length} / ${LIMITS.message}`);
  $('#gb-editor').addEventListener('submit',async e=>{
    e.preventDefault();if(busy||loading)return;if($('#gb-editor').elements.website.value)return;
    const name=$('#gb-name').value.trim(),message=$('#gb-message').value.trim();if(!name||!message){status('required');return;}
    busy=true;$('.gb-submit').disabled=true;$('.gb-submit').textContent=t('saving');
    const fields=e.currentTarget.elements;
    const consent={collect:fields.collect.checked,transfer:fields.transfer.checked,age:fields.age.checked};
    try{const entry=await store.add({name,message,pixels:[...pixels]},consent);stopTurn();entries.unshift(entry);page=0;render();$('#gb-message').value='';$('#gb-count').textContent='0 / 160';clear();busy=false;editor(false);status(store.mode==='preview'?'localSaved':entry.temporary?'temporary':'saved');}
    catch(err){status(err.message==='rate'?'rate':'saveError');}
    finally{busy=false;$('.gb-submit').disabled=false;$('.gb-submit').textContent=t('submit');}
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
  $('#gb-write').hidden = store.mode === 'unavailable';
  if(store.mode==='unavailable') {
    $('.gb-controls').hidden=true;
    $('.gb-status').hidden=true;
  }
  translate();
  if(store.mode==='preview')load();
}
