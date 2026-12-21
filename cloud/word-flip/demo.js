'use strict';
const appState={gameProfile:{track:'gs',grade:8,unit:1,lower:true},srsDue:[]};
function saveState() { /* Practice selections live only in this page. */ }
function deal() {
  document.querySelector('#another').textContent='↻ Chơi bộ từ mới';
  renderWordFlip(Practice.pool(),()=>{
    document.querySelector('#another').textContent='✓ Hoàn thành · Chơi tiếp';
  });
}
document.querySelector('#practice-set').onclick=()=>Practice.configure(deal);
document.querySelector('#practice header button').onclick=()=>document.querySelector('#practice').close();
document.querySelector('#another').onclick=deal;
Practice.refresh();
deal();
