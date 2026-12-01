'use strict';

/* =========================================================
   DATA — Malaya Manufacturing Company, budget year 2027
   op:  ''  starting figure   '+' add   '−' less   '×' multiply   '=' result
   src: where the number comes from
   ========================================================= */
const L = (label, op, src, val, indent = 0) => ({ label, op, src, val, kind: 'item', indent });
const H = (label, indent = 0, src = '', val = '') => ({ label, op: '', src, val, kind: 'head', indent });
const T = (label, val, indent = 0) => ({ label, op: '=', src: '', val, kind: 'total', indent });

const SCHEDULES = [
  {
    id: 1, name: 'Sales', title: 'Sales Budget', word: 'Some',
    question: 'How many units will we sell, and for how much?',
    formula: 'Units × Price per unit = Total sales revenue',
    hook: 'Two givens, one multiplication. Sales is the first domino: every other schedule waits for this number.',
    tips: [
      'The units (6,400) are reused in Sched 2 (units sold) and Sched 7 (commission and other variable marketing).',
      'The peso total goes to Sched 9 (Sales) and Sched 10 (Accounts receivable).'
    ],
    lines: [
      L('Estimated sales (units)', '', 'Given', '6,400'),
      L('Price per unit', '×', 'Given', '₱800'),
      T('Total sales revenue', '₱5,120,000')
    ]
  },
  {
    id: 2, name: 'Production', title: 'Production Budget', word: 'People',
    question: 'How many units must the factory make?',
    formula: 'Units sold + Desired ending FG − Beginning FG = Units to be produced',
    hook: 'NEED + WANT − HAVE = MAKE. Need is what customers buy. Want is what you want left on the shelf. Have is what is already on the shelf.',
    tips: [
      'Ending FG is ADDED because you must make it too. Beginning FG is SUBTRACTED because it is already made.',
      '6,500 is the most reused number in the whole budget. Sched 3, 4 and 5 all start with it.',
      'This board wasn’t in your photos. It was rebuilt from Sched 6 (900 beginning FG, 1,000 ending FG) and checks out: 6,400 + 1,000 − 900 = 6,500.'
    ],
    lines: [
      L('Units sold', '', 'Sched 1', '6,400'),
      L('Add: Desired ending finished goods inventory', '+', 'Given', '1,000'),
      T('Total units required', '7,400'),
      L('Less: Beginning finished goods inventory', '−', 'Given', '900'),
      T('Units to be produced', '6,500')
    ]
  },
  {
    id: 3, name: 'Materials', title: 'Raw Materials Purchases', word: 'Must', cols: ['Material R', 'Material S'],
    question: 'How many units of each raw material do we buy, and how much will they cost?',
    formula: '(Units produced × qty per unit) + Desired ending RM − Beginning RM = Units to buy, then × Unit price',
    hook: 'Same NEED + WANT − HAVE pattern as Sched 2, one level deeper: materials instead of finished goods. Then turn units into pesos.',
    tips: [
      'Work each material in its own column, then add the two peso totals.',
      'R needs 3 units per product and S needs 5, so it is 6,500 × 3 and 6,500 × 5.',
      'Purchases (₱1,179,000) are not the same as cash paid (₱1,164,000). The difference stays in Accounts payable.'
    ],
    lines: [
      L('Units required for production (R: 6,500 × 3 · S: 6,500 × 5)', '', 'Sched 2', ['19,500', '32,500']),
      L('Add: Desired ending inventory', '+', 'Given', ['1,300', '4,600']),
      T('Total units required', ['20,800', '37,100']),
      L('Less: Beginning inventory', '−', 'Given', ['2,200', '4,000']),
      T('Units to be purchased', ['18,600', '33,100']),
      L('Unit price', '×', 'Given', ['₱10', '₱30']),
      T('Total purchases', ['₱186,000', '₱993,000']),
      T('Combined total purchases (R + S)', '₱1,179,000')
    ]
  },
  {
    id: 4, name: 'Direct labor', title: 'Direct Labor Budget', word: 'Learn',
    question: 'What will the factory workers who build the product cost?',
    formula: 'Units to be produced × Direct labor cost per unit',
    hook: 'MAKE × RATE. The shortest schedule, three lines long.',
    tips: [
      'Uses units PRODUCED (Sched 2), not units sold.',
      'It is assumed paid in full, so the same ₱949,000 appears in Sched 8.'
    ],
    lines: [
      L('Number of units to be produced', '', 'Sched 2', '6,500'),
      L('Multiply by: Direct labor cost per unit', '×', 'Given', '₱146'),
      T('Total budgeted direct labor cost', '₱949,000')
    ]
  },
  {
    id: 5, name: 'Overhead', title: 'Budgeted Manufacturing Overhead', word: 'Our',
    question: 'What will the factory’s indirect costs be?',
    formula: 'Variable (units produced × rate) + Fixed (listed amounts) = Total MOH',
    hook: 'VARIABLE (3): “I Handle Others” = Indirect materials, materials Handling, Other indirect labor.\nFIXED (8): “Some Monkeys Prefer Using Dark Inks, Purple Ones” = Supervisor, Maintenance, Plant admin, Utilities, Depreciation, Insurance, Property taxes, Others.',
    tips: [
      'The variable rates multiply units PRODUCED (6,500).',
      'Depreciation (₱280,000) is non-cash, so Sched 8 uses 1,130,935 − 280,000 = 850,935.',
      'The same ₱280,000 is added to Accumulated depreciation in Sched 10.'
    ],
    lines: [
      H('Variable overhead: units to be produced', 0, 'Sched 2', '6,500'),
      L('Indirect materials and supplies (@ ₱5.85)', '×', 'Given', '₱38,025', 1),
      L('Materials handling (@ ₱9.07)', '×', 'Given', '58,955', 1),
      L('Other indirect labor (@ ₱5.07)', '×', 'Given', '32,955', 1),
      T('Total variable overhead', '₱129,935', 1),
      H('Fixed manufacturing overhead'),
      L('Supervisor labor', '+', 'Given', '₱175,000', 1),
      L('Maintenance and repairs', '+', 'Given', '85,000', 1),
      L('Plant administration', '+', 'Given', '173,000', 1),
      L('Utilities', '+', 'Given', '87,000', 1),
      L('Depreciation', '+', 'Given', '280,000', 1),
      L('Insurance', '+', 'Given', '43,000', 1),
      L('Property taxes', '+', 'Given', '117,000', 1),
      L('Others', '+', 'Given', '41,000', 1),
      T('Total fixed overhead', '₱1,001,000', 1),
      T('Total manufacturing overhead', '₱1,130,935')
    ]
  },
  {
    id: 6, name: 'Cost of sales', title: 'Budgeted Statement of Cost of Sales', word: 'Course',
    question: 'What did the units we sold actually cost to make?',
    formula: 'DM used + DL + MOH = Total mfg cost, ± WIP = COGM, + Beg FG − End FG = Cost of sales',
    hook: 'Three doors, same move at each one: BEGINNING + ADD − ENDING.\nDoor 1, the storeroom: direct materials used.\nDoor 2, the factory floor: WIP to cost of goods manufactured.\nDoor 3, the warehouse: finished goods to cost of sales.',
    tips: [
      'The pattern flips compared with Sched 2 and 3. Here you START from beginning inventory (costing). There you start from what you need (planning).',
      'Ending RM (151,000) + Ending FG (500,000) = Inventories of 651,000 in Sched 10.',
      'DM, DL and MOH: the trio circled on the board. They come from Sched 3, 4 and 5 in that order.'
    ],
    lines: [
      L('Beginning work-in-process inventory', '', 'BS', '—'),
      H('Manufacturing costs'),
      H('Direct materials', 1),
      L('Beginning inventory (2,200 R @ ₱10 + 4,000 S @ ₱30)', '', 'BS', '₱142,000', 2),
      L('Add: Purchases', '+', 'Sched 3', '1,179,000', 2),
      T('Total materials available', '₱1,321,000', 2),
      L('Less: Ending inventory (1,300 R @ ₱10 + 4,600 S @ ₱30)', '−', 'Sched 3', '151,000', 2),
      T('Total direct materials cost (DM)', '₱1,170,000', 1),
      L('Direct labor (DL)', '+', 'Sched 4', '949,000', 1),
      L('Manufacturing overhead (MOH)', '+', 'Sched 5', '1,130,935', 1),
      T('Total manufacturing cost', '₱3,249,935'),
      L('Less: Ending work-in-process inventory', '−', 'Given', '—'),
      T('Cost of goods manufactured', '₱3,249,935'),
      L('Add: Beginning finished goods inventory (900 @ ₱500)', '+', 'BS', '450,000'),
      T('Total available for sale', '₱3,699,935'),
      L('Less: Ending finished goods inventory (1,000 @ ₱500)', '−', 'Sched 2', '500,000'),
      T('Cost of sales', '₱3,199,935')
    ]
  },
  {
    id: 7, name: 'Mktg & admin', title: 'Budgeted Marketing and Administrative Costs', word: 'Material',
    question: 'What will selling the product and running the office cost?',
    formula: 'Variable marketing (units sold × rate) + Fixed marketing + Administrative (all fixed)',
    hook: 'MARKETING, variable: Commission, Others. MARKETING, fixed: Salaries, Advertising, Others.\nADMIN (all fixed): “Sad Dogs Love Dry Tasty Oats” = Salaries, Data processing, Legal fees, Depreciation, Taxes (not income), Others.',
    tips: [
      'Variable marketing uses units SOLD (6,400), not units produced.',
      'Depreciation (₱94,000) is non-cash, so Sched 8 uses 1,500,000 − 94,000 = 1,406,000.',
      'The fixed marketing amounts were read from the board as 100,000 / 193,000 / 78,000. They must total 371,000, so check this against your own notes.'
    ],
    lines: [
      H('Variable marketing costs'),
      L('Sales commission (6,400 @ ₱40.625)', '×', 'Sched 1', '₱260,000', 1),
      L('Others (6,400 @ ₱16.25)', '×', 'Sched 1', '104,000', 1),
      T('Total variable marketing costs', '₱364,000', 1),
      H('Fixed marketing costs'),
      L('Sales salaries', '+', 'Given', '₱100,000', 1),
      L('Advertising', '+', 'Given', '193,000', 1),
      L('Others', '+', 'Given', '78,000', 1),
      T('Total fixed marketing costs', '₱371,000', 1),
      T('Total marketing costs', '₱735,000'),
      H('Administrative costs (all fixed)'),
      L('Administrative salaries', '+', 'Given', '₱254,000', 1),
      L('Data processing services', '+', 'Given', '103,000', 1),
      L('Legal and other professional fees', '+', 'Given', '180,000', 1),
      L('Depreciation – building, furniture and equipment', '+', 'Given', '94,000', 1),
      L('Taxes other than income', '+', 'Given', '108,000', 1),
      L('Others', '+', 'Given', '26,000', 1),
      T('Total administrative costs', '₱765,000', 1),
      T('Total marketing and administrative costs', '₱1,500,000')
    ]
  },
  {
    id: 8, name: 'Cash', title: 'Cash Budget', word: 'Carefully',
    question: 'Will we have enough cash at year-end?',
    formula: 'Beginning cash + Receipts − Disbursements = Ending cash',
    hook: 'IN: Collections, Sale of assets.\nOUT, in order: first the four cost schedules (Materials, Labor, Overhead, M&A = Sched 3, 4, 5, 7), then “The Dog Drank Iced Americano” = Tax, Dividends, Debt reduction, Interest, Asset purchase.',
    tips: [
      'The cash budget counts cash only, so take depreciation out of Sched 5 and Sched 7.',
      'Use the cash PAID for materials (1,164,000), not the purchases (1,179,000).',
      'Interest (₱52,720) also becomes Interest expense in Sched 9.'
    ],
    lines: [
      L('Cash balance, January 1, 2027', '', 'BS', '₱150,000'),
      H('Add: Estimated receipts'),
      L('Collections from customers', '+', 'AI 1', '₱5,185,000', 1),
      L('Sale of assets', '+', 'AI 2', '25,000', 1),
      T('Total receipts', '₱5,210,000', 1),
      T('Total cash available', '₱5,360,000'),
      H('Less: Estimated disbursements'),
      L('Payments for material purchases', '−', 'Sched 3 ± AI 3', '₱1,164,000', 1),
      L('Direct labor', '−', 'Sched 4', '949,000', 1),
      L('Manufacturing overhead (less depreciation)', '−', 'Sched 5 − Dep.', '850,935', 1),
      L('Marketing and administrative costs (less depreciation)', '−', 'Sched 7 − Dep.', '1,406,000', 1),
      L('Payments for income tax', '−', 'AI 4', '252,000', 1),
      L('Dividends', '−', 'AI 5', '140,000', 1),
      L('Reduction in long-term debt', '−', 'BS / AI 5', '83,000', 1),
      L('Interest payment', '−', 'BS × AI 5 rate', '52,720', 1),
      L('Acquisition of new asset', '−', 'AI 2', '320,000', 1),
      T('Total disbursements', '₱5,217,655', 1),
      T('Cash balance, December 31, 2027', '₱142,345')
    ]
  },
  {
    id: 9, name: 'Income stmt', title: 'Budgeted Income Statement', word: 'In',
    question: 'How much profit will we make?',
    formula: 'Sales − CoS = GP − M&A = NOP − Interest = NIBT − Tax = NIAT',
    hook: 'Four “Less” lines produce four profits: Gross, Operating, Before tax, After tax.\nThe sources run 1, 6, 7, 8, then the tax rate.',
    tips: [
      'Tax provision = 35% × 367,345 = 128,570.75.',
      'The provision is an expense. Tax actually paid (252,000) is in Sched 8. The difference goes to Taxes payable.',
      'Net income after taxes flows into Retained earnings in Sched 10.'
    ],
    lines: [
      L('Sales', '', 'Sched 1', '₱5,120,000'),
      L('Less: Cost of sales', '−', 'Sched 6', '3,199,935'),
      T('Gross profit', '₱1,920,065'),
      L('Less: Marketing and administrative costs', '−', 'Sched 7', '1,500,000'),
      T('Net operating profit', '₱420,065'),
      L('Less: Interest expense', '−', 'Sched 8', '52,720'),
      T('Net income before taxes', '₱367,345'),
      L('Less: Provision for income taxes (35%)', '−', 'AI 4', '128,570.75'),
      T('Net income after taxes', '₱238,774.25')
    ]
  },
  {
    id: 10, name: 'Balance sheet', title: 'Budgeted Statement of Financial Position', word: 'Budgeting',
    question: 'What will we own and owe on December 31, 2027?',
    formula: 'Assets = Liabilities + Equity',
    hook: 'Every balance = Beginning (BS) + increases − decreases.\nASSETS: Cash, AR, Inventories, Other, then PPE − Accumulated depreciation.\nLIABILITIES: AP, Taxes payable, Current portion of LTD, then Long-term.\nEQUITY: Share capital, Retained earnings.',
    tips: [
      'AR = BS + sales (Sched 1) − collections (AI 1).',
      'AP = BS + purchases (Sched 3) − payments (AI 3).',
      'Taxes payable = BS + provision (Sched 9) − taxes paid (AI 4).',
      'RE = BS + net income (Sched 9) − dividends (AI 5).',
      'The board note for Accumulated depreciation says “Sched 5 + 6”, but the depreciation amounts are actually in Sched 5 (280,000) and Sched 7 (94,000).',
      'Check: 2,517,345 = 2,517,345. If the two sides don’t match, something upstream is wrong.'
    ],
    lines: [
      H('Current assets'),
      L('Cash', '+', 'Sched 8', '₱142,345', 1),
      L('Accounts receivable', '+', 'BS + Sched 1 − AI 1', '155,000', 1),
      L('Inventories (RM 151,000 + FG 500,000)', '+', 'Sched 6', '651,000', 1),
      L('Other current assets', '+', 'BS', '23,000', 1),
      T('Total current assets', '₱971,345', 1),
      H('Long-term assets'),
      L('Property, plant and equipment', '', 'BS − AI 2 + AI 2', '₱2,495,000', 1),
      L('Less: Accumulated depreciation', '−', 'BS − AI 2 + Sched 5 & 7 dep.', '949,000', 1),
      T('Net PPE', '₱1,546,000', 1),
      T('Total assets', '₱2,517,345'),
      H('Current liabilities'),
      L('Accounts payable', '+', 'BS + Sched 3 − AI 3', '₱155,000', 1),
      L('Taxes payable', '+', 'BS + Sched 9 − AI 4', '32,570.75', 1),
      L('Current portion of long-term debt', '+', 'BS', '—', 1),
      T('Total current liabilities', '₱187,570.75', 1),
      L('Long-term liabilities', '+', 'BS', '576,000'),
      T('Total liabilities', '₱763,570.75'),
      H('Equity'),
      L('Share capital', '+', 'BS', '₱350,000', 1),
      L('Retained earnings', '+', 'BS − AI 5 + Sched 9', '1,403,774.25', 1),
      T('Total equity', '₱1,753,774.25', 1),
      T('Total liabilities and equity', '₱2,517,345')
    ]
  }
];

/* What flows between schedules */
const LINKS = [
  [1, 2, 'Units sold (6,400)'],
  [1, 7, 'Units sold × variable marketing rates'],
  [1, 9, 'Sales (₱5,120,000)'],
  [1, 10, 'Sales increase Accounts receivable'],
  [2, 3, 'Units to be produced (6,500) × qty per unit'],
  [2, 4, 'Units to be produced (6,500)'],
  [2, 5, 'Units to be produced × variable OH rates'],
  [2, 6, 'Ending FG units (1,000 @ ₱500)'],
  [3, 6, 'Purchases (1,179,000) and ending RM (151,000)'],
  [3, 8, 'Purchases, adjusted by AI 3, give payments (1,164,000)'],
  [3, 10, 'Purchases increase Accounts payable'],
  [4, 6, 'Direct labor (949,000)'],
  [4, 8, 'Direct labor paid (949,000)'],
  [5, 6, 'Manufacturing overhead (1,130,935)'],
  [5, 8, 'MOH less depreciation (850,935)'],
  [5, 10, 'Depreciation 280,000 goes to Accumulated depreciation'],
  [6, 9, 'Cost of sales (3,199,935)'],
  [6, 10, 'Ending inventories RM + FG (651,000)'],
  [7, 8, 'M&A less depreciation (1,406,000)'],
  [7, 9, 'Marketing & admin costs (1,500,000)'],
  [7, 10, 'Depreciation 94,000 goes to Accumulated depreciation'],
  [8, 9, 'Interest expense (52,720)'],
  [8, 10, 'Ending cash (142,345)'],
  [9, 10, 'Net income goes to RE; tax provision goes to Taxes payable']
];

const SRC_INFO = {
  Given: 'Stated directly in the problem.',
  BS: 'The beginning Statement of Financial Position (January 1).',
  AI: 'An item in the problem’s Additional Information list.',
  Sched: 'Carried over from another schedule.'
};

/* =========================================================
   HELPERS
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const short = l => l.label.replace(/\s*\([^()]*\)\s*$/, '');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const uniq = a => [...new Set(a)];
const opClass = o => ({ '+': 'add', '−': 'sub', '×': 'mul', '=': 'eq' }[o] || 'start');
const tagClass = s => s.startsWith('Sched') && !/[+−±×/]/.test(s.slice(6)) ? 'sched' : s === 'Given' ? 'given' : s === 'BS' ? 'bs' : /^AI \d$/.test(s) ? 'ai' : 'mix';
const srcMeaning = s => {
  if (s === 'Given') return SRC_INFO.Given;
  if (s === 'BS') return SRC_INFO.BS;
  if (/^AI \d$/.test(s)) return SRC_INFO.AI;
  if (/^Sched \d+$/.test(s)) return SRC_INFO.Sched;
  return 'A roll-forward that combines several sources.';
};
const ICON = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  grip: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="9" cy="7" r="1.3"/><circle cx="15" cy="7" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="17" r="1.3"/><circle cx="15" cy="17" r="1.3"/></g></svg>'
};
const ALL_SRC = uniq(SCHEDULES.flatMap(s => s.lines.map(l => l.src)).filter(Boolean));

/* progress (stored per browser) */
const store = {
  get() { try { return JSON.parse(localStorage.getItem('mb-progress-v1')) || {}; } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem('mb-progress-v1', JSON.stringify(v)); } catch (e) { /* ignore */ } }
};
let progress = store.get();
const prog = id => (progress[id] = progress[id] || { seen: 0, built: 0, qc: 0, qt: 0 });
const save = () => { store.set(progress); renderChain(); };

/* =========================================================
   STATE
   ========================================================= */
const state = { mode: 'learn', sid: 1, cover: 'none', revealed: new Set(), hints: true };
let build = null;
let quiz = null;
const cur = () => SCHEDULES[state.sid - 1];
const view = $('#view');

function setMode(m) { state.mode = m; render(); }
function setSid(id) {
  if (id < 1 || id > 10) return;
  state.sid = id; state.revealed.clear(); build = null;
  if (quiz && quiz.scope === 'one') quiz = null;
  render();
}

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.innerHTML = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* =========================================================
   CHAIN (top navigation)
   ========================================================= */
function renderChain() {
  $('#chain').innerHTML = SCHEDULES.map(s => {
    const p = prog(s.id);
    const quizOk = p.qt >= 3 && p.qc / p.qt >= 0.8;
    return `<li><button class="link ${s.id === state.sid ? 'on' : ''}" data-sid="${s.id}" aria-current="${s.id === state.sid}">
      <span class="n">${s.id}</span>
      <span class="nm">${esc(s.name)}</span>
      <span class="dots" aria-label="Progress"><i class="${p.seen ? 'f' : ''}" title="Studied"></i><i class="${p.built ? 'f' : ''}" title="Built perfectly"></i><i class="${quizOk ? 'f' : ''}" title="Recall ≥ 80%"></i></span>
    </button></li>`;
  }).join('');
  $('#mnemonic').innerHTML = '<span class="mlabel">Order mnemonic</span> ' + SCHEDULES.map(s =>
    `<span class="w ${s.id === state.sid ? 'on' : ''}" data-sid="${s.id}"><b>${s.word[0]}</b>${esc(s.word.slice(1))}</span>`).join(' ');
}

/* =========================================================
   LEARN
   ========================================================= */
function cellWrap(s, i, part, html) {
  const key = `${s.id}:${i}:${part}`;
  if (state.cover === part && html && !state.revealed.has(key)) {
    return `<button class="cover" data-reveal="${key}" aria-label="Reveal hidden ${part}"><span></span></button>`;
  }
  return html;
}

function rowHTML(s, l, i) {
  const op = l.kind === 'head' ? '' : (l.op || '');
  let vals;
  if (s.cols) {
    vals = Array.isArray(l.val)
      ? l.val.map(v => `<td class="v">${cellWrap(s, i, 'value', esc(v))}</td>`).join('')
      : `<td class="v" colspan="2">${cellWrap(s, i, 'value', esc(l.val || ''))}</td>`;
  } else {
    vals = `<td class="v">${cellWrap(s, i, 'value', esc(l.val || ''))}</td>`;
  }
  const src = l.src ? `<span class="tag ${tagClass(l.src)}">${esc(l.src)}</span>` : '';
  return `<tr class="r ${l.kind} ind${l.indent}">
    <td class="op ${opClass(op)}">${op ? `<span>${op}</span>` : ''}</td>
    <td class="lbl">${cellWrap(s, i, 'label', esc(l.label))}</td>
    ${vals}
    <td class="src">${cellWrap(s, i, 'src', src)}</td>
  </tr>`;
}

function flowChips(s) {
  const from = LINKS.filter(k => k[1] === s.id);
  const to = LINKS.filter(k => k[0] === s.id);
  const chip = (id, what) => `<button class="flowchip" data-sid="${id}"><b>${id}</b><span>${esc(what)}</span></button>`;
  return `
    <h3>Takes from</h3>
    <div class="flowlist">${from.length ? from.map(k => chip(k[0], k[2])).join('') : '<p class="muted">Only givens. This is where everything starts.</p>'}</div>
    <h3>Gives to</h3>
    <div class="flowlist">${to.length ? to.map(k => chip(k[1], k[2])).join('') : '<p class="muted">Nothing. This is the final statement.</p>'}</div>`;
}

function renderLearn() {
  const s = cur();
  const p = prog(s.id); if (!p.seen) { p.seen = 1; save(); }
  const covers = [['none', 'Nothing'], ['label', 'Line items'], ['value', 'Amounts'], ['src', 'Sources']];
  view.innerHTML = `
  <div class="learn">
    <article class="sheet">
      <header class="sheet-head">
        <span class="kicker">Schedule ${s.id} · ${s.id <= 7 ? 'Operating schedule' : 'Cash & financial statements'}</span>
        <h2>${esc(s.title)}</h2>
        <p class="sub">For the budget year ending December 31, 2027</p>
      </header>

      <div class="toolbar">
        <div class="seg" role="group" aria-label="Self-test: hide">
          <span class="seg-label">Self-test: hide</span>
          ${covers.map(([k, t]) => `<button class="${state.cover === k ? 'on' : ''}" data-cover="${k}">${t}</button>`).join('')}
        </div>
        ${state.cover !== 'none' ? '<button class="ghost-btn" data-act="reveal-all">Reveal all</button>' : ''}
      </div>
      ${state.cover !== 'none' ? '<p class="hint">Say the hidden part out loud, then tap to check yourself.</p>' : ''}

      <div class="table-wrap">
        <table class="stmt">
          ${s.cols ? `<thead><tr><th></th><th></th>${s.cols.map(c => `<th class="v">${c}</th>`).join('')}<th></th></tr></thead>` : ''}
          <tbody>${s.lines.map((l, i) => rowHTML(s, l, i)).join('')}</tbody>
        </table>
      </div>

      <footer class="legend">
        <span><i class="op add"><span>+</span></i>add</span>
        <span><i class="op sub"><span>−</span></i>less</span>
        <span><i class="op mul"><span>×</span></i>multiply</span>
        <span><i class="op eq"><span>=</span></i>result</span>
        <span class="sep"></span>
        <span><span class="tag given">Given</span> problem data</span>
        <span><span class="tag bs">BS</span> beginning balance sheet</span>
        <span><span class="tag ai">AI</span> additional info</span>
        <span><span class="tag sched">Sched</span> another schedule</span>
      </footer>
    </article>

    <aside class="notes">
      <section class="card q"><h3>The question it answers</h3><p class="big">${esc(s.question)}</p></section>
      <section class="card"><h3>Core operation</h3><p class="formula">${esc(s.formula)}</p></section>
      <section class="card hook"><h3>Memory hook</h3><p>${esc(s.hook).replace(/\n/g, '<br>')}</p></section>
      <section class="card">${flowChips(s)}</section>
      <section class="card"><h3>Watch out</h3><ul class="tips">${s.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>
    </aside>
  </div>
  ${pager()}`;
}

function pager() {
  const s = cur();
  const prev = SCHEDULES[s.id - 2], next = SCHEDULES[s.id];
  return `<nav class="pager">
    ${prev ? `<button class="pg" data-sid="${prev.id}">${ICON.left}<span><small>Schedule ${prev.id}</small>${esc(prev.title)}</span></button>` : '<span></span>'}
    ${next ? `<button class="pg nx" data-sid="${next.id}"><span><small>Schedule ${next.id}</small>${esc(next.title)}</span>${ICON.right}</button>` : '<span></span>'}
  </nav>`;
}

/* =========================================================
   BUILD (drag & drop / tap to place)
   ========================================================= */
function initBuild() {
  const s = cur();
  build = {
    sid: s.id,
    placed: Array(s.lines.length).fill(null),
    pool: shuffle(s.lines.map((_, i) => i)),
    selected: null,
    checked: false
  };
}

function chipHTML(id, where) {
  const l = cur().lines[id];
  const sel = build.selected === id ? 'sel' : '';
  return `<button class="chip k-${l.kind} ${sel}" data-chip="${id}" data-where="${where}">
    <span class="grip">${ICON.grip}</span><span class="t">${esc(short(l))}</span></button>`;
}

function renderBuild() {
  const s = cur();
  if (!build || build.sid !== s.id) initBuild();
  const filled = build.placed.filter(v => v !== null).length;
  const total = s.lines.length;

  const slots = s.lines.map((l, i) => {
    const id = build.placed[i];
    let state2 = '';
    if (build.checked && id !== null) state2 = short(s.lines[id]) === short(l) ? 'ok' : 'bad';
    const op = l.kind === 'head' ? '' : (l.op || '');
    const hint = state.hints
      ? `<span class="slot-op ${opClass(op)}">${l.kind === 'head' ? '<em>section</em>' : op ? `<span>${op}</span>` : '<em>start</em>'}</span>`
      : `<span class="slot-op blank">${i + 1}</span>`;
    return `<li class="slot ind${l.indent} ${state.hints ? 'k-' + l.kind : ''} ${state2} ${id !== null ? 'filled' : ''}" data-slot="${i}">
      ${hint}
      <div class="slot-body" data-slotbtn="${i}">
        ${id !== null ? chipHTML(id, 'slot') : '<span class="slot-empty">Drop line here</span>'}
      </div>
      ${state2 === 'ok' ? `<span class="mark ok">${ICON.check}</span>` : state2 === 'bad' ? `<span class="mark bad">${ICON.x}</span>` : ''}
    </li>`;
  }).join('');

  view.innerHTML = `
  <div class="build">
    <header class="build-head">
      <div>
        <span class="kicker">Build from memory · Schedule ${s.id}</span>
        <h2>${esc(s.title)}</h2>
        <p class="sub">Drag each line into the right slot, or tap a line and then tap a slot. Tap a placed line to send it back.</p>
      </div>
      <div class="controls">
        <label class="switch"><input type="checkbox" data-act="hints" ${state.hints ? 'checked' : ''}><span></span>Show operation hints</label>
        <button class="ghost-btn" data-act="reset">Shuffle</button>
        <button class="ghost-btn" data-act="solve">Show answer</button>
        <button class="primary" data-act="check" ${filled === 0 ? 'disabled' : ''}>Check</button>
      </div>
    </header>

    <div class="meter" aria-hidden="true"><span style="width:${(filled / total) * 100}%"></span></div>

    <div class="build-grid">
      <ol class="slots" aria-label="Schedule lines in order">${slots}</ol>
      <section class="pool-wrap" aria-label="Unplaced lines">
        <h3>Lines to place <span class="count">${build.pool.length}</span></h3>
        <div class="pool" data-pool="1">
          ${build.pool.length ? build.pool.map(id => chipHTML(id, 'pool')).join('') : '<p class="muted">All lines placed. Press <b>Check</b>.</p>'}
        </div>
        <p class="formula-mini"><span>Core operation</span>${esc(s.formula)}</p>
      </section>
    </div>
    <p class="result" id="result" aria-live="polite">${build.result || ''}</p>
  </div>
  ${pager()}`;
  bindDrag();
}

function placeChip(id, slot) {
  const from = build.placed.indexOf(id);
  const occupant = build.placed[slot];
  if (from === slot) return;
  if (from > -1) build.placed[from] = null;
  else build.pool = build.pool.filter(x => x !== id);
  if (occupant !== null && occupant !== undefined) {
    if (from > -1) build.placed[from] = occupant;
    else build.pool.push(occupant);
  }
  build.placed[slot] = id;
  build.selected = null; build.checked = false; build.result = '';
  renderBuild();
}

function unplaceChip(id) {
  const from = build.placed.indexOf(id);
  if (from > -1) { build.placed[from] = null; build.pool.push(id); }
  build.selected = null; build.checked = false; build.result = '';
  renderBuild();
}

function checkBuild() {
  const s = cur();
  let ok = 0, filled = 0;
  build.placed.forEach((id, i) => {
    if (id === null) return;
    filled++;
    if (short(s.lines[id]) === short(s.lines[i])) ok++;
  });
  build.checked = true;
  const total = s.lines.length;
  if (ok === total) {
    build.result = `<b>All ${total} lines are in the right order.</b> Schedule ${s.id} is locked in.`;
    prog(s.id).built = 1; save();
    toast(`${ICON.check} Schedule ${s.id} built perfectly`);
  } else {
    build.result = `<b>${ok} of ${total}</b> correct${filled < total ? `, ${total - filled} still empty` : ''}. Lines marked × are in the wrong place; drag them out and try again.`;
  }
  renderBuild();
}

/* pointer-based drag (works with mouse, pen and touch) */
let dragJust = false;
function bindDrag() {
  $$('.chip', view).forEach(ch => ch.addEventListener('pointerdown', startDrag));
}

function startDrag(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const el = e.currentTarget;
  const id = +el.dataset.chip;
  const rect = el.getBoundingClientRect();
  const sx = e.clientX, sy = e.clientY;
  const offX = sx - rect.left, offY = sy - rect.top;
  let ghost = null, moved = false, over = null;

  const move = ev => {
    if (!moved) {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      moved = true;
      ghost = el.cloneNode(true);
      ghost.classList.add('ghost');
      ghost.style.width = rect.width + 'px';
      document.body.appendChild(ghost);
      el.classList.add('dragging');
      document.body.classList.add('is-dragging');
    }
    ev.preventDefault();
    ghost.style.transform = `translate(${ev.clientX - offX}px, ${ev.clientY - offY}px) rotate(-1deg)`;
    const t = document.elementFromPoint(ev.clientX, ev.clientY);
    const target = t && (t.closest('.slot') || t.closest('.pool-wrap'));
    if (target !== over) {
      over && over.classList.remove('over');
      over = target; over && over.classList.add('over');
    }
  };
  const up = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    if (!moved) return;
    dragJust = true; setTimeout(() => (dragJust = false), 50);
    ghost.remove(); el.classList.remove('dragging');
    document.body.classList.remove('is-dragging');
    if (over) {
      over.classList.remove('over');
      if (over.classList.contains('slot')) placeChip(id, +over.dataset.slot);
      else if (over.classList.contains('pool-wrap')) unplaceChip(id);
    }
  };
  window.addEventListener('pointermove', move, { passive: false });
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}

/* =========================================================
   RECALL (quiz)
   ========================================================= */
const OPS = { '': 'Starting figure', '+': 'Added (+)', '−': 'Subtracted (−)', '×': 'Multiplied (×)', '=': 'Result of the lines above (=)' };

function qNext(s) {
  const ls = s.lines;
  if (ls.length < 4) return null;
  const i = Math.floor(Math.random() * (ls.length - 1));
  const a = short(ls[i]), c = short(ls[i + 1]);
  const others = uniq(ls.map(short)).filter(x => x !== c && x !== a);
  if (others.length < 3) return null;
  return {
    sid: s.id, tag: `Schedule ${s.id} · ${s.title}`,
    prompt: `Which line comes right after “${a}”?`,
    options: [c, ...shuffle(others).slice(0, 3)], answer: c,
    explain: `${esc(a)} → <b>${esc(c)}</b>${ls[i + 2] ? ` → ${esc(short(ls[i + 2]))}` : ''}`
  };
}
function qSource(s) {
  const items = s.lines.filter(l => l.src);
  if (!items.length) return null;
  const l = pick(items);
  return {
    sid: s.id, tag: `Schedule ${s.id} · ${s.title}`,
    prompt: `Where does “${short(l)}” come from?`,
    options: [l.src, ...shuffle(ALL_SRC.filter(x => x !== l.src)).slice(0, 3)], answer: l.src,
    explain: `${esc(short(l))} ← <b>${esc(l.src)}</b>. ${srcMeaning(l.src)}`
  };
}
function qOp(s) {
  const items = s.lines.filter(l => l.kind !== 'head');
  const l = pick(items);
  const ans = OPS[l.op || ''];
  return {
    sid: s.id, tag: `Schedule ${s.id} · ${s.title}`,
    prompt: `What do you do with “${short(l)}”?`,
    options: Object.values(OPS), keepOrder: true, answer: ans,
    explain: `“${esc(short(l))}” is <b>${esc(ans.toLowerCase())}</b>. Core operation: ${esc(s.formula)}`
  };
}
function qWhich() {
  const count = {};
  SCHEDULES.forEach(s => uniq(s.lines.map(short)).forEach(t => { (count[t] = count[t] || []).push(s.id); }));
  const uniqueLines = Object.entries(count).filter(([, ids]) => ids.length === 1);
  const [label, [sid]] = pick(uniqueLines);
  const s = SCHEDULES[sid - 1];
  const opts = [s, ...shuffle(SCHEDULES.filter(x => x.id !== sid)).slice(0, 3)].map(x => `${x.id} · ${x.title}`);
  return {
    sid, tag: 'Across all schedules',
    prompt: `Which schedule contains the line “${label}”?`,
    options: opts, answer: opts[0],
    explain: `“${esc(label)}” belongs to <b>Schedule ${sid}, ${esc(s.title)}</b>.`
  };
}
function qName(s) {
  const opts = [s, ...shuffle(SCHEDULES.filter(x => x.id !== s.id)).slice(0, 3)].map(x => x.title);
  return {
    sid: s.id, tag: 'Order of the schedules',
    prompt: `Schedule ${s.id} is the…`,
    options: opts, answer: s.title,
    explain: `Mnemonic word ${s.id} is “${s.word}”: <b>${s.word[0]}</b> for <b>${esc(s.title)}</b>.`
  };
}

function makeQuiz(scope) {
  const pool = scope === 'one' ? [cur()] : SCHEDULES;
  const gens = scope === 'one' ? [qNext, qNext, qSource, qOp] : [qNext, qSource, qOp, qWhich, qName];
  const qs = [], seen = new Set();
  let guard = 0;
  while (qs.length < 10 && guard++ < 300) {
    const q = pick(gens)(pick(pool));
    if (!q || seen.has(q.prompt + q.tag)) continue;
    seen.add(q.prompt + q.tag);
    if (!q.keepOrder) q.options = shuffle(q.options);
    qs.push(q);
  }
  return { scope, qs, i: 0, score: 0, picked: null, missed: [] };
}

function renderRecall() {
  if (!quiz) {
    view.innerHTML = `
    <div class="recall-start">
      <span class="kicker">Recall</span>
      <h2>Test yourself without looking</h2>
      <p class="sub">Questions are generated from the schedules: what comes next, where each number comes from, what operation you do, and which schedule a line belongs to.</p>
      <div class="start-grid">
        <button class="start-card" data-quiz="one">
          <span class="kicker">Focused</span>
          <b>Schedule ${state.sid} only</b>
          <span>${esc(cur().title)}</span>
        </button>
        <button class="start-card" data-quiz="all">
          <span class="kicker">Mixed</span>
          <b>All 10 schedules</b>
          <span>Order, sources, operations and links</span>
        </button>
      </div>
    </div>`;
    return;
  }
  const q = quiz.qs[quiz.i];
  if (!q) {
    const pct = Math.round((quiz.score / quiz.qs.length) * 100);
    view.innerHTML = `
    <div class="recall-end">
      <span class="kicker">Round complete</span>
      <p class="score"><b>${quiz.score}</b><span>/ ${quiz.qs.length}</span></p>
      <p class="sub">${pct >= 80 ? 'Strong recall. Try Build mode next to lock in the full order.' : 'Go back to Learn, cover the line items, and say each line out loud before revealing it.'}</p>
      ${quiz.missed.length ? `<div class="missed"><h3>Review these</h3><ul>${quiz.missed.map(m => `<li><small>${esc(m.tag)}</small>${esc(m.prompt)}<br><span>${m.explain}</span></li>`).join('')}</ul></div>` : ''}
      <div class="row">
        <button class="primary" data-quiz="${quiz.scope}">New round</button>
        <button class="ghost-btn" data-act="quiz-exit">Change scope</button>
      </div>
    </div>`;
    return;
  }
  const answered = quiz.picked !== null;
  view.innerHTML = `
  <div class="recall">
    <div class="qbar"><span style="width:${(quiz.i / quiz.qs.length) * 100}%"></span></div>
    <div class="qmeta"><span>${esc(q.tag)}</span><span>${quiz.i + 1} / ${quiz.qs.length} · Score ${quiz.score}</span></div>
    <h2 class="qtext">${esc(q.prompt)}</h2>
    <div class="opts">
      ${q.options.map((o, k) => {
        let c = '';
        if (answered) { if (o === q.answer) c = 'ok'; else if (o === quiz.picked) c = 'bad'; else c = 'dim'; }
        return `<button class="opt ${c}" data-opt="${k}" ${answered ? 'disabled' : ''}><span class="key">${'ABCDE'[k]}</span><span>${esc(o)}</span>${c === 'ok' ? ICON.check : c === 'bad' ? ICON.x : ''}</button>`;
      }).join('')}
    </div>
    ${answered ? `<div class="explain ${quiz.picked === q.answer ? 'ok' : 'bad'}"><b>${quiz.picked === q.answer ? 'Correct.' : 'Not quite.'}</b> ${q.explain}</div>
      <div class="row"><button class="primary" data-act="next-q">${quiz.i + 1 < quiz.qs.length ? 'Next question' : 'See results'}</button></div>` : '<p class="hint">Press 1 to 5 or A to E to answer.</p>'}
  </div>`;
}

function answer(k) {
  const q = quiz.qs[quiz.i];
  if (!q || quiz.picked !== null) return;
  quiz.picked = q.options[k];
  const right = quiz.picked === q.answer;
  const p = prog(q.sid); p.qt++;
  if (right) { quiz.score++; p.qc++; } else quiz.missed.push(q);
  save();
  renderRecall();
}

/* =========================================================
   FLOW MAP
   ========================================================= */
function renderMap() {
  const sid = state.sid;
  const ins = LINKS.filter(k => k[1] === sid);
  const outs = LINKS.filter(k => k[0] === sid);
  const inIds = ins.map(k => k[0]), outIds = outs.map(k => k[1]);
  const node = s => {
    const cls = s.id === sid ? 'self' : inIds.includes(s.id) ? 'up' : outIds.includes(s.id) ? 'down' : '';
    return `<button class="node ${cls}" data-sid="${s.id}">
      <span class="n">${s.id}</span><span class="nm">${esc(s.title)}</span>
      ${cls === 'up' ? '<span class="rel">feeds this</span>' : cls === 'down' ? '<span class="rel">uses this</span>' : ''}
    </button>`;
  };
  view.innerHTML = `
  <div class="map">
    <header>
      <span class="kicker">Flow map</span>
      <h2>How the ten schedules hand numbers to each other</h2>
      <p class="sub">Select a schedule. Schedules that <span class="pill up">feed it</span> and schedules that <span class="pill down">use it</span> light up.</p>
    </header>
    <div class="map-grid">
      <div class="lanes">
        <div class="lane">
          <h3>Operating schedules <small>what happens in the business</small></h3>
          <div class="nodes ops">${SCHEDULES.slice(0, 7).map(node).join('')}</div>
        </div>
        <div class="lane">
          <h3>Cash &amp; financial statements <small>where everything lands</small></h3>
          <div class="nodes fin">${SCHEDULES.slice(7).map(node).join('')}</div>
        </div>
        <div class="bigpicture">
          <h3>The story in one breath</h3>
          <p>Sell (1), so make (2). To make, buy materials (3), pay workers (4) and run the factory (5). That tells you what the goods sold cost (6). Add the cost of selling and the office (7). Count the cash (8), measure the profit (9), and close with what you own and owe (10).</p>
        </div>
      </div>
      <aside class="card detail">
        <span class="kicker">Schedule ${sid}</span>
        <h3 class="dt">${esc(cur().title)}</h3>
        <h4>Takes from</h4>
        <ul class="links">${ins.length ? ins.map(k => `<li><b>${k[0]}</b> ${esc(k[2])}</li>`).join('') : '<li class="muted">Givens only</li>'}</ul>
        <h4>Gives to</h4>
        <ul class="links">${outs.length ? outs.map(k => `<li><b>${k[1]}</b> ${esc(k[2])}</li>`).join('') : '<li class="muted">Final statement</li>'}</ul>
        <button class="ghost-btn" data-mode-go="learn">Open in Learn</button>
      </aside>
    </div>
  </div>`;
}

/* =========================================================
   RENDER + EVENTS
   ========================================================= */
function render() {
  $$('.modes button').forEach(b => {
    const on = b.dataset.mode === state.mode;
    b.classList.toggle('on', on); b.setAttribute('aria-selected', on);
  });
  renderChain();
  ({ learn: renderLearn, build: renderBuild, recall: renderRecall, map: renderMap })[state.mode]();
}

document.addEventListener('click', e => {
  if (dragJust) return;
  const t = e.target.closest('button, [data-sid], [data-slotbtn]');
  if (!t) return;

  if (t.dataset.mode) return setMode(t.dataset.mode);
  if (t.dataset.modeGo) return setMode(t.dataset.modeGo);
  if (t.dataset.cover) { state.cover = t.dataset.cover; state.revealed.clear(); return renderLearn(); }
  if (t.dataset.reveal) { state.revealed.add(t.dataset.reveal); return renderLearn(); }
  if (t.dataset.quiz) { quiz = makeQuiz(t.dataset.quiz); return renderRecall(); }
  if (t.dataset.opt !== undefined) return answer(+t.dataset.opt);

  if (t.dataset.chip !== undefined) {
    const id = +t.dataset.chip;
    if (t.dataset.where === 'slot') {
      if (build.selected !== null && build.selected !== id) return placeChip(build.selected, build.placed.indexOf(id));
      return unplaceChip(id);
    }
    build.selected = build.selected === id ? null : id;
    return renderBuild();
  }
  if (t.dataset.slotbtn !== undefined) {
    if (build && build.selected !== null) placeChip(build.selected, +t.dataset.slotbtn);
    return;
  }
  if (t.dataset.sid) return setSid(+t.dataset.sid);

  switch (t.dataset.act) {
    case 'reveal-all':
      cur().lines.forEach((_, i) => state.revealed.add(`${state.sid}:${i}:${state.cover}`));
      return renderLearn();
    case 'reset': initBuild(); return renderBuild();
    case 'solve':
      build.placed = cur().lines.map((_, i) => i); build.pool = []; build.checked = true;
      build.result = 'Here is the full order. Study it, then press <b>Shuffle</b> and rebuild it from memory.';
      return renderBuild();
    case 'check': return checkBuild();
    case 'next-q': quiz.i++; quiz.picked = null; return renderRecall();
    case 'quiz-exit': quiz = null; return renderRecall();
  }
});

document.addEventListener('change', e => {
  if (e.target.dataset.act === 'hints') { state.hints = e.target.checked; renderBuild(); }
});

document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea')) return;
  if (state.mode === 'recall' && quiz && quiz.qs[quiz.i]) {
    const k = '12345'.indexOf(e.key) > -1 ? '12345'.indexOf(e.key) : 'abcde'.indexOf(e.key.toLowerCase());
    if (k > -1 && quiz.picked === null && k < quiz.qs[quiz.i].options.length) return answer(k);
    if (e.key === 'Enter' && quiz.picked !== null) { quiz.i++; quiz.picked = null; return renderRecall(); }
  }
  if (e.key === 'ArrowRight' && !e.target.closest('.opts')) setSid(state.sid + 1);
  if (e.key === 'ArrowLeft' && !e.target.closest('.opts')) setSid(state.sid - 1);
});

render();