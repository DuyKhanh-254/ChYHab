/* Bloomville — toàn bộ số liệu game. Mọi giá trị đánh dấu TODO là số tạm, chờ người thiết kế chốt. */
window.BLOOMVILLE_CONFIG = {
  // Khung thiết kế của mockup (px). Giao diện co giãn theo bề rộng điện thoại.
  designWidth: 1181,
  designHeight: 2560,

  // Sáu thẻ ở màn Trò chơi. status: 'play' = vào được, 'soon' = "Sắp ra mắt".
  games: [
    { id: 'bloomville',    name: 'Bloomville',    img: 'bloomville/assets/games/bloomville.png',    layout: 'wide', status: 'play', target: 'screen-bloomville' },
    { id: 'sandwich_rush', name: 'Sandwich Rush', img: 'bloomville/assets/games/sandwich_rush.png', layout: 'wide', status: 'soon' },
    { id: 'chyhab_dash',   name: 'ChYHab Dash',   img: 'bloomville/assets/games/chyhab_dash.png',   layout: 'wide', status: 'soon' },
    { id: 'chybuddy',      name: 'ChyBuddy',      img: 'bloomville/assets/games/chybuddy.png',      layout: 'wide', status: 'play', target: 'screen-ai-roleplay' },
    { id: 'meteor_blast',  name: 'Meteor Blast',  img: 'bloomville/assets/games/meteor_blast.png',  layout: 'half', status: 'soon' },
    { id: 'word_flip',     name: 'Word Flip',     img: 'bloomville/assets/games/word_flip.png',     layout: 'half', status: 'play', action: 'openMatchGameModal' }
  ],

  garden: {
    plotsPerBed: 6,          // ô mỗi luống
    waterPerCell: 1,         // giọt nước / ô, phải đủ cả luống mới tưới (không phụ thuộc số ô đã gieo)
    beds: 10,                // TODO: mockup có 10 luống, chưa rõ mở sẵn hay mở dần -> mở sẵn
    maxWater: 130,           // TODO
    waterRegenSeconds: 60,   // TODO: chưa có tốc độ hồi nước
    essencePerHarvest: 1,    // TODO: chưa có tinh tuý mỗi lần thu
    fastWaitSeconds: 4       // chỉ dùng khi mở với ?bvfast=1 để test thời gian chờ
  },

  // TODO: toàn bộ số liệu khởi đầu lấy từ mockup để demo, cần thay bằng số thật.
  start: {
    water: 32, coins: 79600, hearts: 10600, gems: 688,
    outfitTickets: 32, premiumTickets: 12,
    seeds:   { rose: 12, tulip: 9, sunflower: 8, lily: 10, lavender: 6, daisy: 15, hydrangea: 7, sakura: 5, marigold: 9, orchid: 4 },
    flowers: { hibiscus: 560, sunflower: 320, lavender: 210, lily: 180, rose: 160, daisy: 80, tulip: 40, hydrangea: 10 },
    essence: { rose: 6, tulip: 5, sunflower: 7, lavender: 5, daisy: 3, hydrangea: 2 }
  },

  // Bảng level hoa (mockup 23). Nguồn: bảng; level 5 ghi chú nói 2 lần nhưng bảng ghi 3 -> theo bảng (TODO xác nhận).
  levels: [
    { level: 1,  harvests: 1, waitReduce: 0,   essence: 0 },
    { level: 2,  harvests: 2, waitReduce: 0,   essence: 5 },
    { level: 3,  harvests: 2, waitReduce: 0.1, essence: 10 },
    { level: 4,  harvests: 2, waitReduce: 0.2, essence: 15 },
    { level: 5,  harvests: 3, waitReduce: 0.2, essence: 25 },
    { level: 6,  harvests: 3, waitReduce: 0.3, essence: 40 },
    { level: 7,  harvests: 3, waitReduce: 0.4, essence: 60 },
    { level: 8,  harvests: 4, waitReduce: 0.4, essence: 85 },
    { level: 9,  harvests: 4, waitReduce: 0.5, essence: 120 },
    { level: 10, harvests: 4, waitReduce: 0.6, essence: 160 }
  ],

  // waitMinutes: TODO chưa có thời gian chờ từng hoa, đặt tạm 5 phút (ví dụ mockup 07).
  // seed: màu hạt trên luống. sprite: ảnh hoa. filter: TODO chưa có ảnh riêng, tạm đổi màu từ ảnh gần nhất.
  flowers: [
    { id: 'rose',      name: 'Rose',      waitMinutes: 5, seed: '#c8a35a', sprite: 'rose' },
    { id: 'tulip',     name: 'Tulip',     waitMinutes: 5, seed: '#e8a3b8', sprite: 'tulip' },
    { id: 'sunflower', name: 'Sunflower', waitMinutes: 5, seed: '#e9c53a', sprite: 'sunflower' },
    { id: 'lily',      name: 'Lily',      waitMinutes: 5, seed: '#f4efe0', sprite: 'lily' },
    { id: 'lavender',  name: 'Lavender',  waitMinutes: 5, seed: '#8a6bc8', sprite: 'lavender' },
    { id: 'daisy',     name: 'Daisy',     waitMinutes: 5, seed: '#fff6d8', sprite: 'daisy' },
    { id: 'hydrangea', name: 'Hydrangea', waitMinutes: 5, seed: '#5a8de0', sprite: 'hydrangea' },
    { id: 'sakura',    name: 'Sakura',    waitMinutes: 5, seed: '#f2a0c4', sprite: 'hibiscus' },                                   // TODO ảnh Sakura
    { id: 'marigold',  name: 'Marigold',  waitMinutes: 5, seed: '#f0a030', sprite: 'sunflower', filter: 'hue-rotate(-14deg) saturate(1.15)' }, // TODO ảnh Marigold
    { id: 'orchid',    name: 'Orchid',    waitMinutes: 5, seed: '#c070d8', sprite: 'hydrangea', filter: 'hue-rotate(70deg)' },     // TODO ảnh Orchid
    { id: 'hibiscus',  name: 'Hibiscus',  waitMinutes: 5, seed: '#e8607a', sprite: 'hibiscus', noSeed: true }                      // TODO: mockup không có hạt Hibiscus, chỉ có trong Home
  ],

  // ===== Giai đoạn 2 =====
  // Nhiệm vụ ngày (mockup 11). kind = loại bộ đếm trong BV.track(). go = nơi nút Go dẫn tới.
  // TODO: 4 nhiệm vụ phụ thuộc hệ thống chưa có đủ thiết kế (balloon, market, bán, bạn bè) — xem mục Giai đoạn 3 / balloon.
  dailyTasks: [
    { id: 't1', kind: 'balloon',  goal: 1,  icon: 't_balloon',  title: 'Deliver 1 hot air balloon order.',    reward: { water: 10, coins: 1500 }, go: 'balloon' },
    { id: 't2', kind: 'balloon',  goal: 2,  icon: 't_balloons', title: 'Deliver 2 hot air balloon orders.',   reward: { hearts: 20, coins: 2000 }, go: 'balloon' },
    { id: 't3', kind: 'water',    goal: 30, icon: 't_can',      title: 'Water 30 flowers.',                   reward: { water: 15, hearts: 10 }, go: 'garden' },
    { id: 't4', kind: 'buy',      goal: 5,  icon: 't_market',   title: 'Buy 5 flowers at the Market.',        reward: { coins: 2000, gems: 5 }, go: 'market' },
    { id: 't5', kind: 'upgrade',  goal: 1,  icon: 't_upgrade',  title: 'Upgrade 1 flower.',                   reward: { hearts: 15, water: 10 }, go: 'upgrade' },
    { id: 't6', kind: 'list',     goal: 3,  icon: 't_sign',     title: 'List 3 flowers for sale.',            reward: { coins: 2500, outfitTickets: 1 }, go: 'market' },
    { id: 't7', kind: 'harvest',  goal: 40, icon: 't_basket',   title: 'Harvest 40 flowers.',                 reward: { water: 20, coins: 2000 }, go: 'garden' },
    { id: 't8', kind: 'helpwater',goal: 3,  icon: 't_friends',  title: 'Help friends water flowers 3 times.', reward: { hearts: 20, gems: 5 }, go: 'friends' }
  ],
  dailyFinalReward: { gems: 50, outfitTickets: 5 },

  // Điểm danh 30 ngày (mockup 12). Mỗi ngày nhận 1 phần, đủ 30 ngày nhận quà tháng.
  // TODO: chưa rõ nếu bỏ lỡ ngày thì sao -> tạm tính theo số ngày đã điểm danh trong chu kỳ, không phạt.
  checkin: {
    cycle: [
      { water: 10 }, { coins: 1000 }, { gems: 5 }, { water: 15 }, { coins: 1500 }, { gems: 8 },
      { water: 20 }, { coins: 2000 }, { gems: 10 }, { water: 25 }, { coins: 2500 }, { gems: 12 },
      { water: 30 }, { coins: 3000 }, { gems: 15 }, { water: 35 }, { coins: 3500 }, { gems: 18 },
      { water: 40 }, { coins: 4000 }, { gems: 20 }, { water: 45 }, { coins: 4500 }, { gems: 22 },
      { water: 50 }, { coins: 5000 }, { gems: 25 }, { water: 55 }, { coins: 6000 }, { gems: 30 }
    ],
    monthly: { water: 150, coins: 20000, gems: 100 }
  },

  // Đơn khinh khí cầu. TODO: mockup không có màn này; đây là bản tối thiểu để nhiệm vụ 1-2 làm được.
  balloon: { flowerCount: 5, coinsPerFlower: 160 },

  // Sự kiện (mockup 13): tạm chỉ "Coming soon".
  events: [{ id: 'christmas', name: 'Christmas Event', img: 'bloomville/assets/ui/event_christmas.jpg', status: 'soon' }]
};
