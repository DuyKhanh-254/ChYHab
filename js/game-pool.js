'use strict';

// Keep meanings scoped to their source unit, even when spellings overlap.
// https://loigiaihay.com/tieng-anh-7-unit-1-tu-vung-a109314.html
// https://loigiaihay.com/tieng-anh-8-unit-1-tu-vung-a141875.html
// https://loigiaihay.com/tieng-anh-8-unit-2-tu-vung-a141876.html
const gameUnits = [
  [7, 1, 'amazing=tuyệt vời|cardboard=bìa cứng|creativity=óc sáng tạo|horse-riding=cưỡi ngựa|common=phổ biến|make models=làm mô hình|collecting coins=sưu tầm tiền xu|gardening=làm vườn|do yoga=tập yoga|do judo=tập judo'],
  [8, 1, 'look for=tìm kiếm|knitting kit=bộ dụng cụ đan|be keen on=rất thích|build dollhouses=làm nhà búp bê|make paper flowers=làm hoa giấy|leisure time=thời gian rảnh|hang out=đi chơi cùng bạn|go cycling=đi xe đạp|comedy=phim hài|bracelet=vòng tay'],
  [8, 2, 'cattle=gia súc|crop=vụ mùa|cultivate=trồng trọt|feed=cho ăn|harvest=thu hoạch|herd=chăn dắt|hospitable=hiếu khách|orchard=vườn cây ăn quả|paddy field=ruộng lúa|plough=cày đất|picturesque=đẹp như tranh|unload=dỡ hàng|vast=rộng lớn'],
  // Selected entries per unit. See LOCAL.md for source links.
  [7,2,'exercise=tập thể dục|lunchbox=hộp cơm trưa|suncream=kem chống nắng|quiet=yên tĩnh|outdoor activity=hoạt động ngoài trời'],
  [7,3,'community activity=hoạt động cộng đồng|pick up litter=nhặt rác|donate books=quyên góp sách|plant vegetables=trồng rau|nursing home=viện dưỡng lão'],
  [7,4,'anthem=quốc ca|character=nhân vật|compose=sáng tác|composer=nhà soạn nhạc|concert=buổi hòa nhạc'],
  [7,5,'fish sauce=nước mắm|roast chicken=gà quay|fried tofu=đậu phụ rán|shrimp=tôm|mineral water=nước khoáng'],
  [7,6,'entrance exam=kỳ thi đầu vào|equipment=thiết bị|gifted=có năng khiếu|laboratory=phòng thí nghiệm|lower secondary school=trường trung học cơ sở'],
  [7,7,'bumpy=gồ ghề|distance=khoảng cách|fine=phạt tiền|handlebars=ghi đông|lane=làn đường'],
  [7,8,'afraid=sợ hãi|get lost=bị lạc|supernatural=siêu nhiên|robot=người máy'],
  [7,9,'tulip festival=lễ hội hoa tulip|traditional costumes=trang phục truyền thống|parade=cuộc diễu hành|fireworks display=màn bắn pháo hoa|delicious=ngon miệng'],
  [7,10,'public transport=giao thông công cộng|turn off=tắt thiết bị|warm water=nước ấm|low energy light bulb=bóng đèn tiết kiệm điện'],
  [7,11,'appear=xuất hiện|autopilot=chế độ lái tự động|comfortable=thoải mái|convenient=thuận tiện|disappear=biến mất'],
  [7,12,'holiday=kỳ nghỉ|ask for directions=hỏi đường|local people=người dân địa phương|season=mùa|take a tour=đi tham quan'],
  [8,3,'forum=diễn đàn|club=câu lạc bộ|stressful=gây căng thẳng|stay calm=giữ bình tĩnh|pressure=áp lực'],
  [8,4,'communal house=nhà sinh hoạt cộng đồng|costume=trang phục|flute=sáo|gong=cồng chiêng|highland=vùng cao'],
  [8,5,'admire=ngưỡng mộ|bamboo pole=cây sào tre|carp=cá chép|ceremony=nghi lễ|contestant=thí sinh'],
  [8,6,'dogsled=xe trượt tuyết do chó kéo|greet=chào hỏi|habit=thói quen|independent=độc lập|interact=tương tác'],
  [8,7,'wild=hoang dã|risk=nguy cơ|reuse=tái sử dụng|recycle=tái chế|green product=sản phẩm xanh'],
  [8,8,'discount=khoản giảm giá|price tag=nhãn giá|shopaholic=người nghiện mua sắm|customer=khách hàng|bargain=mặc cả'],
  [8,9,'earthquake=động đất|landslide=sạt lở đất|disaster=thảm họa|destroy=phá hủy|erupt=phun trào'],
  [8,10,'account=tài khoản|carrier pigeon=chim bồ câu đưa thư|emoji=biểu tượng cảm xúc|instantly=ngay lập tức|language barrier=rào cản ngôn ngữ'],
  [8,11,'application=ứng dụng|attendance=sự có mặt|breakout room=phòng thảo luận nhóm|cheating=gian lận|complain=phàn nàn'],
  [8,12,'alien=người ngoài hành tinh|commander=người chỉ huy|creature=sinh vật|galaxy=thiên hà|gravity=trọng lực']
];
const gameLevels = ['A1','A2','B1','B2','C1','C2'];
function gameCatalog(bank) {
  const school = gameUnits.flatMap(([grade, unit, data]) => data.split('|').map((pair,i) => {
    const [word,meaning] = pair.split('=');
    return {id:'gs-'+grade+'-'+unit+'-'+i, grade, unit, word, meaning};
  }));
  const extra = [
    ['A1','friend','người bạn'], ['A1','school','trường học'], ['A1','music','âm nhạc'],
    ['A2','advice','lời khuyên'], ['A2','project','dự án'], ['A2','teamwork','làm việc nhóm']
  ].map(([level,word,meaning]) => ({level,word,meaning,id:word}));
  return [...bank, ...extra, ...school];
}
function gamePool(catalog, profile, due=[], learned=[]) {
  const review = new Set(due);
  const known = new Set([...review,...learned]);
  const rank = gameLevels.indexOf(profile?.level);
  const eligible = catalog.filter(w => {
    if (profile?.track === 'gs') {
      return Number.isInteger(profile.grade) && Number.isInteger(profile.unit) &&
        profile.unit > 0 && (w.grade === profile.grade && w.unit <= profile.unit ||
        profile.lower === true && w.grade < profile.grade);
    }
    const level = gameLevels.indexOf(w.level);
    return profile?.track === 'cefr' && level >= 0 && level <= rank && known.has(w.id);
  });
  return eligible.sort((a,b) => Number(review.has(b.id))-Number(review.has(a.id)));
}
function shuffled(items) {
  const copy = items.slice();
  for(let i=copy.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}
function buildRound(pool) {
  const words = pool.slice(0,20);
  const count = Math.round(words.length * .15);
  const modes = shuffled(words.map((_,i) => i<count ? 'en' : i<2*count ? 'vi' : 'gap'));
  return words.map((entry,i) => {
    const mode = modes[i];
    if (mode==='gap') {
      const prompt=entry.word[0]+entry.word.slice(1).replace(/[a-z]/gi,'_');
      return {entry,mode,prompt,answer:entry.word.toLowerCase(),options:[]};
    }
    const key = mode==='en' ? 'meaning' : 'word';
    const answer = entry[key];
    const alternatives = pool.map(w=>w[key]);
    const others = shuffled([...new Set(alternatives)].filter(x=>x!==answer)).slice(0,3);
    const prompt = mode==='en' ? entry.word : entry.meaning;
    return {entry,mode,prompt,answer,options:shuffled([answer,...others])};
  });
}
if (typeof module !== 'undefined') module.exports = {gamePool,gameCatalog,buildRound};
