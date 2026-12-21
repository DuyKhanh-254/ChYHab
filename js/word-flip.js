'use strict';

// The app supplies its existing rewards. The standalone game uses no account.
function renderWordFlip(pool, solved=()=>{}, sound=()=>{}) {
  const words=pool.slice(0,4);
  const grid=document.querySelector('#match-game-grid');
  const status=document.querySelector('#match-game-status');
  let selected=null;
  let count=0;
  grid.replaceChildren();
  status.textContent=words.length ? 'Ghép từ với nghĩa (0/'+words.length+' cặp)' : 'Hãy chọn bộ từ đã học.';
  const tiles=words.flatMap(w=>[
    {id:w.id,side:'en',label:w.word},
    {id:w.id,side:'vi',label:w.meaning}
  ]);
  for(const tile of shuffled(tiles)) {
    const button=document.createElement('button');
    button.type='button';
    button.className='match-tile';
    button.dataset.id=tile.id;
    button.dataset.side=tile.side;
    button.lang=tile.side;
    button.textContent=tile.label;
    button.setAttribute('aria-pressed','false');
    button.onclick=()=>choose(button);
    grid.append(button);
  }
  function choose(button) {
    if(button.disabled||button===selected) return;
    button.classList.remove('wrong-flash');
    if(!selected) {
      selected=button;
      selected.classList.add('selected');
      selected.setAttribute('aria-pressed','true');
      sound('pop');
      return;
    }
    const first=selected;
    selected=null;
    first.classList.remove('selected');
    first.setAttribute('aria-pressed','false');
    if(first.dataset.id===button.dataset.id && first.dataset.side!==button.dataset.side) {
      for(const item of [first,button]) {
        item.disabled=true;
        item.classList.add('matched');
      }
      count++;
      sound('correct');
      status.textContent='Tuyệt vời! Đã ghép đúng '+count+'/'+words.length+' cặp.';
      if(count===words.length) solved();
    } else {
      sound('wrong');
      status.textContent='Chưa khớp, thử lại nhé! ('+count+'/'+words.length+' cặp)';
      for(const item of [first,button]) {
        item.classList.add('wrong-flash');
        setTimeout(()=>item.classList.remove('wrong-flash'),450);
      }
    }
  }
}
