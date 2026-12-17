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
    // TODO: chờ chủ dự án quyết định nối ChyBuddy -> screen-ai-roleplay, Word Flip -> minigame ghép cặp.
    { id: 'chybuddy',      name: 'ChyBuddy',      img: 'bloomville/assets/games/chybuddy.png',      layout: 'wide', status: 'soon' },
    { id: 'meteor_blast',  name: 'Meteor Blast',  img: 'bloomville/assets/games/meteor_blast.png',  layout: 'half', status: 'soon' },
    { id: 'word_flip',     name: 'Word Flip',     img: 'bloomville/assets/games/word_flip.png',     layout: 'half', status: 'soon' }
  ],

  garden: {
    plotsPerBed: 6,          // ô mỗi luống
    waterPerCell: 1,         // giọt nước / ô, phải đủ cả luống mới tưới
    beds: 10,                // TODO: mockup có 10 luống, chưa rõ mở dần hay mở sẵn
    startWater: 32,          // TODO: mockup hiện 32/130
    maxWater: 130,           // TODO
    waterRegenSeconds: 60,   // TODO: chưa có tốc độ hồi nước
    essencePerHarvest: 1,    // TODO: chưa có tinh tuý mỗi lần thu
    harvestQuestions: 1      // 1 câu hỏi / luống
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

  // TODO: thời gian chờ giữa các lần thu của từng hoa (phút) — chưa có, đặt tạm 5 theo ví dụ mockup 07.
  flowers: [
    { id: 'rose',      name: 'Rose',      waitMinutes: 5, homeValue: 160 },
    { id: 'tulip',     name: 'Tulip',     waitMinutes: 5, homeValue: 40 },
    { id: 'sunflower', name: 'Sunflower', waitMinutes: 5, homeValue: 320 },
    { id: 'lily',      name: 'Lily',      waitMinutes: 5, homeValue: 180 },
    { id: 'lavender',  name: 'Lavender',  waitMinutes: 5, homeValue: 210 },
    { id: 'daisy',     name: 'Daisy',     waitMinutes: 5, homeValue: 80 },
    { id: 'hydrangea', name: 'Hydrangea', waitMinutes: 5, homeValue: 10 },
    { id: 'hibiscus',  name: 'Hibiscus',  waitMinutes: 5, homeValue: 560 }
  ]
};
