'use strict';

const Practice = (() => {
  const dialog = document.querySelector('#practice');
  const body = dialog.querySelector('section');
  const catalog = gameCatalog(window.CHYHAB_VOCAB);
  const learned = () => Array.isArray(appState.gameLearned) ? appState.gameLearned : [];
  function remember(id) {
    appState.gameLearned = [...new Set([...learned(), id])];
  }
  function pool() {
    const due = appState.srsDue;
    const profile=appState.gameProfile;
    const all=gamePool(shuffled(catalog),profile,due,learned());
    if(profile?.track!=='gs' || !profile.lower) return all;
    const own=all.filter(w=>w.grade===profile.grade);
    const lower=all.filter(w=>w.grade<profile.grade);
    // Alternate so short games also see both grades.
    return own.flatMap((word,i)=>lower[i]?[word,lower[i]]:[word])
      .concat(lower.slice(own.length))
      .sort((a,b)=>Number(due.includes(b.id))-Number(due.includes(a.id)));
  }
  function refresh() {
    const p = appState.gameProfile;
    const label = p?.track === 'gs' ? 'Lớp '+p.grade+' · đến Unit '+p.unit+(p.lower?' + lớp dưới':'') : p?.level;
    document.querySelector('#practice-set').textContent = label ?
      label+' · '+pool().length+' từ · Đổi bộ' : 'Chọn bộ từ ôn tập';
  }
  function display(title,markup) {
    dialog.querySelector('h2').textContent = title;
    body.innerHTML = markup;
    dialog.onkeydown = null;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    body.querySelector('select,textarea,button')?.focus({preventScroll:true});
  }
  function configure(next) {
    const p = appState.gameProfile || {};
    const options = (values,current) => values.map(x=>`<option ${x===current?'selected':''}>${x}</option>`).join('');
    display('Bộ từ dùng chung',`
      <form>
        <label>Lộ trình<select name="track"><option value="cefr">CEFR</option><option value="gs" ${p.track==='gs'?'selected':''}>Global Success</option></select></label>
        <div id="school">
          <label>Lớp<select name="grade">${options([7,8],p.grade)}</select></label>
          <label>Đã học hết Unit<select name="unit">${options(Array.from({length:12},(_,i)=>i+1),p.unit)}</select></label>
          <label><input type="checkbox" name="lower" ${p.lower?'checked':''}> Trộn từ lớp dưới</label>
          <p>Từ chọn lọc ở 12 unit mỗi lớp 7 và 8. Chỉ dùng các unit đã học.</p>
        </div>
        <div id="cefr">
          <label>Mức hiện tại<select name="level">${options(gameLevels,p.level)}</select></label>
          <p>Chọn các từ đã học. Từ cần ôn trong lịch SRS được ưu tiên.</p>
          ${catalog.filter(w=>w.level).map(w=>`<label data-level="${w.level}"><input type="checkbox" value="${w.id}" name="known"
            ${learned().includes(w.id)||appState.srsDue.includes(w.id)?'checked':''}
            ${appState.srsDue.includes(w.id)?'disabled':''}> ${w.word} · ${w.level}</label>`).join('')}
        </div>
        <p role="alert"></p><button class="primary">Dùng bộ từ này</button>
      </form>`);
    const form = body.querySelector('form');
    const fields = form.elements;
    form.onchange = () => {
      const gs = fields.track.value==='gs';
      form.querySelector('#school').hidden = !gs;
      form.querySelector('#cefr').hidden = gs;
      fields.lower.disabled = fields.grade.value==='7';
      form.querySelectorAll('[data-level]').forEach(el=>{
        el.hidden = gameLevels.indexOf(el.dataset.level)>gameLevels.indexOf(fields.level.value);
      });
    };
    form.onchange();
    form.onsubmit = event => {
      event.preventDefault();
      const profile = fields.track.value==='gs' ?
        {track:'gs',grade:+fields.grade.value,unit:+fields.unit.value,lower:!fields.lower.disabled && fields.lower.checked} :
        {track:'cefr',level:fields.level.value};
      const known = new Set(learned());
      if(profile.track==='cefr') {
        for(const input of fields.known) {
          if (!input.disabled && !input.parentElement.hidden) {
            if(input.checked) known.add(input.value);
            else known.delete(input.value);
          }
        }
      }
      if(!gamePool(catalog,profile,appState.srsDue,[...known]).length) {
        form.querySelector('[role=alert]').textContent='Chưa có từ phù hợp. Hãy chọn từ đã học.';
        return;
      }
      appState.gameProfile = profile;
      appState.gameLearned = [...known];
      saveState();
      refresh();
      dialog.close();
      next?.();
    };
  }
  function ready(next) {
    if(pool().length) return true;
    configure(next);
    return false;
  }
  function meteor() {
    if(ready(meteor)) Arcade.menu();
  }
  function buddy() {
    if(ready(buddy)) Buddy.start();
  }
  return {pool,ready,configure,refresh,remember,meteor,buddy};
})();

if(new URLSearchParams(location.search).get('games')==='1') {
  window.addEventListener('load',()=>{
    showScreen('screen-games');
    requestAnimationFrame(()=>document.querySelector('#practice-set').scrollIntoView());
  });
}
