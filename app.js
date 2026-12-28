const scoreState = { reviewRate: null, marginRate: null, priceDiff: null };

function updateSummaryBanner() {
  const parts = [];
  if (scoreState.reviewRate !== null) parts.push(Math.min(100, scoreState.reviewRate));
  if (scoreState.marginRate !== null) parts.push(Math.min(100, Math.max(0, scoreState.marginRate * 3)));
  if (scoreState.priceDiff !== null) parts.push(scoreState.priceDiff <= 0 ? 85 : Math.max(30, 80 - scoreState.priceDiff));
  if (!parts.length) return;
  const avg = Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
  const scoreEl = document.getElementById('summary-score');
  const badgeEl = document.getElementById('summary-badge');
  const titleEl = document.getElementById('summary-title');
  if (!scoreEl || !badgeEl || !titleEl) return;
  scoreEl.textContent = `${avg}점`;
  if (avg >= 75) {
    badgeEl.className = 'text-xs px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold';
    badgeEl.textContent = '진입 추천 (초록)';
    titleEl.textContent = '수익성과 시장 반응이 모두 양호합니다!';
  } else if (avg >= 50) {
    badgeEl.className = 'text-xs px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold';
    badgeEl.textContent = '검토 필요 (노랑)';
    titleEl.textContent = '마진이나 차별화 포인트를 조금 더 보완하세요.';
  } else {
    badgeEl.className = 'text-xs px-3 py-1 rounded-full bg-rose-100 text-rose-800 font-semibold';
    badgeEl.textContent = '진입 주의 (빨강)';
    titleEl.textContent = '원가 절감 또는 가격 재설정이 필요합니다.';
  }
}

function saveHistory(type, title, payload) {
  try {
    const list = JSON.parse(localStorage.getItem('rl_history') || '[]');
    list.unshift({ id: Date.now(), type, title, payload, at: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) });
    localStorage.setItem('rl_history', JSON.stringify(list.slice(0, 8)));
    renderHistory();
  } catch {
    // ignore storage errors
  }
}

function renderHistory() {
  try {
    const el = document.getElementById('history-list');
    if (!el) return;
    const list = JSON.parse(localStorage.getItem('rl_history') || '[]');
    if (!list.length) {
      el.innerHTML = '아직 저장된 분석 내역이 없습니다.';
      return;
    }
    el.innerHTML = list
      .map((h) => `<button type="button" data-id="${h.id}" class="hist-item px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 font-medium">[${h.type}] ${h.title} (${h.at})</button>`)
      .join('');

    el.querySelectorAll('.hist-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = list.find((x) => String(x.id) === btn.dataset.id);
        if (!item) return;
        if (item.type === '리뷰') {
          document.querySelector('[data-tab="reviews"]').click();
          document.getElementById('rev-product').value = item.payload.productName;
          document.getElementById('rev-text').value = item.payload.reviewsText;
          document.getElementById('btn-analyze-reviews').click();
        } else if (item.type === '소싱') {
          document.querySelector('[data-tab="sourcing"]').click();
          document.getElementById('src-sale').value = item.payload.salePrice;
          document.getElementById('src-cost').value = item.payload.costPrice;
          document.getElementById('btn-analyze-sourcing').click();
        }
      });
    });
  } catch {
    // ignore storage errors
  }
}

document.getElementById('btn-clear-history')?.addEventListener('click', () => {
  localStorage.removeItem('rl_history');
  renderHistory();
});

renderHistory();

function downloadReport(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

const PRESETS = {
  vacuum: {
    name: '무선 미니 청소기',
    text: '흡입력도 좋고 가성비 최고예요!\n배송이 생각보다 빠르고 깔끔해서 만족합니다.\n소리가 조금 큰 편이라 아쉽네요.\n차량용으로 쓰기 편해요. 재구매 의사 있습니다.\n마감이 살짝 불량인 부분이 있어서 실망했어요.',
  },
  camping: {
    name: '초경량 접이식 캠핑의자',
    text: '가볍고 튼튼해서 차박할 때 최고예요.\n설치가 빠르고 편해서 만족합니다.\n파우치 냄새가 조금 나서 아쉽네요.\n가격 대비 가성비 훌륭하고 예뻐요.\n다리가 약간 흔들리는 느낌이 있어 불안해요.',
  },
  pet: {
    name: '동결건조 닭가슴살 트릿',
    text: '강아지가 너무 잘 먹어서 재구매합니다!\n포장이 깔끔하고 배송이 빨라서 좋아요.\n부스러기가 조금 많아서 아쉽네요.\n기호성 최고고 냄새도 괜찮아요.\n가격이 조금 비싸지만 만족합니다.',
  },
};

document.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = PRESETS[btn.dataset.preset];
    if (!p) return;
    document.getElementById('rev-product').value = p.name;
    document.getElementById('rev-text').value = p.text;
    document.getElementById('btn-analyze-reviews').click();
  });
});

// 탭 전환
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.className = 'tab-btn px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200';
    });
    btn.className = 'tab-btn px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white';

    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
    document.getElementById(`panel-${target}`).classList.remove('hidden');
  });
});

// 정적 호스팅(github.io)용 브라우저 내장 분석 폴백
function localFallback(url, payload) {
  if (url === '/api/reviews/analyze') {
    const lines = (payload.reviewsText || '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 1);
    if (!lines.length) return { error: '분석할 리뷰 텍스트를 최소 1줄 이상 입력해주세요.' };
    const posWords = ['좋아요', '만족', '추천', '최고', '깔끔', '빠르', '튼튼', '가성비', '예쁘', '편해', '재구매', '친절', '대박', '굿', '훌륭'];
    const negWords = ['별로', '아쉽', '불량', '느려', '작아', '커요', '냄새', '파손', '실망', '비싸', '환불', '불편', '끈적', '소리', '고장', '늦게'];
    let positive = 0, negative = 0, neutral = 0;
    const negCounts = {}, posCounts = {};
    for (const line of lines) {
      let p = 0, n = 0;
      posWords.forEach((w) => { if (line.includes(w)) { p++; posCounts[w] = (posCounts[w] || 0) + 1; } });
      negWords.forEach((w) => { if (line.includes(w)) { n++; negCounts[w] = (negCounts[w] || 0) + 1; } });
      if (p > n) positive++; else if (n > p) negative++; else neutral++;
    }
    const total = lines.length;
    const topPos = Object.entries(posCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([keyword, count]) => ({ keyword, count }));
    const topNeg = Object.entries(negCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([keyword, count]) => ({ keyword, count }));
    const mainStrength = topPos[0]?.keyword || '가성비·실용성';
    const mainPain = topNeg[0]?.keyword || '배송/마감 디테일';
    const name = payload.productName || '상품';
    return {
      productName: name,
      totalReviews: total,
      engine: 'browser-static',
      sentiment: { positive, negative, neutral, positiveRate: Math.round((positive / total) * 100), negativeRate: Math.round((negative / total) * 100) },
      topPositiveKeywords: topPos,
      topNegativeKeywords: topNeg,
      copySuggestions: [
        `[공감형] "${mainPain} 걱정 끝!" 실제 구매자 ${total}명이 검증한 ${name}, ${mainStrength}까지 완벽하게 챙겼습니다.`,
        `[신뢰형] 리뷰로 증명된 선택! 고객들이 가장 많이 극찬한 '${mainStrength}' 포인트, 지금 바로 확인해보세요.`,
        `[전환형] 타협 없는 디테일. 불만 많던 ${mainPain} 문제를 개선해 재구매율이 높은 ${name}입니다.`,
      ],
      actionItems: [
        topNeg.length > 0 ? `상세페이지 상단 FAQ에 '${topNeg[0].keyword}' 관련 안내 문구를 추가해 반품/CS를 줄이세요.` : '현재 부정 키워드가 적습니다. 포토리뷰 이벤트를 열어 리뷰 수를 늘리세요.',
        `핵심 강점인 '${mainStrength}' 키워드를 상품명과 썸네일 카피에 전면 배치하세요.`,
      ],
    };
  }
  if (url === '/api/sourcing/analyze') {
    const salePrice = Number(payload.salePrice || 0);
    const costPrice = Number(payload.costPrice || 0);
    const shippingCost = Number(payload.shippingCost || 0);
    const feeRate = Number(payload.feeRate || 10.8);
    const adCostPerOrder = Number(payload.adCostPerOrder || 0);
    const monthlyTargetQty = Number(payload.monthlyTargetQty || 100);
    if (salePrice <= 0) return { error: '판매가는 0보다 커야 합니다.' };
    const platformFee = Math.round(salePrice * (feeRate / 100));
    const vatEstimate = Math.max(0, Math.round((salePrice - costPrice) * 0.1));
    const netProfit = salePrice - (costPrice + shippingCost + platformFee + adCostPerOrder + vatEstimate);
    const marginRate = Number(((netProfit / salePrice) * 100).toFixed(1));
    const breakEvenRoas = netProfit + adCostPerOrder > 0 ? Math.round((salePrice / (netProfit + adCostPerOrder)) * 100) : 0;
    let grade = '주의 (마진 부족)';
    if (marginRate >= 25) grade = '최상 (소싱 적극 추천)';
    else if (marginRate >= 15) grade = '양호 (광고 효율 관리 필요)';
    return { salePrice, netProfit, marginRate, breakEvenRoas, monthlyExpectedProfit: netProfit * monthlyTargetQty, grade };
  }
  if (url === '/api/competitor/analyze') {
    const valid = (payload.competitors || []).filter((c) => c && c.name && Number(c.price) > 0);
    if (!valid.length) return { error: '최소 1개 이상의 경쟁사 상품 정보를 입력해주세요.' };
    const avgCompPrice = Math.round(valid.reduce((s, c) => s + Number(c.price), 0) / valid.length);
    const avgCompReviews = Math.round(valid.reduce((s, c) => s + Number(c.reviews || 0), 0) / valid.length);
    const myPrice = Number(payload.myProduct?.price || 0);
    const myReviews = Number(payload.myProduct?.reviews || 0);
    const priceDiffPercent = avgCompPrice > 0 ? Number((((myPrice - avgCompPrice) / avgCompPrice) * 100).toFixed(1)) : 0;
    const strategies = [];
    if (priceDiffPercent > 5) strategies.push(`경쟁사 평균(${avgCompPrice.toLocaleString()}원)보다 ${priceDiffPercent}% 비쌉니다. 프리미엄 사은품 또는 무료배송/보증기간 강조가 필수입니다.`);
    else if (priceDiffPercent < -5) strategies.push(`경쟁사 평균보다 ${Math.abs(priceDiffPercent)}% 저렴합니다. '가성비 1위' 포지셔닝으로 초기 트래픽을 빠르게 모으기 좋습니다.`);
    else strategies.push('경쟁사와 가격대가 유사합니다. 상세페이지 첫 화면의 차별화 소구점이 승부처입니다.');
    if (myReviews < avgCompReviews * 0.3) strategies.push(`경쟁사 평균 리뷰(${avgCompReviews}개) 대비 리뷰가 부족합니다. 초기 체험단/포토리뷰 적립금 이벤트를 우선 실행하세요.`);
    return { marketSummary: { avgCompPrice, avgCompReviews, priceDiffPercent }, strategies };
  }
  return { error: '정적 호스팅(github.io) 환경에서는 URL 크롤링이 제한됩니다. 텍스트 붙여넣기 또는 CSV 업로드를 이용해 주세요.' };
}

const GEMINI_KEY_STORAGE = 'reviewlens_gemini_api_key';
const geminiKeyInput = document.getElementById('gemini-api-key');
if (geminiKeyInput) {
  geminiKeyInput.value = localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  geminiKeyInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (val) localStorage.setItem(GEMINI_KEY_STORAGE, val);
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
  });
}

async function analyzeReviewsWithGemini(payload, apiKey) {
  const lines = String(payload.reviewsText || '').split('\n').map((s) => s.trim()).filter(Boolean);
  if (!lines.length) return { error: '분석할 리뷰 텍스트를 최소 1줄 이상 입력해주세요.' };
  const productName = payload.productName || '상품';
  const prompt = `당신은 이커머스 리뷰 분석 및 상세페이지 카피라이팅 전문가입니다.
아래 상품명과 실제 고객 리뷰 목록(총 ${lines.length}건)을 분석해 반드시 JSON 형식으로만 응답하세요.

상품명: ${productName}
리뷰 목록:
${lines.map((l, i) => `${i + 1}. ${l}`).join('\n')}

반환할 JSON 스키마:
{
  "productName": "${productName}",
  "totalReviews": ${lines.length},
  "sentiment": {
    "positive": 숫자(긍정 리뷰 수),
    "negative": 숫자(부정 리뷰 수),
    "neutral": 숫자(중립 리뷰 수),
    "positiveRate": 숫자(0~100 정수),
    "negativeRate": 숫자(0~100 정수)
  },
  "topPositiveKeywords": [{"keyword": "키워드", "count": 숫자}],
  "topNegativeKeywords": [{"keyword": "키워드", "count": 숫자}],
  "copySuggestions": ["[공감형] ...", "[신뢰형] ...", "[전환형] ..."],
  "actionItems": ["구체적 개선/운영 액션 1", "구체적 개선/운영 액션 2", "구체적 개선/운영 액션 3"]
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
      }),
    }
  );
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Gemini API 오류 (${res.status})`);
  }
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini 응답이 비어 있습니다.');
  const parsed = JSON.parse(text);
  return {
    productName: parsed.productName || productName,
    totalReviews: Number(parsed.totalReviews || lines.length),
    engine: 'gemini-2.0-flash',
    sentiment: parsed.sentiment || { positive: 0, negative: 0, neutral: lines.length, positiveRate: 0, negativeRate: 0 },
    topPositiveKeywords: Array.isArray(parsed.topPositiveKeywords) ? parsed.topPositiveKeywords.slice(0, 5) : [],
    topNegativeKeywords: Array.isArray(parsed.topNegativeKeywords) ? parsed.topNegativeKeywords.slice(0, 5) : [],
    copySuggestions: Array.isArray(parsed.copySuggestions) ? parsed.copySuggestions : [],
    actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
  };
}

async function analyzeReviewsWithGroq(payload, apiKey) {
  const lines = String(payload.reviewsText || '').split('\n').map((s) => s.trim()).filter(Boolean);
  if (!lines.length) return { error: '분석할 리뷰 텍스트를 최소 1줄 이상 입력해주세요.' };
  const productName = payload.productName || '상품';
  const prompt = `당신은 이커머스 리뷰 분석 및 상세페이지 카피라이팅 전문가입니다.
아래 상품명과 실제 고객 리뷰 목록(총 ${lines.length}건)을 분석해 반드시 JSON 형식으로만 응답하세요.

상품명: ${productName}
리뷰 목록:
${lines.map((l, i) => `${i + 1}. ${l}`).join('\n')}

반환할 JSON 스키마:
{
  "productName": "${productName}",
  "totalReviews": ${lines.length},
  "sentiment": {
    "positive": 숫자(긍정 리뷰 수),
    "negative": 숫자(부정 리뷰 수),
    "neutral": 숫자(중립 리뷰 수),
    "positiveRate": 숫자(0~100 정수),
    "negativeRate": 숫자(0~100 정수)
  },
  "topPositiveKeywords": [{"keyword": "키워드", "count": 숫자}],
  "topNegativeKeywords": [{"keyword": "키워드", "count": 숫자}],
  "copySuggestions": ["[공감형] ...", "[신뢰형] ...", "[전환형] ..."],
  "actionItems": ["구체적 개선/운영 액션 1", "구체적 개선/운영 액션 2", "구체적 개선/운영 액션 3"]
}`;

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.4,
    }),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Groq API 오류 (${res.status})`);
  }
  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Groq 응답이 비어 있습니다.');
  const parsed = JSON.parse(text);
  return {
    productName: parsed.productName || productName,
    totalReviews: Number(parsed.totalReviews || lines.length),
    engine: 'groq-llama-3.3-70b',
    sentiment: parsed.sentiment || { positive: 0, negative: 0, neutral: lines.length, positiveRate: 0, negativeRate: 0 },
    topPositiveKeywords: Array.isArray(parsed.topPositiveKeywords) ? parsed.topPositiveKeywords.slice(0, 5) : [],
    topNegativeKeywords: Array.isArray(parsed.topNegativeKeywords) ? parsed.topNegativeKeywords.slice(0, 5) : [],
    copySuggestions: Array.isArray(parsed.copySuggestions) ? parsed.copySuggestions : [],
    actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
  };
}

async function postJson(url, payload) {
  const aiKey = (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
  if (url === '/api/reviews/analyze' && aiKey) {
    if (aiKey.startsWith('gsk_')) {
      return await analyzeReviewsWithGroq(payload, aiKey);
    }
    return await analyzeReviewsWithGemini(payload, aiKey);
  }
  if (location.hostname.endsWith('github.io')) {
    return localFallback(url, payload);
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('API unavailable');
    return await res.json();
  } catch {
    return localFallback(url, payload);
  }
}

// URL에서 텍스트 불러오기
document.getElementById('btn-fetch-url').addEventListener('click', async () => {
  const url = document.getElementById('rev-url').value.trim();
  if (!url) return alert('URL을 입력해주세요.');
  const btn = document.getElementById('btn-fetch-url');
  btn.disabled = true;
  btn.textContent = '로딩...';
  try {
    const data = await postJson('/api/reviews/fetch-url', { url });
    if (data.error) return alert(data.error);
    if (data.productName) document.getElementById('rev-product').value = data.productName;
    document.getElementById('rev-text').value = data.text;
  } finally {
    btn.disabled = false;
    btn.textContent = '불러오기';
  }
});

// CSV / TXT 파일 업로드
document.getElementById('rev-csv').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || '')
      .split(/\r?\n/)
      .map((line) => line.replace(/^"|"$/g, '').trim())
      .filter(Boolean)
      .join('\n');
    document.getElementById('rev-text').value = text;
  };
  reader.readAsText(file, 'utf-8');
});

// 1. 리뷰 분석
document.getElementById('btn-analyze-reviews').addEventListener('click', async () => {
  const productName = document.getElementById('rev-product').value;
  const reviewsText = document.getElementById('rev-text').value;
  const btn = document.getElementById('btn-analyze-reviews');
  btn.disabled = true;
  btn.textContent = '분석 중...';
  let data;
  try {
    data = await postJson('/api/reviews/analyze', { productName, reviewsText });
  } catch (err) {
    document.getElementById('rev-result').innerHTML = `<p class="text-red-600 text-sm">오류: ${err.message}</p>`;
    return;
  } finally {
    btn.disabled = false;
    btn.textContent = '리뷰 분석 & 카피 생성';
  }
  const container = document.getElementById('rev-result');

  if (data.error) {
    container.innerHTML = `<p class="text-red-600 text-sm">${data.error}</p>`;
    return;
  }

  saveHistory('리뷰', data.productName, { productName, reviewsText });
  scoreState.reviewRate = data.sentiment.positiveRate;
  updateSummaryBanner();
  const reportText = `[${data.productName} 리뷰 분석 리포트]\n총 리뷰: ${data.totalReviews}건 (긍정 ${data.sentiment.positiveRate}% / 부정 ${data.sentiment.negativeRate}%)\n\n[추천 카피]\n${data.copySuggestions.join('\n')}\n\n[실행 액션]\n${data.actionItems.join('\n')}`;

  container.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-semibold text-base">${data.productName} 분석 결과 (${data.totalReviews}건)</h3>
        <div class="flex items-center gap-2">
          <button id="btn-dl-report" type="button" class="text-xs px-2.5 py-1 rounded bg-slate-800 text-white hover:bg-slate-900">리포트 저장</button>
          <span class="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">긍정 ${data.sentiment.positiveRate}%</span>
        </div>
      </div>
      <div>
        <div class="flex justify-between text-xs text-slate-600 mb-1">
          <span>긍정 ${data.sentiment.positiveRate}%</span>
          <span>부정 ${data.sentiment.negativeRate}%</span>
        </div>
        <div class="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden flex">
          <div class="bg-emerald-500 h-full" style="width: ${data.sentiment.positiveRate}%"></div>
          <div class="bg-rose-500 h-full" style="width: ${data.sentiment.negativeRate}%"></div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 text-sm">
        <div class="p-3 bg-emerald-50 rounded-lg">
          <div class="font-medium text-emerald-800 mb-1">긍정 키워드</div>
          <div class="text-xs text-emerald-700">${data.topPositiveKeywords.map((k) => `${k.keyword}(${k.count})`).join(', ') || '없음'}</div>
        </div>
        <div class="p-3 bg-rose-50 rounded-lg">
          <div class="font-medium text-rose-800 mb-1">불만 키워드</div>
          <div class="text-xs text-rose-700">${data.topNegativeKeywords.map((k) => `${k.keyword}(${k.count})`).join(', ') || '없음'}</div>
        </div>
      </div>
      <div>
        <div class="text-sm font-medium mb-2">상세페이지 추천 카피 3안</div>
        <ul class="space-y-2 text-xs text-slate-700">
          ${data.copySuggestions.map((c, idx) => `
            <li class="p-2.5 bg-slate-50 rounded border border-slate-200 flex items-start justify-between gap-2">
              <span>${c}</span>
              <button type="button" onclick="navigator.clipboard.writeText(this.dataset.copy); this.textContent='복사됨'" data-copy="${c.replace(/"/g, '&quot;')}" class="shrink-0 text-indigo-600 hover:underline font-medium">복사</button>
            </li>`).join('')}
        </ul>
      </div>
      <div>
        <div class="text-sm font-medium mb-1">실행 액션</div>
        <ul class="list-disc pl-5 text-xs text-slate-600 space-y-1">
          ${data.actionItems.map((a) => `<li>${a}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;
  document.getElementById('btn-dl-report')?.addEventListener('click', () => {
    downloadReport(`${data.productName}_리뷰분석.txt`, reportText);
  });
  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// 2. 소싱 마진 계산
document.getElementById('btn-analyze-sourcing').addEventListener('click', async () => {
  const payload = {
    salePrice: document.getElementById('src-sale').value,
    costPrice: document.getElementById('src-cost').value,
    shippingCost: document.getElementById('src-ship').value,
    feeRate: document.getElementById('src-fee').value,
    adCostPerOrder: document.getElementById('src-ad').value,
    monthlyTargetQty: document.getElementById('src-qty').value,
  };
  const data = await postJson('/api/sourcing/analyze', payload);
  const container = document.getElementById('src-result');

  if (data.error) {
    container.innerHTML = `<p class="text-red-600 text-sm">${data.error}</p>`;
    return;
  }

  scoreState.marginRate = data.marginRate;
  updateSummaryBanner();

  const targetMargin = Number(document.getElementById('src-target-margin')?.value || 25);
  const fixedCost = Number(payload.costPrice) + Number(payload.shippingCost) + Number(payload.adCostPerOrder);
  const denom = 1 - (Number(payload.feeRate) + targetMargin) / 100;
  const recPrice = denom > 0 ? Math.ceil(fixedCost / denom / 100) * 100 : 0;
  const recEl = document.getElementById('src-recommended-price');
  if (recEl) recEl.textContent = recPrice > 0 ? `${recPrice.toLocaleString()}원` : '계산 불가';

  const sale = Number(payload.salePrice);
  const costPct = Math.max(0, Math.round((Number(payload.costPrice) / sale) * 100));
  const feePct = Math.max(0, Math.round(Number(payload.feeRate)));
  const adPct = Math.max(0, Math.round(((Number(payload.adCostPerOrder) + Number(payload.shippingCost)) / sale) * 100));
  const profitPct = Math.max(0, 100 - costPct - feePct - adPct);

  container.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-semibold text-base">소싱 수익성 리포트</h3>
        <span class="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium">${data.grade}</span>
      </div>
      <div>
        <div class="text-xs text-slate-500 mb-1">판매가 대비 비용·수익 구조</div>
        <div class="w-full h-3 bg-slate-200 rounded-full overflow-hidden flex">
          <div class="bg-slate-500 h-full" title="원가" style="width: ${costPct}%"></div>
          <div class="bg-amber-400 h-full" title="수수료" style="width: ${feePct}%"></div>
          <div class="bg-rose-400 h-full" title="배송·광고" style="width: ${adPct}%"></div>
          <div class="bg-emerald-500 h-full" title="순수익" style="width: ${profitPct}%"></div>
        </div>
        <div class="flex flex-wrap gap-3 text-[11px] text-slate-600 mt-1.5">
          <span>■ 원가 ${costPct}%</span>
          <span class="text-amber-600">■ 수수료 ${feePct}%</span>
          <span class="text-rose-600">■ 배송·광고 ${adPct}%</span>
          <span class="text-emerald-600 font-medium">■ 순수익 ${profitPct}%</span>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-3 text-center">
        <div class="p-3 bg-slate-50 rounded-lg">
          <div class="text-xs text-slate-500">개당 순수익</div>
          <div class="text-lg font-bold text-slate-900">${data.netProfit.toLocaleString()}원</div>
        </div>
        <div class="p-3 bg-slate-50 rounded-lg">
          <div class="text-xs text-slate-500">순마진율</div>
          <div class="text-lg font-bold text-indigo-600">${data.marginRate}%</div>
        </div>
        <div class="p-3 bg-slate-50 rounded-lg">
          <div class="text-xs text-slate-500">손익분기 ROAS</div>
          <div class="text-lg font-bold text-slate-900">${data.breakEvenRoas}%</div>
        </div>
      </div>
      <div class="p-3 bg-emerald-50 rounded-lg flex justify-between items-center text-sm">
        <span class="text-emerald-800 font-medium">월 예상 순수익</span>
        <span class="text-emerald-900 font-bold text-base">${data.monthlyExpectedProfit.toLocaleString()}원</span>
      </div>
    </div>
  `;
  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// 소싱 입력 시 실시간 자동 계산
['src-sale', 'src-cost', 'src-ship', 'src-fee', 'src-ad', 'src-qty'].forEach((id) => {
  document.getElementById(id).addEventListener('input', () => {
    document.getElementById('btn-analyze-sourcing').click();
  });
});

// 네이버 쇼핑 · 데이터랩 키워드 조회
document.getElementById('btn-naver-search')?.addEventListener('click', async () => {
  const keyword = document.getElementById('naver-keyword').value.trim();
  if (!keyword) return alert('조회할 키워드를 입력해주세요.');
  const btn = document.getElementById('btn-naver-search');
  const box = document.getElementById('naver-result');
  btn.disabled = true;
  btn.textContent = '조회 중...';
  try {
    const data = await postJson('/api/naver/keyword-insight', { keyword });
    box.classList.remove('hidden');
    if (data.error) {
      box.innerHTML = `<span class="text-rose-600">${data.error}</span>`;
      return;
    }
    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <span>총 상품수: <strong>${Number(data.totalProducts || 0).toLocaleString()}개</strong> · 평균가: <strong>${Number(data.avgPrice || 0).toLocaleString()}원</strong> · 트렌드: <strong>${data.trendScore || 0}</strong> (${data.mode || 'demo'})</span>
        <button id="btn-apply-naver" type="button" class="px-2 py-1 bg-emerald-700 text-white rounded text-[11px]">경쟁사 목록에 채우기</button>
      </div>
    `;
    document.getElementById('btn-apply-naver')?.addEventListener('click', () => {
      const list = document.getElementById('competitor-list');
      list.innerHTML = (data.topItems || []).slice(0, 3).map((item) => `
        <div class="comp-row grid grid-cols-3 gap-2">
          <input type="text" value="${item.name.replace(/"/g, '&quot;')}" class="comp-name border border-slate-300 rounded px-2 py-1.5 text-sm" />
          <input type="number" value="${item.price}" class="comp-price border border-slate-300 rounded px-2 py-1.5 text-sm" />
          <input type="number" value="100" class="comp-reviews border border-slate-300 rounded px-2 py-1.5 text-sm" />
        </div>
      `).join('');
    });
  } finally {
    btn.disabled = false;
    btn.textContent = '시장 조회';
  }
});

// 경쟁사 동적 추가
document.getElementById('btn-add-competitor').addEventListener('click', () => {
  const list = document.getElementById('competitor-list');
  const row = document.createElement('div');
  row.className = 'comp-row grid grid-cols-3 gap-2';
  row.innerHTML = `
    <input type="text" placeholder="경쟁사명" class="comp-name border border-slate-300 rounded px-2 py-1.5 text-sm" />
    <input type="number" placeholder="가격" class="comp-price border border-slate-300 rounded px-2 py-1.5 text-sm" />
    <input type="number" placeholder="리뷰 수" class="comp-reviews border border-slate-300 rounded px-2 py-1.5 text-sm" />
  `;
  list.appendChild(row);
});

// 3. 경쟁사 비교
document.getElementById('btn-analyze-competitor').addEventListener('click', async () => {
  const competitors = Array.from(document.querySelectorAll('#competitor-list .comp-row')).map((row) => ({
    name: row.querySelector('.comp-name').value,
    price: row.querySelector('.comp-price').value,
    reviews: row.querySelector('.comp-reviews').value,
  }));

  const payload = {
    myProduct: {
      name: document.getElementById('my-name').value,
      price: document.getElementById('my-price').value,
      reviews: document.getElementById('my-reviews').value,
    },
    competitors,
  };
  const data = await postJson('/api/competitor/analyze', payload);
  const container = document.getElementById('comp-result');

  if (data.error) {
    container.innerHTML = `<p class="text-red-600 text-sm">${data.error}</p>`;
    return;
  }

  scoreState.priceDiff = data.marketSummary.priceDiffPercent;
  updateSummaryBanner();

  scoreState.marginRate = data.marginRate;
  updateSummaryBanner();

  const targetMargin = Number(document.getElementById('src-target-margin')?.value || 25);
  const fixedCost = Number(payload.costPrice) + Number(payload.shippingCost) + Number(payload.adCostPerOrder);
  const denom = 1 - (Number(payload.feeRate) + targetMargin) / 100;
  const recPrice = denom > 0 ? Math.ceil(fixedCost / denom / 100) * 100 : 0;
  const recEl = document.getElementById('src-recommended-price');
  if (recEl) recEl.textContent = recPrice > 0 ? `${recPrice.toLocaleString()}원` : '계산 불가';

  const rowsHtml = [
    { ...payload.myProduct, isMine: true },
    ...competitors.filter((c) => c.name && Number(c.price) > 0),
  ]
    .map(
      (item) => `
      <tr class="${item.isMine ? 'bg-indigo-50 font-semibold' : 'border-t border-slate-100'}">
        <td class="py-2 px-2">${item.name} ${item.isMine ? '(내 상품)' : ''}</td>
        <td class="py-2 px-2 text-right">${Number(item.price).toLocaleString()}원</td>
        <td class="py-2 px-2 text-right">${Number(item.reviews || 0).toLocaleString()}개</td>
      </tr>`
    )
    .join('');

  container.innerHTML = `
    <div class="space-y-4">
      <h3 class="font-semibold text-base">경쟁사 포지셔닝 결과</h3>
      <div class="grid grid-cols-3 gap-3 text-center">
        <div class="p-3 bg-slate-50 rounded-lg">
          <div class="text-xs text-slate-500">경쟁사 평균가</div>
          <div class="text-base font-bold">${data.marketSummary.avgCompPrice.toLocaleString()}원</div>
        </div>
        <div class="p-3 bg-slate-50 rounded-lg">
          <div class="text-xs text-slate-500">가격 차이</div>
          <div class="text-base font-bold text-indigo-600">${data.marketSummary.priceDiffPercent}%</div>
        </div>
        <div class="p-3 bg-slate-50 rounded-lg">
          <div class="text-xs text-slate-500">경쟁사 평균 리뷰</div>
          <div class="text-base font-bold">${data.marketSummary.avgCompReviews}개</div>
        </div>
      </div>
      <table class="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
        <thead class="bg-slate-100 text-slate-600">
          <tr>
            <th class="py-2 px-2 text-left">상품명</th>
            <th class="py-2 px-2 text-right">판매가</th>
            <th class="py-2 px-2 text-right">리뷰 수</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div>
        <div class="text-sm font-medium mb-2">추천 전략</div>
        <ul class="list-disc pl-5 text-xs text-slate-700 space-y-1.5">
          ${data.strategies.map((s) => `<li>${s}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;
});
