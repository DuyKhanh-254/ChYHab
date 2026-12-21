'use strict';

const Arcade = (() => {
  const screen = document.querySelector('#arcade');
  const find = selector => screen.querySelector(selector);
  const sprite = n => '<i aria-hidden="true" class="sprite s'+n+'"></i>';
  const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const logo = '<b class="brand">ChYHab🌱</b>';
  const back = '<button class="back" aria-label="Back">‹</button>';
  function view(style, content, previous) {
    screen.className = style;
    screen.innerHTML = '<div class="stage">'+content+'</div>';
    screen.onkeydown = null;
    if(find('.back')) find('.back').onclick = previous || (()=>screen.close());
    if(!screen.open) screen.showModal();
    screen.scrollTop = 0;
    screen.focus();
  }
  function menu(single=false) {
    view('space',back+logo+`
      <h1>Meteor Blast</h1>
      <strong class="banner">${single?'Vocabulary Game':'Choose Game Mode'}</strong>
      <div class="pilot">${sprite(0)}</div>
      ${single?'<button class="launch">▶ Start</button><div class="ship">'+sprite(0)+'</div>':
      '<div class="modes"><button>'+sprite(3)+'<b>Single</b></button><button>'+sprite(4)+'<b>1v1</b><small>Preview only</small></button></div>'}`,
      single?()=>menu():null);
    if(single) find('.launch').onclick = play;
    else {
      find('.modes button').onclick=()=>menu(true);
      find('.modes button:last-child').onclick=()=>result(true,[],18,20,true);
    }
  }
  function result(win,misses,score,total,preview=false) {
    const title = preview?(win?'You Win!':'You Lose!'):(win?'Victory!':'Game Over!');
    const coins = preview?(win?'+20':'−10'):(win?'+10':'−5');
    view('space final',logo+`
      <div class="champ">${sprite(win?0:1)}</div>
      <h1>${title}</h1>
      <div class="board">
      ${preview?`<b>1v1 preview · Multiplayer unavailable</b>
        <div class="versus"><div>${sprite(3)}You · ${score}</div>VS<div>${sprite(4)}Opponent · ${win?14:18}</div></div>`:
        `<b>👤 Single</b><div class="prize">${win?'🏆':'💔'}</div>
        <div class="points">Score<strong>${score}/${total}</strong></div>
        <p>✅ ${score}　 ❌ ${misses.length}　 🎯 ${Math.round(score/total*100)}%</p>
        ${misses.length?'<details><summary>Review words</summary>'+misses.map(w=>w.word+' · '+w.meaning).join('<br>')+'</details>':''}`}
        <div class="reward">🎁 ${win?'Reward':'Penalty'} · ${coins} coins</div>
        <small>Preview only · No coins changed</small>
      </div>
      <button class="home" aria-label="Home">⌂</button>
      <button class="again">${preview?'Other preview':'↻ Play again'}</button>`);
    find('.home').onclick=()=>menu();
    find('.again').onclick=preview?()=>result(!win,[],win?14:18,20,true):play;
  }
  function play() {
    const deck = buildRound(Practice.pool());
    const missed = [];
    let index = 0;
    const hearts = ()=>'❤️'.repeat(3-missed.length)+'🤍'.repeat(missed.length);
    function question() {
      const q=deck[index];
      const gap=q.mode==='gap';
      const upcoming = deck[index+1];
      const preview = gap && upcoming?.mode==='gap' ?
        '<div class="waiting">'+sprite(2)+upcoming.entry.meaning+'<br>'+upcoming.prompt+'</div>' : '';
      view('space playing',`
        <div class="hud"><button class="back" aria-label="Exit round">ChYHab🌱</button>
        <b>🚀 ${index+1}/${deck.length}</b><b class="life">${hearts()}</b></div>
        ${preview}<div class="target">
          ${sprite(2)}
          <div class="prompt">${gap?'<small>'+q.entry.meaning+'</small>':''}${q.prompt}</div>
          ${gap?'<form class="spell"><input required maxlength="80" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Spell the word" placeholder="Type the word"><button>Fire</button></form>':
          '<div class="choices">'+q.options.map((x,i)=>'<button><b>'+'ABCD'[i]+'.</b>'+x+'</button>').join('')+'</div>'}
          <div class="notice" role="status">${gap?'Type the missing letters or the full word':'Choose the translation · 1–'+q.options.length}</div>
        </div>
        <div class="ship">${sprite(0)}</div>`,()=>menu());
      const buttons=[...screen.querySelectorAll('.choices button')];
      if(gap) {
        const input=find('.spell input');
        if(matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true});
        find('.spell').onsubmit=e=>{
          e.preventDefault();
          const text=input.value.trim().toLowerCase().replace(/\s+/g,' ');
          if(!text) return;
          find('.spell').remove();
          finish(text===q.answer || text===q.answer.slice(1));
        };
      } else screen.onkeydown=e=>{
        if(e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
        const key=e.key.toLowerCase();
        const n=/^[1-4]$/.test(key)?Number(key)-1:'abcd'.indexOf(key);
        buttons[n]?.click();
      };
      buttons.forEach((b,i)=>b.onclick=()=>finish(q.options[i]===q.answer,i));
      function finish(correct,i) {
        screen.onkeydown=null;
        find('.waiting')?.remove();
        if(!correct) missed.push(q.entry);
        index++;
        const done=missed.length===3 || index===deck.length;
        buttons.forEach((el,j)=>{
          el.disabled=true;
          if(q.options[j]===q.answer) el.className='right';
          else if(j===i) el.className='wrong';
        });
        find('.life').textContent=hearts();
        screen.classList.add(correct?'blast':'impact');
        if(!correct) find('.ship').innerHTML=sprite(1);
        find('.notice').innerHTML=`${correct?'⭐ +1':'−1 ❤️'} · ${q.entry.word} — ${q.entry.meaning}
          <button>${done?'Results':'Next'} ▶</button>`;
        const next=find('.notice button');
        next.onclick=done?()=>result(missed.length<3,missed,index-missed.length,deck.length):question;
        next.focus({preventScroll:true});
      }
    }
    question();
  }
  return {menu,view,find,sprite,back,logo,escape,screen};
})();
