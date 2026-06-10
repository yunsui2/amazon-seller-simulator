const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
  res.redirect('/amazon-seller.html');
});

const DB_FILE = path.join(__dirname, 'data.json');

function loadDB() {
  if (!fs.existsSync(DB_FILE)) return null;
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randomFloat(min, max, decimals = 2) { return +((Math.random() * (max - min)) + min).toFixed(decimals); }

function daysAgoDate(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

function initDB() {
  const today = daysAgoDate(0);

  const categories = ['电子产品', '办公用品', '运动户外', '家居用品', '厨房用品', '汽车用品', '宠物用品', '园艺用品'];
  const images = ['🎧', '⌚', '🔌', '💻', '🧘', '💡', '🥤', '🔗', '⚖️', '🍟', '📱', '🚗', '🏠', '🐾', '🌿', '📷', '🎮', '🖨️', '🔊', '⌨️'];

  const productNames = [
    '无线蓝牙耳机 Pro Max', '智能手表 Ultra 运动版', '手机充电器 65W 快充套装', '笔记本电脑支架 铝合金',
    '瑜伽垫 防滑加厚 10mm', 'LED台灯 护眼学习款', '不锈钢保温杯 500ml', 'USB-C 数据线 2米编织',
    '厨房电子秤 高精度', '空气炸锅 5.5L 大容量', '桌面手机支架 可调节', '车载手机磁吸支架',
    '宠物自动喂食器 WiFi版', '家用投影仪 4K高清', '机械键盘 RGB背光 青轴', '无线鼠标 静音办公',
    '便携蓝牙音箱 防水', '电动牙刷 声波美白', '运动相机 4K防水', '无人机 航拍折叠版',
    '智能门锁 指纹密码', '电动螺丝刀 充电式', '折叠露营椅 便携', '陶瓷刀套装 6件套',
    '汽车遮阳帘 自动伸缩', '记忆棉枕头 护颈', '净水器滤芯 通用型', '电热毯 双人双控',
    '登山背包 50L防水', '加湿器 静音大容量'
  ];

  const products = [];
  for (let i = 0; i < 30; i++) {
    const price = randomFloat(7.99, 199.99);
    const cost = +(price * randomFloat(0.15, 0.55)).toFixed(2);
    const fbaStock = randomInt(0, 950);
    const asin = 'B' + String(Math.random()).slice(2, 11).toUpperCase();
    const buyBoxPrice = +(price * randomFloat(0.92, 1.08)).toFixed(2);
    const lowestPrice = +(price * randomFloat(0.82, 1.02)).toFixed(2);
    const ageDays = randomInt(1, 365);
    products.push({
      id: i + 1,
      sku: 'SKU-' + String(i + 1).padStart(3, '0'),
      name: i < productNames.length ? productNames[i] : ('商品 ' + (i + 1)),
      asin,
      price,
      cost,
      fba_stock: fbaStock,
      reserved_stock: Math.floor(fbaStock * randomFloat(0.02, 0.12)),
      inbound_qty: randomInt(0, 200),
      available_qty: Math.max(0, fbaStock - Math.floor(fbaStock * randomFloat(0.02, 0.10))),
      category: categories[i % categories.length],
      sales_rank: randomInt(800, 50000),
      status: i < 28 ? 'active' : 'inactive',
      image: images[i % images.length],
      buy_box_pct: randomInt(55, 100),
      competitor_count: randomInt(2, 35),
      lowest_price: Math.min(lowestPrice, price),
      buy_box_price: buyBoxPrice,
      age_days: ageDays,
      fulfillment: i % 4 === 0 ? 'FBM' : 'FBA'
    });
  }

  // 扩展 products 的 Listing 相关字段
  const brands = ['SoundMax', 'TechPro', 'HomeEase', 'FitGear', 'SmartCook', 'AutoPlus', 'PetJoy', 'GreenGrow'];
  const manufacturers = ['SoundMax Electronics Co., Ltd.', 'TechPro Manufacturing Inc.', 'HomeEase Home Products', 'FitGear Sports Equipment', 'SmartCook Kitchenware', 'AutoPlus Automotive', 'PetJoy Pet Supplies', 'GreenGrow Garden Tools'];
  const conditions = ['New', 'New', 'New', 'New', 'New', 'New', 'UsedLikeNew'];

  products.forEach((p, i) => {
    const bi = i % brands.length;
    p.brand = brands[bi];
    p.manufacturer = manufacturers[bi];
    p.condition = conditions[i % conditions.length];
    p.title = p.name; // 详细标题
    p.bullet_points = [
      `【${i % 2 === 0 ? '高品质' : '专业级'}】采用优质材料制造，经久耐用，性能卓越`,
      `【${i % 2 === 0 ? '智能设计' : '人性化设计'}】人体工学设计，操作简单，使用便捷`,
      `【多功能】满足${['日常使用', '办公需求', '运动场景', '家庭用途', '户外探险'][i % 5]}等多种场景需求`,
      `【售后保障】30天无理由退换，${i % 2 === 0 ? '1年质保' : '终身技术支持'}`,
      `【包装内容】${p.name} ×1，${['说明书', 'USB充电线', '收纳袋', '安装工具', '备用配件'][i % 5]} ×1`
    ];
    p.description = `${p.name} 是${brands[bi]}品牌的旗舰产品，专为追求品质的消费者打造。本产品融合了最新的技术和精湛的工艺，为您带来卓越的使用体验。\n\n主要特点：\n• 优质材料：选用${['航空级铝合金', '食品级不锈钢', '环保ABS塑料', '高密度记忆棉', '天然竹材'][i % 5]}，确保产品安全可靠\n• 精湛工艺：经过${['严格的质量检测', '多道工序打磨', '精密数控加工', '手工精细调试'][i % 4]}，品质值得信赖\n• 多功能应用：适用于${['家庭', '办公室', '户外', '旅行', '商务'][i % 5]}等多个场景\n\n无论您是${['新手用户', '专业玩家', '家庭主妇', '商务人士', '运动爱好者'][i % 5]}，${p.name} 都将是您的理想之选。`;
    p.search_terms = `${p.category} ${p.brand} ${['高品质', '耐用', '便携', '智能', '多功能'][i % 5]} ${['送礼', '自用', '办公', '户外', '家用'][i % 5]}`;
    p.backend_keywords = `${p.brand} accessories replacement parts upgrade version ${i % 2 === 0 ? '2024' : '2025'} model`;

    // 图片
    p.main_image = p.image;
    const galleryCount = randomInt(2, 7);
    p.gallery_images = [];
    for (let g = 0; g < galleryCount; g++) {
      p.gallery_images.push(['📷', '🖼️', '🎯', '✨', '📐', '🔍', '📸'][g % 7]);
    }
    p.image_status = galleryCount >= 5 ? 'Complete' : galleryCount >= 3 ? 'Partial' : 'Insufficient';

    // Listing 质量评分
    let qScore = 0;
    const tLen = p.title.length;
    if (tLen >= 150) qScore += 25;
    else if (tLen >= 80) qScore += 15;
    else qScore += 5;

    const bpCount = p.bullet_points.length;
    if (bpCount >= 5) qScore += 20;
    else if (bpCount >= 3) qScore += 12;
    else qScore += 5;

    const imgCount = p.gallery_images.length + 1; // +主图
    if (imgCount >= 7) qScore += 20;
    else if (imgCount >= 5) qScore += 14;
    else if (imgCount >= 3) qScore += 8;
    else qScore += 3;

    const descLen = p.description.length;
    if (descLen >= 300) qScore += 20;
    else if (descLen >= 150) qScore += 12;
    else qScore += 5;

    if (p.search_terms.split(' ').length >= 3) qScore += 15;
    else qScore += 5;

    p.quality_score = Math.min(100, qScore);
    p.quality_breakdown = {
      titleScore: tLen >= 150 ? 25 : tLen >= 80 ? 15 : 5,
      bulletScore: bpCount >= 5 ? 20 : bpCount >= 3 ? 12 : 5,
      imageScore: imgCount >= 7 ? 20 : imgCount >= 5 ? 14 : imgCount >= 3 ? 8 : 3,
      descScore: descLen >= 300 ? 20 : descLen >= 150 ? 12 : 5,
      keywordScore: p.search_terms.split(' ').length >= 3 ? 15 : 5
    };
    let ql = 'Poor';
    if (p.quality_score >= 80) ql = 'Excellent';
    else if (p.quality_score >= 60) ql = 'Good';
    else if (p.quality_score >= 40) ql = 'Needs Improvement';
    p.quality_level = ql;

    // 审核状态
    const rss = ['Approved', 'Approved', 'Approved', 'Approved', 'Approved', 'Pending Review', 'Rejected'];
    p.review_status = p.status === 'active' ? rss[i % rss.length] : 'Suppressed';
    p.last_modified = daysAgoDate(randomInt(1, 60));
  });

  // Suppressed Listings
  const suppressedListings = products.filter(p => p.review_status === 'Rejected' || p.review_status === 'Suppressed' || p.status === 'inactive').map(p => {
    const issues = [];
    if (p.gallery_images.length < 3) issues.push({ type: 'Missing Images', severity: 'Critical', detail: `仅 ${p.gallery_images.length + 1} 张图片，需至少 5 张` });
    if (p.title.length < 80) issues.push({ type: 'Title Too Short', severity: 'Warning', detail: `标题 ${p.title.length} 字符，建议 150+ 字符` });
    if (p.quality_score < 40) issues.push({ type: 'Low Quality Score', severity: 'Critical', detail: `质量分 ${p.quality_score}，需优化 Listing` });
    if (issues.length === 0) issues.push({ type: 'Policy Violation', severity: 'Warning', detail: 'Listing 内容需合规审核' });
    return { asin: p.asin, sku: p.sku, name: p.name, issues, reviewStatus: p.review_status, lastModified: p.last_modified };
  });

  // Listing 变更历史
  const listingHistory = [];
  const hsActions = ['Updated Title', 'Updated Bullet Points', 'Updated Description', 'Updated Images', 'Updated Keywords', 'Updated Price', 'Updated Fulfillment', 'Submitted for Review', 'Review Approved', 'Review Rejected'];
  const hsUsers = ['卖家 (yunsui2)', '卖家 (yunsui2)', '卖家 (yunsui2)', 'Amazon Review Team', 'Amazon Review Team'];
  for (let h = 0; h < 40; h++) {
    const prod = products[randomInt(0, 29)];
    const ai = randomInt(0, hsActions.length - 1);
    listingHistory.push({
      id: h + 1,
      asin: prod.asin,
      sku: prod.sku,
      productName: prod.name,
      action: hsActions[ai],
      detail: `${['修改前: 旧版本', '修改后: 新版本', '审核中', '审核通过', '审核拒绝 - 需修改'][ai % 5]}`,
      user: hsUsers[randomInt(0, hsUsers.length - 1)],
      date: daysAgoDate(randomInt(1, 90)),
      status: ai >= 7 ? (ai === 7 ? 'Pending' : ai === 8 ? 'Approved' : 'Rejected') : 'Completed'
    });
  }
  listingHistory.sort((a, b) => b.date.localeCompare(a.date));

  // 订单
  const statuses = ['pending', 'pending', 'shipped', 'shipped', 'shipped', 'delivered', 'delivered', 'delivered', 'cancelled', 'returned'];
  const buyers = ['John Smith', 'Maria Garcia', 'James Wilson', 'Sarah Lee', 'David Chen', 'Emma Brown', 'Mike Johnson', 'Lisa Zhang', 'Tom Davis', 'Anna White', 'Robert Kim', 'Sophia Wang', 'Daniel Park', 'Olivia Liu', 'Ethan Brown'];
  const cities = ['New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ', 'Seattle, WA', 'Miami, FL', 'Austin, TX', 'Portland, OR', 'Denver, CO'];

  const orders = [];
  for (let i = 0; i < 80; i++) {
    const prod = products[i % products.length];
    const qty = 1 + Math.floor(Math.random() * 3);
    const total = +(prod.price * qty).toFixed(2);
    const orderId = '114-' + String(Math.floor(Math.random() * 9000000 + 1000000)) + '-' + String(Math.floor(Math.random() * 9000000 + 1000000));
    const daysAgo = Math.floor(Math.random() * 45);
    const orderDate = daysAgoDate(daysAgo);
    const shipDate = daysAgoDate(Math.max(0, daysAgo - randomInt(1, 3)));
    const deliveryDate = daysAgoDate(Math.max(0, daysAgo - randomInt(3, 7)));
    orders.push({
      id: i + 1,
      order_id: orderId,
      product_name: prod.name,
      sku: prod.sku,
      asin: prod.asin,
      quantity: qty,
      price: prod.price,
      shipping: +(total * 0.08).toFixed(2),
      total,
      status: statuses[i % statuses.length],
      buyer_name: buyers[i % buyers.length],
      buyer_email: `buyer${i}@email.com`,
      ship_to: cities[i % cities.length],
      order_date: orderDate,
      ship_date: shipDate,
      delivery_date: deliveryDate,
      fulfillment: prod.fulfillment,
      tracking: 'TBA' + String(Math.floor(Math.random() * 900000000 + 100000000)),
      carrier: ['UPS', 'FedEx', 'USPS', 'Amazon Logistics'][i % 4]
    });
  }

  // 退货
  const returnReasons = ['商品与描述不符', '质量问题', '收到错误商品', '不想要了', '包装破损', '尺寸不合适', '功能故障'];
  const returnStatuses = ['pending', 'approved', 'received', 'refunded', 'rejected'];
  const returns = [];
  for (let i = 0; i < 15; i++) {
    const order = orders[i * 3 % orders.length];
    returns.push({
      id: i + 1,
      order_id: order.order_id,
      product_name: order.product_name,
      sku: order.sku,
      buyer_name: order.buyer_name,
      return_date: daysAgoDate(randomInt(0, 30)),
      reason: returnReasons[i % returnReasons.length],
      status: returnStatuses[i % returnStatuses.length],
      refund_amount: +(order.total * randomFloat(0.5, 1)).toFixed(2),
      rma: 'RMA-' + String(Math.floor(Math.random() * 900000 + 100000))
    });
  }

  // FBA 入库货件
  const inboundShipments = [];
  const shipmentStatuses = ['working', 'shipped', 'in_transit', 'delivered', 'checked_in', 'receiving', 'closed'];
  for (let i = 0; i < 8; i++) {
    const prod = products[i * 2 % products.length];
    const qty = randomInt(50, 500);
    const received = ['checked_in', 'receiving', 'closed'].includes(shipmentStatuses[i % shipmentStatuses.length]) ? qty - randomInt(0, 20) : 0;
    inboundShipments.push({
      id: i + 1,
      shipment_id: 'FBA' + String(Math.floor(Math.random() * 9000000 + 1000000)),
      destination: ['ONT8', 'LGB8', 'CLT2', 'FTW1', 'MDW2'][i % 5],
      status: shipmentStatuses[i % shipmentStatuses.length],
      sku: prod.sku,
      product_name: prod.name,
      quantity: qty,
      received: received,
      created_date: daysAgoDate(randomInt(5, 40)),
      shipped_date: daysAgoDate(randomInt(0, 20)),
      estimated_arrival: daysAgoDate(randomInt(-5, 10))
    });
  }

  // 广告活动(升级版)
  const campaigns = [
    { id: 1, campaignId: 'SP-A001', name: 'SP-蓝牙耳机-自动投放', type: 'Sponsored Products', budget: 30.00, spend: 22.80, sales: 345.60, orders: 18, impressions: 18450, clicks: 312, status: 'running', targeting: '自动', start_date: '2026-04-17', end_date: '', relatedAsin: products[0].asin },
    { id: 2, campaignId: 'SP-A002', name: 'SP-智能手表-手动关键词', type: 'Sponsored Products', budget: 50.00, spend: 38.40, sales: 620.30, orders: 24, impressions: 28500, clicks: 456, status: 'running', targeting: '手动', start_date: '2026-04-15', end_date: '', relatedAsin: products[1].asin },
    { id: 3, campaignId: 'SB-A003', name: 'SB-品牌推广-头条', type: 'Sponsored Brands', budget: 100.00, spend: 72.50, sales: 980.00, orders: 35, impressions: 42500, clicks: 620, status: 'running', targeting: '自动', start_date: '2026-04-10', end_date: '', relatedAsin: products[0].asin },
    { id: 4, campaignId: 'SP-A004', name: 'SP-充电器套装-自动', type: 'Sponsored Products', budget: 20.00, spend: 19.20, sales: 132.50, orders: 8, impressions: 10200, clicks: 178, status: 'paused', targeting: '自动', start_date: '2026-04-20', end_date: '', relatedAsin: products[2].asin },
    { id: 5, campaignId: 'SD-A005', name: 'SD-展示广告-竞品定向', type: 'Sponsored Display', budget: 40.00, spend: 29.30, sales: 440.20, orders: 15, impressions: 22300, clicks: 345, status: 'running', targeting: '竞品定向', start_date: '2026-04-12', end_date: '', relatedAsin: products[5].asin },
    { id: 6, campaignId: 'SP-A006', name: 'SP-瑜伽垫-手动关键词', type: 'Sponsored Products', budget: 15.00, spend: 14.80, sales: 98.50, orders: 5, impressions: 7500, clicks: 98, status: 'paused', targeting: '手动', start_date: '2026-05-01', end_date: '2026-05-20', relatedAsin: products[4].asin },
  ];

  // 广告关键词表现
  const campaignKeywords = [];
  const adKeywords = ['bluetooth earbuds','wireless earbuds','gaming headset','usb c charger','iphone charger','standing desk','office chair','yoga mat','water bottle','led desk lamp','laptop stand','mechanical keyboard','wireless mouse','bluetooth speaker','phone case','portable charger','webcam','ring light','ergonomic mouse','monitor stand'];
  campaigns.forEach(camp => {
    const numKw = 3 + Math.floor(Math.random() * 6); // 3-8 keywords per campaign
    const shuffled = [...adKeywords].sort(() => Math.random() - 0.5).slice(0, numKw);
    shuffled.forEach(kw => {
      const bid = +randomFloat(0.15, 2.50).toFixed(2);
      const imp = randomInt(200, 12000);
      const clk = Math.floor(imp * randomFloat(0.01, 0.15));
      const ord = Math.floor(clk * randomFloat(0.02, 0.25));
      const sl = +(ord * randomFloat(15, 65)).toFixed(2);
      campaignKeywords.push({
        id: campaignKeywords.length + 1,
        campaignId: camp.campaignId,
        campaignName: camp.name,
        keyword: kw,
        bid,
        impressions: imp,
        clicks: clk,
        orders: ord,
        sales: sl,
        spend: +(bid * clk).toFixed(2)
      });
    });
  });

  // 搜索词报告
  const searchTerms = [];
  const buyerTerms = [
    'bluetooth earbuds wireless','earbuds for running','noise cancelling earbuds','best wireless earbuds 2026','earbuds with mic',
    'gaming headphones pc','headset with microphone','wired gaming headset','wireless gaming headphones','ps5 headset',
    'usb c fast charger','iphone 15 charger','65w charger block','samsung charger type c','car charger fast',
    'standing desk adjustable','electric standing desk','home office desk','desk with drawer','small standing desk',
    'ergonomic office chair','mesh office chair','office chair lumbar support','big and tall office chair','leather office chair',
    'yoga mat thick','non slip yoga mat','exercise mat','pilates mat','travel yoga mat',
    'insulated water bottle','stainless steel water bottle','water bottle 32oz','water bottle with straw','gym water bottle',
    'led desk lamp with usb','architect desk lamp','clip on desk lamp','dimmable desk lamp','study lamp for desk',
    'laptop stand adjustable','aluminum laptop stand','portable laptop stand','laptop cooling stand','ergonomic laptop riser',
    'mechanical keyboard wireless','gaming mechanical keyboard','rgb mechanical keyboard','red switch keyboard','brown switch keyboard',
    'wireless mouse silent','bluetooth mouse rechargeable','ergonomic wireless mouse','gaming mouse wireless','vertical mouse wireless',
    'portable bluetooth speaker','shower bluetooth speaker','outdoor bluetooth speaker','waterproof bluetooth speaker','bike bluetooth speaker'
  ];
  for (let i = 0; i < buyerTerms.length; i++) {
    const kw = adKeywords[i % adKeywords.length];
    const imp = randomInt(300, 15000);
    const clk = Math.floor(imp * randomFloat(0.005, 0.12));
    const ord = Math.floor(clk * randomFloat(0.01, 0.22));
    const sl = +(ord * randomFloat(18, 70)).toFixed(2);
    const sp = +(clk * randomFloat(0.20, 1.80)).toFixed(2);
    searchTerms.push({
      id: i + 1,
      searchTerm: buyerTerms[i],
      keyword: kw,
      impressions: imp,
      clicks: clk,
      orders: ord,
      sales: sl,
      spend: sp
    });
  }

  // 账户状况
  const accountHealth = {
    rating: 842,
    rating_color: 'green',
    last_updated: today,
    metrics: [
      { name: '订单缺陷率 (ODR)', key: 'odr', current: 0.38, target: 1.0, unit: '%', status: 'good', trend: 'down', description: '包含负面反馈、A-to-Z 索赔和拒付的订单百分比' },
      { name: '迟发率', key: 'late_shipment', current: 2.15, target: 4.0, unit: '%', status: 'good', trend: 'stable', description: '在预期发货日期之后才确认发货的订单百分比' },
      { name: '配送前取消率', key: 'pre_cancel', current: 0.92, target: 2.5, unit: '%', status: 'good', trend: 'down', description: '卖家在发货前取消的订单百分比' },
      { name: '有效追踪率', key: 'valid_tracking', current: 97.8, target: 95.0, unit: '%', status: 'good', trend: 'up', description: '具有有效追踪号的货件百分比' },
      { name: '准时送达率', key: 'on_time_delivery', current: 94.3, target: 90.0, unit: '%', status: 'good', trend: 'up', description: '在预计送达日期前送达的货件百分比' },
    ],
    policy_compliance: [
      { policy: '知识产权投诉', status: 'good', count: 0, description: '过去 180 天内收到的知识产权投诉数量' },
      { policy: '商品真实性投诉', status: 'good', count: 0, description: '过去 180 天内收到的商品真实性投诉' },
      { policy: '商品状况投诉', status: 'warning', count: 2, description: '过去 180 天内收到的商品状况投诉' },
    ]
  };

  // 付款记录
  const payments = [];
  for (let i = 0; i < 40; i++) {
    const type = ['order', 'order', 'order', 'order', 'refund', 'ad_fee', 'fba_fee', 'subscription'][i % 8];
    const amount = type === 'order' ? randomFloat(15, 200) :
                   type === 'refund' ? -randomFloat(10, 120) :
                   type === 'ad_fee' ? -randomFloat(5, 80) :
                   type === 'fba_fee' ? -randomFloat(3, 25) : -39.99;
    payments.push({
      id: i + 1,
      date: daysAgoDate(randomInt(0, 60)),
      type,
      description: type === 'order' ? '订单付款' :
                   type === 'refund' ? '买家退款' :
                   type === 'ad_fee' ? '广告费用扣除' :
                   type === 'fba_fee' ? 'FBA 配送费' : '专业销售账户月费',
      amount: +amount.toFixed(2),
      balance: 0,
      order_ref: type === 'order' || type === 'refund' ? '114-' + String(Math.floor(Math.random() * 9000000 + 1000000)) : ''
    });
  }
  payments.sort((a, b) => b.date.localeCompare(a.date));
  let runningBalance = randomFloat(5000, 15000);
  payments.forEach(p => {
    runningBalance += p.amount;
    p.balance = +runningBalance.toFixed(2);
  });

  // 绩效数据（60 天）
  const performance = [];
  for (let i = 59; i >= 0; i--) {
    const dateStr = daysAgoDate(i);
    const ordersN = 3 + Math.floor(Math.random() * 15);
    const sales = +(ordersN * randomFloat(18, 65)).toFixed(2);
    const sessions = 40 + Math.floor(Math.random() * 250);
    const pageViews = sessions * (1 + Math.round(Math.random() * 3));
    const conversionRate = +((ordersN / sessions) * 100).toFixed(2);
    const buyBox = +(82 + Math.random() * 18).toFixed(1);
    performance.push({
      id: i + 1, date: dateStr, orders: ordersN, sales,
      sessions, page_views: pageViews, conversion_rate: conversionRate,
      buy_box_pct: buyBox
    });
  }

  // A+ 商品描述
  const aplusContent = [
    { id: 1, asin: products[0].asin, product_name: products[0].name, template: '标准模板 A', status: 'published', last_modified: daysAgoDate(10), language: '中文', modules: 5 },
    { id: 2, asin: products[1].asin, product_name: products[1].name, template: '标准模板 B', status: 'published', last_modified: daysAgoDate(15), language: '中文', modules: 7 },
    { id: 3, asin: products[4].asin, product_name: products[4].name, template: '标准模板 A', status: 'draft', last_modified: daysAgoDate(3), language: '中文', modules: 3 },
    { id: 4, asin: products[6].asin, product_name: products[6].name, template: '品牌故事模板', status: 'published', last_modified: daysAgoDate(20), language: '中文', modules: 8 },
    { id: 5, asin: products[9].asin, product_name: products[9].name, template: '标准模板 C', status: 'rejected', last_modified: daysAgoDate(5), language: '中文', modules: 4 },
  ];

  // Vine 计划
  const vineEnrollments = [
    { id: 1, asin: products[0].asin, product_name: products[0].name, enrolled_date: daysAgoDate(30), units_enrolled: 30, units_reviewed: 22, status: 'active' },
    { id: 2, asin: products[2].asin, product_name: products[2].name, enrolled_date: daysAgoDate(25), units_enrolled: 20, units_reviewed: 12, status: 'active' },
    { id: 3, asin: products[5].asin, product_name: products[5].name, enrolled_date: daysAgoDate(60), units_enrolled: 30, units_reviewed: 30, status: 'completed' },
    { id: 4, asin: products[7].asin, product_name: products[7].name, enrolled_date: daysAgoDate(10), units_enrolled: 10, units_reviewed: 3, status: 'active' },
  ];

  // 秒杀
  const lightningDeals = [
    { id: 1, deal_id: 'LD-' + String(Math.floor(Math.random() * 900000 + 100000)), product_name: products[2].name, sku: products[2].sku, asin: products[2].asin, original_price: products[2].price, deal_price: +(products[2].price * 0.75).toFixed(2), start_date: daysAgoDate(-3), end_date: daysAgoDate(-3), status: 'upcoming', units_allocated: 100 },
    { id: 2, deal_id: 'LD-' + String(Math.floor(Math.random() * 900000 + 100000)), product_name: products[5].name, sku: products[5].sku, asin: products[5].asin, original_price: products[5].price, deal_price: +(products[5].price * 0.80).toFixed(2), start_date: daysAgoDate(5), end_date: daysAgoDate(5), status: 'finished', units_allocated: 80, units_sold: 67 },
    { id: 3, deal_id: 'LD-' + String(Math.floor(Math.random() * 900000 + 100000)), product_name: products[8].name, sku: products[8].sku, asin: products[8].asin, original_price: products[8].price, deal_price: +(products[8].price * 0.70).toFixed(2), start_date: daysAgoDate(-7), end_date: daysAgoDate(-7), status: 'upcoming', units_allocated: 50 },
  ];

  // 优惠券
  const coupons = [
    { id: 1, coupon_id: 'CPN-' + String(Math.floor(Math.random() * 90000 + 10000)), name: '蓝牙耳机 15% 折扣', product_name: products[0].name, asin: products[0].asin, discount_type: 'percentage', discount_value: 15, budget: 500, spent: 234.50, redemptions: 47, start_date: daysAgoDate(15), end_date: daysAgoDate(-15), status: 'active' },
    { id: 2, coupon_id: 'CPN-' + String(Math.floor(Math.random() * 90000 + 10000)), name: '充电器 $3 直降', product_name: products[2].name, asin: products[2].asin, discount_type: 'fixed', discount_value: 3, budget: 300, spent: 156.00, redemptions: 52, start_date: daysAgoDate(10), end_date: daysAgoDate(-20), status: 'active' },
    { id: 3, coupon_id: 'CPN-' + String(Math.floor(Math.random() * 90000 + 10000)), name: '瑜伽垫 20% 折扣', product_name: products[4].name, asin: products[4].asin, discount_type: 'percentage', discount_value: 20, budget: 200, spent: 200, redemptions: 40, start_date: daysAgoDate(30), end_date: daysAgoDate(1), status: 'expired' },
    { id: 4, coupon_id: 'CPN-' + String(Math.floor(Math.random() * 90000 + 10000)), name: '保温杯 $2 直降', product_name: products[6].name, asin: products[6].asin, discount_type: 'fixed', discount_value: 2, budget: 150, spent: 45.00, redemptions: 22, start_date: daysAgoDate(-5), end_date: daysAgoDate(-25), status: 'scheduled' },
  ];

  // 管理促销
  const promotions = [
    { id: 1, name: '耳机+充电器 捆绑促销', type: '捆绑销售', product_names: [products[0].name, products[2].name], discount: '买2件减15%', start_date: daysAgoDate(10), end_date: daysAgoDate(-20), status: 'active', redemption_count: 34 },
    { id: 2, name: '夏季运动大促', type: '满减', product_names: [products[4].name, products[26].name, products[27].name], discount: '满 $50 减 $10', start_date: daysAgoDate(5), end_date: daysAgoDate(-25), status: 'active', redemption_count: 89 },
    { id: 3, name: '新品首发特惠', type: '买一赠一', product_names: [products[11].name], discount: '买一赠一(同款)', start_date: daysAgoDate(20), end_date: daysAgoDate(5), status: 'ended', redemption_count: 156 },
  ];

  // 配送模板
  const shippingTemplates = [
    { id: 1, name: '标准配送模板', regions: ['美国本土 48 州', '阿拉斯加/夏威夷'], standard_days: '5-8 工作日', expedited_days: '2-3 工作日', standard_rate: 4.99, expedited_rate: 12.99, assigned_skus: 18, is_default: true },
    { id: 2, name: '大件商品模板', regions: ['美国本土 48 州'], standard_days: '7-12 工作日', expedited_days: '3-5 工作日', standard_rate: 9.99, expedited_rate: 24.99, assigned_skus: 5, is_default: false },
    { id: 3, name: '免费配送模板', regions: ['美国本土 48 州'], standard_days: '6-10 工作日', expedited_days: '2-4 工作日', standard_rate: 0, expedited_rate: 8.99, assigned_skus: 7, is_default: false },
  ];

  // 绩效通知
  const performanceNotifications = [
    { id: 1, type: 'warning', title: '商品状况投诉', body: 'ASIN ' + products[3].asin + ' 收到买家商品状况投诉，请在 7 天内回复。', date: daysAgoDate(2), is_read: false, severity: 'high' },
    { id: 2, type: 'info', title: '账户审核完成', body: '您的账户信息审核已通过，所有功能已恢复。', date: daysAgoDate(5), is_read: true, severity: 'low' },
    { id: 3, type: 'alert', title: '迟发率警告', body: '您的迟发率 (3.8%) 接近 4% 的阈值，请确保及时确认发货。', date: daysAgoDate(7), is_read: false, severity: 'medium' },
    { id: 4, type: 'info', title: '新功能推荐', body: 'Vine 计划现已支持更多商品类别，推荐您为新品注册 Vine 以获取早期评论。', date: daysAgoDate(10), is_read: true, severity: 'low' },
    { id: 5, type: 'warning', title: '知识产权投诉', body: '您有一个新的知识产权侵权投诉需要处理，请在 72 小时内提交申诉。', date: daysAgoDate(1), is_read: false, severity: 'high' },
    { id: 6, type: 'info', title: 'FBA 库存限制更新', body: '您的 FBA 仓储限额已更新，当前使用率 68%，可放心发货。', date: daysAgoDate(3), is_read: false, severity: 'low' },
    { id: 7, type: 'alert', title: '账户临时冻结通知', body: '由于付款方式验证问题，您的账户权限暂时受限，请更新信用卡信息。', date: daysAgoDate(4), is_read: false, severity: 'high' },
    { id: 8, type: 'info', title: '卖家大学推荐课程', body: '基于您的销售记录，推荐学习"提高 Buy Box 占有率"课程。', date: daysAgoDate(14), is_read: true, severity: 'low' },
  ];

  // 业务报告 - 每个商品30天数据
  const businessReports = [];
  for (let i = 0; i < 30; i++) {
    const prod = products[i];
    const sessions = randomInt(180, 9500);
    const pageViews = Math.floor(sessions * randomFloat(1.2, 4.5));
    const ordersN = randomInt(15, 280);
    const salesAmt = +(ordersN * prod.price * randomFloat(1.0, 1.3)).toFixed(2);
    businessReports.push({
      id: i + 1,
      asin: prod.asin,
      sku: prod.sku,
      product_name: prod.name,
      sessions,
      pageViews,
      orders: ordersN,
      sales: salesAmt,
      buyBoxPct: +randomFloat(62, 99).toFixed(1),
      reviewCount: randomInt(3, 520),
      rating: +randomFloat(3.5, 5.0, 1).toFixed(1)
    });
  }

  // 关键词报告 - 50+ 真实亚马逊搜索关键词
  const amazonKeywords = [
    'bluetooth earbuds','wireless earbuds','gaming headset','usb c charger','iphone charger',
    'standing desk','office chair','yoga mat','water bottle','led desk lamp',
    'laptop stand','mechanical keyboard','wireless mouse','bluetooth speaker','electric toothbrush',
    'phone case iphone','screen protector','car phone mount','portable charger','hdmi cable',
    'webcam hd','ring light','microphone usb','desk organizer','monitor stand',
    'cable management','ergonomic mouse','laptop sleeve','backpack travel','fitness tracker',
    'smart watch band','airpods case','charging station','power strip','surge protector',
    'wifi extender','usb hub','sd card','flash drive','external hard drive',
    'mouse pad','wrist rest','foot rest','seat cushion','posture corrector',
    'resistance bands','dumbbell set','jump rope','foam roller','massage gun',
    'essential oil diffuser','humidifier bedroom','air purifier','vacuum cleaner','robot vacuum'
  ];

  const keywordReports = [];
  for (let i = 0; i < amazonKeywords.length; i++) {
    const prod = products[i % products.length];
    const searchVolume = randomInt(1200, 85000);
    const currentRank = randomInt(1, 80);
    const targetRank = randomInt(1, 20);
    const rankChange = randomInt(-15, 15);
    const impressions = Math.floor(searchVolume * randomFloat(0.3, 1.8));
    const clicks = Math.floor(impressions * randomFloat(0.02, 0.25));
    const ordersN = Math.floor(clicks * randomFloat(0.03, 0.30));
    keywordReports.push({
      id: i + 1,
      keyword: amazonKeywords[i],
      searchVolume,
      currentRank,
      targetRank: Math.min(targetRank, currentRank - 1 > 0 ? currentRank - 1 : 1),
      rankChange,
      impressions,
      clicks,
      orders: ordersN,
      sales: +(ordersN * prod.price * randomFloat(1.0, 1.2)).toFixed(2),
      relatedAsin: prod.asin
    });
  }

  // 库存预测 - 每个商品30条数据
  const inventoryPlanning = [];
  for (let i = 0; i < 30; i++) {
    const prod = products[i];
    const dailySales = +randomFloat(1.2, 28.5).toFixed(1);
    const weeklySales = +(dailySales * 7 * randomFloat(0.85, 1.15)).toFixed(1);
    const monthlySales = +(dailySales * 30 * randomFloat(0.75, 1.25)).toFixed(1);
    const availableStock = randomInt(5, 650);
    const inboundStock = randomInt(0, 300);
    const reservedStock = Math.floor(availableStock * randomFloat(0.02, 0.10));
    const leadTimeDays = [14, 21, 28, 30, 35, 42, 45][i % 7];
    const safetyDays = [3, 5, 7, 10][i % 4];
    inventoryPlanning.push({
      id: i + 1,
      asin: prod.asin,
      sku: prod.sku,
      product_name: prod.name,
      availableStock,
      inboundStock,
      reservedStock,
      dailySales,
      weeklySales,
      monthlySales,
      leadTimeDays,
      safetyDays
    });
  }

  // 产品利润
  const productProfitability = [];
  for (let i = 0; i < 30; i++) {
    const prod = products[i];
    const sellingPrice = prod.price;
    const productCost = +(sellingPrice * randomFloat(0.15, 0.40)).toFixed(2);
    const fbaFee = +(sellingPrice * randomFloat(0.06, 0.15)).toFixed(2);
    const storageFee = +(sellingPrice * randomFloat(0.005, 0.03)).toFixed(2);
    const unitsSold = randomInt(8, 320);
    const salesRevenue = +(sellingPrice * unitsSold).toFixed(2);
    const advertisingSpend = +(salesRevenue * randomFloat(0.05, 0.25)).toFixed(2);
    const refundAmount = +(salesRevenue * randomFloat(0.01, 0.08)).toFixed(2);
    productProfitability.push({
      id: i + 1,
      asin: prod.asin,
      sku: prod.sku,
      product_name: prod.name,
      sellingPrice,
      productCost: productCost * unitsSold, // total cost
      fbaFee: +(fbaFee * unitsSold).toFixed(2),
      storageFee: +(storageFee * unitsSold).toFixed(2),
      refundAmount: +refundAmount.toFixed(2),
      advertisingSpend: +advertisingSpend.toFixed(2),
      salesRevenue,
      unitsSold
    });
  }

  // 利润趋势(90天)
  const profitTrends = [];
  for (let d = 89; d >= 0; d--) {
    const date = daysAgoDate(d);
    let revenue = 0, costs = 0;
    productProfitability.forEach(p => {
      const factor = randomFloat(0.85, 1.15);
      revenue += p.salesRevenue / 30 * factor;
      const dailyCost = (p.productCost + p.fbaFee + p.storageFee + p.advertisingSpend + p.refundAmount) / 30 * factor;
      costs += dailyCost;
    });
    profitTrends.push({
      date,
      revenue: +revenue.toFixed(2),
      costs: +costs.toFixed(2),
      netProfit: +(revenue - costs).toFixed(2),
      margin: revenue > 0 ? +(((revenue - costs) / revenue) * 100).toFixed(1) : 0
    });
  }

  // 运营训练任务
  const operationTasks = [
    // -- Keyword Ranking Drop --
    { taskId: 'T001', taskType: 'Keyword Ranking Drop', difficulty: 'Beginner', title: '核心关键词排名突然下滑', description: '你的核心关键词 "wireless earbuds" 排名从 #7 下降到 #19。过去一周：曝光量下降 42%、点击量下降 35%、订单下降 28%。你的竞价没有变化，但有一个新竞品本周上线了相似产品。', options: [{label:'A', text:'立即提高广告竞价 30%，争取更多曝光位'}, {label:'B', text:'优化 Listing 标题和五行卖点中的关键词布局'}, {label:'C', text:'联系已有买家增加 Review 获取，提升权重'}, {label:'D', text:'综合优化：分析竞品 Listing 策略 + 优化关键词布局 + 微调竞价'}], correctAnswer: 'D', explanation: '关键词排名下滑通常是多重因素导致。新竞品上线会分流流量，单纯提价只能短期维持曝光。通过分析竞品 Listing 找出对方的差异化卖点，同步优化自身关键词布局（标题、Search Term、Bullet Points），再配合适度的竞价调整，才能从根本上恢复并提升排名。单一手段治标不治本。', impactScore: 80, taskKey: 'keyword-drop-1' },
    { taskId: 'T002', taskType: 'Keyword Ranking Drop', difficulty: 'Advanced', title: '长尾词矩阵集体下滑', description: '你的 5 个长尾关键词（bluetooth earbuds for running、wireless sport headphones 等）同时出现 3-10 位排名下滑。自然搜索流量下降 18%，广告 ACOS 从 22% 升至 31%。这些关键词之前排名稳定了 2 个月。', options: [{label:'A', text:'大幅增加所有长尾词的广告预算'}, {label:'B', text:'检查 Listing 评分和 Review 是否有最近变化'}, {label:'C', text:'分析搜索词报告，寻找新的高潜力长尾词替代'}, {label:'D', text:'先诊断原因：检查竞品变动 + Review 趋势 + 搜索趋势变化，再针对性调整'}], correctAnswer: 'D', explanation: '多个长尾词同时下滑说明存在系统性因素（而非单个关键词问题）。可能的根本原因：① 竞品在相关品类加大投入 ② Listing 评分下降（如有差评）影响转化率 ③ 消费者搜索习惯改变。应先全面诊断再制定策略，避免盲目烧广告浪费预算。', impactScore: 120, taskKey: 'keyword-drop-2' },
    // -- ACOS Increase --
    { taskId: 'T003', taskType: 'ACOS Increase', difficulty: 'Beginner', title: 'ACOS 突然飙升报警', description: '你的主力 Campaign "SP-Main-01" ACOS 从 22% 飙升至 43%。三天前你调整了竞价策略：从 "动态竞价-仅降低" 改为 "固定竞价" 并提高了 15% 出价。点击量增加了但订单没有同比例增长。', options: [{label:'A', text:'立即把竞价改回原来的设置'}, {label:'B', text:'保持现状再观察一周，等数据稳定再判断'}, {label:'C', text:'分析搜索词报告，找出高花费低转化的词并否定'}, {label:'D', text:'降低出价并切换到动态竞价-仅降低模式，同时定期查看搜索词报告优化'}], correctAnswer: 'D', explanation: '固定竞价+提价导致广告出现在更多位置（包括低质量位置），虽然点击多了但转化率下来了。正确做法是：① 回归动态竞价让系统自动优化 ② 分析搜索词报告识别低效词 ③ 否定无效搜索词 ④ 持续监控 ACOS 趋势而不是只看单点数据。', impactScore: 80, taskKey: 'acos-1' },
    { taskId: 'T004', taskType: 'ACOS Increase', difficulty: 'Intermediate', title: '旺季前 ACOS 持续走高', description: 'Prime Day 前两周，你的 ACOS 从 25% 逐渐升至 38%。同时你发现：CPC 上涨了 40%、CTR 持平、CVR 从 12% 下降到 8%。你的广告预算快要用完了。你应该怎么做？', options: [{label:'A', text:'加大预算，Prime Day 前必须抢占流量，即使 ACOS 高也值得'}, {label:'B', text:'暂停广告，等 Prime Day 当天再开启以节省预算'}, {label:'C', text:'选择性保留高转化 Campaign，暂停低效的，同时优化 Listing 准备 Prime Day'}, {label:'D', text:'保持现状，ACOS 38% 还在可接受范围'}], correctAnswer: 'C', explanation: '旺季前 CPC 上涨是正常的（竞争加剧），但 CVR 下降说明 Listing 转化能力不足。关键洞察：① 不应该全面加码烧钱 ② 应该聚焦高转化 Campaign ③ 在旺季前提升 Listing 质量（A+、Review、价格竞争力） ④ 将节省的预算集中在 Prime Day 当天发挥。38% ACOS 意味着每赚$1要花$0.38广告费，利润空间很薄。', impactScore: 100, taskKey: 'acos-2' },
    // -- Inventory Risk --
    { taskId: 'T005', taskType: 'Inventory Risk', difficulty: 'Beginner', title: '畅销品即将断货', description: '你的爆款产品日均销售 15 件，当前 FBA 库存剩余 135 件（约 9 天库存）。工厂补货 Lead Time 需要 25 天。运输到 FBA 还需要额外的 5-7 天处理时间。你怎么办？', options: [{label:'A', text:'立即下单补货，同时保持正常销售'}, {label:'B', text:'先观察一周销售趋势再决定是否补货'}, {label:'C', text:'立即补货 + 适度提价 5-10% 减缓销售速度以延长库存覆盖'}, {label:'D', text:'暂停广告投放以降低销售速度，优先补货'}], correctAnswer: 'C', explanation: '9 天库存 vs 30+ 天补货周期，已经处于高危状态。最优策略：① 立即下单补货（不要等）② 适度提价（5-10%）可以轻微降低销售速度但不至于大量丢单 ③ 不要暂停广告——会损害 Listing 权重和排名 ④ 如果补货时间紧迫可考虑 FBM 作为临时过渡。', impactScore: 80, taskKey: 'inventory-1' },
    { taskId: 'T006', taskType: 'Inventory Risk', difficulty: 'Advanced', title: '季节性产品库存策略', description: '你的圣诞装饰产品在 12 月中旬库存剩余 300 件。日均销售 20 件。圣诞后销量预计下降到 3 件/天。仓库还有 500 件正在路上（预计 12月20日到达）。你怎么处理即将过剩的库存？', options: [{label:'A', text:'什么都不做，自然销售即可'}, {label:'B', text:'立即取消在途订单（如可取消），避免库存积压'}, {label:'C', text:'加大广告投入 + 优惠券促销，在圣诞前尽量清完库存'}, {label:'D', text:'开启优惠券降低售价，同时在途到货后评估是否需要移除部分库存'}], correctAnswer: 'D', explanation: '季节性产品最大的风险是节后库存积压（产生长期仓储费）。300+500=800件库存，圣诞后只能卖约90件/月，积压严重。策略：① 圣诞前用优惠券加速清货（不需要大幅降价广告费更贵）② 在途到货后评估实际库存水平 ③ 如果清货效果不好可考虑创建移除订单或Outlet清仓 ④ 未来应使用库存预测工具提前规划。', impactScore: 120, taskKey: 'inventory-2' },
    // -- Profit Decline --
    { taskId: 'T007', taskType: 'Profit Decline', difficulty: 'Intermediate', title: '利润率从 26% 骤降到 9%', description: '上个月你的主力产品利润率 26%，这个月下降到 9%。分析发现：① FBA 费用上涨了（进入了大件仓储收费季） ② 广告花费增加了 60% ③ 退款率从 2% 上升到 5%。销售额没有明显变化。', options: [{label:'A', text:'提高售价 15% 以覆盖增加的成本'}, {label:'B', text:'优化广告策略降低 ACOS + 调查退款原因 + 评估是否换小包装降低 FBA 费'}, {label:'C', text:'降低广告预算，减少不必要开支'}, {label:'D', text:'接受低利润，等旺季过去自然恢复'}], correctAnswer: 'B', explanation: '利润率下降来自三个成本端同时恶化，而不是收入端问题。逐一解决：① FBA 费上涨→检查产品尺寸是否可优化包装降费 ② 广告费增 60%→排查搜索词报告否定无效词 ③ 退款率升→分析退货原因(VOC/买家反馈)，改进产品质量或 Listing 准确性。单纯提价可能丢失竞争力。', impactScore: 100, taskKey: 'profit-1' },
    { taskId: 'T008', taskType: 'Profit Decline', difficulty: 'Expert', title: '多产品线利润结构恶化', description: '你的 10 个 SKU 中，3 个亏损（每月共亏 $1200），4 个微利（利润 < 8%），只有 3 个健康（利润 > 20%）。总利润为负 $200/月。你刚接手这个账号，优先做什么？', options: [{label:'A', text:'立即停掉 3 个亏损 SKU 的广告，看能否回正'}, {label:'B', text:'对亏损 SKU 做全面诊断：逐个分析成本结构、转化率、竞争环境，再决定停/优化/提价'}, {label:'C', text:'集中资源推广 3 个健康产品，放弃亏损产品'}, {label:'D', text:'一次性对所有 SKU 提价 10%，观察市场反应'}], correctAnswer: 'B', explanation: '接手新账号不要立即大刀阔斧改动。正确做法：① 逐个 SKU 做成本结构分析（产品成本/FBA费/广告费/退款）② 区分"战略性亏损"（推排名期）和"结构性亏损"（成本倒挂）③ 对每个 SKU 制定独立的改善计划 ④ 优先救"微利"产品（离盈利最近，投入产出比最高）⑤ 健康产品保持投入维持排名。', impactScore: 150, taskKey: 'profit-2' },
    // -- Low Conversion Rate --
    { taskId: 'T009', taskType: 'Low Conversion Rate', difficulty: 'Beginner', title: 'Listing 转化率持续低迷', description: '你的产品 Listing 有 5000+ 月 Session，但转化率只有 3.5%（品类平均 12%）。Review 评分 4.2 星，有 28 条 Review。竞品平均 4.5 星/200+ Review。10 天前有一个买家留了 2 星差评。', options: [{label:'A', text:'花钱做站外引流，增加更多流量来弥补转化率'}, {label:'B', text:'检查差评内容，针对性改进产品 + 优化 Listing 主图和 A+内容'}, {label:'C', text:'大幅降价以提升转化率'}, {label:'D', text:'参加 Vine 计划获取更多 Review，同时优化 Listing 视觉内容'}], correctAnswer: 'D', explanation: 'CVR 低的根本原因：(1) Review 数量少+评分低→缺乏社交证明 (2) Listing 内容可能不如竞品吸引人。核心策略：① Vine 获取高质量 Review 提升评分和数量 ② 对比竞品优化主图/A+/卖点 ③ 回复/解决差评中的问题 ④ 不要急于花钱买流量——流量来了转化不了浪费更大。', impactScore: 80, taskKey: 'cvr-1' },
    { taskId: 'T010', taskType: 'Low Conversion Rate', difficulty: 'Advanced', title: '移动端转化率远低于桌面端', description: '你的 Listing 桌面端 CVR 15%，移动端只有 5%。移动端占你总流量的 65%。检查发现：主图在移动端被裁剪不完整、Bullet Points 太长在移动端被截断、A+内容在移动端排版乱。', options: [{label:'A', text:'增加桌面端的广告投放，减少移动端预算'}, {label:'B', text:'优化移动端体验：重新裁剪主图适配移动比例 + 精简 Bullet Points + 优化 A+ 移动端布局'}, {label:'C', text:'移动端转化率本来就低，不用管'}, {label:'D', text:'做一个独立的产品视频放到 Listing 第二位置增加移动端吸引力'}], correctAnswer: 'B', explanation: '移动端占 65% 流量但 CVR 低，这是最大的增长机会。Amazon 超过 60% 的购物来自移动端，必须做好移动优化：① 主图确保在 1:1 比例下关键卖点不被裁剪 ② Bullet Points 前 80 字符最关键（移动端只显示这些）③ 使用 A+ 模块时预览移动端效果 ④ 确保价格和 Prime 标识在移动端清晰可见。', impactScore: 120, taskKey: 'cvr-2' },
    // -- Buy Box Loss --
    { taskId: 'T011', taskType: 'Buy Box Loss', difficulty: 'Intermediate', title: 'Buy Box 突然丢失', description: '你的主力 ASIN 突然失去 Buy Box。检查发现：① 有一个 FBM 卖家以低于你 8% 的价格跟卖 ② 你的账户健康评分从 842 降到了 720（因两个迟发率警告） ③ 产品是 FBA 发货，库存充足。', options: [{label:'A', text:'降到跟竞争对手一样的价格夺回 Buy Box'}, {label:'B', text:'先解决账户健康问题（提交申诉/改进发货），同时评估是否值得价格战'}, {label:'C', text:'向 Amazon 举报跟卖卖家'}, {label:'D', text:'不管它，FBA Listing 会自动恢复 Buy Box'}], correctAnswer: 'B', explanation: 'Buy Box 分配取决于多个因素：价格、账户健康、配送方式、库存等。你的情况有两大问题：① 账户健康下降（迟发率）直接影响 Buy Box 资格 ② 价格竞争。优先解决账户健康问题（这是根本），然后评估跟卖：如果是恶意跟卖可举报；如果是合理竞争，考虑是否值得价格战。FBA 通常有优势但不代表自动赢 Buy Box。', impactScore: 100, taskKey: 'buybox-1' },
    { taskId: 'T012', taskType: 'Buy Box Loss', difficulty: 'Advanced', title: '多ASIN同时丢失BuyBox', description: '同一品牌下 3 个 ASIN 同时丢失 Buy Box。检查后发现：你的账户刚收到一个 Intellectual Property 投诉（商标侵权）。虽然不是你的产品有问题，但竞争对手对你的 Listing 描述中的某个词提出了投诉。', options: [{label:'A', text:'立刻修改所有可能涉及侵权的 Listing 内容，同时向 Amazon 提交申诉'}, {label:'B', text:'反诉竞争对手恶意投诉'}, {label:'C', text:'什么都不做等 Amazon 自动解决'}, {label:'D', text:'联系律师发送法律函给竞争对手'}], correctAnswer: 'A', explanation: 'IP 投诉是 Amazon 最重视的问题之一，可能导致账户暂停。正确步骤：① 立即自查所有 Listing 文本/图片是否有侵权风险 ② 修改/删除可能涉及的内容 ③ 准备申诉材料（证明产品真实性/授权文件/修改后的 Listing 截图）④ 提交行动计划（POA）给 Amazon。不要浪费时间反诉——先把账户风险解除。', impactScore: 120, taskKey: 'buybox-2' },
    // -- Review Decline --
    { taskId: 'T013', taskType: 'Review Decline', difficulty: 'Beginner', title: '近期连续收到差评', description: '过去 7 天收到 3 条 1-2 星差评，主要集中在"产品质量"和"与描述不符"。你的评分从 4.3 降到了 3.8，转化率下降了 15%。', options: [{label:'A', text:'在差评下面回复解释，希望其他买家看到'}, {label:'B', text:'分析差评共性问题 → 改进产品/Lisiting → 通过 Vine/Request a Review 增加好评'}, {label:'C', text:'联系买家请求修改或删除差评'}, {label:'D', text:'降低价格来对冲评分下降带来的转化率下滑'}], correctAnswer: 'B', explanation: '差评集中的时候，最重要的是找到根本原因并修正。步骤：① 分析差评关键词（产品质量？尺寸不准？颜色偏差？）② 如果是 Listing 描述不准确→立即修正 ③ 如果是产品问题→跟供应商沟通改进 ④ 通过 Vine 或 Request a Review 合规获取好评 ⑤ 不要联系买家改评（违反 TOS）。降价只能短期缓解转化问题，治标不治本。', impactScore: 80, taskKey: 'review-1' },
    { taskId: 'T014', taskType: 'Review Decline', difficulty: 'Intermediate', title: '评分跌破类目门槛', description: '你的产品评分 3.6 星（类目平均 4.2 星），Review 数量 45 条。Amazon 搜索算法对评分低于 3.8 的产品会降低排名权重。你需要制定一个恢复计划，目标 60 天内回到 4.0+。', options: [{label:'A', text:'做一次大促销降价 50% 快速冲销量和 Review'}, {label:'B', text:'联系所有历史买家请求留评（合法合规地） + 优化产品品质 + 参加 Vine'}, {label:'C', text:'重新上架一个新 Listing，放弃这个老 Listing'}, {label:'D', text:'先用 Vine 获取 10+ 条客观 Review + 质量改进 + Request a Review 按钮 + 分析差评改善点'}], correctAnswer: 'D', explanation: '3.6→4.0+ 需要约 15-20 条 5 星好评才能拉回。最佳方案：① Vine 获取高质量客观 Review（不一定是 5 星但通常产品好的话分不低）② 先解决产品质量问题再获取 Review（否则新 Review 也可能差）③ 使用 Amazon 的 Request a Review 按钮（合规）④ 不急着重开 Listing——45 条 Review 已有一定权重积累。', impactScore: 100, taskKey: 'review-2' },
    // -- 综合/混合类型 --
    { taskId: 'T015', taskType: 'Inventory Risk', difficulty: 'Intermediate', title: '新品首发库存规划', description: '你准备在 Prime Day 前 3 周发布一个新品。工厂最小起订量 500 件，生产成本 $8/件。你预估 Prime Day 期间可销售 200-300 件，平日 10-15 件/天。首次备货策略应该如何制定？', options: [{label:'A', text:'先订 500 件发 FBA，Prime Day 后再补货'}, {label:'B', text:'订 300 件发 FBA + 200 件留在本地做 FBM 备用'}, {label:'C', text:'订 500 件，300 发 FBA + 200 本地备用 + 提前准备好第二批补货订单'}, {label:'D', text:'先订 200 件测试市场反应，Prime Day 后再大批量采购'}], correctAnswer: 'C', explanation: '新品首发需要平衡"抓住 Prime Day 机会"和"避免库存积压"。分析：① Prime Day + 后续一个月预计总销量 500-650 件 ② 500 件是合理的首批量 ③ FBA 发 300 件（覆盖 Prime Day 峰值） ④ 本地留 200 件做 FBM 备胎（FBA 售罄时可以切换） ⑤ 提前沟通第二批订单缩短补货周期。这样既不错过旺季又控制了库存风险。', impactScore: 100, taskKey: 'inventory-3' },
    { taskId: 'T016', taskType: 'Keyword Ranking Drop', difficulty: 'Expert', title: '品牌防御词被竞品抢占', description: '你的品牌词 "SoundMax Pro Earbuds" 被竞品通过 Sponsored Brands 广告抢占了搜索顶部。你的自然排名在品牌词还是 #1，但竞品的广告位在你的自然位上方，导致点击被分流 25%。你的品牌词月搜索量 15,000。', options: [{label:'A', text:'加大品牌词竞价夺回广告位 #1'}, {label:'B', text:'投放 Sponsored Brands 品牌防御广告 + 优化 Brand Store + 创建品牌词的多广告位矩阵'}, {label:'C', text:'投诉竞品使用你的品牌词做广告'}, {label:'D', text:'忽略，品牌词自然排名还是 #1 就行'}], correctAnswer: 'B', explanation: '竞品投你的品牌词是合法的（Amazon 允许），你不能投诉。防御策略：① 创建 Sponsored Brands 品牌广告守住品牌词顶部 ② 同时投放 Sponsored Products 品牌词防御 ③ 做好 Brand Store 让点击进入品牌旗舰店最大化转化 ④ 品牌词 CPC 通常很低（因为只有你相关度高），ROI 极高。如果品牌词被吃掉 25% 点击 = 每月损失约 3750 次精准流量。', impactScore: 150, taskKey: 'keyword-drop-3' },
    { taskId: 'T017', taskType: 'Profit Decline', difficulty: 'Intermediate', title: '汇率波动影响利润', description: '你的供应商以人民币报价，但你以美元在 Amazon.com 销售。最近人民币对美元升值了 6%，导致你的采购成本（折算美元后）实际上涨。你的利润率从 28% 降到 19%。怎么应对？', options: [{label:'A', text:'立刻提高美元售价 6% 以对冲汇率变化'}, {label:'B', text:'跟供应商谈判降低人民币报价，同时优化物流/FBA 费用来补偿'}, {label:'C', text:'接受利润下降，等待汇率自然回落'}, {label:'D', text:'组合策略：小幅提价 3%+ 跟供应商争取 3% 折扣 + 优化其他成本 + 拓展欧洲/日本市场分散汇率风险'}], correctAnswer: 'D', explanation: '汇率风险是跨境电商的长期挑战，不能靠单一手段解决。综合策略：① 小幅提价（不要一次性提 6% 会冲击转化率）② 供应商谈判（长期合作关系+批量采购折扣）③ 成本端优化（FBA 仓储费/头程物流）④ 中长期：多站点布局分散单一货币风险 ⑤ 可考虑使用远期汇率锁定工具（如与供应商约定固定汇率区间）。', impactScore: 100, taskKey: 'profit-3' },
    { taskId: 'T018', taskType: 'ACOS Increase', difficulty: 'Advanced', title: '自动广告跑出大量 ASIN 点击', description: '你的自动广告 Campaign 中，"Close Match" 和 "Substitutes" 匹配类型跑出了大量竞品 ASIN 上的点击。这些 ASIN 点击占了预算的 45%，但只产生了 2% 的订单（ACOS 85%）。', options: [{label:'A', text:'关闭自动广告，只跑手动广告'}, {label:'B', text:'在自动广告中否定这些低效 ASIN + 增加高效搜索词的出价'}, {label:'C', text:'降低自动广告预算但不否定 ASIN'}, {label:'D', text:'加大自动广告预算，因为 ASIN 点击也能带来品牌曝光'}], correctAnswer: 'B', explanation: '自动广告中 ASIN 定位点击（出现在竞品详情页）是正常的，但 45% 预算+85% ACOS 说明这些流量质量很低。正确做法：① 分析搜索词报告找出具体是哪些 ASIN ② 否定掉高花费零转化的 ASIN ③ 保留有转化的 ASIN（即使 ACOS 稍高但产生了订单）④ 将节省的预算投入到高效搜索词 ⑤ 不要关闭自动广告——它是发现新关键词的重要来源。', impactScore: 120, taskKey: 'acos-3' }
  ];

  // Voice of Customer 数据
  const voiceOfCustomer = [
    { rating: 'Excellent', asinCount: 8, description: '4.5+ 星，退货率 < 2%' },
    { rating: 'Good', asinCount: 12, description: '4.0-4.5 星，退货率 2-5%' },
    { rating: 'Fair', asinCount: 6, description: '3.5-4.0 星，退货率 5-8%' },
    { rating: 'Poor', asinCount: 4, description: '< 3.5 星，退货率 > 8%' }
  ];

  // 近期 Case 数据
  const recentCases = [
    { caseId: 'CASE-10042', category: 'Inventory Reimbursement', subject: 'FBA 入库差异 - 少收到 15 件', status: 'Pending', priority: 'High', lastUpdate: daysAgoDate(1), asin: products[0].asin },
    { caseId: 'CASE-10041', category: 'Product Compliance', subject: '电子产品 FCC 认证文件审核', status: 'Resolved', priority: 'Medium', lastUpdate: daysAgoDate(3), asin: products[3].asin },
    { caseId: 'CASE-10040', category: 'Listing Issue', subject: 'ASIN 描述被错误合并到变体', status: 'Pending', priority: 'Medium', lastUpdate: daysAgoDate(0), asin: products[7].asin },
    { caseId: 'CASE-10039', category: 'FBA Fee Dispute', subject: '12月仓储费异常 - 请求复查', status: 'Under Review', priority: 'High', lastUpdate: daysAgoDate(2), asin: products[2].asin },
    { caseId: 'CASE-10038', category: 'Account Health', subject: '迟发率警告申诉', status: 'Resolved', priority: 'High', lastUpdate: daysAgoDate(5), asin: '-' },
    { caseId: 'CASE-10037', category: 'Brand Registry', subject: '品牌备案审核进度查询', status: 'Under Review', priority: 'Low', lastUpdate: daysAgoDate(4), asin: '-' }
  ];

  // Case Management 数据
  const caseCategories = ['Inventory', 'Listing', 'Advertising', 'Account Health', 'Reimbursement', 'Compliance', 'Shipping', 'Customer Issues'];
  const caseStatuses = ['Open', 'Pending Amazon Response', 'Pending Seller Action', 'Escalated', 'Resolved', 'Closed'];
  const caseTeams = ['Seller Support', 'FBA Team', 'Catalog Team', 'Account Health Team', 'Advertising Team', 'Compliance Team', 'Reimbursement Team'];
  const cases = [];

  const caseSubjects = [
    { category: 'Inventory', subject: 'FBA 入库差异 - 接收数量与发货数量不符', template: 'inventory_reimbursement' },
    { category: 'Reimbursement', subject: 'FBA 库存丢失赔偿请求 - 调查已完成', template: 'inventory_reimbursement' },
    { category: 'Reimbursement', subject: '客户退货未收到退款 - 请求赔偿', template: 'inventory_reimbursement' },
    { category: 'Listing', subject: 'ASIN 描述被错误合并 - 请求拆分变体', template: 'suppressed_listing' },
    { category: 'Listing', subject: 'Listing 被错误下架 - 合规申诉', template: 'suppressed_listing' },
    { category: 'Listing', subject: '主图被系统错误移除 - 请求恢复', template: 'suppressed_listing' },
    { category: 'Compliance', subject: 'Hazmat Review - 产品非危险品申诉', template: 'hazmat_review' },
    { category: 'Compliance', subject: '电子产品 FCC 合规文件提交', template: 'compliance' },
    { category: 'Compliance', subject: '儿童产品 CPC 证书提交审核', template: 'compliance' },
    { category: 'Account Health', subject: '迟发率警告 - 提交改进计划', template: 'account_health' },
    { category: 'Account Health', subject: 'ODR 超标 - 行动计划申诉', template: 'account_health' },
    { category: 'Advertising', subject: '广告账单异常 - 日花费超预算 3 倍', template: 'ad_billing' },
    { category: 'Advertising', subject: 'Sponsored Brands 广告审核被拒', template: 'ad_billing' },
    { category: 'Shipping', subject: 'FBA 货件丢失 - 请求调查', template: 'inventory_reimbursement' },
    { category: 'Shipping', subject: '货件延迟入库 - 请求查询状态', template: 'inventory_reimbursement' },
    { category: 'Customer Issues', subject: '买家反馈产品与描述不符 - 请求调查', template: 'compliance' },
    { category: 'Customer Issues', subject: '买家声称未收到包裹 - A-to-Z 索赔', template: 'account_health' },
    { category: 'Inventory', subject: '库存数量显示异常 - 可售库存与预留库存不一致', template: 'inventory_reimbursement' },
    { category: 'Inventory', subject: '长期仓储费被错误收取 - 请求复查', template: 'inventory_reimbursement' },
    { category: 'Brand Registry', subject: '品牌备案状态查询', template: 'brand_registry' }
  ];

  for (let i = 0; i < 25; i++) {
    const cs = caseSubjects[i % caseSubjects.length];
    const createdDaysAgo = randomInt(1, 90);
    const updatedDaysAgo = randomInt(0, createdDaysAgo);
    const statusIdx = i < 5 ? randomInt(0, 1) : i < 10 ? randomInt(1, 3) : i < 15 ? randomInt(2, 4) : randomInt(3, 5);
    const asin = i < 20 ? products[randomInt(0, 29)].asin : '-';

    // Timeline
    const timeline = [];
    timeline.push({ date: daysAgoDate(createdDaysAgo), action: 'Case Created', actor: '卖家 (yunsui2)', detail: '提交 Case 请求' });
    if (updatedDaysAgo < createdDaysAgo - 1) {
      timeline.push({ date: daysAgoDate(createdDaysAgo - randomInt(1, 2)), action: 'Amazon Replied', actor: caseTeams[randomInt(0, caseTeams.length - 1)], detail: '正在调查您的问题，需要更多时间处理' });
    }
    if (statusIdx >= 2) {
      timeline.push({ date: daysAgoDate(updatedDaysAgo + randomInt(1, 3)), action: 'Seller Replied', actor: '卖家 (yunsui2)', detail: '补充了所需信息和文件' });
    }
    if (statusIdx >= 3) {
      timeline.push({ date: daysAgoDate(updatedDaysAgo), action: 'Escalated', actor: caseTeams[randomInt(0, caseTeams.length - 1)], detail: '已升级至高级支持团队处理' });
    }
    if (statusIdx >= 4) {
      timeline.push({ date: daysAgoDate(updatedDaysAgo), action: 'Resolved', actor: caseTeams[randomInt(0, caseTeams.length - 1)], detail: '问题已解决。感谢您的耐心等待。' });
    }

    cases.push({
      id: i + 1,
      caseId: 'CASE-' + String(10050 + i),
      category: cs.category,
      subject: cs.subject,
      description: `模拟 Case 描述：\n\n${cs.subject}\n\n关联 ASIN: ${asin}\n创建日期: ${daysAgoDate(createdDaysAgo)}\n\n详细说明：这是一个自动生成的模拟 Case，用于演示 Amazon Seller Central 的 Case Management 功能。在实际运营中，卖家通过 Case 系统与 Amazon 支持团队沟通解决各类运营问题。\n\n处理建议：\n1. 检查相关数据确认问题\n2. 准备必要的支持文件\n3. 通过 Case 回复提供所需信息\n4. 跟踪 Case 状态直到解决`,
      priority: i < 6 ? 'Critical' : i < 14 ? 'High' : i < 20 ? 'Medium' : 'Low',
      status: caseStatuses[statusIdx],
      createdDate: daysAgoDate(createdDaysAgo),
      lastUpdated: daysAgoDate(updatedDaysAgo),
      assignedTeam: caseTeams[randomInt(0, caseTeams.length - 1)],
      relatedAsin: asin,
      relatedSku: i < 20 ? products.find(p => p.asin === asin)?.sku || '-' : '-',
      timeline,
      replies: timeline.filter(t => t.action !== 'Case Created').map(t => ({
        date: t.date, from: t.actor, message: t.detail, type: t.actor === '卖家 (yunsui2)' ? 'Seller' : 'Amazon'
      }))
    });
  }

  // Case Templates
  const caseTemplates = [
    { templateId: 'inventory_reimbursement', name: 'Inventory Reimbursement Request', category: 'Reimbursement',
      subject: 'FBA Inventory Reimbursement Request',
      description: 'Dear Amazon Seller Support,\n\nI am writing to request reimbursement for the following FBA inventory discrepancy:\n\n- ASIN: [Please provide]\n- SKU: [Please provide]\n- Discrepancy Type: Lost / Damaged / Customer Return Not Received\n- Quantity: [Please provide]\n- Shipment ID (if applicable): [Please provide]\n\nI have reviewed the Inventory Ledger report and identified the above discrepancy. Please investigate and process the reimbursement accordingly.\n\nThank you for your assistance.\n\nBest regards,\n[Your Store Name]' },
    { templateId: 'lost_inventory', name: 'Lost Inventory Investigation', category: 'Inventory',
      subject: 'FBA Lost Inventory Investigation Request',
      description: 'Dear FBA Team,\n\nI would like to request an investigation for lost inventory in FBA warehouse:\n\n- ASIN: [Please provide]\n- SKU: [Please provide]\n- FNSKU: [Please provide]\n- Last Known Location: [FC Code]\n- Quantity Lost: [Please provide]\n- Approximate Date: [Please provide]\n\nPlease initiate a bin check and reconciliation investigation.\n\nThank you.' },
    { templateId: 'suppressed_listing', name: 'Suppressed Listing Appeal', category: 'Listing',
      subject: 'Appeal for Suppressed Listing - Compliance Review',
      description: 'Dear Catalog Team,\n\nI am appealing the suppression of the following listing:\n\n- ASIN: [Please provide]\n- SKU: [Please provide]\n- Suppression Reason: [Image / Title / Description / Policy]\n\nI have reviewed Amazon\'s guidelines and made the following corrections:\n1. [Describe correction 1]\n2. [Describe correction 2]\n\nPlease review and reinstate the listing. Attached are supporting documents.\n\nThank you.' },
    { templateId: 'hazmat_review', name: 'Hazmat Review Request', category: 'Compliance',
      subject: 'Request for Hazmat Review - Product is Not Dangerous Goods',
      description: 'Dear Compliance Team,\n\nI am requesting a Hazmat (Dangerous Goods) review for the following ASIN which has been incorrectly flagged:\n\n- ASIN: [Please provide]\n- SKU: [Please provide]\n- Product Type: [Please describe]\n\nThis product does NOT contain batteries, magnets, or any hazardous materials as defined by Amazon\'s FBA Dangerous Goods policy. I have attached the Safety Data Sheet (SDS) and product photos for your review.\n\nPlease remove the Hazmat flag so the listing can be reactivated.\n\nThank you.' },
    { templateId: 'brand_registry', name: 'Brand Registry Support', category: 'Brand Registry',
      subject: 'Brand Registry Application Status Inquiry',
      description: 'Dear Brand Registry Team,\n\nI am inquiring about the status of my Brand Registry application:\n\n- Brand Name: [Please provide]\n- Application ID: [Please provide]\n- Submitted Date: [Please provide]\n\nI have already submitted all required documentation including trademark certificate and product images. Please advise on the current status and if any additional information is needed.\n\nThank you for your assistance.' },
    { templateId: 'ad_billing', name: 'Advertising Billing Issue', category: 'Advertising',
      subject: 'Advertising Billing Discrepancy Report',
      description: 'Dear Advertising Team,\n\nI have identified a billing discrepancy in my advertising account:\n\n- Campaign Name: [Please provide]\n- Campaign ID: [Please provide]\n- Date of Issue: [Please provide]\n- Expected Spend: [Amount]\n- Actual Charged: [Amount]\n\nPlease review the billing records and correct any errors. I have attached screenshots of the campaign spend reports for reference.\n\nThank you.' },
    { templateId: 'account_health', name: 'Account Health Appeal', category: 'Account Health',
      subject: 'Account Health Appeal - Plan of Action',
      description: 'Dear Account Health Team,\n\nI am submitting this appeal regarding the account health notification for:\n\n- Issue: [ODR / Late Shipment / Cancellation Rate / Policy Violation]\n- Notification Date: [Please provide]\n\nRoot Cause:\n[Explain what happened and why]\n\nCorrective Actions Taken:\n1. [Action 1]\n2. [Action 2]\n3. [Action 3]\n\nPreventive Measures:\n1. [Measure 1]\n2. [Measure 2]\n\nI respectfully request that you review my appeal and reinstate my account privileges.\n\nThank you.' }
  ];

  // Case Suggestions（基于已有模块自动生成的建议）
  const caseSuggestions = [];
  const lsp = products.filter(p => p.fba_stock < 50 && p.status === 'active');
  if (lsp.length > 0) {
    caseSuggestions.push({ type: 'Inventory', trigger: `${lsp.length} 个 SKU 库存低于 50 件`, suggestion: '建议创建 Inventory Review Case 检查补货进度', severity: 'Medium', templateId: 'lost_inventory' });
  }
  const sc2 = products.filter(p => p.status === 'inactive').length;
  if (sc2 > 0) {
    caseSuggestions.push({ type: 'Listing', trigger: `${sc2} 个 Listing 被下架`, suggestion: '建议创建 Listing Appeal Case 提交合规申诉', severity: 'High', templateId: 'suppressed_listing' });
  }
  const pendingRetCount = returns.filter(r => r.status === 'pending').length;
  if (pendingRetCount > 3) {
    caseSuggestions.push({ type: 'Reimbursement', trigger: `${pendingRetCount} 个退货请求待处理`, suggestion: '建议创建 Reimbursement Case 处理退货赔偿', severity: 'Medium', templateId: 'inventory_reimbursement' });
  }
  const critNc = performanceNotifications.filter(n => !n.is_read && n.severity === 'high').length;
  if (critNc > 0) {
    caseSuggestions.push({ type: 'Account Health', trigger: `${critNc} 条严重通知未读`, suggestion: '建议创建 Account Health Case 提交改进计划', severity: 'High', templateId: 'account_health' });
  }

  // Policy Violations 数据
  const policyViolations = [
    { id: 1, violationId: 'POL-2025-001', policyType: 'Restricted Product', severity: 'Critical', affectedAsin: products[5].asin, affectedSku: products[5].sku, productName: products[5].name, status: 'Open', description: '产品被标记为受限商品 - 可能存在安全隐患', requiredAction: '提交产品安全认证文件 (SDS/MSDS) 或下架产品', createdDate: daysAgoDate(7), lastUpdated: daysAgoDate(2) },
    { id: 2, violationId: 'POL-2025-002', policyType: 'Product Authenticity', severity: 'Critical', affectedAsin: products[12].asin, affectedSku: products[12].sku, productName: products[12].name, status: 'Under Review', description: '买家投诉产品真伪问题 - 要求提供供应链文件', requiredAction: '提交发票/采购合同/品牌授权书', createdDate: daysAgoDate(14), lastUpdated: daysAgoDate(5) },
    { id: 3, violationId: 'POL-2025-003', policyType: 'Customer Product Review Abuse', severity: 'High', affectedAsin: products[8].asin, affectedSku: products[8].sku, productName: products[8].name, status: 'Appealed', description: '检测到疑似操控评论行为 - 违反评论政策', requiredAction: '提交行动计划(POA)解释评论获取方式', createdDate: daysAgoDate(21), lastUpdated: daysAgoDate(10) },
    { id: 4, violationId: 'POL-2025-004', policyType: 'Pricing Policy', severity: 'Medium', affectedAsin: products[18].asin, affectedSku: products[18].sku, productName: products[18].name, status: 'Resolved', description: '定价异常 - 被检测为可能违反公平定价政策', requiredAction: '解释定价策略或调整价格至合理范围', createdDate: daysAgoDate(30), lastUpdated: daysAgoDate(25) },
    { id: 5, violationId: 'POL-2025-005', policyType: 'Safety Compliance', severity: 'Critical', affectedAsin: products[3].asin, affectedSku: products[3].sku, productName: products[3].name, status: 'Open', description: '产品缺少CE/FCC等必要的安全认证文件', requiredAction: '上传产品安全测试报告和认证证书', createdDate: daysAgoDate(3), lastUpdated: daysAgoDate(1) },
    { id: 6, violationId: 'POL-2025-006', policyType: 'Image Policy', severity: 'Low', affectedAsin: products[22].asin, affectedSku: products[22].sku, productName: products[22].name, status: 'Open', description: '主图不符合Amazon图片政策 - 包含水印/促销文字', requiredAction: '更换符合政策要求的主图', createdDate: daysAgoDate(9), lastUpdated: daysAgoDate(9) },
    { id: 7, violationId: 'POL-2025-007', policyType: 'Restricted Product', severity: 'High', affectedAsin: products[15].asin, affectedSku: products[15].sku, productName: products[15].name, status: 'Under Review', description: '产品含受限成分 - 需Hazmat审核', requiredAction: '提交危险品豁免申请表', createdDate: daysAgoDate(12), lastUpdated: daysAgoDate(6) },
    { id: 8, violationId: 'POL-2025-008', policyType: 'Product Authenticity', severity: 'Critical', affectedAsin: products[9].asin, affectedSku: products[9].sku, productName: products[9].name, status: 'Appealed', description: '品牌方投诉未授权销售', requiredAction: '提交品牌授权书或采购链路证明', createdDate: daysAgoDate(18), lastUpdated: daysAgoDate(4) }
  ];

  // IP Complaints 数据
  const ipComplaints = [
    { id: 1, complaintId: 'IPC-2025-001', complaintType: 'Trademark', complainant: 'SoundMax Electronics Ltd. (Rights Owner)', affectedAsin: products[0].asin, affectedSku: products[0].sku, productName: products[0].name, status: 'Open', description: '商标侵权投诉 - 被指在Listing标题中不当使用注册商标', evidence: '商标注册证书 #US-TM-874521, 被投诉Listing截图', createdDate: daysAgoDate(5), lastUpdated: daysAgoDate(2), appealDeadline: daysAgoDate(-15) },
    { id: 2, complaintId: 'IPC-2025-002', complaintType: 'Copyright', complainant: 'StockPhoto Agency (Rights Owner)', affectedAsin: products[7].asin, affectedSku: products[7].sku, productName: products[7].name, status: 'Under Review', description: '版权侵权 - 主图被指未经授权使用第三方图片', evidence: '原始版权图库链接, 使用时间戳证明', createdDate: daysAgoDate(10), lastUpdated: daysAgoDate(3), appealDeadline: daysAgoDate(-10) },
    { id: 3, complaintId: 'IPC-2025-003', complaintType: 'Patent', complainant: 'TechPro Innovations Inc.', affectedAsin: products[14].asin, affectedSku: products[14].sku, productName: products[14].name, status: 'Appealed', description: '外观设计专利侵权 - 产品外观与专利号US-D987654相似', evidence: '专利证书, 外观对比图', createdDate: daysAgoDate(25), lastUpdated: daysAgoDate(12), appealDeadline: daysAgoDate(5) },
    { id: 4, complaintId: 'IPC-2025-004', complaintType: 'Trademark', complainant: 'FitGear Sports Co.', affectedAsin: products[11].asin, affectedSku: products[11].sku, productName: products[11].name, status: 'Resolved', description: '关键词商标侵权 - 后台Search Terms中使用了竞品品牌名', evidence: '品牌名称使用截图', createdDate: daysAgoDate(40), lastUpdated: daysAgoDate(30), appealDeadline: daysAgoDate(20) },
    { id: 5, complaintId: 'IPC-2025-005', complaintType: 'Copyright', complainant: 'Design Studio Alpha', affectedAsin: products[20].asin, affectedSku: products[20].sku, productName: products[20].name, status: 'Open', description: 'A+内容侵权 - 品牌故事文中使用了未授权的设计元素', evidence: '原始设计稿时间戳, 对比图', createdDate: daysAgoDate(2), lastUpdated: daysAgoDate(1), appealDeadline: daysAgoDate(-18) }
  ];

  // Product Compliance 数据
  const productCompliances = [
    { id: 1, complianceType: 'Hazmat Review (Dangerous Goods)', affectedAsin: products[15].asin, affectedSku: products[15].sku, productName: products[15].name, requirement: '提交 SDS (Safety Data Sheet) + 产品成分清单', status: 'Pending', expirationDate: daysAgoDate(-20), priority: 'High' },
    { id: 2, complianceType: 'Battery / Electronic Safety', affectedAsin: products[1].asin, affectedSku: products[1].sku, productName: products[1].name, requirement: 'UN38.3 电池测试报告 + MSDS', status: 'Approved', expirationDate: daysAgoDate(-180), priority: 'Medium' },
    { id: 3, complianceType: 'CE Certification (EU)', affectedAsin: products[3].asin, affectedSku: products[3].sku, productName: products[3].name, requirement: 'CE 认证证书 + EU DoC (Declaration of Conformity)', status: 'Missing', expirationDate: null, priority: 'Critical' },
    { id: 4, complianceType: 'FDA / Food Contact', affectedAsin: products[9].asin, affectedSku: products[9].sku, productName: products[9].name, requirement: 'FDA 食品接触材料检测报告', status: 'Expired', expirationDate: daysAgoDate(30), priority: 'High' },
    { id: 5, complianceType: 'FCC Certification', affectedAsin: products[0].asin, affectedSku: products[0].sku, productName: products[0].name, requirement: 'FCC Part 15 无线电频率合规测试', status: 'Approved', expirationDate: daysAgoDate(-300), priority: 'Low' },
    { id: 6, complianceType: 'Children\'s Product Certificate', affectedAsin: products[21].asin, affectedSku: products[21].sku, productName: products[21].name, requirement: 'CPC 证书 + CPSC 认可实验室测试报告', status: 'Pending', expirationDate: daysAgoDate(-10), priority: 'High' },
    { id: 7, complianceType: 'WEEE (Waste Electrical)', affectedAsin: products[6].asin, affectedSku: products[6].sku, productName: products[6].name, requirement: 'WEEE 注册号 + 回收计划', status: 'Approved', expirationDate: daysAgoDate(-150), priority: 'Low' },
    { id: 8, complianceType: 'RoHS Compliance', affectedAsin: products[14].asin, affectedSku: products[14].sku, productName: products[14].name, requirement: 'RoHS 有害物质检测报告', status: 'Missing', expirationDate: null, priority: 'Medium' }
  ];

  // VOC 详细数据 - Voice of Customer
  const vocDetails = [];
  const vocStatuses = ['Excellent', 'Good', 'Fair', 'Poor', 'Very Poor'];
  const complaintTypes = ['Product Defect', 'Packaging Damage', 'Wrong Item', 'Missing Parts', 'Quality Issue', 'Safety Concern'];
  const vocReturnReasons = ['Too Small', 'Too Large', 'Damaged', 'Not As Described', 'Poor Quality', 'Performance Issue', 'Better Price Available', 'No Longer Needed'];

  products.forEach((p, i) => {
    const negExpRate = randomFloat(0.5, 25);
    const retRate = randomFloat(1, 18);
    const rating = +(randomFloat(2.8, 5.0)).toFixed(1);
    let expStatus = 'Excellent';
    if (negExpRate > 15) expStatus = 'Very Poor';
    else if (negExpRate > 10) expStatus = 'Poor';
    else if (negExpRate > 5) expStatus = 'Fair';
    else if (negExpRate > 2) expStatus = 'Good';

    // 投诉数据
    const complaints = [];
    const complaintCount = randomInt(0, 5);
    for (let c = 0; c < complaintCount; c++) {
      complaints.push({
        type: complaintTypes[randomInt(0, complaintTypes.length - 1)],
        count: randomInt(1, 8),
        date: daysAgoDate(randomInt(1, 60)),
        severity: randomInt(0, 2) === 0 ? 'High' : randomInt(0, 1) === 0 ? 'Medium' : 'Low'
      });
    }

    // 退货数据
    const returns2 = [];
    const retCount2 = randomInt(0, 4);
    for (let r = 0; r < retCount2; r++) {
      returns2.push({
        reason: vocReturnReasons[randomInt(0, vocReturnReasons.length - 1)],
        count: randomInt(1, 5),
        refundAmount: +(p.price * randomInt(1, 3)).toFixed(2)
      });
    }

    // Review 关键词
    const posKeywords = ['easy to use', 'good quality', 'fast charging', 'great value', 'compact design', 'durable', 'lightweight', 'comfortable', 'excellent sound', 'quick setup'];
    const negKeywords = ['poor packaging', 'battery issue', 'missing accessory', 'stopped working', 'not as described', 'too heavy', 'difficult setup', 'short lifespan', 'noisy', 'weak signal'];
    const pos = [], neg = [];
    for (let k = 0; k < randomInt(1, 4); k++) { pos.push(posKeywords[randomInt(0, posKeywords.length - 1)]); }
    for (let k = 0; k < randomInt(0, 3); k++) { neg.push(negKeywords[randomInt(0, negKeywords.length - 1)]); }

    vocDetails.push({
      asin: p.asin, sku: p.sku, productName: p.name, image: p.image,
      experienceStatus: expStatus,
      negativeExperienceRate: +negExpRate.toFixed(1),
      returnRate: +retRate.toFixed(1),
      reviewRating: rating,
      reviewCount: randomInt(5, 200),
      complaintCount,
      unitsSold: randomInt(20, 500),
      complaints,
      returns: returns2,
      positiveKeywords: [...new Set(pos)],
      negativeKeywords: [...new Set(neg)],
      riskLevel: expStatus === 'Very Poor' || expStatus === 'Poor' ? 'High' : expStatus === 'Fair' ? 'Medium' : 'Low'
    });
  });

  // VOC 趋势 (90天)
  const vocTrends = [];
  for (let d = 89; d >= 0; d--) {
    const date = daysAgoDate(d);
    const baseF = 1 + (d - 45) * 0.003;
    vocTrends.push({
      date: date.slice(5),
      avgRating: +Math.min(5, Math.max(3.0, (4.2 + randomFloat(-0.3, 0.2) * baseF))).toFixed(1),
      complaintCount: Math.max(0, randomInt(3, 12)),
      returnRate: +Math.min(20, Math.max(3, (5.5 + randomFloat(-2, 1.5) * baseF))).toFixed(1),
      negExperienceRate: +Math.min(18, Math.max(2, (6 + randomFloat(-2, 1.5) * baseF))).toFixed(1),
      vocScore: randomInt(55, 95)
    });
  }

  // 评分系统初始数据
  const performanceScore = {
    totalScore: 0,
    tasksCompleted: 0,
    correctCount: 0,
    correctRate: 0,
    streak: 0,
    lastTaskDate: null,
    level: 'Beginner',
    strongestSkill: '—',
    weakestSkill: '—',
    skillStats: { 'Keyword Ranking Drop': { completed: 0, correct: 0 }, 'ACOS Increase': { completed: 0, correct: 0 }, 'Inventory Risk': { completed: 0, correct: 0 }, 'Profit Decline': { completed: 0, correct: 0 }, 'Low Conversion Rate': { completed: 0, correct: 0 }, 'Buy Box Loss': { completed: 0, correct: 0 }, 'Review Decline': { completed: 0, correct: 0 } },
    taskHistory: []
  };

  return {
    products, orders, campaigns, performance, returns, inbound_shipments: inboundShipments,
    account_health: accountHealth, payments,
    aplus_content: aplusContent, vine_enrollments: vineEnrollments,
    lightning_deals: lightningDeals, coupons, promotions,
    shipping_templates: shippingTemplates, performance_notifications: performanceNotifications,
    business_reports: businessReports,
    keyword_reports: keywordReports,
    campaign_keywords: campaignKeywords,
    search_terms: searchTerms,
    inventory_planning: inventoryPlanning,
    product_profitability: productProfitability,
    profit_trends: profitTrends,
    operation_tasks: operationTasks,
    performance_score: performanceScore,
    voice_of_customer: voiceOfCustomer,
    recent_cases: recentCases,
    suppressed_listings: suppressedListings,
    listing_history: listingHistory,
    cases, case_templates: caseTemplates, case_suggestions: caseSuggestions,
    policy_violations: policyViolations, ip_complaints: ipComplaints,
    product_compliances: productCompliances,
    voc_details: vocDetails, voc_trends: vocTrends,
    nextId: { products: 31, orders: 81, campaigns: 7, performance: 61, returns: 16, inbound_shipments: 9, payments: 41 }
  };
}

// 初始化
if (!fs.existsSync(DB_FILE)) {
  saveDB(initDB());
}

// ==================== API 路由 ====================

// -- 仪表盘 --
app.get('/api/dashboard', (req, res) => {
  const db = loadDB();
  const today = daysAgoDate(0);
  const yesterday = daysAgoDate(1);

  const todayOrders = db.orders.filter(o => o.order_date === today);
  const yesterdayOrders = db.orders.filter(o => o.order_date === yesterday);
  const todaySales = +todayOrders.reduce((s, o) => s + o.total, 0).toFixed(2);
  const yesterdaySales = +yesterdayOrders.reduce((s, o) => s + o.total, 0).toFixed(2);
  const last7orders = db.performance.slice(-7).reduce((s, p) => s + p.orders, 0);
  const last7sales = +db.performance.slice(-7).reduce((s, p) => s + p.sales, 0).toFixed(2);
  const last7profit = +(last7sales * 0.22).toFixed(2);

  // Account Health
  const ah = db.account_health;
  const riskLevel = ah.rating >= 800 ? 'Excellent' : ah.rating >= 600 ? 'Good' : ah.rating >= 400 ? 'Warning' : 'Critical';
  const riskColor = riskLevel === 'Excellent' ? '#067d62' : riskLevel === 'Good' ? '#0972d3' : riskLevel === 'Warning' ? '#ff9900' : '#d13212';

  // Action Center items
  const actionItems = [];
  const lowStockProds = db.products.filter(p => p.fba_stock < 50 && p.status === 'active');
  if (lowStockProds.length > 0) {
    actionItems.push({ type: 'Low Inventory', detail: `${lowStockProds.length} 个 SKU 库存低于 50 件`, severity: 'High', link: 'inventory', count: lowStockProds.length });
  }
  const suppressedCount = db.products.filter(p => p.status === 'inactive').length;
  if (suppressedCount > 0) {
    actionItems.push({ type: 'Suppressed Listings', detail: `${suppressedCount} 个 Listing 被下架`, severity: 'High', link: 'inventory', count: suppressedCount });
  }
  const pendingReturns = db.returns.filter(r => r.status === 'pending').length;
  if (pendingReturns > 0) {
    actionItems.push({ type: 'Pending Returns', detail: `${pendingReturns} 个退货请求待处理`, severity: 'Medium', link: 'orders', count: pendingReturns });
  }
  const overBudgetCamps = db.campaigns.filter(c => c.status === 'running' && c.spend > c.budget * 0.85).length;
  if (overBudgetCamps > 0) {
    actionItems.push({ type: 'Ad Budget Alert', detail: `${overBudgetCamps} 个 Campaign 预算即将耗尽`, severity: 'Medium', link: 'advertising', count: overBudgetCamps });
  }
  const criticalNotifs = db.performance_notifications.filter(n => !n.is_read && n.severity === 'high').length;
  if (criticalNotifs > 0) {
    actionItems.push({ type: 'Critical Notifications', detail: `${criticalNotifs} 条未读严重通知`, severity: 'High', link: 'perf-notifications', count: criticalNotifs });
  }

  // Performance Notifications (latest 5)
  const perfNotifs = db.performance_notifications.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  // Inventory Alerts
  const inventoryAlerts = db.products.filter(p => p.status === 'active').map(p => {
    const dailyAvg = Math.max(1, Math.round(p.fba_stock / (randomInt(5, 40))));
    const daysOfCover = Math.round(p.fba_stock / dailyAvg);
    let riskLevel2, rec;
    if (daysOfCover <= 7) { riskLevel2 = 'Critical'; rec = '立即补货 - 库存仅够7天'; }
    else if (daysOfCover <= 15) { riskLevel2 = 'Warning'; rec = '建议下周补货'; }
    else if (daysOfCover <= 30) { riskLevel2 = 'Monitor'; rec = '定期监控库存水平'; }
    else { return null; }
    return { asin: p.asin, sku: p.sku, name: p.name, currentStock: p.fba_stock, daysOfCover, riskLevel: riskLevel2, recommendation: rec };
  }).filter(Boolean).slice(0, 6);

  // Voice of Customer
  const voc = db.voice_of_customer;

  // Recent Cases
  const cases = db.recent_cases;

  // 7天销售趋势(小图用)
  const salesTrend = db.performance.slice(-7).map(p => ({ date: p.date.slice(5), sales: p.sales, orders: p.orders }));

  res.json({
    salesSnapshot: {
      todayOrders: todayOrders.length, yesterdayOrders: yesterdayOrders.length,
      todaySales, yesterdaySales, last7sales, last7orders, last7profit,
      todayProfit: +(todaySales * 0.22).toFixed(2)
    },
    accountHealth: { rating: ah.rating, ratingColor: ah.rating_color, riskLevel, riskColor,
      metrics: ah.metrics, policyCompliance: ah.policy_compliance },
    actionCenter: actionItems,
    performanceNotifications: perfNotifs,
    inventoryAlerts,
    voiceOfCustomer: voc,
    recentCases: cases,
    salesTrend
  });
});

// -- 商品列表 --
app.get('/api/products', (req, res) => {
  const db = loadDB();
  const { page = 1, limit = 20, search, category, status, stock_status } = req.query;
  let products = [...db.products].sort((a, b) => a.sales_rank - b.sales_rank);

  if (search) {
    const s = search.toLowerCase();
    products = products.filter(p => p.sku.toLowerCase().includes(s) || p.name.toLowerCase().includes(s) || p.asin.toLowerCase().includes(s));
  }
  if (category) products = products.filter(p => p.category === category);
  if (status) products = products.filter(p => p.status === status);
  if (stock_status === 'out') products = products.filter(p => p.fba_stock === 0);
  if (stock_status === 'low') products = products.filter(p => p.fba_stock > 0 && p.fba_stock < 50);
  if (stock_status === 'healthy') products = products.filter(p => p.fba_stock >= 50);

  const total = products.length;
  const start = (Number(page) - 1) * Number(limit);
  res.json({ products: products.slice(start, start + Number(limit)), total, page: Number(page), limit: Number(limit) });
});

app.get('/api/products/:id', (req, res) => {
  const db = loadDB();
  const product = db.products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(product);
});

app.put('/api/products/:id', (req, res) => {
  const db = loadDB();
  const product = db.products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Not found' });
  const { price, fba_stock, status } = req.body;
  if (price != null) product.price = price;
  if (fba_stock != null) product.fba_stock = fba_stock;
  if (status != null) product.status = status;
  saveDB(db);
  res.json({ success: true, product });
});

// -- 订单 --
app.get('/api/orders', (req, res) => {
  const db = loadDB();
  const { status, page = 1, limit = 20, date_from, date_to, fulfillment } = req.query;
  let orders = [...db.orders].sort((a, b) => b.order_date.localeCompare(a.order_date));
  if (status && status !== 'all') orders = orders.filter(o => o.status === status);
  if (fulfillment && fulfillment !== 'all') orders = orders.filter(o => o.fulfillment === fulfillment);
  if (date_from) orders = orders.filter(o => o.order_date >= date_from);
  if (date_to) orders = orders.filter(o => o.order_date <= date_to);

  const total = orders.length;
  const start = (Number(page) - 1) * Number(limit);
  res.json({ orders: orders.slice(start, start + Number(limit)), total, page: Number(page), limit: Number(limit) });
});

app.put('/api/orders/:id', (req, res) => {
  const db = loadDB();
  const order = db.orders.find(o => o.id === parseInt(req.params.id));
  if (!order) return res.status(404).json({ error: 'Not found' });
  order.status = req.body.status;
  if (req.body.tracking) order.tracking = req.body.tracking;
  saveDB(db);
  res.json({ success: true });
});

// -- 退货 --
app.get('/api/returns', (req, res) => {
  const db = loadDB();
  const { status } = req.query;
  let returns = [...db.returns].sort((a, b) => b.return_date.localeCompare(a.return_date));
  if (status && status !== 'all') returns = returns.filter(r => r.status === status);
  res.json({ returns, total: returns.length });
});

// -- FBA 入库货件 --
app.get('/api/inbound-shipments', (req, res) => {
  const db = loadDB();
  const shipments = [...db.inbound_shipments].sort((a, b) => b.created_date.localeCompare(a.created_date));
  res.json({ shipments, total: shipments.length });
});

// -- 广告活动 --
app.get('/api/campaigns', (req, res) => {
  const db = loadDB();
  const campaigns = [...db.campaigns].sort((a, b) => b.start_date.localeCompare(a.start_date)).map(c => {
    const ctr = c.impressions > 0 ? +((c.clicks / c.impressions) * 100).toFixed(2) : 0;
    const cpc = c.clicks > 0 ? +(c.spend / c.clicks).toFixed(2) : 0;
    const acos = c.sales > 0 ? +((c.spend / c.sales) * 100).toFixed(2) : 0;
    const roas = c.spend > 0 ? +(c.sales / c.spend).toFixed(2) : 0;
    return { ...c, ctr, cpc, acos, roas };
  });
  res.json(campaigns);
});

app.get('/api/campaigns/:id', (req, res) => {
  const db = loadDB();
  const campaign = db.campaigns.find(c => c.id === parseInt(req.params.id));
  if (!campaign) return res.status(404).json({ error: 'Not found' });
  const ctr = campaign.impressions > 0 ? +((campaign.clicks / campaign.impressions) * 100).toFixed(2) : 0;
  const cpc = campaign.clicks > 0 ? +(campaign.spend / campaign.clicks).toFixed(2) : 0;
  const acos = campaign.sales > 0 ? +((campaign.spend / campaign.sales) * 100).toFixed(2) : 0;
  const roas = campaign.spend > 0 ? +(campaign.sales / campaign.spend).toFixed(2) : 0;
  // 30天趋势
  const trend = [];
  for (let d = 29; d >= 0; d--) {
    const date = daysAgoDate(d);
    const factor = 1 + (d - 15) * 0.02 + randomFloat(-0.15, 0.15);
    const dailySpend = +(campaign.spend / 30 * Math.max(0, factor)).toFixed(2);
    const dailySales = +(campaign.sales / 30 * Math.max(0, factor * randomFloat(0.8, 1.2))).toFixed(2);
    const dailyAcos = dailySales > 0 ? +((dailySpend / dailySales) * 100).toFixed(2) : 0;
    trend.push({ date, spend: dailySpend, sales: dailySales, acos: dailyAcos });
  }
  // 关联关键词
  const keywords = db.campaign_keywords.filter(k => k.campaignId === campaign.campaignId).map(k => {
    const kctr = k.impressions > 0 ? +((k.clicks / k.impressions) * 100).toFixed(2) : 0;
    const kacos = k.sales > 0 ? +((k.spend / k.sales) * 100).toFixed(2) : 0;
    const kroas = k.spend > 0 ? +(k.sales / k.spend).toFixed(2) : 0;
    return { ...k, ctr: kctr, acos: kacos, roas: kroas };
  });
  res.json({ ...campaign, ctr, cpc, acos, roas, trend, keywords });
});

app.put('/api/campaigns/:id', (req, res) => {
  const db = loadDB();
  const campaign = db.campaigns.find(c => c.id === parseInt(req.params.id));
  if (!campaign) return res.status(404).json({ error: 'Not found' });
  const { budget, status } = req.body;
  if (budget != null) campaign.budget = budget;
  if (status != null) campaign.status = status;
  saveDB(db);
  res.json({ success: true });
});

app.post('/api/campaigns', (req, res) => {
  const db = loadDB();
  const { name, type, budget, targeting, relatedAsin } = req.body;
  const newCampaign = {
    id: db.nextId.campaigns++,
    campaignId: 'SP-A' + String(db.nextId.campaigns).padStart(3, '0'),
    name, type, budget: Number(budget), spend: 0, sales: 0, orders: 0,
    impressions: 0, clicks: 0,
    status: 'running', targeting: targeting || '自动',
    start_date: daysAgoDate(0), end_date: '',
    relatedAsin: relatedAsin || ''
  };
  db.campaigns.push(newCampaign);
  saveDB(db);
  res.json({ success: true, campaign: newCampaign });
});

// -- 广告关键词表现 --
app.get('/api/campaign-keywords', (req, res) => {
  const db = loadDB();
  const { campaignId } = req.query;
  let data = db.campaign_keywords;
  if (campaignId) data = data.filter(k => k.campaignId === campaignId);
  const result = data.map(k => {
    const ctr = k.impressions > 0 ? +((k.clicks / k.impressions) * 100).toFixed(2) : 0;
    const acos = k.sales > 0 ? +((k.spend / k.sales) * 100).toFixed(2) : 0;
    const roas = k.spend > 0 ? +(k.sales / k.spend).toFixed(2) : 0;
    return { ...k, ctr, acos, roas };
  });
  res.json(result);
});

// -- 搜索词报告 --
app.get('/api/search-terms', (req, res) => {
  const db = loadDB();
  const result = db.search_terms.map(s => {
    const ctr = s.impressions > 0 ? +((s.clicks / s.impressions) * 100).toFixed(2) : 0;
    const cvr = s.clicks > 0 ? +((s.orders / s.clicks) * 100).toFixed(2) : 0;
    const acos = s.sales > 0 ? +((s.spend / s.sales) * 100).toFixed(2) : 0;
    return { ...s, ctr, cvr, acos };
  });
  res.json(result);
});

// -- 库存预测 --
app.get('/api/inventory-planning', (req, res) => {
  const db = loadDB();
  const data = db.inventory_planning.map(p => {
    const daysOfCover = p.dailySales > 0 ? +(p.availableStock / p.dailySales).toFixed(1) : 999;
    const projectedOOS = new Date();
    projectedOOS.setDate(projectedOOS.getDate() + Math.floor(daysOfCover));
    const projectedOOSDate = projectedOOS.toISOString().split('T')[0];
    const restockQty = Math.ceil((p.leadTimeDays + p.safetyDays) * p.dailySales);
    // Health Score (0-100)
    let healthScore = 50;
    if (daysOfCover > 60) healthScore = 90 + randomInt(0, 10);
    else if (daysOfCover > 30) healthScore = 70 + randomInt(0, 20);
    else if (daysOfCover > 15) healthScore = 40 + randomInt(0, 30);
    else healthScore = randomInt(5, 35);
    let status = 'Healthy';
    if (daysOfCover < 15) status = 'Critical';
    else if (daysOfCover <= 30) status = 'Warning';
    return { ...p, daysOfCover, projectedOOSDate, restockQty, healthScore: Math.min(100, healthScore), status };
  });
  res.json(data);
});

app.get('/api/inventory-planning/:id', (req, res) => {
  const db = loadDB();
  const p = db.inventory_planning.find(ip => ip.id === parseInt(req.params.id));
  if (!p) return res.status(404).json({ error: 'Not found' });
  const daysOfCover = p.dailySales > 0 ? +(p.availableStock / p.dailySales).toFixed(1) : 999;
  const projectedOOS = new Date();
  projectedOOS.setDate(projectedOOS.getDate() + Math.floor(daysOfCover));
  const restockQty = Math.ceil((p.leadTimeDays + p.safetyDays) * p.dailySales);
  let healthScore = 50;
  if (daysOfCover > 60) healthScore = 90 + randomInt(0, 10);
  else if (daysOfCover > 30) healthScore = 70 + randomInt(0, 20);
  else if (daysOfCover > 15) healthScore = 40 + randomInt(0, 30);
  else healthScore = randomInt(5, 35);
  let status = 'Healthy';
  if (daysOfCover < 15) status = 'Critical';
  else if (daysOfCover <= 30) status = 'Warning';
  let risk = ''; let recommendation = '';
  if (daysOfCover < 15) {
    risk = 'Potential Stockout';
    recommendation = `Send FBA Shipment Within ${Math.max(1, Math.floor(p.leadTimeDays/4))} Days · Minimum ${restockQty} units`;
  } else if (daysOfCover > 90) {
    risk = 'Overstock';
    recommendation = 'Reduce Purchase Quantity · Consider Promotional Campaign';
  } else if (daysOfCover < 30 && p.inboundStock === 0) {
    risk = 'No Inbound + Low Cover';
    recommendation = 'Create Shipment Immediately · Expedited Shipping Recommended';
  } else {
    risk = 'Healthy';
    recommendation = 'No Action Required · Monitor Weekly';
  }
  // 30天趋势
  const trend = [];
  for (let d = 29; d >= 0; d--) {
    const date = daysAgoDate(d);
    const stock = Math.max(0, Math.round(p.availableStock + (30 - d) * (p.inboundStock/30) - d * p.dailySales * randomFloat(0.85, 1.15)));
    const dailyS = +(p.dailySales * randomFloat(0.7, 1.3)).toFixed(1);
    const cover = dailyS > 0 ? +(stock / dailyS).toFixed(1) : 999;
    trend.push({ date, stock, sales: dailyS, cover });
  }
  res.json({ ...p, daysOfCover, projectedOOSDate: projectedOOS.toISOString().split('T')[0], restockQty, healthScore: Math.min(100, healthScore), status, risk, recommendation, trend });
});

// -- 产品利润 --
app.get('/api/product-profitability', (req, res) => {
  const db = loadDB();
  const { sort } = req.query;
  let data = db.product_profitability.map(p => {
    const totalCost = p.productCost + p.fbaFee + p.storageFee + p.advertisingSpend + p.refundAmount;
    const netProfit = +(p.salesRevenue - totalCost).toFixed(2);
    const margin = p.salesRevenue > 0 ? +((netProfit / p.salesRevenue) * 100).toFixed(1) : 0;
    const profitPerUnit = p.unitsSold > 0 ? +(netProfit / p.unitsSold).toFixed(2) : 0;
    let status = 'Healthy';
    if (margin > 25) status = 'Excellent';
    else if (margin < 10 && margin >= 0) status = 'Needs Improvement';
    else if (margin < 0) status = 'Loss';
    return { ...p, totalCost: +totalCost.toFixed(2), netProfit, margin, profitPerUnit, status };
  });
  if (sort === 'profit') data.sort((a, b) => b.netProfit - a.netProfit);
  else if (sort === 'margin') data.sort((a, b) => b.margin - a.margin);
  else if (sort === 'sales') data.sort((a, b) => b.unitsSold - a.unitsSold);
  res.json(data);
});

app.get('/api/product-profitability/:id', (req, res) => {
  const db = loadDB();
  const p = db.product_profitability.find(pp => pp.id === parseInt(req.params.id));
  if (!p) return res.status(404).json({ error: 'Not found' });
  const totalCost = p.productCost + p.fbaFee + p.storageFee + p.advertisingSpend + p.refundAmount;
  const netProfit = +(p.salesRevenue - totalCost).toFixed(2);
  const margin = p.salesRevenue > 0 ? +((netProfit / p.salesRevenue) * 100).toFixed(1) : 0;
  const profitPerUnit = p.unitsSold > 0 ? +(netProfit / p.unitsSold).toFixed(2) : 0;
  let status = 'Healthy';
  if (margin > 25) status = 'Excellent';
  else if (margin < 10 && margin >= 0) status = 'Needs Improvement';
  else if (margin < 0) status = 'Loss';
  // 运营分析
  let risk = '', rec = '';
  const adRatio = p.advertisingSpend / (p.salesRevenue || 1);
  const refundRatio = p.refundAmount / (p.salesRevenue || 1);
  if (margin < 0) { risk = 'Loss Product'; rec = 'Review Advertising Strategy · Consider Price Adjustment or Discontinuation'; }
  else if (adRatio > 0.20) { risk = 'High Advertising Cost'; rec = 'Optimize Keywords · Reduce ACOS · Pause Underperforming Campaigns'; }
  else if (margin < 10) { risk = 'Low Margin'; rec = 'Increase Price · Reduce Cost · Optimize FBA Fees'; }
  else if (refundRatio > 0.05) { risk = 'High Refund Rate'; rec = 'Review Product Quality · Improve Listing Accuracy · Check Packaging'; }
  else { risk = 'Healthy'; rec = 'No Action Required · Continue Monitoring'; }
  // 30天趋势
  const trend = [];
  for (let d = 29; d >= 0; d--) {
    const date = daysAgoDate(d);
    const factor = 1 + (d - 15) * 0.01 + randomFloat(-0.1, 0.1);
    const dailyRev = +(p.salesRevenue / 30 * Math.max(0, factor)).toFixed(2);
    const dailyCost = +(totalCost / 30 * Math.max(0, factor * randomFloat(0.9, 1.1))).toFixed(2);
    const dailyProfit = +(dailyRev - dailyCost).toFixed(2);
    const dailyMargin = dailyRev > 0 ? +((dailyProfit / dailyRev) * 100).toFixed(1) : 0;
    trend.push({ date, revenue: dailyRev, cost: dailyCost, profit: dailyProfit, margin: dailyMargin });
  }
  res.json({ ...p, totalCost: +totalCost.toFixed(2), netProfit, margin, profitPerUnit, status, risk, rec, trend });
});

// -- 利润趋势 --
app.get('/api/profit-trends', (req, res) => {
  const db = loadDB();
  const days = Number(req.query.days) || 30;
  const data = db.profit_trends.slice(-days);
  res.json(data);
});

// -- 账户状况 --
app.get('/api/account-health', (req, res) => {
  const db = loadDB();
  res.json(db.account_health);
});

// -- 绩效数据 --
app.get('/api/performance', (req, res) => {
  const db = loadDB();
  const days = Number(req.query.days) || 30;
  const data = db.performance.slice(-days);
  res.json(data);
});

// -- 业务报告 --
app.get('/api/business-reports', (req, res) => {
  const db = loadDB();
  const reports = db.business_reports.map(r => ({
    ...r,
    cvr: r.sessions > 0 ? +((r.orders / r.sessions) * 100).toFixed(1) : 0,
    ctr: r.sessions > 0 ? +((r.pageViews / r.sessions)).toFixed(1) : 0
  }));
  res.json(reports);
});

// -- 关键词报告 --
app.get('/api/keyword-reports', (req, res) => {
  const db = loadDB();
  const reports = db.keyword_reports.map(k => ({
    ...k,
    ctr: k.impressions > 0 ? +((k.clicks / k.impressions) * 100).toFixed(1) : 0,
    cvr: k.clicks > 0 ? +((k.orders / k.clicks) * 100).toFixed(1) : 0
  }));
  res.json(reports);
});

app.get('/api/keyword-reports/:id', (req, res) => {
  const db = loadDB();
  const kw = db.keyword_reports.find(k => k.id === parseInt(req.params.id));
  if (!kw) return res.status(404).json({ error: 'Not found' });
  const ctr = kw.impressions > 0 ? +((kw.clicks / kw.impressions) * 100).toFixed(1) : 0;
  const cvr = kw.clicks > 0 ? +((kw.orders / kw.clicks) * 100).toFixed(1) : 0;
  // 生成30天趋势
  const trend = [];
  for (let d = 29; d >= 0; d--) {
    const date = daysAgoDate(d);
    const baseRank = kw.currentRank - kw.rankChange;
    const rankVar = Math.round(baseRank + (kw.rankChange * (30 - d) / 30) + randomFloat(-3, 3));
    const clippedRank = Math.max(1, Math.round(rankVar));
    const dailyImpressions = Math.floor(kw.impressions / 30 * randomFloat(0.7, 1.3));
    const dailyClicks = Math.floor(kw.clicks / 30 * randomFloat(0.6, 1.4));
    const dailyOrders = Math.floor(kw.orders / 30 * randomFloat(0.5, 1.5));
    trend.push({ date, rank: clippedRank, impressions: dailyImpressions, clicks: dailyClicks, orders: dailyOrders });
  }
  res.json({ ...kw, ctr, cvr, trend });
});

// -- 定价数据 --
app.get('/api/pricing', (req, res) => {
  const db = loadDB();
  const { page = 1, limit = 20, alert } = req.query;
  let products = [...db.products].filter(p => p.status === 'active');

  if (alert === 'buybox_lost') products = products.filter(p => p.buy_box_pct < 80);
  if (alert === 'price_low') products = products.filter(p => p.price < p.cost * 1.1);
  if (alert === 'price_high') products = products.filter(p => p.price > p.buy_box_price * 1.15);

  // 计算 Buy Box 赢得率
  const totalActive = products.length;
  const buyboxWinners = products.filter(p => p.buy_box_pct >= 85).length;
  const buyboxLosers = products.filter(p => p.buy_box_pct < 80).length;

  const start = (Number(page) - 1) * Number(limit);
  res.json({
    products: products.slice(start, start + Number(limit)),
    total: products.length, page: Number(page), limit: Number(limit),
    summary: {
      total_active: totalActive,
      buybox_win_rate: totalActive > 0 ? +((buyboxWinners / totalActive) * 100).toFixed(1) : 0,
      buybox_losers: buyboxLosers,
      price_alerts: products.filter(p => p.price < p.cost * 1.1).length
    }
  });
});

app.put('/api/pricing/:id', (req, res) => {
  const db = loadDB();
  const product = db.products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Not found' });
  if (req.body.price != null) product.price = req.body.price;
  saveDB(db);
  res.json({ success: true });
});

// -- 付款 --
app.get('/api/payments', (req, res) => {
  const db = loadDB();
  const { days = 30 } = req.query;
  const cutoff = daysAgoDate(Number(days) - 1);
  let payments = db.payments.filter(p => p.date >= cutoff);
  payments.sort((a, b) => b.date.localeCompare(a.date));

  const totalIncome = +payments.filter(p => p.amount > 0).reduce((s, p) => s + p.amount, 0).toFixed(2);
  const totalExpense = +payments.filter(p => p.amount < 0).reduce((s, p) => s + Math.abs(p.amount), 0).toFixed(2);
  const netIncome = +(totalIncome - totalExpense).toFixed(2);
  const currentBalance = payments.length > 0 ? payments[0].balance : 0;

  res.json({
    payments, total: payments.length,
    summary: { total_income: totalIncome, total_expense: totalExpense, net_income: netIncome, current_balance: currentBalance }
  });
});

// -- A+ 商品描述 --
app.get('/api/aplus-content', (req, res) => {
  const db = loadDB();
  res.json(db.aplus_content);
});

// -- Vine 计划 --
app.get('/api/vine', (req, res) => {
  const db = loadDB();
  res.json(db.vine_enrollments);
});

// -- 秒杀 --
app.get('/api/lightning-deals', (req, res) => {
  const db = loadDB();
  res.json(db.lightning_deals);
});

// -- 优惠券 --
app.get('/api/coupons', (req, res) => {
  const db = loadDB();
  res.json(db.coupons);
});

app.put('/api/coupons/:id', (req, res) => {
  const db = loadDB();
  const coupon = db.coupons.find(c => c.id === parseInt(req.params.id));
  if (!coupon) return res.status(404).json({ error: 'Not found' });
  if (req.body.status) coupon.status = req.body.status;
  saveDB(db);
  res.json({ success: true });
});

app.post('/api/coupons', (req, res) => {
  const db = loadDB();
  const { name, coupon_id, product_name, asin, discount_type, discount_value, budget, spent, redemptions, start_date, end_date, status } = req.body;
  const newCoupon = {
    id: db.coupons.length > 0 ? Math.max(...db.coupons.map(c => c.id)) + 1 : 1,
    coupon_id: coupon_id || ('CPN-' + String(Math.floor(Math.random() * 90000 + 10000))),
    name, product_name: product_name || '', asin: asin || '',
    discount_type: discount_type || 'percentage',
    discount_value: Number(discount_value) || 15,
    budget: Number(budget) || 500,
    spent: spent || 0,
    redemptions: redemptions || 0,
    start_date: start_date || daysAgoDate(0),
    end_date: end_date || daysAgoDate(-30),
    status: status || 'active'
  };
  db.coupons.push(newCoupon);
  saveDB(db);
  res.json({ success: true, coupon: newCoupon });
});

// -- 管理促销 --
app.get('/api/promotions', (req, res) => {
  const db = loadDB();
  res.json(db.promotions);
});

// -- 配送模板 --
app.get('/api/shipping-templates', (req, res) => {
  const db = loadDB();
  res.json(db.shipping_templates);
});

// -- 绩效通知 --
app.get('/api/performance-notifications', (req, res) => {
  const db = loadDB();
  res.json(db.performance_notifications);
});

app.put('/api/performance-notifications/:id', (req, res) => {
  const db = loadDB();
  const notif = db.performance_notifications.find(n => n.id === parseInt(req.params.id));
  if (!notif) return res.status(404).json({ error: 'Not found' });
  if (req.body.is_read != null) notif.is_read = req.body.is_read;
  saveDB(db);
  res.json({ success: true });
});

// -- 添加商品 --
app.post('/api/products', (req, res) => {
  const db = loadDB();
  const { sku, name, price, cost, category, fba_stock } = req.body;
  const newProduct = {
    id: db.nextId.products++,
    sku: sku || ('SKU-' + String(db.nextId.products).padStart(3, '0')),
    name: name || '新商品',
    asin: 'B' + String(Math.random()).slice(2, 11).toUpperCase(),
    price: Number(price) || 19.99,
    cost: Number(cost) || 8.00,
    fba_stock: Number(fba_stock) || 100,
    reserved_stock: 0, inbound_qty: 0, available_qty: 100,
    category: category || '电子产品',
    sales_rank: 50000,
    status: 'active',
    image: '📦',
    buy_box_pct: 0, competitor_count: 0, lowest_price: Number(price) || 19.99,
    buy_box_price: Number(price) || 19.99, age_days: 0, fulfillment: 'FBA'
  };
  db.products.push(newProduct);
  saveDB(db);
  res.json({ success: true, product: newProduct });
});

// -- 运营训练任务 --
app.get('/api/operation-tasks', (req, res) => {
  const db = loadDB();
  res.json(db.operation_tasks);
});

app.get('/api/operation-tasks/:taskId', (req, res) => {
  const db = loadDB();
  const task = db.operation_tasks.find(t => t.taskId === req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

// -- 每日挑战 --
app.get('/api/daily-challenges', (req, res) => {
  const db = loadDB();
  const today = daysAgoDate(0);
  // 用日期作为种子选出每日挑战（3个任务）
  const seed = today.split('-').reduce((s, v) => s + parseInt(v), 0);
  const tasks = db.operation_tasks;
  const indices = [];
  for (let i = 0; i < 3; i++) {
    indices.push((seed + i * 7) % tasks.length);
  }
  const challenges = indices.map((idx, i) => ({
    ...tasks[idx],
    challengeIndex: i + 1,
    date: today
  }));
  res.json(challenges);
});

// -- 提交答案 --
app.post('/api/submit-answer', (req, res) => {
  const db = loadDB();
  const { taskId, answer } = req.body;
  const task = db.operation_tasks.find(t => t.taskId === taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const isCorrect = answer === task.correctAnswer;
  // 更新评分
  const ps = db.performance_score;
  ps.tasksCompleted++;
  if (isCorrect) {
    ps.correctCount++;
    ps.totalScore += task.impactScore;
  }
  ps.correctRate = +(ps.correctCount / ps.tasksCompleted * 100).toFixed(1);
  // 更新连续天数
  const today = daysAgoDate(0);
  if (ps.lastTaskDate === today) {
    // 同一天不更新streak
  } else {
    const yesterday = daysAgoDate(1);
    if (ps.lastTaskDate === yesterday || ps.lastTaskDate === null) {
      ps.streak++;
    } else {
      ps.streak = 1;
    }
  }
  ps.lastTaskDate = today;
  // 更新等级
  if (ps.totalScore >= 800) ps.level = 'Expert';
  else if (ps.totalScore >= 500) ps.level = 'Advanced';
  else if (ps.totalScore >= 200) ps.level = 'Intermediate';
  else ps.level = 'Beginner';
  // 更新技能统计
  if (!ps.skillStats[task.taskType]) ps.skillStats[task.taskType] = { completed: 0, correct: 0 };
  ps.skillStats[task.taskType].completed++;
  if (isCorrect) ps.skillStats[task.taskType].correct++;
  // 计算最强/最弱
  let best = '—', worst = '—', bestRate = -1, worstRate = 2;
  for (const [skill, stats] of Object.entries(ps.skillStats)) {
    if (stats.completed >= 2) {
      const rate = stats.correct / stats.completed;
      if (rate > bestRate) { bestRate = rate; best = skill; }
      if (rate < worstRate) { worstRate = rate; worst = skill; }
    }
  }
  ps.strongestSkill = best;
  ps.weakestSkill = worst;
  // 添加到历史
  ps.taskHistory.push({
    taskId, taskType: task.taskType, title: task.title,
    difficulty: task.difficulty, answer, isCorrect,
    scoreEarned: isCorrect ? task.impactScore : 0,
    date: today
  });
  saveDB(db);
  res.json({
    isCorrect,
    correctAnswer: task.correctAnswer,
    explanation: task.explanation,
    impactScore: task.impactScore,
    scoreEarned: isCorrect ? task.impactScore : 0,
    performanceScore: ps
  });
});

// -- 评分 --
app.get('/api/performance-score', (req, res) => {
  const db = loadDB();
  res.json(db.performance_score);
});

// ==================== Catalog 管理 API ====================

// -- Manage Listings --
app.get('/api/listings', (req, res) => {
  const db = loadDB();
  let products = [...db.products];
  const search = (req.query.search || '').toLowerCase();
  if (search) {
    products = products.filter(p => p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search) || p.asin.toLowerCase().includes(search));
  }
  const status = req.query.status;
  if (status && status !== 'all') {
    products = products.filter(p => p.status === status);
  }
  const ql = req.query.quality;
  if (ql && ql !== 'all') {
    products = products.filter(p => p.quality_level === ql);
  }
  const sort = req.query.sort || 'date';
  if (sort === 'quality') products.sort((a, b) => b.quality_score - a.quality_score);
  else if (sort === 'sales') products.sort((a, b) => b.sales_rank - a.sales_rank);
  else if (sort === 'price') products.sort((a, b) => a.price - b.price);
  else products.sort((a, b) => b.last_modified.localeCompare(a.last_modified));

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const total = products.length;
  const paged = products.slice((page - 1) * limit, page * limit);

  const listings = paged.map(p => ({
    id: p.id, asin: p.asin, sku: p.sku, name: p.name, title: p.title,
    image: p.main_image, price: p.price, fba_stock: p.fba_stock, status: p.status,
    buy_box_pct: p.buy_box_pct, quality_score: p.quality_score, quality_level: p.quality_level,
    review_status: p.review_status, category: p.category, brand: p.brand,
    last_modified: p.last_modified, fulfillment: p.fulfillment
  }));
  res.json({ listings, page, limit, total });
});

// -- Listing Detail --
app.get('/api/listings/:id', (req, res) => {
  const db = loadDB();
  const p = db.products.find(p => p.id === parseInt(req.params.id));
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});

// -- Update Listing --
app.put('/api/listings/:id', (req, res) => {
  const db = loadDB();
  const p = db.products.find(p => p.id === parseInt(req.params.id));
  if (!p) return res.status(404).json({ error: 'Not found' });
  const { title, brand, manufacturer, price, fba_stock, condition, fulfillment,
          bullet_points, description, search_terms, backend_keywords, main_image } = req.body;
  if (title !== undefined) p.title = title;
  if (brand !== undefined) p.brand = brand;
  if (manufacturer !== undefined) p.manufacturer = manufacturer;
  if (price !== undefined) p.price = Number(price);
  if (fba_stock !== undefined) p.fba_stock = Number(fba_stock);
  if (condition !== undefined) p.condition = condition;
  if (fulfillment !== undefined) p.fulfillment = fulfillment;
  if (bullet_points !== undefined) p.bullet_points = bullet_points;
  if (description !== undefined) p.description = description;
  if (search_terms !== undefined) p.search_terms = search_terms;
  if (backend_keywords !== undefined) p.backend_keywords = backend_keywords;
  if (main_image !== undefined) p.main_image = main_image;
  p.last_modified = daysAgoDate(0);
  p.name = p.title || p.name;
  saveDB(db);
  // 添加历史记录
  db.listing_history.unshift({
    id: db.listing_history.length + 1,
    asin: p.asin, sku: p.sku, productName: p.name,
    action: 'Updated Listing', detail: 'Listing 内容已更新',
    user: '卖家 (yunsui2)', date: daysAgoDate(0), status: 'Completed'
  });
  res.json({ success: true, product: p });
});

// -- Submit for Review --
app.post('/api/listings/:id/submit-review', (req, res) => {
  const db = loadDB();
  const p = db.products.find(p => p.id === parseInt(req.params.id));
  if (!p) return res.status(404).json({ error: 'Not found' });
  p.review_status = 'Pending Review';
  p.last_modified = daysAgoDate(0);
  saveDB(db);
  db.listing_history.unshift({
    id: db.listing_history.length + 1,
    asin: p.asin, sku: p.sku, productName: p.name,
    action: 'Submitted for Review', detail: '已提交审核，等待 Amazon 审核团队处理',
    user: '卖家 (yunsui2)', date: daysAgoDate(0), status: 'Pending'
  });
  res.json({ success: true, review_status: 'Pending Review' });
});

// -- Listing Quality Dashboard --
app.get('/api/listing-quality', (req, res) => {
  const db = loadDB();
  const products = db.products;
  const summary = {
    total: products.length,
    excellent: products.filter(p => p.quality_level === 'Excellent').length,
    good: products.filter(p => p.quality_level === 'Good').length,
    needsImprovement: products.filter(p => p.quality_level === 'Needs Improvement').length,
    poor: products.filter(p => p.quality_level === 'Poor').length,
    avgScore: +((products.reduce((s, p) => s + p.quality_score, 0) / products.length).toFixed(1))
  };
  const listings = products.map(p => ({
    id: p.id, asin: p.asin, sku: p.sku, name: p.name, image: p.main_image,
    quality_score: p.quality_score, quality_level: p.quality_level,
    quality_breakdown: p.quality_breakdown,
    issues: [
      p.title.length < 80 ? 'Title Too Short' : null,
      p.bullet_points.length < 5 ? `Only ${p.bullet_points.length} Bullet Points` : null,
      p.gallery_images.length + 1 < 5 ? `Only ${p.gallery_images.length + 1} Images` : null,
      p.description.length < 150 ? 'Description Too Short' : null,
      p.search_terms.split(' ').length < 3 ? 'Keyword Coverage Low' : null
    ].filter(Boolean),
    suggestions: [
      p.title.length < 150 ? `标题建议扩展到 150+ 字符（当前 ${p.title.length} 字符）` : null,
      p.bullet_points.length < 5 ? `建议补充 ${5 - p.bullet_points.length} 条 Bullet Point` : null,
      p.gallery_images.length + 1 < 5 ? `建议上传至少 ${5 - p.gallery_images.length - 1} 张图片` : null,
      p.description.length < 300 ? `商品描述建议扩展到 300+ 字符（当前 ${p.description.length} 字符）` : null,
      p.search_terms.split(' ').length < 3 ? '建议添加更多搜索关键词以提高搜索覆盖率' : null
    ].filter(Boolean)
  }));
  res.json({ summary, listings });
});

// -- Suppressed Listings --
app.get('/api/suppressed-listings', (req, res) => {
  const db = loadDB();
  res.json(db.suppressed_listings);
});

// -- Listing History --
app.get('/api/listings/:id/history', (req, res) => {
  const db = loadDB();
  const p = db.products.find(p => p.id === parseInt(req.params.id));
  if (!p) return res.status(404).json({ error: 'Not found' });
  const history = db.listing_history.filter(h => h.asin === p.asin);
  res.json(history);
});

// ==================== Case Management API ====================

// -- Case 列表 --
app.get('/api/cases', (req, res) => {
  const db = loadDB();
  let cases = [...db.cases];
  const search = (req.query.search || '').toLowerCase();
  if (search) cases = cases.filter(c => c.subject.toLowerCase().includes(search) || c.caseId.toLowerCase().includes(search) || c.relatedAsin.toLowerCase().includes(search));
  const cat = req.query.category;
  if (cat && cat !== 'all') cases = cases.filter(c => c.category === cat);
  const st = req.query.status;
  if (st && st !== 'all') cases = cases.filter(c => c.status === st);
  const pr = req.query.priority;
  if (pr && pr !== 'all') cases = cases.filter(c => c.priority === pr);
  const sort = req.query.sort || 'date';
  if (sort === 'priority') cases.sort((a, b) => { const o = { Critical: 0, High: 1, Medium: 2, Low: 3 }; return o[a.priority] - o[b.priority]; });
  else cases.sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
  res.json(cases);
});

// -- Case Detail --
app.get('/api/cases/:caseId', (req, res) => {
  const db = loadDB();
  const c = db.cases.find(c => c.caseId === req.params.caseId);
  if (!c) return res.status(404).json({ error: 'Case not found' });
  res.json(c);
});

// -- 创建 Case --
app.post('/api/cases', (req, res) => {
  const db = loadDB();
  const { category, subject, description, priority, relatedAsin } = req.body;
  if (!category || !subject || !description) return res.status(400).json({ error: 'Missing required fields: category, subject, description' });
  const newCase = {
    id: db.cases.length + 1,
    caseId: 'CASE-' + (10075 + db.cases.length),
    category, subject, description,
    priority: priority || 'Medium',
    status: 'Open',
    createdDate: daysAgoDate(0),
    lastUpdated: daysAgoDate(0),
    assignedTeam: ['Seller Support', 'FBA Team', 'Catalog Team', 'Account Health Team', 'Advertising Team', 'Compliance Team'][Math.floor(Math.random() * 6)],
    relatedAsin: relatedAsin || '-',
    relatedSku: relatedAsin && relatedAsin !== '-' ? (db.products.find(p => p.asin === relatedAsin)?.sku || '-') : '-',
    timeline: [{ date: daysAgoDate(0), action: 'Case Created', actor: '卖家 (yunsui2)', detail: '提交 Case 请求' }],
    replies: []
  };
  db.cases.push(newCase);
  saveDB(db);
  res.json({ success: true, case: newCase });
});

// -- 回复 Case --
app.post('/api/cases/:caseId/reply', (req, res) => {
  const db = loadDB();
  const c = db.cases.find(c => c.caseId === req.params.caseId);
  if (!c) return res.status(404).json({ error: 'Case not found' });
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });
  const reply = { date: daysAgoDate(0), from: '卖家 (yunsui2)', message, type: 'Seller' };
  c.replies.push(reply);
  c.timeline.push({ date: daysAgoDate(0), action: 'Seller Replied', actor: '卖家 (yunsui2)', detail: message.slice(0, 50) + (message.length > 50 ? '...' : '') });
  c.lastUpdated = daysAgoDate(0);
  if (c.status === 'Open' || c.status === 'Pending Seller Action') c.status = 'Pending Amazon Response';
  saveDB(db);
  res.json({ success: true });
});

// -- 升级 Case --
app.post('/api/cases/:caseId/escalate', (req, res) => {
  const db = loadDB();
  const c = db.cases.find(c => c.caseId === req.params.caseId);
  if (!c) return res.status(404).json({ error: 'Case not found' });
  c.status = 'Escalated';
  c.timeline.push({ date: daysAgoDate(0), action: 'Escalated', actor: '卖家 (yunsui2)', detail: '升级至高级支持团队' });
  c.lastUpdated = daysAgoDate(0);
  saveDB(db);
  res.json({ success: true });
});

// -- 关闭 Case --
app.post('/api/cases/:caseId/close', (req, res) => {
  const db = loadDB();
  const c = db.cases.find(c => c.caseId === req.params.caseId);
  if (!c) return res.status(404).json({ error: 'Case not found' });
  c.status = 'Closed';
  c.timeline.push({ date: daysAgoDate(0), action: 'Closed', actor: '卖家 (yunsui2)', detail: 'Case 已关闭' });
  c.lastUpdated = daysAgoDate(0);
  saveDB(db);
  res.json({ success: true });
});

// -- Case Templates --
app.get('/api/case-templates', (req, res) => {
  const db = loadDB();
  res.json(db.case_templates);
});

// -- Case Analytics --
app.get('/api/case-analytics', (req, res) => {
  const db = loadDB();
  const cs = db.cases;
  const total = cs.length;
  const openC = cs.filter(c => c.status === 'Open' || c.status === 'Pending Amazon Response' || c.status === 'Pending Seller Action').length;
  const resolvedC = cs.filter(c => c.status === 'Resolved' || c.status === 'Closed').length;
  const escalatedC = cs.filter(c => c.status === 'Escalated').length;
  // 平均解决时间(天)
  const resolvedCases = cs.filter(c => c.status === 'Resolved' || c.status === 'Closed');
  const avgResolveDays = resolvedCases.length > 0 ? Math.round(resolvedCases.reduce((s, c) => {
    const created = new Date(c.createdDate).getTime();
    const resolved = new Date(c.lastUpdated).getTime();
    return s + (resolved - created) / (1000 * 60 * 60 * 24);
  }, 0) / resolvedCases.length) : 0;

  // 按分类统计
  const byCategory = {};
  cs.forEach(c => {
    if (!byCategory[c.category]) byCategory[c.category] = { total: 0, open: 0, resolved: 0 };
    byCategory[c.category].total++;
    if (c.status === 'Open' || c.status === 'Pending Amazon Response' || c.status === 'Pending Seller Action') byCategory[c.category].open++;
    if (c.status === 'Resolved' || c.status === 'Closed') byCategory[c.category].resolved++;
  });

  // 30天趋势
  const trend = [];
  for (let d = 29; d >= 0; d--) {
    const date = daysAgoDate(d);
    const createdToday = cs.filter(c => c.createdDate === date).length;
    const resolvedToday = cs.filter(c => c.lastUpdated === date && (c.status === 'Resolved' || c.status === 'Closed')).length;
    trend.push({ date: date.slice(5), created: createdToday, resolved: resolvedToday });
  }

  res.json({ summary: { total, open: openC, resolved: resolvedC, escalated: escalatedC, avgResolveDays }, byCategory, trend });
});

// -- Case Suggestions --
app.get('/api/case-suggestions', (req, res) => {
  const db = loadDB();
  res.json(db.case_suggestions || []);
});

// ==================== Policy & Compliance API ====================

// -- Policy Violations --
app.get('/api/policy-violations', (req, res) => {
  const db = loadDB();
  let pvs = [...db.policy_violations];
  const st = req.query.status;
  if (st && st !== 'all') pvs = pvs.filter(p => p.status === st);
  res.json(pvs);
});

app.get('/api/policy-violations/:id', (req, res) => {
  const db = loadDB();
  const pv = db.policy_violations.find(p => p.id === parseInt(req.params.id));
  if (!pv) return res.status(404).json({ error: 'Not found' });
  res.json(pv);
});

app.post('/api/policy-violations/:id/appeal', (req, res) => {
  const db = loadDB();
  const pv = db.policy_violations.find(p => p.id === parseInt(req.params.id));
  if (!pv) return res.status(404).json({ error: 'Not found' });
  pv.status = 'Appealed';
  pv.lastUpdated = daysAgoDate(0);
  saveDB(db);
  res.json({ success: true, status: 'Appealed' });
});

// -- IP Complaints --
app.get('/api/ip-complaints', (req, res) => {
  const db = loadDB();
  res.json(db.ip_complaints);
});

app.get('/api/ip-complaints/:id', (req, res) => {
  const db = loadDB();
  const ipc = db.ip_complaints.find(c => c.id === parseInt(req.params.id));
  if (!ipc) return res.status(404).json({ error: 'Not found' });
  res.json(ipc);
});

app.post('/api/ip-complaints/:id/appeal', (req, res) => {
  const db = loadDB();
  const ipc = db.ip_complaints.find(c => c.id === parseInt(req.params.id));
  if (!ipc) return res.status(404).json({ error: 'Not found' });
  ipc.status = 'Appealed';
  ipc.lastUpdated = daysAgoDate(0);
  saveDB(db);
  res.json({ success: true, status: 'Appealed' });
});

// -- Product Compliance --
app.get('/api/product-compliance', (req, res) => {
  const db = loadDB();
  res.json(db.product_compliances);
});

// -- Risk Center --
app.get('/api/risk-center', (req, res) => {
  const db = loadDB();
  const risks = [];
  // ODR 风险
  const ah = db.account_health;
  const odrMetric = ah.metrics.find(m => m.name === '订单缺陷率');
  if (odrMetric && odrMetric.status !== 'good') {
    risks.push({ type: 'ODR Above Threshold', severity: odrMetric.status === 'bad' ? 'Critical' : 'High', source: 'Account Health', detail: `订单缺陷率 ${odrMetric.current}% (目标 < ${odrMetric.target}%)`, link: 'account-health', suggestedAction: '提交行动计划(POA)降低订单缺陷率' });
  }
  // 迟发率
  const lsMetric = ah.metrics.find(m => m.name === '迟发率');
  if (lsMetric && lsMetric.status !== 'good') {
    risks.push({ type: 'Late Shipment Rate', severity: lsMetric.status === 'bad' ? 'High' : 'Medium', source: 'Account Health', detail: `迟发率 ${lsMetric.current}% (目标 < ${lsMetric.target}%)`, link: 'account-health', suggestedAction: '改进发货流程，确保准时发货' });
  }
  // Policy Violations
  const openPols = db.policy_violations.filter(p => p.status === 'Open');
  openPols.forEach(p => {
    risks.push({ type: 'Policy Violation: ' + p.policyType, severity: p.severity, source: 'Policy Compliance', detail: p.description, link: 'policy-compliance', suggestedAction: p.requiredAction });
  });
  // IP Complaints
  const openIps = db.ip_complaints.filter(c => c.status === 'Open');
  openIps.forEach(c => {
    risks.push({ type: 'IP Complaint: ' + c.complaintType, severity: 'High', source: 'IP Complaints', detail: `${c.complainant} 投诉 - ${c.description}`, link: 'ip-complaints', suggestedAction: '提交申诉或移除侵权内容' });
  });
  // Compliance 缺失
  const missingComps = db.product_compliances.filter(c => c.status === 'Missing' || c.status === 'Expired');
  missingComps.forEach(c => {
    risks.push({ type: 'Compliance Missing: ' + c.complianceType, severity: c.priority, source: 'Product Compliance', detail: c.requirement, link: 'product-compliance', suggestedAction: `提交 ${c.complianceType} 所需文件` });
  });
  // Suppressed listings
  const suppressed = db.products.filter(p => p.status === 'inactive');
  suppressed.forEach(p => {
    risks.push({ type: 'Suppressed Listing', severity: 'Medium', source: 'Catalog', detail: `${p.name} (${p.asin}) 被下架`, link: 'suppressed-listings', suggestedAction: '修复问题后重新提交审核' });
  });

  const highRisks = risks.filter(r => r.severity === 'Critical');
  const medRisks = risks.filter(r => r.severity === 'High' || r.severity === 'Medium');
  const lowRisks = risks.filter(r => r.severity === 'Low');

  // Risk Score (0-100, lower is worse)
  let riskScore = 100;
  highRisks.forEach(() => riskScore -= 15);
  medRisks.forEach(() => riskScore -= 7);
  lowRisks.forEach(() => riskScore -= 3);
  riskScore = Math.max(0, Math.min(100, riskScore));
  let riskStatus = 'Healthy';
  if (riskScore < 40) riskStatus = 'Critical';
  else if (riskScore < 65) riskStatus = 'Warning';
  else if (riskScore < 85) riskStatus = 'Monitor';

  res.json({ riskScore, riskStatus, highRisks, medRisks, lowRisks, totalRisks: risks.length });
});

// -- Account Risk Score --
app.get('/api/account-risk-score', (req, res) => {
  const db = loadDB();
  const ah = db.account_health;
  // 基于指标计算风险分数
  let score = 100;
  ah.metrics.forEach(m => {
    if (m.status === 'bad') score -= 15;
    else if (m.status === 'warning') score -= 7;
  });
  db.policy_violations.filter(p => p.status === 'Open').forEach(() => score -= 8);
  db.ip_complaints.filter(c => c.status === 'Open').forEach(() => score -= 6);
  db.product_compliances.filter(c => c.status === 'Missing' || c.status === 'Expired').forEach(() => score -= 5);
  score = Math.max(0, Math.min(100, score));
  let status = 'Healthy';
  if (score < 40) status = 'Critical';
  else if (score < 65) status = 'Warning';
  else if (score < 85) status = 'Monitor';
  // 7/30/90天趋势(简化)
  const trends = {};
  [7, 30, 90].forEach(days => {
    const t = [];
    for (let d = days - 1; d >= 0; d--) {
      const date = daysAgoDate(d);
      const base = score + randomInt(-5, 5);
      t.push({ date: date.slice(5), score: Math.max(0, Math.min(100, base)) });
    }
    trends['d' + days] = t;
  });
  res.json({ score, status, trends, breakdown: { odr: ah.metrics[0]?.status === 'good' ? 20 : ah.metrics[0]?.status === 'warning' ? 10 : 0, policyViolations: Math.max(0, 20 - db.policy_violations.filter(p => p.status === 'Open').length * 8), ipComplaints: Math.max(0, 15 - db.ip_complaints.filter(c => c.status === 'Open').length * 6), compliance: Math.max(0, 15 - db.product_compliances.filter(c => c.status === 'Missing' || c.status === 'Expired').length * 5) } });
});

// -- Account Health Trends --
app.get('/api/account-health-trends', (req, res) => {
  const db = loadDB();
  const days = parseInt(req.query.days) || 30;
  const trends = [];
  for (let d = days - 1; d >= 0; d--) {
    const date = daysAgoDate(d);
    const baseFactor = 1 + (d - days / 2) * 0.005;
    trends.push({
      date: date.slice(5),
      odr: +Math.max(0.1, (0.5 + randomFloat(-0.2, 0.3) * baseFactor)).toFixed(1),
      policyViolations: Math.max(0, randomInt(0, 3)),
      riskScore: randomInt(65, 100)
    });
  }
  res.json(trends);
});

// ==================== Voice of Customer API ====================

// -- VOC 总览 --
app.get('/api/voice-of-customer', (req, res) => {
  const db = loadDB();
  const voc = db.voc_details;
  const total = voc.length;
  const excellent = voc.filter(v => v.experienceStatus === 'Excellent').length;
  const good = voc.filter(v => v.experienceStatus === 'Good').length;
  const fair = voc.filter(v => v.experienceStatus === 'Fair').length;
  const poor = voc.filter(v => v.experienceStatus === 'Poor').length;
  const veryPoor = voc.filter(v => v.experienceStatus === 'Very Poor').length;
  const avgNegRate = +(voc.reduce((s, v) => s + v.negativeExperienceRate, 0) / total).toFixed(1);
  const avgRetRate = +(voc.reduce((s, v) => s + v.returnRate, 0) / total).toFixed(1);
  const avgRating = +(voc.reduce((s, v) => s + v.reviewRating, 0) / total).toFixed(1);
  const totalComplaints = voc.reduce((s, v) => s + v.complaintCount, 0);
  // 风险ASIN
  const highRisk = voc.filter(v => v.riskLevel === 'High');
  // 投诉汇总
  const complaintSummary = {};
  voc.forEach(v => v.complaints.forEach(c => {
    if (!complaintSummary[c.type]) complaintSummary[c.type] = 0;
    complaintSummary[c.type] += c.count;
  }));
  // 退货原因汇总
  const returnSummary = {};
  voc.forEach(v => v.returns.forEach(r => {
    if (!returnSummary[r.reason]) returnSummary[r.reason] = { count: 0, amount: 0 };
    returnSummary[r.reason].count += r.count;
    returnSummary[r.reason].amount += r.refundAmount;
  }));
  // VOC alerts
  const alerts = [];
  if (highRisk.length > 0) alerts.push({ type: 'High Risk Products', count: highRisk.length, severity: 'High', detail: `${highRisk.length} 个 ASIN 客户体验评级为 Poor/Very Poor` });
  if (avgNegRate > 8) alerts.push({ type: 'High Negative Experience Rate', severity: 'Medium', detail: `整体负面体验率 ${avgNegRate}% 高于警戒值` });
  if (avgRetRate > 10) alerts.push({ type: 'High Return Rate', severity: 'Medium', detail: `整体退货率 ${avgRetRate}%` });
  res.json({
    summary: { total, excellent, good, fair, poor, veryPoor, avgNegRate, avgRetRate, avgRating, totalComplaints, highRiskCount: highRisk.length },
    complaintSummary, returnSummary, alerts, highRisk: highRisk.slice(0, 6)
  });
});

// -- Product Experience --
app.get('/api/product-experience', (req, res) => {
  const db = loadDB();
  let data = [...db.voc_details];
  const search = (req.query.search || '').toLowerCase();
  if (search) data = data.filter(v => v.productName.toLowerCase().includes(search) || v.asin.toLowerCase().includes(search));
  const exp = req.query.experience;
  if (exp && exp !== 'all') data = data.filter(v => v.experienceStatus === exp);
  const risk = req.query.risk;
  if (risk && risk !== 'all') data = data.filter(v => v.riskLevel === risk);
  const sort = req.query.sort || 'negRate';
  if (sort === 'rating') data.sort((a, b) => a.reviewRating - b.reviewRating);
  else if (sort === 'returnRate') data.sort((a, b) => b.returnRate - a.returnRate);
  else data.sort((a, b) => b.negativeExperienceRate - a.negativeExperienceRate);
  res.json(data);
});

// -- Customer Complaints --
app.get('/api/customer-complaints', (req, res) => {
  const db = loadDB();
  const allComplaints = [];
  db.voc_details.forEach(v => {
    v.complaints.forEach(c => {
      allComplaints.push({ asin: v.asin, sku: v.sku, productName: v.productName, image: v.image, type: c.type, count: c.count, date: c.date, severity: c.severity, experienceStatus: v.experienceStatus });
    });
  });
  const type = req.query.type;
  if (type && type !== 'all') return res.json(allComplaints.filter(c => c.type === type));
  res.json(allComplaints);
});

// -- Return Analysis --
app.get('/api/return-analysis', (req, res) => {
  const db = loadDB();
  const allReturns = [];
  let totalUnits = 0, totalRefund = 0;
  db.voc_details.forEach(v => {
    v.returns.forEach(r => {
      totalUnits += r.count;
      totalRefund += r.refundAmount;
      allReturns.push({ asin: v.asin, sku: v.sku, productName: v.productName, image: v.image, reason: r.reason, count: r.count, refundAmount: r.refundAmount, returnRate: v.returnRate, experienceStatus: v.experienceStatus });
    });
  });
  // 汇总
  const byReason = {};
  allReturns.forEach(r => {
    if (!byReason[r.reason]) byReason[r.reason] = { count: 0, amount: 0, asins: new Set() };
    byReason[r.reason].count += r.count;
    byReason[r.reason].amount += r.refundAmount;
    byReason[r.reason].asins.add(r.asin);
  });
  const reasonSummary = Object.entries(byReason).map(([reason, data]) => ({
    reason, count: data.count, amount: +data.amount.toFixed(2), asinCount: data.asins.size
  })).sort((a, b) => b.count - a.count);

  // 按ASIN汇总
  const byAsin = {};
  allReturns.forEach(r => {
    if (!byAsin[r.asin]) byAsin[r.asin] = { asin: r.asin, sku: r.sku, productName: r.productName, image: r.image, totalReturns: 0, totalRefund: 0, reasons: [] };
    byAsin[r.asin].totalReturns += r.count;
    byAsin[r.asin].totalRefund += r.refundAmount;
    byAsin[r.asin].reasons.push(r.reason);
  });

  res.json({ summary: { totalUnits, totalRefund: +totalRefund.toFixed(2), totalAsinAffected: Object.keys(byAsin).length }, byReason: reasonSummary, byAsin: Object.values(byAsin).sort((a, b) => b.totalReturns - a.totalReturns) });
});

// -- Review Monitoring --
app.get('/api/review-monitoring', (req, res) => {
  const db = loadDB();
  const voc = db.voc_details;
  const avgRating = +(voc.reduce((s, v) => s + v.reviewRating, 0) / voc.length).toFixed(1);
  const totalReviews = voc.reduce((s, v) => s + v.reviewCount, 0);
  // 汇总关键词
  const posAll = {}, negAll = {};
  voc.forEach(v => {
    v.positiveKeywords.forEach(k => { posAll[k] = (posAll[k] || 0) + 1; });
    v.negativeKeywords.forEach(k => { negAll[k] = (negAll[k] || 0) + 1; });
  });
  const topPos = Object.entries(posAll).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const topNeg = Object.entries(negAll).sort((a, b) => b[1] - a[1]).slice(0, 10);
  // 按ASIN
  const byAsin = voc.map(v => ({
    asin: v.asin, sku: v.sku, productName: v.productName, image: v.image,
    rating: v.reviewRating, reviewCount: v.reviewCount,
    positiveKeywords: v.positiveKeywords, negativeKeywords: v.negativeKeywords,
    experienceStatus: v.experienceStatus
  })).sort((a, b) => a.rating - b.rating);

  // Recommendations
  const recs = [];
  if (topNeg.length > 0) {
    const topIssue = topNeg[0][0];
    if (topIssue.includes('packaging')) recs.push({ issue: 'Packaging Complaints', recommendation: 'Review packaging quality and consider upgrading to more protective materials', triggeredBy: `${topNeg[0][1]} products mention "${topIssue}"`, severity: 'Medium' });
    if (topIssue.includes('quality')) recs.push({ issue: 'Quality Concerns Rising', recommendation: 'Investigate product quality with supplier; conduct quality inspection', triggeredBy: `${topNeg[0][1]} products mention "${topIssue}"`, severity: 'High' });
    if (topIssue.includes('missing')) recs.push({ issue: 'Missing Parts/Accessories', recommendation: 'Verify packaging process - ensure all accessories are included', triggeredBy: `${topNeg[0][1]} products mention "${topIssue}"`, severity: 'Medium' });
    if (topIssue.includes('battery')) recs.push({ issue: 'Battery/Performance Issue', recommendation: 'Test battery quality; update product description with accurate battery specs', triggeredBy: `${topNeg[0][1]} products mention "${topIssue}"`, severity: 'High' });
    if (topIssue.includes('described')) recs.push({ issue: 'Product Description Mismatch', recommendation: 'Review Listing description accuracy; ensure photos match actual product', triggeredBy: `${topNeg[0][1]} products mention "${topIssue}"`, severity: 'High' });
  }
  if (recs.length === 0) recs.push({ issue: 'Review Monitoring Normal', recommendation: 'Continue monitoring customer feedback', triggeredBy: 'No significant issues detected', severity: 'Low' });

  res.json({ summary: { avgRating, totalReviews, positiveKeywordCount: Object.keys(posAll).length, negativeKeywordCount: Object.keys(negAll).length }, topPositive: topPos, topNegative: topNeg, byAsin, recommendations: recs });
});

// -- VOC Alerts --
app.get('/api/voc-alerts', (req, res) => {
  const db = loadDB();
  const voc = db.voc_details;
  const alerts = [];
  voc.forEach(v => {
    if (v.returnRate > 12) alerts.push({ type: 'High Return Rate', asin: v.asin, productName: v.productName, detail: `退货率 ${v.returnRate}% 超过阈值`, severity: 'High' });
    if (v.reviewRating < 3.5 && v.reviewCount > 10) alerts.push({ type: 'Low Rating', asin: v.asin, productName: v.productName, detail: `评分 ${v.reviewRating} ⭐ (${v.reviewCount} reviews)`, severity: 'Medium' });
    if (v.complaintCount >= 4) alerts.push({ type: 'High Complaint Count', asin: v.asin, productName: v.productName, detail: `${v.complaintCount} 条投诉`, severity: 'High' });
    if (v.complaints.some(c => c.severity === 'High')) alerts.push({ type: 'Safety Concern', asin: v.asin, productName: v.productName, detail: '存在高严重性投诉', severity: 'Critical' });
  });
  res.json(alerts);
});

// -- VOC Trends --
app.get('/api/voc-trends', (req, res) => {
  const db = loadDB();
  const days = parseInt(req.query.days) || 90;
  res.json(db.voc_trends.slice(-days));
});

const PORT = process.env.PORT || 3456;
app.listen(PORT, () => {
  console.log(`亚马逊卖家后台模拟器已启动: http://localhost:${PORT}`);
});
