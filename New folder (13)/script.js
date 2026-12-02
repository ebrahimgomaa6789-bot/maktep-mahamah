// المستندات الافتراضية لمكتب المحاماة
const defaultDocuments = [
  {
    id: 'doc-1',
    title: 'مذكرة دفاع قانونية.maktep',
    date: '2026-11-24',
    pages: [
      `
      <h1 style="text-align: center; color: #0a192f;">مذكرة دفاع قانونية</h1>
      <h3 style="text-align: center; color: #b8860b;">مقدمة إلى هيئة المحكمة الموقرة</h3>
      <hr style="border: 1px solid #d4af37; margin: 16px 0;">
      <h4 style="color: #0a192f;">أولاً: الوقائع</h4>
      <p>تتلخص وقائع الدعوى الماثلة في قيام المدعي بإبرام عقد اتفاق بتاريخ 15/10/2026، وقد التزم بكافة البنود التعاقدية المنصوص عليها.</p>
      <h4 style="color: #0a192f;">ثانياً: الدفوع القانونية</h4>
      <p>نلتمس من عدالة المحكمة الموقرة الحكم بالطلبات الواردة بصحيفة الدعوى تأسيساً على نصوص القانون المدني.</p>
      `
    ]
  },
  {
    id: 'doc-2',
    title: 'عقد اتفاق وتوريد.maktep',
    date: '2026-11-21',
    pages: [
      `
      <h1 style="text-align: center; color: #0a192f;">عقد اتفاق وتوريد</h1>
      <p>إنه في يوم الثلاثاء الموافق 2026/11/21 تم الاتفاق والتراضي بين كل من:</p>
      <p><strong>أولاً:</strong> السادة / شركة النور للتجارة (طرف أول).</p>
      <p><strong>ثانياً:</strong> السادة / مؤسسة الأفق للمقاولات (طرف ثانٍ).</p>
      <h4 style="color: #0a192f;">البند الأول: موضوع العقد</h4>
      <p>يلتزم الطرف الأول بتوريد الأصناف المتفق عليها وفق المواصفات الفنية المعتمدة.</p>
      `
    ]
  }
];

// القوالب القانونية والإدارية الجاهزة
const builtInTemplates = [
  {
    id: 'tpl-1',
    name: 'صحيفة دعوى قضائية',
    desc: 'نموذج رسمي لصحيفة افتتاح دعوى مدنية أو تجارية',
    content: `
      <h2 style="text-align: center; color: #0a192f;">صحيفة دعوى</h2>
      <p><strong>إنه في يوم .......... الموافق .... / .... / 2026</strong></p>
      <p>بناءً على طلب السيد / .......................... المقيم في ..........................</p>
      <p>ومحله المختار مكتب الأستاذ / <strong>إبراهيم جمعة</strong> المحامي.</p>
      <hr style="border: 1px solid #d4af37; margin: 14px 0;">
      <h4 style="color: #0a192f;">الموضوع:</h4>
      <p>أقام الطالب هذه الدعوى ضد المعلن إليه مطالباً بالحقوق التعاقدية الثابتة بالمستندات.</p>
    `
  },
  {
    id: 'tpl-2',
    name: 'عقد إيجار أو اتفاق',
    desc: 'صيغة عقد قانوني منظم ببنود واضحة قابلة للتعديل',
    content: `
      <div style="border: 3px double #d4af37; padding: 20px;">
        <h1 style="text-align: center; color: #0a192f;">عقد اتفاق قانوني</h1>
        <p><strong>الطرف الأول:</strong> ........................................</p>
        <p><strong>الطرف الثاني:</strong> ........................................</p>
        <h4>تمهيد:</h4>
        <p>أقر الطرفان بأهليتهما القانونية للتعاقد واتفقا على البنود التالية:</p>
        <p><strong>البند الأول:</strong> يعتبر التمهيد السابق جزءاً لا يتجزأ من هذا العقد.</p>
      </div>
    `
  },
  {
    id: 'tpl-3',
    name: 'خطاب إنذار رسمي',
    desc: 'نموذج إنذار على يد محضر أو خطاب مطالبة قانونية',
    content: `
      <div style="text-align: left; color: #64748b;">التاريخ: 24 نوفمبر 2026</div>
      <h2 style="text-align: center; color: #0a192f;">إنذار رسمي بالوفاء</h2>
      <p><strong>السيد / ................................ المحترم</strong></p>
      <p>تحية طيبة وبعد،،،</p>
      <p>ننذركم بضرورة سداد المستحقات المالية المتأخرة خلال مدة أقصاها خمسة عشر يوماً من تاريخه، وإلا سنضطر لاتخاذ كافة الإجراءات القانونية.</p>
    `
  }
];

let documents = [];
let currentDocId = null;
let activeEditableArea = null;
let currentZoom = 100;
let trackChangesEnabled = false;
let footnoteCounter = 1;
let activeOfficeId = null;
let activeOfficeUserId = null;
let activeOfficeName = '';
let officePinMode = 'verify';
let cloudSaveTimer = null;
let supabaseClient = null;
const SUPABASE_URL = 'https://jvzfqwtavoivuzyfdaul.supabase.co';
const SUPABASE_KEY = 'sb_publishable_YobWX11pE6UI1EECmUsdig_QVuqateG';
const SHARED_DOCUMENTS_TABLE = 'maktap_documents';
const SHARED_DOCUMENTS_BUCKET = 'law-office-documents';

// يبدأ المحرر بعد دخول حساب Supabase ثم التحقق من بيانات المكتب النشط.
window.addEventListener('DOMContentLoaded', initializeDocumentOffice);

// التنقل بين الشاشات
function navigateTo(viewName) {
  document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

  document.getElementById(`view-${viewName}`)?.classList.add('active');
  document.querySelector(`.nav-item[data-view="${viewName}"]`)?.classList.add('active');
  renderAllViews();
}

function renderAllViews() {
  renderHomeRecent();
  renderDocumentsGrid();
  renderTemplatesGrid();
}

function renderHomeRecent() {
  const list = document.getElementById('homeRecentList');
  if (!list) return;
  list.innerHTML = documents.slice(0, 5).map(doc => `
    <div class="recent-row">
      <div class="recent-row-info">
        <div class="word-badge" style="width:34px;height:34px;font-size:14px;">M</div>
        <div>
          <strong>${doc.title}</strong>
          <div style="font-size:12px; color:var(--text-muted);">آخر تعديل: ${doc.date} | عدد الصفحات: ${doc.pages.length}</div>
        </div>
      </div>
      <button class="btn btn-sm btn-navy" onclick="openDocInEditor('${doc.id}')">فتح وتعديل</button>
    </div>
  `).join('');
}

function renderDocumentsGrid() {
  const grid = document.getElementById('allDocumentsGrid');
  if (!grid) return;
  grid.innerHTML = documents.map(doc => `
    <div class="doc-card">
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:14px;">
        <div class="word-badge">M</div>
        <div>
          <h4>${doc.title}</h4>
          <span style="font-size:12px; color:var(--text-muted);">${doc.date} • ${doc.pages.length} صفحة</span>
        </div>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-sm btn-navy" style="flex:1;" onclick="openDocInEditor('${doc.id}')">فتح</button>
        <button class="btn btn-sm btn-outline" onclick="deleteDocument('${doc.id}')" title="حذف">
          <i class="fa-solid fa-trash" style="color:#dc2626;"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function renderTemplatesGrid() {
  const grid = document.getElementById('templatesGrid');
  if (!grid) return;
  grid.innerHTML = builtInTemplates.map(tpl => `
    <div class="template-card">
      <div>
        <div class="template-preview-box">${tpl.content}</div>
        <h3>${tpl.name}</h3>
        <p style="font-size:12.5px; color:var(--text-muted); margin-top:4px;">${tpl.desc}</p>
      </div>
      <button class="btn btn-gold full-width" style="margin-top:12px;" onclick="useTemplate('${tpl.id}')">
        استخدام القالب
      </button>
    </div>
  `).join('');
}

// تحميل مستند متعدد الصفحات داخل المحرر
function openDocInEditor(id) {
  if (activeOfficeId && currentDocId && currentDocId !== id) {
    clearTimeout(cloudSaveTimer);
    void saveDocumentToOfficeCloud(currentDocId);
  }
  loadDocumentIntoEditor(id);
  navigateTo('editor');
}

function loadDocumentIntoEditor(id) {
  const doc = documents.find(d => d.id === id) || documents[0];
  if (!doc) return;
  currentDocId = doc.id;
  document.getElementById('activeDocTitle').value = doc.title;
  const clientSelect = document.getElementById('activeDocClient');
  if (clientSelect) clientSelect.value = doc.clientId || '';

  const stack = document.getElementById('pagesStack');
  stack.innerHTML = '';
  doc.pages.forEach((pageHtml, index) => {
    stack.appendChild(createPageElement(index + 1, pageHtml));
  });

  activeEditableArea = stack.querySelector('.page-content');
  updateDocumentStats();
}

function createPageElement(pageNum, htmlContent = '<p>اكتب هنا...</p>') {
  const pageDiv = document.createElement('div');
  pageDiv.className = 'a4-page';
  pageDiv.dataset.page = pageNum;
  pageDiv.innerHTML = `
    <div class="page-header-slot" contenteditable="true">مكتب المحاماة والاستشارات القانونية</div>
    <div class="page-content" contenteditable="true" spellcheck="true" oninput="onEditorInput(this)" onfocus="setActivePage(this)">${htmlContent}</div>
    <div class="page-footer-slot">صفحة ${pageNum}</div>
  `;
  return pageDiv;
}

function addNewPage() {
  const stack = document.getElementById('pagesStack');
  const nextNum = stack.children.length + 1;
  const newPage = createPageElement(nextNum, '<p><br></p>');
  stack.appendChild(newPage);
  const contentArea = newPage.querySelector('.page-content');
  contentArea.focus();
  activeEditableArea = contentArea;
  saveCurrentDocument(false);
  updateDocumentStats();
  showToast(`تمت إضافة الصفحة رقم ${nextNum}`);
}

function setActivePage(el) {
  activeEditableArea = el;
}

// إنشاء مستند جديد
function createNewDocument() {
  const newDoc = {
    id: crypto.randomUUID(),
    title: `مستند قانوني ${documents.length + 1}.maktep`,
    date: new Date().toISOString().split('T')[0],
    clientId: null,
    pages: ['<h2 style="color:#0a192f;">عنوان المستند</h2><p>ابدأ الكتابة هنا...</p>']
  };
  documents.unshift(newDoc);
  openDocInEditor(newDoc.id);
  persistDocuments();
  showToast('تم إنشاء مستند جديد');
}

function useTemplate(tplId) {
  const tpl = builtInTemplates.find(t => t.id === tplId);
  if (!tpl) return;
  const newDoc = {
    id: crypto.randomUUID(),
    title: `${tpl.name}.maktep`,
    date: new Date().toISOString().split('T')[0],
    clientId: null,
    pages: [tpl.content]
  };
  documents.unshift(newDoc);
  openDocInEditor(newDoc.id);
  persistDocuments();
  showToast(`تم إنشاء مستند من قالب "${tpl.name}"`);
}

// الحفظ التلقائي وتصدير ملف maktep
function onEditorInput(el) {
  if (el) activeEditableArea = el;
  updateDocumentStats();
  saveCurrentDocument(false);
}

function saveCurrentDocument(notify = false) {
  const doc = documents.find(d => d.id === currentDocId);
  if (!doc) return;
  const pages = Array.from(document.querySelectorAll('#pagesStack .page-content')).map(p => p.innerHTML);
  doc.pages = pages;
  doc.date = new Date().toISOString().split('T')[0];
  persistDocuments();
  if (notify) showToast('تم حفظ المستند بنجاح');
}

function renameCurrentDoc(newTitle) {
  const doc = documents.find(d => d.id === currentDocId);
  if (doc && newTitle.trim()) {
    doc.title = normalizeMaktepTitle(newTitle);
    document.getElementById('activeDocTitle').value = doc.title;
    persistDocuments();
  }
}

function deleteDocument(id) {
  const doc = documents.find(item => item.id === id);
  if (!doc || !confirm('حذف المستند من المكتب؟')) return;
  deleteDocumentFromOffice(id);
}

async function deleteDocumentFromOffice(id) {
  const doc = documents.find(item => item.id === id);
  if (!doc) return;
  if (doc.storagePath) {
    const { error } = await supabaseClient.storage.from(SHARED_DOCUMENTS_BUCKET).remove([doc.storagePath]);
    if (error) return showToast(`تعذر حذف الملف: ${error.message}`);
  }
  const { error } = await supabaseClient.from(SHARED_DOCUMENTS_TABLE)
    .delete().eq('office_id', activeOfficeId).eq('id', id);
  if (error) return showToast(`تعذر حذف سجل الملف: ${error.message}`);
  documents = documents.filter(d => d.id !== id);
  if (currentDocId === id) {
    currentDocId = null;
    if (documents.length) loadDocumentIntoEditor(documents[0].id);
    else document.getElementById('pagesStack').innerHTML = '';
  }
  renderAllViews();
  showToast('تم حذف المستند');
}

function persistDocuments() {
  if (!activeOfficeId) return;
  const badge = document.getElementById('saveStatusBadge');
  if (badge) badge.querySelector('span').textContent = 'جارٍ حفظ التعديلات…';
  clearTimeout(cloudSaveTimer);
  const pendingId = currentDocId;
  cloudSaveTimer = setTimeout(() => saveDocumentToOfficeCloud(pendingId), 700);
}

function normalizeMaktepTitle(value) {
  const base = String(value || 'مستند قانوني').trim().replace(/\.(m?aktep|docx?|pdf)$/i, '') || 'مستند قانوني';
  return `${base}.maktep`;
}

// تنزيل المستند بتنسيق maktep المستقل.
function downloadMaktepFile() {
  const doc = documents.find(item => item.id === currentDocId);
  if (!doc) return;
  doc.pages = Array.from(document.querySelectorAll('#pagesStack .page-content')).map(page => page.innerHTML);
  doc.title = normalizeMaktepTitle(document.getElementById('activeDocTitle').value);
  doc.date = new Date().toISOString().slice(0, 10);
  document.getElementById('activeDocTitle').value = doc.title;
  const payload = { format: 'maktep', version: 1, title: doc.title, date: doc.date, clientId: doc.clientId || null, pages: doc.pages };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/vnd.maktep+json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = doc.title;
  link.click();
  persistDocuments();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  showToast('تم تنزيل ملف maktep');
}

function printOrPdf() {
  window.print();
}

// التبديل بين التبويبات الثمانية
function switchRibbonTab(tabId, btn) {
  document.querySelectorAll('.r-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.ribbon-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(tabId).classList.add('active');
}

// 2. أوامر تبويب الرئيسية (Home)
function execCmd(command, value = null) {
  const target = activeEditableArea || document.querySelector('.page-content');
  if (target) target.focus();
  document.execCommand(command, false, value);
  saveCurrentDocument(false);
}

async function clipboardAction(type) {
  const target = activeEditableArea || document.querySelector('.page-content');
  if (target) target.focus();
  if (type === 'paste') {
    try {
      const text = await navigator.clipboard.readText();
      document.execCommand('insertText', false, text);
    } catch {
      showToast('استخدم Ctrl+V للصق من الحافظة');
    }
  } else {
    document.execCommand(type);
  }
}

function setTextDirection(dir) {
  const target = activeEditableArea || document.querySelector('.page-content');
  if (!target) return;
  target.style.direction = dir;
  target.style.textAlign = dir === 'rtl' ? 'right' : 'left';
  document.getElementById('dirDisplay').innerText = dir === 'rtl' ? 'الاتجاه: عربي (RTL)' : 'الاتجاه: إنجليزي (LTR)';
}

function setLineSpacing(val) {
  document.querySelectorAll('.page-content').forEach(p => p.style.lineHeight = val);
}

// 3. أوامر تبويب إدراج (Insert)
function insertImageFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    execCmd('insertHTML', `<img src="${e.target.result}" style="max-width:85%; border-radius:8px; margin:10px 0;"><p></p>`);
  };
  reader.readAsDataURL(file);
}

function insertCustomTable() {
  const rows = parseInt(prompt('عدد الصفوف:', '3')) || 3;
  const cols = parseInt(prompt('عدد الأعمدة:', '3')) || 3;
  let html = '<table>';
  for (let r = 0; r < rows; r++) {
    html += '<tr>';
    for (let c = 0; c < cols; c++) {
      html += r === 0 ? `<th>عنوان ${c + 1}</th>` : '<td>بيانات</td>';
    }
    html += '</tr>';
  }
  html += '</table><p></p>';
  execCmd('insertHTML', html);
}

function modifyTable(action) {
  const sel = window.getSelection();
  if (!sel.anchorNode) return;
  const table = sel.anchorNode.parentElement?.closest('table');
  if (!table) {
    showToast('ضع المؤشر داخل جدول أولاً');
    return;
  }
  if (action === 'addRow') {
    const cols = table.rows[0]?.cells.length || 2;
    const newRow = table.insertRow();
    for (let i = 0; i < cols; i++) newRow.insertCell().innerText = 'بيانات';
  } else if (action === 'addCol') {
    Array.from(table.rows).forEach((row, idx) => {
      const cell = document.createElement(idx === 0 ? 'th' : 'td');
      cell.innerText = idx === 0 ? 'عمود جديد' : 'بيانات';
      row.appendChild(cell);
    });
  }
  saveCurrentDocument(false);
}

function insertHyperlink() {
  const url = prompt('أدخل الرابط الإلكتروني:', 'https://');
  if (url) execCmd('createLink', url);
}

function insertShape() {
  execCmd('insertHTML', `<div style="border:2px solid #0a192f; background:#f8fafc; padding:14px; border-radius:10px; margin:12px 0; text-align:center;"><strong>مربع نص / شكل توضيحي</strong></div><p></p>`);
}

function toggleHeadersFooters(focusHeader) {
  const header = document.querySelector('.page-header-slot');
  if (header && focusHeader) {
    header.focus();
    showToast('يمكنك تعديل رأس الصفحة مباشرة');
  }
}

function insertPageNumbers() {
  document.querySelectorAll('.a4-page').forEach((page, i) => {
    page.querySelector('.page-footer-slot').innerText = `صفحة ${i + 1} من ${document.querySelectorAll('.a4-page').length}`;
  });
  showToast('تم تحديث ترقيم الصفحات');
}

// 4. أوامر تبويب تصميم (Design)
function setPageBackground(color) {
  document.querySelectorAll('.a4-page').forEach(p => p.style.backgroundColor = color);
}

function setPageBorder(style) {
  document.querySelectorAll('.a4-page').forEach(p => {
    if (style === 'none') p.style.outline = 'none';
    else if (style === 'solid') p.style.outline = '2px solid #0a192f';
    else if (style === 'double') p.style.outline = '6px double #0a192f';
    else if (style === 'gold') p.style.outline = '4px solid #d4af37';
    p.style.outlineOffset = '-12mm';
  });
}

function applyLegalTheme() {
  document.querySelectorAll('.page-content').forEach(p => {
    p.style.fontFamily = "'Amiri', serif";
    p.style.fontSize = '18px';
  });
  setPageBorder('gold');
  showToast('تم تطبيق التنسيق القانوني الرسمي');
}

// 5. أوامر تبويب تخطيط (Layout)
function setPageMargins(margin) {
  document.querySelectorAll('.a4-page').forEach(p => p.style.padding = margin);
}

function setPageOrientation(orientation) {
  document.querySelectorAll('.a4-page').forEach(p => {
    p.classList.toggle('landscape', orientation === 'landscape');
  });
}

function setPaperSize(size) {
  document.querySelectorAll('.a4-page').forEach(p => {
    p.classList.toggle('letter', size === 'Letter');
  });
}

function setTextColumns(cols) {
  document.querySelectorAll('.page-content').forEach(p => {
    p.style.columnCount = cols;
    p.style.columnGap = '24px';
  });
}

// 6. أوامر تبويب مراجع (References)
function generateTableOfContents() {
  const headings = document.querySelectorAll('.page-content h1, .page-content h2, .page-content h3, .page-content h4');
  if (!headings.length) {
    showToast('لا توجد عناوين في المستند لإنشاء جدول محتويات');
    return;
  }
  let tocHtml = '<div style="background:#f8fafc; border:1px solid #cbd5e1; padding:14px; border-radius:8px; margin-bottom:16px;"><strong>جدول المحتويات:</strong><ul>';
  headings.forEach(h => {
    tocHtml += `<li>${h.innerText}</li>`;
  });
  tocHtml += '</ul></div><p></p>';
  const firstPage = document.querySelector('.page-content');
  firstPage.innerHTML = tocHtml + firstPage.innerHTML;
  saveCurrentDocument(false);
  showToast('تم إنشاء جدول المحتويات');
}

function insertFootnote() {
  const noteText = prompt('اكتب نص الحاشية السفلية أو المرجع القانوني:');
  if (!noteText) return;
  execCmd('insertHTML', `<sup style="color:#b8860b; font-weight:bold;">[${footnoteCounter}]</sup>`);
  const target = activeEditableArea || document.querySelector('.page-content');
  target.innerHTML += `<div class="footnote-box">[${footnoteCounter}] ${noteText}</div>`;
  footnoteCounter++;
  saveCurrentDocument(false);
}

function insertLegalCitation() {
  execCmd('insertHTML', `<blockquote style="border-right:3px solid #d4af37; padding-right:12px; color:#334155; margin:10px 0;">"العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين أو للأسباب التي يقررها القانون." (المادة 147 مدني)</blockquote><p></p>`);
}

// 7. أوامر تبويب مراجعة (Review)
function toggleSpellcheck() {
  const pages = document.querySelectorAll('.page-content');
  const current = pages[0].spellcheck;
  pages.forEach(p => p.spellcheck = !current);
  showToast(!current ? 'تم تفعيل التدقيق الإملائي' : 'تم إيقاف التدقيق الإملائي');
}

function addComment() {
  const comment = prompt('أضف تعليقاً للمراجعة على المستند:');
  if (!comment) return;
  const sidebar = document.getElementById('commentsSidebar');
  sidebar.classList.remove('hidden');
  const list = document.getElementById('commentsList');
  list.innerHTML += `
    <div class="comment-card">
      <small>إبراهيم جمعة • الآن</small>
      <p>${comment}</p>
    </div>
  `;
}

function toggleTrackChanges(btn) {
  trackChangesEnabled = !trackChangesEnabled;
  btn.innerHTML = `<i class="fa-solid fa-code-compare"></i><span>متابعة التعديلات: ${trackChangesEnabled ? 'مفعّل' : 'إيقاف'}</span>`;
  showToast(trackChangesEnabled ? 'تم تفعيل وضع تتبع التعديلات' : 'تم إيقاف تتبع التعديلات');
}

// 8. أوامر تبويب عرض (View) والإحصائيات
function toggleRuler() {
  document.getElementById('editorRuler').classList.toggle('hidden');
}

function changeZoom(delta) {
  currentZoom = Math.min(150, Math.max(60, currentZoom + delta));
  document.getElementById('pagesStack').style.transform = `scale(${currentZoom / 100})`;
  document.getElementById('zoomLevelDisplay').innerText = `${currentZoom}%`;
}

function resetZoom() {
  currentZoom = 100;
  document.getElementById('pagesStack').style.transform = 'scale(1)';
  document.getElementById('zoomLevelDisplay').innerText = '100%';
}

function toggleFocusMode() {
  document.body.classList.toggle('focus-mode');
}

function updateDocumentStats() {
  const pages = document.querySelectorAll('.page-content');
  let fullText = '';
  pages.forEach(p => fullText += ' ' + p.innerText.trim());
  const words = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;
  document.getElementById('pageCountDisplay').innerText = `الصفحات: ${pages.length}`;
  document.getElementById('wordCountDisplay').innerText = `عدد الكلمات: ${words}`;
}

function importTextFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const isMaktep = /\.maktep$/i.test(file.name);
    let pages;
    let title = normalizeMaktepTitle(file.name);
    let clientId = null;
    if (isMaktep) {
      try {
        const payload = JSON.parse(e.target.result);
        if (payload.format !== 'maktep' || !Array.isArray(payload.pages)) throw new Error('صيغة الملف غير معروفة');
        pages = payload.pages;
        title = normalizeMaktepTitle(payload.title || file.name);
        clientId = payload.clientId || null;
      } catch (error) {
        showToast(`تعذر فتح الملف: ${error.message}`);
        return;
      }
    } else {
      const escapedText = String(e.target.result).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
      pages = [`<div style="white-space:pre-wrap;">${escapedText}</div>`];
    }
    const newDoc = {
      id: crypto.randomUUID(),
      title,
      date: new Date().toISOString().split('T')[0],
      clientId,
      pages
    };
    documents.unshift(newDoc);
    openDocInEditor(newDoc.id);
    persistDocuments();
    showToast('تم استيراد المستند');
  };
  reader.readAsText(file);
}

function toggleTheme() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  document.getElementById('themeIcon').className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

function showToast(msg) {
  const toast = document.getElementById('toastNotification');
  toast.innerText = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function showAuthError(element, message) {
  element.textContent = message;
  element.classList.remove('hidden');
}

async function initializeDocumentOffice() {
  const authError = document.getElementById('auth-error');
  if (!window.supabase?.createClient) {
    showAuthError(authError, 'تعذر تحميل مكتبة Supabase. تحقق من الاتصال بالإنترنت.');
    return;
  }
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  document.getElementById('auth-form').addEventListener('submit', async event => {
    event.preventDefault();
    authError.classList.add('hidden');
    const button = document.getElementById('auth-submit');
    button.disabled = true;
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: document.getElementById('auth-email').value.trim(),
      password: document.getElementById('auth-password').value
    });
    button.disabled = false;
    if (error) {
      showAuthError(authError, `تعذر تسجيل الدخول: ${error.message}`);
      return;
    }
    await continueToOffice(data.session.user);
  });
  document.getElementById('office-form').addEventListener('submit', submitOfficeLogin);
  document.getElementById('office-back').addEventListener('click', signOutDocumentOffice);
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session) await continueToOffice(session.user);
}

async function continueToOffice(user) {
  const authError = document.getElementById('auth-error');
  authError.classList.add('hidden');
  const { data: membership, error } = await supabaseClient.from('office_members')
    .select('office_id, role').eq('user_id', user.id).eq('status', 'active').maybeSingle();
  if (error || !membership) {
    await supabaseClient.auth.signOut();
    showAuthError(authError, error ? `تعذر التحقق من المكتب: ${error.message}` : 'هذا الحساب غير مرتبط بعضوية مكتب نشطة.');
    return;
  }
  if (!['owner', 'admin'].includes(membership.role)) {
    await supabaseClient.auth.signOut();
    showAuthError(authError, 'دخول محرر مستندات المكتب متاح لصاحب المكتب أو المدير فقط.');
    return;
  }
  activeOfficeId = membership.office_id;
  activeOfficeUserId = user.id;
  const { data: office } = await supabaseClient.from('offices').select('name').eq('id', activeOfficeId).maybeSingle();
  activeOfficeName = office?.name || 'المكتب النشط';
  document.getElementById('active-office-name').textContent = activeOfficeName;
  const { data: hasOfficeLogin, error: loginCheckError } = await supabaseClient.rpc('has_my_office_login');
  if (loginCheckError) {
    await supabaseClient.auth.signOut();
    activeOfficeId = null;
    showAuthError(authError, 'شغّل office-account-login.sql في Supabase أولاً، ثم أعد المحاولة.');
    return;
  }
  officePinMode = hasOfficeLogin ? 'verify' : 'setup';
  const confirmLabel = document.getElementById('office-pin-confirm-label');
  confirmLabel.classList.toggle('hidden', officePinMode !== 'setup');
  document.getElementById('office-pin-confirm').required = officePinMode === 'setup';
  document.getElementById('office-gate-description').textContent = officePinMode === 'setup'
    ? 'أنشئ اسم المستخدم والرقم السري للمكتب لأول مرة.'
    : `أدخل بيانات دخول ${activeOfficeName}.`;
  document.getElementById('office-submit').textContent = officePinMode === 'setup' ? 'حفظ بيانات المكتب' : 'دخول المكتب';
  document.getElementById('office-error').classList.add('hidden');
  document.getElementById('auth-gate').classList.add('hidden');
  document.getElementById('office-gate').classList.remove('hidden');
}

async function submitOfficeLogin(event) {
  event.preventDefault();
  const errorElement = document.getElementById('office-error');
  errorElement.classList.add('hidden');
  const username = document.getElementById('office-username').value.trim();
  const pin = document.getElementById('office-pin').value;
  if (!/^\d{6}$/.test(pin)) return showAuthError(errorElement, 'الرقم السري يجب أن يتكون من 6 أرقام.');
  if (officePinMode === 'setup') {
    if (pin !== document.getElementById('office-pin-confirm').value) return showAuthError(errorElement, 'تأكيد الرقم السري غير مطابق.');
    const { error } = await supabaseClient.rpc('set_my_office_login', { p_username: username, p_pin: pin });
    if (error) return showAuthError(errorElement, `تعذر حفظ بيانات المكتب: ${error.message}`);
  }
  const { data: valid, error } = await supabaseClient.rpc('verify_my_office_login', { p_username: username, p_pin: pin });
  if (error || !valid) return showAuthError(errorElement, error?.message || 'اسم حساب المكتب أو الرقم السري غير صحيح.');
  document.getElementById('office-submit').disabled = true;
  document.getElementById('office-gate').classList.add('hidden');
  try {
    await loadOfficeDocumentData();
  } catch (error) {
    document.getElementById('office-gate').classList.remove('hidden');
    document.getElementById('office-submit').disabled = false;
    return showAuthError(errorElement, error.message || 'تعذر تحميل بيانات المكتب.');
  }
  document.getElementById('office-submit').disabled = false;
  document.getElementById('app-topbar').classList.remove('hidden');
  document.getElementById('document-app').classList.remove('hidden');
  renderAllViews();
  if (documents.length) openDocInEditor(documents[0].id);
  else createNewDocument();
}

async function loadOfficeDocumentData() {
  const { data: rows, error } = await supabaseClient.from(SHARED_DOCUMENTS_TABLE)
    .select('id, client_id, title, category, storage_path, created_at, updated_at')
    .eq('office_id', activeOfficeId).order('updated_at', { ascending: false });
  if (error) throw new Error(`تعذر تحميل مستندات المكتب: ${error.message}`);
  documents = [];
  for (const row of rows || []) {
    const { data: file, error: fileError } = await supabaseClient.storage.from(SHARED_DOCUMENTS_BUCKET).download(row.storage_path);
    if (fileError) {
      console.warn(`تعذر تنزيل ${row.title}:`, fileError.message);
      continue;
    }
    try {
      const payload = JSON.parse(await file.text());
      if (payload.format !== 'maktep' || !Array.isArray(payload.pages)) continue;
      documents.push({ id: row.id, title: normalizeMaktepTitle(row.title), date: payload.date || String(row.updated_at).slice(0, 10), clientId: row.client_id, category: row.category, storagePath: row.storage_path, pages: payload.pages });
    } catch (parseError) {
      console.warn(`ملف maktep غير صالح ${row.title}:`, parseError);
    }
  }
  const { data: clients, error: clientsError } = await supabaseClient.from('clients')
    .select('id, name').eq('office_id', activeOfficeId).order('name');
  if (clientsError) throw new Error(`تعذر تحميل قائمة الموكلين: ${clientsError.message}`);
  renderOfficeClientChoices(clients || []);
}

function renderOfficeClientChoices(clients) {
  const select = document.getElementById('activeDocClient');
  select.innerHTML = '<option value="">بدون موكل</option>' + clients.map(client => `<option value="${client.id}">${client.name}</option>`).join('');
}

function assignCurrentDocumentClient(clientId) {
  const doc = documents.find(item => item.id === currentDocId);
  if (!doc) return;
  doc.clientId = clientId || null;
  persistDocuments();
}

async function saveDocumentToOfficeCloud(id) {
  const doc = documents.find(item => item.id === id);
  if (!doc || !activeOfficeId) return;
  try {
    doc.title = normalizeMaktepTitle(document.getElementById('activeDocTitle').value || doc.title);
    doc.pages = Array.from(document.querySelectorAll('#pagesStack .page-content')).map(page => page.innerHTML);
    doc.date = new Date().toISOString().slice(0, 10);
    const storagePath = `${activeOfficeId}/${doc.id}/${doc.id}.maktep`;
    const body = new Blob([JSON.stringify({ format: 'maktep', version: 1, title: doc.title, date: doc.date, clientId: doc.clientId || null, pages: doc.pages })], { type: 'application/vnd.maktep+json' });
    const { error: uploadError } = await supabaseClient.storage.from(SHARED_DOCUMENTS_BUCKET)
      .upload(storagePath, body, { upsert: true, contentType: 'application/vnd.maktep+json' });
    if (uploadError) throw uploadError;
    const { error: rowError } = await supabaseClient.from(SHARED_DOCUMENTS_TABLE).upsert({
      id: doc.id,
      office_id: activeOfficeId,
      client_id: doc.clientId || null,
      title: doc.title,
      category: doc.category || 'مستند محرر',
      storage_path: storagePath,
      updated_by: activeOfficeUserId
    }, { onConflict: 'id' });
    if (rowError) throw rowError;
    doc.storagePath = storagePath;
    const badge = document.getElementById('saveStatusBadge');
    if (badge) badge.querySelector('span').textContent = 'تمت المزامنة مع المكتب';
    renderAllViews();
  } catch (error) {
    console.error('تعذر حفظ ملف maktep في المكتب:', error);
    const badge = document.getElementById('saveStatusBadge');
    if (badge) badge.querySelector('span').textContent = 'تعذر الحفظ السحابي';
    showToast(`تعذر الحفظ: ${error.message || error}`);
  }
}

async function signOutDocumentOffice() {
  clearTimeout(cloudSaveTimer);
  if (activeOfficeId && currentDocId) await saveDocumentToOfficeCloud(currentDocId);
  if (supabaseClient) await supabaseClient.auth.signOut();
  activeOfficeId = null;
  activeOfficeUserId = null;
  documents = [];
  currentDocId = null;
  document.getElementById('document-app').classList.add('hidden');
  document.getElementById('app-topbar').classList.add('hidden');
  document.getElementById('office-gate').classList.add('hidden');
  document.getElementById('auth-gate').classList.remove('hidden');
  document.getElementById('auth-form').reset();
  document.getElementById('office-form').reset();
}
