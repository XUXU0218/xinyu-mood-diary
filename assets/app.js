/* ============================================================
   心屿 · AI心情树洞  ——  前端逻辑
   情绪分析引擎：基于情感词典 + 规则加权的本地智能分析
   数据持久化：localStorage
   ============================================================ */

'use strict';

/* ---------- 情绪词典（核心 AI 规则库） ---------- */
const EMOTION_LEXICON = {
  happy: {
    name: '开心', emoji: '😊', color: '#d9a441',
    words: ['开心','高兴','快乐','欢喜','愉快','成功','棒','太好了','赞','喜欢','幸福','惊喜','nice','哈哈','嘿嘿','美','满足','顺利','通过','表扬','夸','庆祝','收获','爱了','超赞']
  },
  excited: {
    name: '兴奋', emoji: '🤩', color: '#cf8b6b',
    words: ['兴奋','期待','激动','终于','迫不及待','哇','冲','加油','热情','活力','新开始','旅行','出发','惊喜','太期待','燃','干劲']
  },
  calm: {
    name: '平静', emoji: '😌', color: '#8fae8c',
    words: ['平静','放松','舒服','安静','自在','没事','还好','淡淡','悠然','休息','散步','听歌','阅读','慢','安稳','岁月静好','充实的']
  },
  neutral: {
    name: '一般', emoji: '😐', color: '#a8a094',
    words: ['一般','普通','还行','平常','就那样','日常','寻常','没什么','照常']
  },
  tired: {
    name: '疲惫', emoji: '😴', color: '#9c8896',
    words: ['累','疲惫','困','好累','加班','熬夜','没睡好','累死了','乏力','撑不住','休息一下','睡眠不足','精疲力尽','困死了','忙碌','奔波']
  },
  anxious: {
    name: '焦虑', emoji: '😰', color: '#a37fa0',
    words: ['焦虑','担心','紧张','压力','害怕','不安','失眠','纠结','怕','忐忑',' worry','慌','来不及','怎么办','不确定','担心明天','心慌','烦']
  },
  sad: {
    name: '难过', emoji: '😢', color: '#7e93a8',
    words: ['难过','伤心','失落','委屈','想哭','哭','孤独','想念','遗憾','可惜','低落','沮丧','难过死了','心酸','被拒绝','失败','告别','空虚']
  },
  angry: {
    name: '生气', emoji: '😠', color: '#bd6f6a',
    words: ['生气','气死','愤怒','烦死','讨厌','不公平','火大','恼','忍无可忍','抓狂','气人','离谱','无语','崩溃','真的烦','可恶']
  }
};

/* 心情按钮的手动分数（用于与文本分析融合） */
const MOOD_SCORE = {
  happy: 5, excited: 5, calm: 4, neutral: 3,
  tired: 2, anxious: 2, sad: 1, angry: 1
};

/* 关怀话语库（按主导情绪） */
const CARE_MESSAGES = {
  happy: '读着你的文字都能感受到那份亮晶晶的快乐 ☀️ 好事情值得被认真记住——不妨把今天这份开心写进"幸福储蓄罐"，难过的时候翻出来看看，它依然会发光。',
  excited: '这股跃跃欲试的劲儿真让人羡慕！✨ 兴奋是生活在提醒你：有值得期待的东西。把这份热情分一点给眼前的第一步，慢慢来，你已经在路上了。',
  calm: '平静是一种很珍贵的能力 🌿 你能在寻常日子里感到自在，说明你和自己相处得不错。这样的时光值得好好享受，给自己一个大大的拥抱吧。',
  neutral: '平淡的日子也值得被记录。不是每天都要波澜壮阔，能安稳地过完一天，本身就是一种踏实。今天有没有一件微小但还不错的事？找找看。',
  tired: '你已经很努力了，累是真的，不是你的错 😔 身体在提醒你该充电了。允许自己今天什么都不做，好好睡一觉——休息不是偷懒，是继续前进的燃料。',
  anxious: '焦虑往往是因为太在意、太想做好。我听见了你的不安 🫂 试着把脑子里盘旋的"万一"写下来，你会发现大多数担忧并不会发生。深呼吸，一次只做一件事。',
  sad: '难过的时候不用急着好起来，情绪需要被允许存在。我陪你待一会儿 🫂 想哭就哭吧，那不是软弱，是你在认真对待自己的感受。你并不孤单。',
  angry: '生气说明有些边界被触碰了，你的感受是有道理的。先别急着评判自己 🌊 给情绪一点流动的空间，等气消一些，再决定要不要回应——你值得被好好对待。'
};

/* 行动建议库 */
const ACTION_SUGGESTIONS = {
  happy: ['把这份快乐分享给一个重要的人，快乐会翻倍', '记录下"今天为什么开心"，积累你的幸福清单', '给自己一个小奖励，庆祝这份好心情'],
  excited: ['把期待拆成一个个小步骤，让兴奋落地', '和身边的人分享你的计划，获得更多支持', '拍张照片，留住此刻的能量'],
  calm: ['保持这个节奏，规律作息是平静的土壤', '试试 10 分钟正念呼吸，让这份安定更持久', '给今天写一句温柔的总结'],
  neutral: ['尝试一件没做过的小事，给生活加点料', '出门走走，换个环境往往能换种心情', '和许久没联系的朋友打个招呼'],
  tired: ['今晚提前 30 分钟睡觉，补一个好觉', '把待办清单删掉一项，允许自己慢一点', '做一件纯粹放松的事：热水澡、听歌、发呆都可以'],
  anxious: ['试试"5-4-3-2-1" grounding 练习，把注意力拉回当下', '把担心的事写下来，区分"能控制"和"不能控制"', '和信任的人聊聊，把情绪说出来会轻很多'],
  sad: ['允许自己难过，不要催促自己"快点好起来"', '听一首熟悉的歌，或看一部治愈的片子', '联系一个让你安心的人，哪怕只是说句"我今天有点低落"'],
  angry: ['先离开让你生气的环境，深呼吸 10 次', '用"我感到……因为……"的句式表达，而不是指责', '运动 15 分钟，让身体帮你消化情绪']
};

/* ---------- 工具函数 ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 6) return '夜深了，还没睡吗？';
  if (h < 11) return '早上好，新的一天开始了';
  if (h < 14) return '中午好，休息一下吧';
  if (h < 18) return '下午好，今天过得怎么样？';
  return '晚上好，今天过得怎么样？';
}

/* ---------- 情绪分析引擎 ---------- */
function analyzeEmotion(text, manualMood) {
  const scores = {};
  const matched = {};
  Object.keys(EMOTION_LEXICON).forEach(key => { scores[key] = 0; matched[key] = []; });

  // 1) 词典匹配：命中一个关键词累加权重
  Object.entries(EMOTION_LEXICON).forEach(([key, cfg]) => {
    cfg.words.forEach(word => {
      const w = word.trim().toLowerCase();
      if (!w) return;
      if (text.toLowerCase().includes(w)) {
        scores[key] += 1;
        if (!matched[key].includes(word.trim())) matched[key].push(word.trim());
      }
    });
  });

  // 2) 否定词处理（简单的语义修正）
  const negations = ['不', '没', '别', '无'];
  negations.forEach(neg => {
    Object.entries(scores).forEach(([key]) => {
      // 若出现"不开心""不累"等，削减对应情绪
      if (EMOTION_LEXICON[key].words.some(w => text.includes(neg + w.trim()))) {
        scores[key] = Math.max(0, scores[key] - 1.5);
      }
    });
  });

  // 3) 程度副词加权
  const intensifiers = ['非常', '特别', '超级', '太', '很', '超', '真的', '极其'];
  if (intensifiers.some(w => text.includes(w))) {
    Object.keys(scores).forEach(k => { if (scores[k] > 0) scores[k] *= 1.3; });
  }

  // 4) 融合用户手动选择的心情（权重 2.2）
  if (manualMood && scores.hasOwnProperty(manualMood)) {
    scores[manualMood] += 2.2;
  }

  // 5) 计算占比与置信度
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  let dominant, max = -1;
  Object.entries(scores).forEach(([key, val]) => { if (val > max) { max = val; dominant = key; } });

  // 若完全无命中，回退到手动心情或"一般"
  if (total === 0) {
    dominant = manualMood || 'neutral';
    scores[dominant] = 1;
  }

  const totalFinal = Object.values(scores).reduce((a, b) => a + b, 0);
  const distribution = {};
  Object.entries(scores).forEach(([key, val]) => {
    distribution[key] = Math.round((val / totalFinal) * 100);
  });

  const rawConfidence = Math.round((max / totalFinal) * 100);
  const confidence = Math.min(96, Math.max(52, rawConfidence));

  // 关键词：取所有命中词，按情绪贡献排序
  let keywords = [];
  Object.entries(matched).forEach(([key, words]) => {
    words.forEach(w => keywords.push({ word: w, weight: scores[key], mood: key }));
  });
  keywords.sort((a, b) => b.weight - a.weight);
  keywords = keywords.slice(0, 8).map(k => k.word);

  return { dominant, distribution, confidence, keywords, scores };
}

/* ---------- 状态管理 ---------- */
let state = {
  selectedMood: null,
  currentAnalysis: null,
  currentText: '',
  entries: loadEntries()
};

function loadEntries() {
  try {
    return JSON.parse(localStorage.getItem('xinyu_entries') || '[]');
  } catch (e) { return []; }
}

function saveEntries() {
  localStorage.setItem('xinyu_entries', JSON.stringify(state.entries));
}

/* ---------- 渲染：分析结果 ---------- */
function renderResult(analysis, text) {
  $('#resultEmpty').hidden = true;
  $('#resultContent').hidden = false;
  const cfg = EMOTION_LEXICON[analysis.dominant];

  // 使用复古贴纸精灵图（与心情按钮一致）
  const stickerClass = 's-' + analysis.dominant;
  $('#dominantIcon').className = 'dominant-icon ' + stickerClass;
  $('#dominantName').textContent = cfg.name;
  $('#confidenceText').textContent = `置信度 ${analysis.confidence}%`;
  $('#careMessage').textContent = CARE_MESSAGES[analysis.dominant] || CARE_MESSAGES.neutral;

  // 光谱
  const order = Object.entries(analysis.distribution).sort((a, b) => b[1] - a[1]).slice(0, 5);
  $('#spectrumList').innerHTML = order.map(([key, pct]) => {
    const e = EMOTION_LEXICON[key];
    return `<div class="spectrum-item">
      <span class="s-name"><span class="s-mini mood-sticker s-${key}"></span>${e.name}</span>
      <span class="s-bar"><span style="width:${pct}%;background:${e.color}"></span></span>
      <span class="s-val">${pct}%</span>
    </div>`;
  }).join('');

  // 关键词（逐个弹出，错开延迟）
  $('#keywordTags').innerHTML = analysis.keywords.length
    ? analysis.keywords.map((w, i) => `<span style="animation-delay:${i * 0.08}s"># ${escapeHtml(w)}</span>`).join('')
    : '<span style="animation-delay:0s"># 情绪的微小信号</span>';

  // 建议
  const actions = ACTION_SUGGESTIONS[analysis.dominant] || ACTION_SUGGESTIONS.neutral;
  $('#actionList').innerHTML = actions.map(a => `<li>${escapeHtml(a)}</li>`).join('');

  state.currentAnalysis = analysis;
  state.currentText = text;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- 渲染：看板 ---------- */
function renderDashboard() {
  renderChart();
  renderStats();
  renderCalendar();
  renderHistory();
  renderStreak();
}

function renderStreak() {
  const dates = new Set(state.entries.map(e => e.date));
  let streak = 0;
  const d = new Date();
  for (;;) {
    if (dates.has(todayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }
  $('#streakBadge').textContent = `🔥 连续记录 ${streak} 天`;
}

function renderStats() {
  const box = $('#statsContent');
  if (!state.entries.length) {
    box.innerHTML = '<div class="stats-empty">记录后这里会显示你的情绪分布 🧩</div>';
    return;
  }
  const counts = {};
  state.entries.forEach(e => { counts[e.mood] = (counts[e.mood] || 0) + 1; });
  const total = state.entries.length;
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  box.innerHTML = sorted.map(([key, cnt]) => {
    const e = EMOTION_LEXICON[key];
    const pct = Math.round(cnt / total * 100);
    return `<div class="stat-row">
      <span class="stat-sticker mood-sticker s-${key}" title="${e.name}"></span>
      <div class="stat-info">
        <div class="stat-top"><b>${e.name}</b><span>${cnt} 次 · ${pct}%</span></div>
        <div class="stat-track"><span style="width:${pct}%;background:${e.color}"></span></div>
      </div>
    </div>`;
  }).join('');
}

function renderChart() {
  const canvas = $('#trendChart');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const empty = $('#chartEmpty');

  // 构造近 14 天数据
  const days = [];
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const key = todayKey(d);
    const dayEntries = state.entries.filter(e => e.date === key);
    const avg = dayEntries.length
      ? dayEntries.reduce((s, e) => s + (e.score || 3), 0) / dayEntries.length
      : null;
    days.push({ label: `${d.getMonth() + 1}/${d.getDate()}`, value: avg });
  }

  const hasData = days.some(d => d.value !== null);
  empty.style.display = hasData ? 'none' : 'block';
  if (!hasData) return;

  const padL = 34, padR = 14, padT = 18, padB = 30;
  const gw = W - padL - padR, gh = H - padT - padB;

  // 网格线
  ctx.strokeStyle = '#eceaf3'; ctx.lineWidth = 1;
  [1, 2, 3, 4, 5].forEach(v => {
    const y = padT + gh - (v - 1) / 4 * gh;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillStyle = '#a3a2b4'; ctx.font = '11px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(['','低落','','','','愉悦'][v] || '', padL - 8, y + 4);
  });

  const points = days.map((d, i) => ({
    x: padL + (days.length === 1 ? gw / 2 : i / (days.length - 1) * gw),
    y: d.value === null ? null : padT + gh - (d.value - 1) / 4 * gh,
    v: d.value, label: d.label
  }));

  // 折线（跳过空值分段）——复古棕配色
  ctx.strokeStyle = '#8b6f47'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  let started = false;
  points.forEach(p => {
    if (p.y === null) { started = false; return; }
    if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  // 圆点与日期
  points.forEach((p, i) => {
    if (p.y !== null) {
      ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#8b6f47'; ctx.fill();
      ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (i % 2 === 0 || i === points.length - 1) {
      ctx.fillStyle = '#a3a2b4'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p.label, p.x, H - 10);
    }
  });
}

function renderCalendar() {
  const cal = $('#calendar');
  const today = new Date();
  const colorByScore = ['#b3a0b8', '#c9aeb2', '#c3c4a2', '#dfc48f', '#d09a6c'];
  let html = '';
  for (let i = 34; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const key = todayKey(d);
    const entries = state.entries.filter(e => e.date === key);
    const cls = entries.length ? 'has-data' : '';
    const bg = entries.length
      ? colorByScore[Math.min(4, Math.max(0, Math.round(entries.reduce((s,e)=>s+(e.score||3),0)/entries.length) - 1))]
      : '#e8dcc4';
    const delay = (34 - i) * 0.012;
    html += `<div class="cal-cell ${cls}" style="background:${bg};animation-delay:${delay}s" title="${key} ${entries.length ? '· ' + entries.map(e=>EMOTION_LEXICON[e.mood]?.name||'').join(' ') : '无记录'}" data-date="${key}">${d.getDate()}</div>`;
  }
  cal.innerHTML = html;
}

function renderHistory() {
  const box = $('#historyList');
  if (!state.entries.length) {
    box.innerHTML = '<div class="history-empty">还没有日记，写下第一篇吧 ✍️</div>';
    return;
  }
  const recent = [...state.entries].reverse().slice(0, 12);
  box.innerHTML = recent.map((e, idx) => {
    const cfg = EMOTION_LEXICON[e.mood] || EMOTION_LEXICON.neutral;
    return `<div class="history-item" data-idx="${idx}">
      <div class="history-meta">
        <span class="h-sticker mood-sticker s-${e.mood}" title="${cfg.name}"></span>
        <span class="h-date">${e.date}</span>
        <span class="h-mood">${cfg.name} · 置信度 ${e.confidence || '--'}%</span>
      </div>
      <div class="history-text">${escapeHtml(e.text)}</div>
      <span class="history-more">展开全文 ▾</span>
      <div class="history-full">${escapeHtml(e.text)}\n\n💌 ${escapeHtml(e.care || '')}</div>
    </div>`;
  }).join('');
  $$('.history-more').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.history-item');
      item.classList.toggle('expanded');
      btn.textContent = item.classList.contains('expanded') ? '收起 ▴' : '展开全文 ▾';
    });
  });
}

/* ---------- 事件绑定 ---------- */
function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* 保存成功时从按钮位置迸出飘心粒子 */
function burstSparkles(anchorEl) {
  const rect = anchorEl.getBoundingClientRect();
  const symbols = ['💚', '🌿', '✿', '💛', '🌸', '✨'];
  for (let i = 0; i < 10; i++) {
    const p = document.createElement('span');
    p.className = 'sparkle-particle';
    p.textContent = symbols[i % symbols.length];
    p.style.left = (rect.left + rect.width * (0.15 + Math.random() * 0.7)) + 'px';
    p.style.top = (rect.top + rect.height / 2) + 'px';
    p.style.animationDelay = (i * 0.05) + 's';
    p.style.fontSize = (16 + Math.random() * 12) + 'px';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 2000);
  }
}

/* 滚动进入视口时触发 .in-view（对带 .reveal-on-scroll 的元素） */
function initScrollReveal() {
  const targets = $$('.reveal-on-scroll');
  if (!('IntersectionObserver' in window) || !targets.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  targets.forEach(t => obs.observe(t));
}

function init() {
  $('#greeting').textContent = getGreeting();

  // 心情按钮
  $$('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.mood-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      btn.setAttribute('aria-checked', 'true');
      state.selectedMood = btn.dataset.mood.trim();
      updateAnalyzeBtn();
    });
  });

  // 输入
  $('#diaryInput').addEventListener('input', (e) => {
    const len = e.target.value.trim().length;
    $('#charCount').textContent = `${len} 字`;
    updateAnalyzeBtn();
  });

  // 分析（带加载动画）
  $('#analyzeBtn').addEventListener('click', () => {
    const text = $('#diaryInput').value.trim();
    if (!text) return;
    const btn = $('#analyzeBtn');
    const originalHTML = btn.innerHTML;
    btn.classList.add('loading');
    btn.innerHTML = '<span class="btn-spark">⏳</span> 正在读懂你的心情…';
    // 短暂延迟营造 AI 思考感，同时播放加载动画
    setTimeout(() => {
      const analysis = analyzeEmotion(text, state.selectedMood);
      renderResult(analysis, text);
      btn.classList.remove('loading');
      btn.innerHTML = originalHTML;
      showToast('AI 分析完成，看看它读懂了什么 ✨');
      $('#resultCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 750);
  });

  // 保存
  $('#saveBtn').addEventListener('click', () => {
    if (!state.currentAnalysis) return;
    state.entries.push({
      date: todayKey(),
      time: new Date().toTimeString().slice(0, 5),
      mood: state.currentAnalysis.dominant,
      score: MOOD_SCORE[state.currentAnalysis.dominant] || 3,
      confidence: state.currentAnalysis.confidence,
      text: state.currentText,
      care: CARE_MESSAGES[state.currentAnalysis.dominant]
    });
    saveEntries();
    renderDashboard();
    // 保存成功：飘心粒子 + 徽章跳动
    burstSparkles($('#saveBtn'));
    const badge = $('#streakBadge');
    badge.classList.remove('bump');
    void badge.offsetWidth; // 触发重排以重播动画
    badge.classList.add('bump');
    $('#diaryInput').value = '';
    $('#charCount').textContent = '0 字';
    $$('.mood-btn').forEach(b => { b.classList.remove('selected'); b.setAttribute('aria-checked', 'false'); });
    state.selectedMood = null;
    state.currentAnalysis = null;
    updateAnalyzeBtn();
    showToast('日记已保存，今天也认真照顾了自己 💚');
  });

  // 清空
  $('#clearAllBtn').addEventListener('click', () => {
    if (!state.entries.length) { showToast('还没有记录可以清空'); return; }
    if (confirm('确定要清空全部日记记录吗？此操作不可恢复。')) {
      state.entries = [];
      saveEntries();
      renderDashboard();
      showToast('已清空全部记录');
    }
  });

  renderDashboard();

  // 为看板卡片标记滚动显现动画
  $$('.dashboard-grid .mini-card, .calendar-card, .history-card').forEach(el => el.classList.add('reveal-on-scroll'));
  initScrollReveal();
}

function updateAnalyzeBtn() {
  const text = $('#diaryInput').value.trim();
  $('#analyzeBtn').disabled = text.length < 4;
}

document.addEventListener('DOMContentLoaded', init);
