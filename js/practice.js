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
    return gamePool(shuffled(catalog), appState.gameProfile, due, learned());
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
          <p>Kho mẫu có lớp 7 Unit 1 và lớp 8 Unit 1–2. Chỉ dùng các unit đã học.</p>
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
    if(!ready(meteor)) return;
    const round = buildRound(pool());
    let index = 0;
    const misses = [];
    const pair = w => w.word+' · '+w.meaning;
    function question() {
      const q = round[index];
      const hint = {gap:'Điền chữ còn thiếu',en:'Chọn nghĩa tiếng Việt',vi:'Chọn từ tiếng Anh'};
      display('Meteor Blast',`
        <div class="orbit">
          Câu ${index+1}/${round.length}　${'❤️'.repeat(3-misses.length)}
          <div class="rock">☄️</div><strong>${q.prompt}</strong>
          ${q.mode==='gap'?'<p>'+q.entry.meaning+'</p>':''}
        </div>
        <p>${hint[q.mode]} · Chạm hoặc nhấn 1–${q.options.length}</p>
        <div class="answers">${q.options.map((x,i)=>`<button>${i+1}. ${x}</button>`).join('')}</div>
        <div role="status"></div>`);
      const buttons = [...body.querySelectorAll('button')];
      dialog.onkeydown = e => {
        if(e.repeat) return;
        const n = q.mode==='gap' && /^[a-z]$/i.test(e.key) ? q.options.indexOf(e.key.toLowerCase()) : Number(e.key)-1;
        buttons[n]?.click();
      };
      buttons.forEach((button,i)=>button.onclick=()=>{
        dialog.onkeydown = null;
        buttons.forEach(b=>b.disabled=true);
        const correct = q.options[i]===q.answer;
        if(!correct) misses.push(q.entry);
        index++;
        const end = misses.length===3 || index===round.length;
        const orbit = body.querySelector('.orbit');
        if (end) {
          body.querySelector('.answers').remove();
          orbit.nextElementSibling.remove();
        }
        orbit.classList.toggle('hit',correct);
        orbit.querySelector('.rock').textContent=correct?'💥':'💔';
        orbit.firstChild.textContent='Câu '+index+'/'+round.length+'　'+('❤️'.repeat(3-misses.length)||'0 tim');
        body.querySelector('[role=status]').innerHTML=`
          <p>${correct?'Đã phá thiên thạch!':'Mất 1 tim. Đáp án đúng là '+q.answer+'.'} ${pair(q.entry)}</p>
          ${end?`<h3>${misses.length===3?'Hết tim':'Hoàn thành'} · Đúng ${index-misses.length}/${index}</h3>
          ${misses.length?'<b>Ôn lại</b>'+misses.map(w=>'<p>'+pair(w)+'</p>').join(''):'Không có từ sai.'}`:''}
          <button class="primary">${end?'Chơi lại':'Câu tiếp'}</button>`;
        const next = body.querySelector('.primary');
        next.onclick = end ? meteor : question;
        next.focus();
      });
    }
    question();
  }

  function buddy() {
    if(!ready(buddy)) return;
    const words = pool().slice(0,2);
    if(words.length<2) {
      display('ChyBuddy','<p>Cần ít nhất 2 từ đã học để luyện hội thoại mẫu.</p><button>Chọn bộ từ</button>');
      body.querySelector('button').onclick=()=>configure(buddy);
      return;
    }
    const scenes = [
      ['Hội chợ trường','Rủ bạn tổ chức một gian hàng','Khách chỉ có 5 phút. Hãy thuyết phục họ ghé gian hàng','because'],
      ['Câu lạc bộ','Đề xuất hoạt động nhóm cho ngày mưa','Trời đã tạnh. Hãy đổi kế hoạch để cả nhóm ra ngoài','we could'],
      ['Podcast lớp','Giới thiệu một chủ đề cho tập mới','Một bạn mới vừa tham gia. Hãy hỏi ý kiến bạn ấy về chủ đề này','what do you think']
    ];
    display('ChyBuddy · Bản mẫu',`
      <p>Hội thoại theo kịch bản trên máy. Góp ý dựa trên từ khóa.</p>
      <label>Vai của ChyBuddy<select><option>Bạn cùng lớp</option><option>Người hướng dẫn</option></select></label>
      <label>Tình huống<select>${scenes.map(s=>'<option>'+s[0]+'</option>').join('')}</select></label>
      <button class="primary">Bắt đầu</button>`);
    body.querySelector('button').onclick=()=>{
      const [role,scene] = body.querySelectorAll('select');
      const [title,initial,change,cue] = scenes[scene.selectedIndex];
      const prefix = role.selectedIndex ? 'Em hãy nêu lý do cho lựa chọn của mình.' : 'Mình cùng làm nhé! Bạn nghĩ sao?';
      function turn(retry) {
        display('ChyBuddy · Bản mẫu',`
          <b>${role.value} · ${title}</b>
          <p>${prefix} ${retry?change:initial}.</p>
          <p>Thử dùng <strong>${words.map(w=>w.word).join(' · ')}</strong></p>
          <form><label>Câu trả lời bằng tiếng Anh<textarea required maxlength="500" rows="4"></textarea></label>
          <button class="primary">Nhận góp ý</button></form><div role="status"></div>`);
        body.querySelector('form').onsubmit=e=>{
          e.preventDefault();
          const input = body.querySelector('textarea');
          const answer = input.value.toLowerCase().replace(/[^a-z-]+/g,' ').trim();
          if(!answer) {input.setCustomValidity('Hãy viết thử bằng tiếng Anh.');input.reportValidity();input.oninput=()=>input.setCustomValidity('');return;}
          input.readOnly=true;
          body.querySelector('form button').disabled=true;
          const missing=words.filter(w=>!(' '+answer+' ').includes(' '+w.word+' '));
          const feedback = missing.length?'Thử thêm “'+missing[0].word+'”.':'Đã dùng cả hai cụm từ.';
          body.querySelector('[role=status]').innerHTML=`<p>${feedback} ${answer.includes(cue)?'Thêm một chi tiết cụ thể nhé.':'Gợi ý cho tình huống này: “'+cue+' …”'}</p>
            <button>${retry?'Chọn tình huống khác':'Thử lại · Đổi bối cảnh'}</button>`;
          const action = body.querySelector('[role=status] button');
          action.onclick = retry ? buddy : ()=>turn(true);
          action.focus();
        };
      }
      turn(false);
    };
  }
  return {pool,ready,configure,refresh,remember,meteor,buddy};
})();
