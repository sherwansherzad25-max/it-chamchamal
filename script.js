function triggerHaptic() { try { if (navigator && navigator.vibrate) navigator.vibrate(15); } catch(e){} }

function showToast(message, icon = "✅") {
    try {
        let container = document.getElementById('toast-container');
        if (!container) { container = document.createElement('div'); container.id = 'toast-container'; document.body.appendChild(container); }
        const toast = document.createElement('div'); toast.className = 'toast-message';
        const dot = document.createElement('span'); dot.className = 'toast-dot';
        const txt = document.createElement('span'); txt.textContent = message;
        toast.appendChild(dot); toast.appendChild(txt);
        container.appendChild(toast);
        setTimeout(() => { toast.remove(); }, 3800);
    } catch(e){}
}

function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function getProfile() {
    try {
        const raw = localStorage.getItem('today_profile');
        if (!raw) return null;
        const p = JSON.parse(raw);
        return (p && typeof p === 'object') ? p : null;
    } catch(e) { return null; }
}

function accentColor() {
    return document.body.classList.contains('theme-dark') ? '#60a5fa' : '#1e3a8a';
}

function forceHideLoader() {
    var loader = document.getElementById('loading-screen');
    if (loader && loader.style.display !== 'none' && !loader.classList.contains('ld-hide')) {
        loader.classList.add('ld-hide'); // لۆدینگەکە وەک پەردە بەرەو سەرەوە دەچێت
        loader.style.opacity = '0'; setTimeout(() => loader.style.display = 'none', 700);
    }
}
// لۆدینگەکە چاوەڕێی هەموو وێنە و فۆنتەکان ناکات؛ دوای ١.٥ چرکە دادەخرێت
document.addEventListener('DOMContentLoaded', function () { setTimeout(forceHideLoader, 1500); });

const TELEGRAM_USERNAME = "sherwan25";
let currentSem = 1;
let currentShift = 'evening';
const APP_VERSION = "3.3";

let isEndOfYear = false;
let endOfYearMessage = "";

const subjectList = {
    1: ["Comp. Org & Logic Design","IT Fundamentals","Mathematics","English","Kurdology"],
    2: ["Database Concept","English II","Network +","Principle of Programming","Web Design"],
    3: ["Web Programming","O.O.P","Database Management System","Computer Network II","Operating System"],
    4: ["Mobile Application","Web Programming II","Visual Programming","Information Security","Project"]
};

// PDF Schedule Links (تەنها دوو لینکمان پێویستە)
const pdfScheduleLinks = {
    'morning': "https://drive.google.com/drive/folders/1LBuADyaORVolDayFMeyprTCyMAyf0_m_?usp=sharing",
    'evening': "https://drive.google.com/drive/folders/15E5SzGt7-kMejTfHPzZh8mmQBDcJIbaF?usp=sharing"
};

let selectedPdfShift = null;

let schedMode = null;

function switchScheduleView(view, silent) {
    if (!silent) triggerHaptic();
    schedMode = view;
    applyScheduleView();
}

function resetScheduleOutput() {
    const da = document.getElementById('daysArea'); if (da) da.innerHTML = '';
    const sb = document.getElementById('schedule-box'); if (sb) sb.style.display = 'none';
    const body = document.getElementById('schedule-body'); if (body) body.innerHTML = '';
    const gt = document.getElementById('group-display-title'); if (gt) gt.style.display = 'none';
}

function applyScheduleView() {
    const p = getProfile();
    const view = schedMode || (p ? 'mine' : 'browse');
    const textView = document.getElementById('schedule-text-view');
    const pdfView = document.getElementById('schedule-pdf-view');
    ['mine', 'browse', 'pdf'].forEach(v => {
        const b = document.getElementById('sched-view-' + v + '-btn');
        if (b) b.classList.toggle('active-btn', v === view);
    });
    if (!textView || !pdfView) return;

    if (view === 'pdf') { textView.style.display = 'none'; pdfView.style.display = 'block'; return; }
    pdfView.style.display = 'none'; textView.style.display = 'block';

    resetScheduleOutput();
    const semRow = document.getElementById('sched-sem-row'); if (semRow) semRow.style.display = 'none';
    const grpRow = document.getElementById('group-selection'); if (grpRow) grpRow.style.display = 'none';
    const shiftSel = textView.querySelector('.shift-selection');
    const stageRow = textView.querySelector('.sem-btn-row');
    const empty = document.getElementById('sched-mine-empty');

    if (view === 'mine') {
        if (shiftSel) shiftSel.style.display = 'none';
        if (stageRow) stageRow.style.display = 'none';
        if (p) { if (empty) empty.style.display = 'none'; renderScheduleDays(p.sem, p.shift, p.group); }
        else if (empty) { empty.style.display = 'block'; }
    } else {
        if (empty) empty.style.display = 'none';
        if (shiftSel) shiftSel.style.display = 'flex';
        if (stageRow) stageRow.style.display = 'grid';
        selectShift((p && p.shift) || currentShift, true);
    }
}

function selectPdfShift(shift) {
    triggerHaptic();
    selectedPdfShift = shift;

    // چالاککردنی ڕەنگی بەتنەکان
    document.getElementById('pdf-shift-morning').classList.toggle('active', shift === 'morning');
    document.getElementById('pdf-shift-evening').classList.toggle('active', shift === 'evening');

    // چالاککردنی دوگمەی بازدان بۆ خشتە چونکە دەوام هەڵبژێردرا
    const jumpBtn = document.getElementById('pdf-jump-btn');
    if (jumpBtn) {
        jumpBtn.style.opacity = '1';
        jumpBtn.style.pointerEvents = 'auto';
        jumpBtn.style.background = 'linear-gradient(135deg, var(--primary), var(--secondary))';
        jumpBtn.style.boxShadow = '0 4px 15px var(--glow)';
    }
}

function openPdfSchedule() {
    if (!selectedPdfShift) return;
    triggerHaptic();
    const link = pdfScheduleLinks[selectedPdfShift];

    // پشکنین کە ئایا لینکەکە دانراوە یان نا
    if (link && link.startsWith("http")) {
        window.open(link, '_blank');
    } else {
        showToast("هێشتا لینکی ئەم دەوامە دانەنراوە", "⚠️");
    }
}

function openNav() { triggerHaptic(); document.getElementById("mySidebar").style.width="280px"; document.getElementById("sidebarOverlay").style.display="block"; document.body.classList.add('sidebar-open'); }
function closeNav() { document.getElementById("mySidebar").style.width="0"; document.getElementById("sidebarOverlay").style.display="none"; document.body.classList.remove('sidebar-open'); }

function showSection(id) {
    triggerHaptic();
    document.querySelectorAll(".semester-content").forEach(el => el.style.display = "none");
    const target = document.getElementById(id); if(target) target.style.display = "block";
    if (id === 'schedule-tab') initScheduleTab();
    if (id === 'today-tab') initTodayTab();
    window.scrollTo({top:0,behavior:'smooth'});
}

function setActiveNav(id) {
    triggerHaptic();
    document.querySelectorAll('.bnav-item').forEach(el => el.classList.remove('active'));
    const el = document.getElementById(id); if(el) el.classList.add('active');
}

function checkUpdate() { if ('serviceWorker' in navigator) { navigator.serviceWorker.ready.then(reg => reg.update()); } }
try { if (localStorage.getItem("app_version") !== APP_VERSION) localStorage.setItem("app_version", APP_VERSION); } catch(e){}

function openInnerStage(stageId) {
    triggerHaptic();
    document.querySelectorAll(".inner-sem-content").forEach(el=>el.style.display="none");
    const target = document.getElementById(stageId);
    if(target) { target.style.display="block"; }
}

function openSemTable(tableId) {
    triggerHaptic();
    document.querySelectorAll(".sem-table-wrap").forEach(el=>el.style.display="none");
    const target = document.getElementById(tableId);
    if(target) { target.style.display="block"; }
}

const THEMES = ['classic','dark'];
const themeHeaderColors = { 'classic': '#0b2545', 'dark': '#07101e' };

function applyTheme(name, isLoad = false) {
    if(!isLoad) triggerHaptic();
    THEMES.forEach(t => document.body.classList.remove('theme-'+t));
    if (name !== 'classic') document.body.classList.add('theme-'+name);
    localStorage.setItem('it_theme', name);
    document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
    const tc = document.getElementById('tc-'+name); if (tc) tc.classList.add('active');
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) metaThemeColor.setAttribute('content', themeHeaderColors[name] || '#1e3a8a');
    try { const tm = document.getElementById('today-main'); if (!isLoad && tm && tm.style.display === 'block') renderTodayMain(); } catch(e){}
}

function openThemePanel() { triggerHaptic(); document.getElementById('themePanel').classList.add('open'); document.getElementById('themeOverlay').classList.add('open'); }
function closeThemePanel() { document.getElementById('themePanel').classList.remove('open'); document.getElementById('themeOverlay').classList.remove('open'); }

let starAnimId = null;
function applyStarField(on, isLoad = false) {
    localStorage.setItem('it_stars', on ? '1' : '0');
    const canvas = document.getElementById('starCanvas'); if (!canvas) return;
    if (!on) {
        canvas.style.display='none'; if(starAnimId){cancelAnimationFrame(starAnimId);starAnimId=null;}
        if(!isLoad) showToast('تروسکەی ئەستێرەکان ناچالاک کرا', '❌');
        return;
    }
    canvas.style.display='block'; if(!isLoad) showToast('تروسکەی ئەستێرەکان چالاک کرا', '✨');
    startStars(canvas);
}

function startStars(canvas) {
    const ctx = canvas.getContext('2d'); let stars = [];
    function resize() { canvas.width=window.innerWidth; canvas.height=window.innerHeight; }
    resize(); window.addEventListener('resize', resize);
    for (let i=0;i<120;i++) stars.push({ x:Math.random()*canvas.width, y:Math.random()*canvas.height, r:Math.random()*1.5+0.3, speed:Math.random()*0.3+0.1, opacity:Math.random() });
    function draw() {
        ctx.clearRect(0,0,canvas.width,canvas.height);
        stars.forEach(s => {
            s.opacity += (Math.random()-0.5)*0.03; s.opacity = Math.max(0.1, Math.min(0.9, s.opacity));
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx.fillStyle = `rgba(200,220,255,${s.opacity})`; ctx.fill();
            s.y -= s.speed; if (s.y < -5) { s.y = canvas.height+5; s.x = Math.random()*canvas.width; }
        });
        starAnimId = requestAnimationFrame(draw);
    }
    draw();
}

let scheduleData = {};
function splitCsvLine(line) {
    const result = []; let cur = ''; let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') { inQuotes = !inQuotes; continue; }
        if (ch === ',' && !inQuotes) { result.push(cur); cur = ''; continue; }
        cur += ch;
    }
    result.push(cur); return result;
}

async function fetchSchedule() {
    const url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS2j8Z4JmuZ2Fq75MNmQ1siz3l9djVQqaIQhk9R9SrSbBx94k3zRfQHeuDpTx_SBW8ZYaWB0Bvxor7M/pub?gid=175394541&single=true&output=csv";
    try {
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const csvText = await r.text();
        const rows = csvText.split(/\r?\n/).slice(1);
        const data = {};
        rows.forEach(row => {
            if (!row.trim()) return;
            const cols = splitCsvLine(row).map(c => c.trim());
            if (cols.length < 8) return;
            const shift = cols[0].toLowerCase(), sem = parseInt(cols[1], 10), group = cols[2], day = parseInt(cols[3], 10), no = cols[4], subject = cols[5], time = cols[6], teacher = cols.slice(7).join(',').trim();
            if (!shift || isNaN(sem) || !group || isNaN(day) || !subject) return;
            if (!data[shift]) data[shift] = {};
            if (!data[shift][sem]) data[shift][sem] = {};
            if (!data[shift][sem][group]) data[shift][sem][group] = {};
            if (!data[shift][sem][group][day]) data[shift][sem][group][day] = [];
            data[shift][sem][group][day].push([no, subject, time, teacher]);
        });
        scheduleData = data; scheduleClassAlerts();
    } catch (e) { console.error("Error fetching schedule:", e); showToast("نەتوانرا خشتەی وانەکان بار بکرێت، ئینتەرنێتەکەت بپشکنە", "⚠️"); }
}

function initScheduleTab() {
    if (schedMode === 'mine' && !getProfile()) schedMode = null;
    applyScheduleView();
}

const DAY_NAMES = ['یەکشەممە','دووشەممە','سێشەممە','چوارشەممە'];

function dayButtonsHTML(g) {
    const safeG = String(g).replace(/[^A-Za-z]/g, '');
    return DAY_NAMES.map((n, i) =>
        `<button class="tab-btn day-btn" data-d="${i+1}" onclick="selectDay('${safeG}',${i+1},'${n}')">${n}</button>`
    ).join('');
}

function renderScheduleDays(sem, shift, group) {
    currentSem = sem; currentShift = shift;
    const gt = document.getElementById('group-display-title');
    gt.style.display = 'block';
    const shiftText = shift==='morning' ? 'بەیانیان' : 'ئێواران';
    gt.innerHTML = `${shiftText} - سمستەری ${esc(sem)} - <span style="color:var(--primary)">گرووپی ${esc(group)}</span>`;

    const da = document.getElementById('daysArea');
    da.style.display = 'grid';
    da.style.gridTemplateColumns = 'repeat(2, 1fr)';
    da.style.gap = '10px';
    da.innerHTML = dayButtonsHTML(group) +
        `<button onclick="resetTodayProfile();" style="grid-column: span 2; margin-top:8px; padding:12px; border-radius:14px; background:transparent; border:1.5px solid var(--border); color:var(--text-muted); font-family:var(--font); font-size:0.85rem; cursor:pointer; font-weight:600; width:100%;">گۆڕینی زانیارییەکان</button>`;
    document.getElementById('schedule-box').style.display = 'none'; document.getElementById('schedule-body').innerHTML = '';
}

function selectShift(shift, silent) {
    if (!silent) triggerHaptic(); currentShift = shift;
    document.querySelector('.shift-btn.morning')?.classList.remove('active'); document.querySelector('.shift-btn.evening')?.classList.remove('active');
    if(shift==='morning') document.querySelector('.shift-btn.morning')?.classList.add('active'); else document.querySelector('.shift-btn.evening')?.classList.add('active');
    document.getElementById('sched-sem-row').style.display='none'; document.getElementById('group-selection').style.display='none'; document.getElementById('group-display-title').style.display='none'; document.getElementById('daysArea').innerHTML=""; document.getElementById('schedule-box').style.display='none';
}

function setSchedStage(stage) {
    triggerHaptic();
    const semRow = document.getElementById('sched-sem-row');
    const opt1 = document.getElementById('btn-sem-opt1');
    const opt2 = document.getElementById('btn-sem-opt2');
    semRow.style.display = 'flex';
    document.getElementById('group-selection').style.display = 'none';
    document.getElementById('daysArea').innerHTML = "";
    document.getElementById('schedule-box').style.display = 'none';
    document.getElementById('group-display-title').style.display = 'none';

    if(stage == 1) {
        opt1.innerText = 'سمستەری ١'; opt1.setAttribute('onclick', 'setSem(1)');
        opt2.innerText = 'سمستەری ٢'; opt2.setAttribute('onclick', 'setSem(2)');
    } else {
        opt1.innerText = 'سمستەری ٣'; opt1.setAttribute('onclick', 'setSem(3)');
        opt2.innerText = 'سمستەری ٤'; opt2.setAttribute('onclick', 'setSem(4)');
    }
}

function setSem(s) {
    triggerHaptic(); currentSem = s;
    document.getElementById('group-selection').style.display='flex';
    document.getElementById('group-display-title').style.display='block';
    const btnC = document.getElementById('btn-grp-C');
    if (currentShift==='morning' && (currentSem===2||currentSem===4)) { if(btnC) btnC.style.display='inline-block'; } else { if(btnC) btnC.style.display='none'; }
    const shiftText = currentShift==='morning' ? 'بەیانیان' : 'ئێواران';
    document.getElementById('group-display-title').innerHTML = `سمستەر ${s} - ${shiftText} - <span style="color:var(--text-muted)">گرووپ هەڵبژێرە</span>`;
    document.querySelectorAll('.grp-btn').forEach(b=>b.classList.remove('active-btn'));
    document.getElementById('daysArea').innerHTML=""; document.getElementById('schedule-box').style.display='none';
}

function selectGroup(g) {
    triggerHaptic();
    document.querySelectorAll('.grp-btn').forEach(b=>b.classList.remove('active-btn'));
    const ag = document.getElementById('btn-grp-'+g); if(ag) ag.classList.add('active-btn');
    const shiftText = currentShift==='morning' ? 'بەیانیان' : 'ئێواران';
    document.getElementById('group-display-title').innerHTML = `سمستەر ${esc(currentSem)} - ${shiftText} - <span style="color:var(--primary)">گرووپی ${esc(g)}</span>`;
    document.getElementById('daysArea').innerHTML = dayButtonsHTML(g);
    document.getElementById('schedule-box').style.display = 'none';
}

function selectDay(g, d, dayName) {
    triggerHaptic();
    const body = document.getElementById('schedule-body'); if(!body) return; body.innerHTML='';
    const shiftText = currentShift==='morning' ? 'بەیانیان' : 'ئێواران';
    document.getElementById('group-display-title').innerHTML = `${shiftText} - سمستەری ${esc(currentSem)} - <span style="color:var(--primary)">گرووپی ${esc(g)}</span> - ڕۆژی ${esc(dayName)}`;
    document.querySelectorAll('#daysArea .day-btn').forEach(b => b.classList.toggle('active-day', Number(b.dataset.d) === Number(d)));
    const lessons = scheduleData[currentShift]?.[currentSem]?.[g]?.[d];
    if (lessons) {
        if (lessons.length>0) {
            let rowsHtml = '';
            lessons.forEach(r=>{
                rowsHtml += `<tr><td style="font-weight:800;">${esc(r[0])}</td><td><span style="background:var(--primary);color:white;padding:5px 14px;border-radius:20px;font-weight:700;display:inline-block;">${esc(r[1])}</span></td><td dir="ltr" style="font-weight:700;">${esc(r[2])}</td><td style="font-size:0.88rem;color:var(--text-muted);">${esc(r[3])}</td></tr>`;
            });
            body.innerHTML = rowsHtml;
        } else { body.innerHTML = `<tr><td colspan="4" style="color:var(--text-muted);">${g==='C'?'گرووپی C وانەی نییە لەم ڕۆژانەدا':'وانە نییە'}</td></tr>`; }
    } else { body.innerHTML=`<tr><td colspan="4" style="color:var(--text-muted);">${g==='C'?'گرووپی C وانەی نییە لەم ڕۆژانەدا':'زانیاری نییە'}</td></tr>`; }
    document.getElementById('schedule-box').style.display='block';
}

function requestNotifyPermission() {
    if (!('Notification' in window)) { alert("مۆبایلەکەت پشتگیری ئاگاداری ناکات"); return; }
    Notification.requestPermission().then(p=>{
        if(p==="granted") { new Notification("سەرکەوتوو بوو!",{body:"ئێستا ئاگادارییەکانت پێ دەگات",icon:"it-icon-final-192.png"}); }
        else alert("تکایە لە ڕێکخستنەکان ڕێگە بە ئاگادارییەکان بدە.");
    });
}

async function fetchNews() {
    const nc = document.getElementById('news-list'); if(!nc) return;
    const url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS2j8Z4JmuZ2Fq75MNmQ1siz3l9djVQqaIQhk9R9SrSbBx94k3zRfQHeuDpTx_SBW8ZYaWB0Bvxor7M/pub?output=csv&gid=0";
    try {
        const r = await fetch(url,{cache:"no-store"}); if(!r.ok) throw new Error("HTTP " + r.status); const csv = await r.text(); const rows = csv.split(/\r?\n/).slice(1);
        if(rows.length>0 && rows[0].trim()!=="") {
            let html="",latestTitle="";
            rows.forEach((row,i)=>{
                const fc=row.indexOf(','); if(fc===-1) return;
                const t=row.substring(0,fc).replace(/(^"|"$)/g,'').trim(); const d=row.substring(fc+1).replace(/(^"|"$)/g,'').trim();
                if(i===0) latestTitle=t; html+=` <span style="margin-left:80px;display:inline-block;"> <b>• ${esc(t)}</b> : ${esc(d)} </span> `;
            });
            nc.innerHTML=html+html; nc.dataset.loaded='1'; const stored=localStorage.getItem('last_news_title');
            if(stored!==latestTitle && Notification.permission==="granted") {
                let alertMsg = (latestTitle.includes('تاقیکردنەوە') || latestTitle.includes('تاقیكردنەوە')) ? "کاتی تاقیکردنەوە دانراوە، سەردانی ماڵپەڕەکە بکە" : "ماڵپەڕەکە نوێکرایەوە، سەردانی بکە";
                if('serviceWorker' in navigator) {
                    navigator.serviceWorker.ready.then(reg => { reg.showNotification("ئاگاداری نوێ | پەیمانگای تەکنیکی چەمچەماڵ", { body: alertMsg + "\n" + latestTitle, icon: "it-icon-final-192.png", badge: "it-icon-final-192.png", tag: 'news-alert', vibrate: [200, 100, 200] }); });
                } else { new Notification("ئاگاداری نوێ | پەیمانگای تەکنیکی چەمچەماڵ", { body: alertMsg + "\n" + latestTitle, icon: "it-icon-final-192.png" }); }
                localStorage.setItem('last_news_title',latestTitle);
            } else if(!stored) localStorage.setItem('last_news_title',latestTitle);
        } else { nc.innerHTML="هیچ هەواڵێکی نوێ نییە."; nc.dataset.loaded='1'; }
    } catch(e) { if(!nc.dataset.loaded) nc.textContent = "نەتوانرا هەواڵەکان بار بکرێن، ئینتەرنێتەکەت بپشکنە."; }
}

let classAlertTimeouts = [];
function scheduleClassAlerts() {
    classAlertTimeouts.forEach(clearTimeout); classAlertTimeouts = [];
    const p = getProfile();
    if (!p || Object.keys(scheduleData).length === 0) return;
    const dayIdx = getTodayDayIndex(); if (dayIdx === null) return;
    const lessons = scheduleData[p.shift]?.[parseInt(p.sem)]?.[p.group]?.[dayIdx];
    if (!lessons || lessons.length === 0) return;

    lessons.forEach(r => {
        const cleanTime = r[2].replace(/AM|PM/i, '').trim();
        const timeParts = cleanTime.split(':');
        let h = parseInt(timeParts[0] || "0", 10); let m = parseInt(timeParts[1] || "0", 10);
        const isPM = r[2].toUpperCase().includes('PM'); const isAM = r[2].toUpperCase().includes('AM');
        if (isPM && h < 12) h += 12; if (isAM && h === 12) h = 0;
        if (!isPM && !isAM) { if (p.shift === 'evening' && h < 12) h += 12; }
        const classStartTime = new Date(); classStartTime.setHours(h, m, 0, 0); const now = new Date().getTime();

        const preClassAlarm = classStartTime.getTime() - (2 * 60 * 1000);
        if (preClassAlarm > now) {
            const timeout1 = setTimeout(() => { showToast(`ئامادەبە، پاش ٢ خولەکی تر وانەی (${r[1]}) دەست پێدەکات.`, '⚠️'); sendPushNotification(`ئامادەبە`, `پاش ٢ خولەکی تر وانەی ${r[1]} دەست پێدەکات.`); }, preClassAlarm - now);
            classAlertTimeouts.push(timeout1);
        }

        const breakAlarm = classStartTime.getTime() + (90 * 60 * 1000);
        if (breakAlarm > now) {
            const timeout2 = setTimeout(() => { showToast(`کاتی پشووە: وانەی (${r[1]}) تەواو بوو (٣٠ خولەک پشوو).`, '🎉'); sendPushNotification(`کاتی پشووە`, `وانەی ${r[1]} تەواو بوو. پشوویەکی باش.`); }, breakAlarm - now);
            classAlertTimeouts.push(timeout2);
        }
    });
}

function sendPushNotification(title, body) {
    if (Notification.permission === 'granted') {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then(reg => { reg.showNotification(title, { body: body, icon: 'it-icon-final-192.png', badge: 'it-icon-final-192.png', vibrate: [200, 100, 200, 100, 200], requireInteraction: true }); });
        } else { new Notification(title, { body: body, icon: 'it-icon-final-192.png' }); }
    }
}

let todayGender = null;
let todayStage = null;
let todayGroup = null;
let todayShiftSel = null;

function selectGender(g) {
    triggerHaptic(); todayGender = g;
    ['male','female'].forEach(x => {
        const b = document.getElementById('gbtn-'+x); if(!b) return;
        b.style.background = x===g ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.1)';
        b.style.border = x===g ? '2px solid white' : '2px solid rgba(255,255,255,0.3)';
    });
}
function selectTodayStage(st) {
    triggerHaptic(); todayStage = st;
    ['1','2'].forEach(x => {
        const b = document.getElementById('tstagebtn-'+x); if(!b) return;
        b.style.background = x==st ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.1)';
        b.style.border = x==st ? '2px solid white' : '2px solid rgba(255,255,255,0.3)';
    });
    const semContainer = document.getElementById('today-sem-container');
    const semSelect = document.getElementById('today-sem');
    semContainer.style.display = 'block';
    if(st == 1) { semSelect.innerHTML = '<option value="1">سمستەری ١</option><option value="2">سمستەری ٢</option>'; }
    else { semSelect.innerHTML = '<option value="3">سمستەری ٣</option><option value="4">سمستەری ٤</option>'; }
}
function selectTodayGroup(g) {
    triggerHaptic(); todayGroup = g;
    ['A','B','C'].forEach(x => {
        const b = document.getElementById('tgbtn-'+x); if(!b) return;
        b.style.background = x===g ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.1)';
        b.style.border = x===g ? '2px solid white' : '2px solid rgba(255,255,255,0.3)';
    });
}
function selectTodayShift(s) {
    triggerHaptic(); todayShiftSel = s;
    ['morning','evening'].forEach(x => {
        const b = document.getElementById('tsbtn-'+x); if(!b) return;
        b.style.background = x===s ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.1)';
        b.style.border = x===s ? '2px solid white' : '2px solid rgba(255,255,255,0.3)';
    });
}

function saveTodayProfile() {
    const name = document.getElementById('today-name')?.value?.trim();
    const sem  = document.getElementById('today-sem')?.value;
    if(!name)          { showToast('تکایە ناوت بنووسە', '⚠️'); return; }
    if(!todayGender)   { showToast('تکایە ڕەگەزت دیاری بکە', '⚠️'); return; }
    if(!todayStage)    { showToast('تکایە قۆناغ دیاری بکە', '⚠️'); return; }
    if(!todayGroup)    { showToast('تکایە گرووپت هەڵبژێرە', '⚠️'); return; }
    if(!todayShiftSel) { showToast('تکایە دەوامت هەڵبژێرە', '⚠️'); return; }

    const profile = { name, gender: todayGender, stage: todayStage, sem, group: todayGroup, shift: todayShiftSel };
    localStorage.setItem('today_profile', JSON.stringify(profile));
    showToast('زانیارییەکانت پاشەکەوت کرا', '✅');

    setTimeout(() => {
        if (document.getElementById('schedule-tab').style.display === 'block') { initScheduleTab(); }
        else { renderTodayMain(); }
        scheduleClassAlerts();
    }, 600);
}

function resetTodayProfile() {
    triggerHaptic();
    localStorage.removeItem('today_profile');
    classAlertTimeouts.forEach(clearTimeout); classAlertTimeouts = [];

    todayGender = null; todayGroup = null; todayShiftSel = null; todayStage = null;
    ['male','female'].forEach(x => { const b = document.getElementById('gbtn-'+x); if(b) { b.style.background='rgba(255,255,255,0.1)'; b.style.border='2px solid rgba(255,255,255,0.3)'; } });
    ['1','2'].forEach(x => { const b = document.getElementById('tstagebtn-'+x); if(b) { b.style.background='rgba(255,255,255,0.1)'; b.style.border='2px solid rgba(255,255,255,0.3)'; } });
    ['A','B','C'].forEach(x => { const b = document.getElementById('tgbtn-'+x); if(b) { b.style.background='rgba(255,255,255,0.1)'; b.style.border='2px solid rgba(255,255,255,0.3)'; } });
    ['morning','evening'].forEach(x => { const b = document.getElementById('tsbtn-'+x); if(b) { b.style.background='rgba(255,255,255,0.1)'; b.style.border='2px solid rgba(255,255,255,0.3)'; } });
    document.getElementById('today-sem-container').style.display = 'none';

    if (document.getElementById('schedule-tab').style.display === 'block') { initScheduleTab(); }
    else { document.getElementById('today-setup').style.display = 'block'; document.getElementById('today-main').style.display  = 'none'; }
}

function getTodayGreeting(name, gender) {
    const h = new Date().getHours(); let timeWord, emoji;
    if (h >= 5  && h < 12) { timeWord = 'بەیانی باش'; emoji = '☀️'; }
    else if (h >= 12 && h < 17) { timeWord = 'نیوەڕۆت باش'; emoji = '🌤️'; }
    else if (h >= 17 && h < 21) { timeWord = 'ئێوارەت باش'; emoji = '🌆'; }
    else { timeWord = 'شەوت باش'; emoji = '🌙'; }
    const title = gender === 'male' ? 'کاک' : 'خاتوو'; return { greeting: `${timeWord}، ${title} ${esc(name)}`, emoji };
}

function getTodayDayIndex() {
    const jsDay = new Date().getDay(); const map = { 0:1, 1:2, 2:3, 3:4 }; return map[jsDay] !== undefined ? map[jsDay] : null;
}
function getTodayDayName(jsDay) {
    const names = { 0:'یەکشەممە', 1:'دووشەممە', 2:'سێشەممە', 3:'چوارشەممە', 4:'پێنجشەممە', 5:'هەینی', 6:'شەممە' }; return names[jsDay] || '';
}

function renderTodayMain() {
    const p = getProfile();
    if(!p) { document.getElementById('today-setup').style.display = 'block'; document.getElementById('today-main').style.display  = 'none'; return; }
    document.getElementById('today-setup').style.display = 'none'; document.getElementById('today-main').style.display  = 'block';

    const { greeting, emoji } = getTodayGreeting(p.name, p.gender);
    const stageLabel = p.stage == 1 ? 'قۆناغی یەکەم' : 'قۆناغی دووەم';
    const shiftLabel = p.shift === 'morning' ? 'دەوامی بەیانیان' : 'دەوامی ئێواران';
    const greetBox = document.getElementById('today-greeting-box');

    if(greetBox) {
        greetBox.style.background = 'linear-gradient(135deg, var(--primary), var(--secondary))';
        greetBox.innerHTML = `
            <div style="font-size:2.2rem;margin-bottom:8px;">${emoji}</div>
            <div style="color:white;font-size:1.18rem;font-weight:900;margin-bottom:6px;line-height:1.4;">${greeting}</div>
            <div style="color:rgba(255,255,255,0.72);font-size:0.82rem;font-weight:600;">${stageLabel} - سمستەری ${esc(p.sem)} &nbsp;·&nbsp; Group ${esc(p.group)} &nbsp;·&nbsp; ${shiftLabel}</div>
        `;
    }

    const box = document.getElementById('today-schedule-box'); if(!box) return;
    const jsDay = new Date().getDay(); const dayName = getTodayDayName(jsDay); const dayIdx = getTodayDayIndex();

    if(dayIdx === null) {
        box.innerHTML = `
        <div style="text-align:center;padding:32px 20px;background:var(--surface);border-radius:20px;border:1.5px solid var(--border);">
            <div style="font-size:2.4rem;margin-bottom:12px;">🎉</div>
            <div style="font-weight:900;font-size:1.12rem;color:var(--text);margin-bottom:8px;">${dayName} — ئەمڕۆ پشووە</div>
            <div style="color:var(--text-muted);font-size:0.88rem;line-height:1.6;">ئەمڕۆ وانە نییە.</div>
        </div>`; return;
    }

    const lessons = scheduleData[p.shift]?.[parseInt(p.sem)]?.[p.group]?.[dayIdx]; const now = new Date();
    let html = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
        <span style="background:linear-gradient(135deg,var(--primary),var(--secondary));color:white;padding:5px 16px;border-radius:20px;font-size:0.85rem;font-weight:700;">${dayName}</span>
        <span style="color:var(--text-muted);font-size:0.82rem;font-weight:600;">وانەکانی ئەمڕۆ</span>
    </div>`;

    if(!lessons || lessons.length === 0) {
        html += `
        <div style="text-align:center;padding:26px;background:var(--surface);border-radius:16px;border:1.5px dashed var(--border);">
            <div style="font-size:1.8rem;margin-bottom:8px;">☕</div>
            <div style="color:var(--text-muted);font-weight:700;">ئەمڕۆ وانە نییە بۆ گرووپی ${esc(p.group)}</div>
        </div>`;
    } else {
        lessons.forEach(r => {
            const cleanTime = r[2].replace(/AM|PM/i, '').trim(); const timeParts = cleanTime.split(':'); const lessonStart = new Date();
            let h = parseInt(timeParts[0] || "0", 10); let m = parseInt(timeParts[1] || "0", 10);
            let isPM = r[2].toUpperCase().includes('PM'); let isAM = r[2].toUpperCase().includes('AM');
            if (isPM && h < 12) h += 12; if (isAM && h === 12) h = 0;
            if (!isPM && !isAM) { if (p.shift === 'evening' && h < 12) h += 12; }
            lessonStart.setHours(h, m, 0, 0); const lessonEnd = new Date(lessonStart.getTime() + 2 * 60 * 60 * 1000);
            const isNow = now >= lessonStart && now < lessonEnd; const isPast = now >= lessonEnd; const c = accentColor();

            html += `
            <div style="background:var(--surface);border-radius:16px;border:1.5px solid ${isNow ? c : 'var(--border)'};padding:14px 16px;margin-bottom:10px;display:flex;align-items:center;gap:14px;${isNow ? 'box-shadow:0 0 12px '+c+'40;' : ''}${isPast ? 'opacity:0.52;' : ''}transition:all 0.3s;">
                <div style="width:50px;height:50px;border-radius:14px;background:${c}1a;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    <span style="color:${c};font-weight:900;font-size:0.8rem;" dir="ltr">${esc(r[2])}</span>
                </div>
                <div style="flex:1;min-width:0;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                        <span style="background:${c};color:white;padding:4px 12px;border-radius:20px;font-size:0.82rem;font-weight:700;white-space:nowrap;">${esc(r[1])}</span>
                        ${isNow ? `<span style="background:#10b981;color:white;padding:3px 9px;border-radius:10px;font-size:0.72rem;font-weight:700;box-shadow:0 0 8px rgba(16,185,129,0.5);">⬤ ئێستا</span>` : ''}
                        ${isPast ? `<span style="background:var(--surface2);color:var(--text-muted);padding:3px 9px;border-radius:10px;font-size:0.72rem;border:1px solid var(--border);">تەواوبوو</span>` : ''}
                    </div>
                    <div style="font-size:0.78rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(r[3])}</div>
                </div>
            </div>`;
        });
    }
    box.innerHTML = html;
}

function initTodayTab() {
    const setupForm = document.getElementById('today-setup'); const todayTab = document.getElementById('today-tab'); const todayMain = document.getElementById('today-main');
    todayTab.insertBefore(setupForm, todayMain);
    const p = getProfile();
    if(p) {
        const nameEl = document.getElementById('today-name');
        if(nameEl) nameEl.value = p.name || '';
        if(p.gender) selectGender(p.gender);
        if(p.stage) selectTodayStage(p.stage);
        const semEl = document.getElementById('today-sem');
        if(semEl) semEl.value = p.sem || '1';
        if(p.group) selectTodayGroup(p.group);
        if(p.shift) selectTodayShift(p.shift);
        renderTodayMain();
    } else {
        document.getElementById('today-setup').style.display = 'block'; document.getElementById('today-main').style.display = 'none';
    }
}

function updateGPASemesters() {
    const stage = document.getElementById('gpa-stage-select').value;
    const semSelect = document.getElementById('gpa-sem-select');
    semSelect.innerHTML = '<option value="" disabled selected>سمستەر هەڵبژێرە...</option>';
    if(stage == "1") { semSelect.innerHTML += '<option value="1">سمستەری ١</option><option value="2">سمستەری ٢</option>'; }
    else if(stage == "2") { semSelect.innerHTML += '<option value="3">سمستەری ٣</option><option value="4">سمستەری ٤</option>'; }
    semSelect.disabled = false;
    document.getElementById('grading-container').innerHTML = '';
    document.getElementById('clear-sem-btn').style.display = 'none';
}

function renderGrading() {
    const sem=document.getElementById('gpa-sem-select').value;
    const subjects=subjectList[sem]||[];
    localStorage.setItem('gpa_selected_sem',sem);
    const container=document.getElementById('grading-container'); container.innerHTML="";
    document.getElementById('clear-sem-btn').style.display = 'block';
    let lblDaily = "ڕۆژانە", lblAtt = "نەهاتن", lblQuiz = "کویز", lblRep = "ڕاپۆرت و سیمینار", lblMid = "میدتێرم", lblFin = "فایناڵ", lblStat = "تکایە نمرەکانت داخڵ بکە...", lblDel = "سڕینەوەی ئەم بابەتە";
    subjects.forEach((sub,idx)=>{
        const color='#1e3a8a';
        container.innerHTML+=`<div class="grade-item"><button class="accordion" onclick="toggleAccordion(this)"><span class="subject-badge" style="background:${color};">${sub}</span><span id="score-${sem}-${idx}" style="font-size:0.78rem;opacity:0.5;">▼</span></button><div class="panel"><div class="gpa-input-row"><label>${lblDaily}</label><input type="number" min="0" max="50" id="daily-${sem}-${idx}" oninput="calcSub('${sem}',${idx})"></div><div class="gpa-input-row"><label>${lblAtt}</label><input type="number" min="0" max="50" id="attend-${sem}-${idx}" oninput="calcSub('${sem}',${idx})"></div><div class="gpa-input-row"><label>${lblQuiz}</label><input type="number" min="0" max="50" id="quiz-${sem}-${idx}" oninput="calcSub('${sem}',${idx})"></div><div class="gpa-input-row"><label>${lblRep}</label><input type="number" min="0" max="50" id="report-${sem}-${idx}" oninput="calcSub('${sem}',${idx})"></div><div class="gpa-input-row"><label>${lblMid}</label><input type="number" min="0" max="50" id="mid-${sem}-${idx}" oninput="calcSub('${sem}',${idx})"></div><div class="gpa-input-row" style="border-top:1px solid var(--border);"><label style="color:var(--primary);font-weight:800;">${lblFin}</label><input type="number" min="0" max="50" id="final-${sem}-${idx}" oninput="calcSub('${sem}',${idx})"></div><div id="status-${sem}-${idx}" style="text-align:center;padding:12px;font-size:0.88rem;font-weight:600;color:var(--text-muted);background:var(--surface2);margin:10px 0;border-radius:12px;line-height:1.7;border:1px solid var(--border);">${lblStat}</div><div class="clear-btns-container"><button class="btn-clear-sub" onclick="clearSubject('${sem}',${idx})">${lblDel}</button></div></div></div>`;
    });
    loadGrades();
}

function toggleAccordion(btn) { triggerHaptic(); btn.classList.toggle("active-accordion"); var p=btn.nextElementSibling; p.style.maxHeight=p.style.maxHeight?null:p.scrollHeight+"px"; }

function calcSub(sem,idx, isLoading = false) {
    const getVal=id=>{const el=document.getElementById(id);let v=el.value;if(v==="")return null;if(v<0){el.value=0;return 0;}return parseFloat(v);};
    const d=getVal(`daily-${sem}-${idx}`),a=getVal(`attend-${sem}-${idx}`),q=getVal(`quiz-${sem}-${idx}`),r=getVal(`report-${sem}-${idx}`),m=getVal(`mid-${sem}-${idx}`),f=getVal(`final-${sem}-${idx}`);
    let current=0; if(d!==null)current+=d;if(a!==null)current+=a;if(q!==null)current+=q;if(r!==null)current+=r;if(m!==null)current+=m;
    let msg=""; let hasReached25 = false; let hasReached50Final = false;

    if(current>50) msg="<b style='color:#ef4444'>هەڵە! کۆی سەعی نابێت لە ٥٠ زیاتر بێت.</b>";
    else if(f!==null&&f>50) msg="<b style='color:#ef4444'>هەڵە! نمرەی فایناڵ نابێت لە ٥٠ زیاتر بێت.</b>";
    else {
        let lblTotal = "کۆی سەعی (بێ فایناڵ):";
        msg=`<div style="margin-bottom:5px;">${lblTotal} <span style="color:var(--primary);font-size:1.1rem;font-weight:800;">${current}</span></div>`;
        let missing=[]; if(d===null)missing.push("ڕۆژانە");if(a===null)missing.push("نەهاتن");if(q===null)missing.push("کویز");if(r===null)missing.push("ڕاپۆرت");if(m===null)missing.push("میدتێرم");
        if(missing.length>0&&current<50) msg+=`<div style="color:#d97706;font-size:0.82rem;margin-top:4px;font-weight:600;">پێشنیار: هەوڵبدە لە (${missing.join(' و ')}) نمرە بەدەست بهێنیت</div>`;

        if(current<25) msg+=`<br><span style="color:#ef4444;font-weight:800;">نمرەی سەعیت کەمە، پێویستە زیاتر هەوڵ بدەیت.</span>`;
        else if(current<35) { msg+=`<br><span style="color:#d97706;">ئاستێکی مامناوەندییە، دەتوانیت باشتر بکەیت.</span>`; if(current >= 25) hasReached25 = true; }
        else if(current<50) { msg+=`<br><span style="color:#059669;font-weight:700;">ئاستێکی باشە.</span>`; if(current >= 25) hasReached25 = true; }
        else { msg+=`<br><span style="color:#10b981;font-weight:700;">نمرەی سەعی تەواوە، تەنها فایناڵ ماوە.</span>`; if(current >= 25) hasReached25 = true; }

        if(f!==null) {
            let final=current+f; let lblFinTotal = "کۆی گشتی:";
            msg=`<div style="font-size:1.1rem;margin-bottom:6px;">${lblFinTotal} <span style="color:var(--text);font-weight:900;">${final}</span></div>`;
            if(final>100) msg+=`<span style="color:#ef4444">هەڵە! لە ١٠٠ تێپەڕی کرد.</span>`;
            else if(final>=50) { msg+=`<span style="color:#10b981;font-weight:700;">پیرۆزە، دەرچوویت.</span>`; if(final>=85) msg+=` <span style="color:#f59e0b">ئاستێکی بەرزە.</span>`; hasReached50Final = true; }
            else msg+=`<span style="color:#ef4444">بەداخەوە، نمرەی ئێستا بۆ دەرچوون بەس نییە.</span>`;
        }
    }
    const sd=document.getElementById(`status-${sem}-${idx}`); if(sd) sd.innerHTML=msg;
    if(sd) { const p=sd.closest('.panel'); if(p && p.style.maxHeight) p.style.maxHeight=p.scrollHeight+"px"; }

    if (!isLoading) {
        saveGrades();
        const lastScore25 = sessionStorage.getItem(`confetti_25_${sem}_${idx}`); const lastScore50 = sessionStorage.getItem(`confetti_50_${sem}_${idx}`);
        if (hasReached50Final && lastScore50 !== 'true') { triggerConfetti('big'); sessionStorage.setItem(`confetti_50_${sem}_${idx}`, 'true'); }
        else if (hasReached25 && !hasReached50Final && lastScore25 !== 'true') { triggerConfetti('small'); sessionStorage.setItem(`confetti_25_${sem}_${idx}`, 'true'); }
        if (!hasReached25) sessionStorage.removeItem(`confetti_25_${sem}_${idx}`); if (!hasReached50Final) sessionStorage.removeItem(`confetti_50_${sem}_${idx}`);
    }
}

function triggerConfetti(type) {
    try {
        if (typeof confetti === 'function') {
            triggerHaptic();
            if (type === 'small') { confetti({ particleCount: 80, spread: 60, origin: { y: 0.8 }, colors: ['#34d399', '#fcd34d'] }); }
            else if (type === 'big') {
                var duration = 2000; var end = Date.now() + duration;
                (function frame() {
                    confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#3b82f6', '#10b981', '#f59e0b'] });
                    confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#3b82f6', '#10b981', '#f59e0b'] });
                    if (Date.now() < end) requestAnimationFrame(frame);
                }());
            }
        }
    } catch(e){}
}

function saveGrades() {
    try {
        const inputs = document.querySelectorAll('#grading-container input'); let data = JSON.parse(localStorage.getItem('it_chamchamal_grades') || '{}'); let changed = false;
        inputs.forEach(i => { if (data[i.id] !== i.value && i.value !== "") { changed = true; } data[i.id] = i.value; });
        localStorage.setItem('it_chamchamal_grades', JSON.stringify(data)); if (changed) showToast("نمرەکەت پاشەکەوت کرا", "💾");
    } catch(e){}
}

function loadGrades() {
    try {
        const saved=JSON.parse(localStorage.getItem('it_chamchamal_grades')||'{}');
        for(let id in saved){ let el=document.getElementById(id); if(el){ el.value=saved[id]; let p=id.split('-'); if(p.length>=3) calcSub(p[1],p[2], true); } }
    } catch(e){}
}

function clearSubject(sem,idx) {
    let msg = "دڵنیای لە سڕینەوەی نمرەکانی ئەم بابەتە؟"; if(!confirm(msg)) return;
    try {
        let data=JSON.parse(localStorage.getItem('it_chamchamal_grades')||'{}');
        ['daily','attend','quiz','report','mid','final'].forEach(f=>{let id=`${f}-${sem}-${idx}`;if(document.getElementById(id))document.getElementById(id).value="";delete data[id];});
        localStorage.setItem('it_chamchamal_grades',JSON.stringify(data));
        document.getElementById(`status-${sem}-${idx}`).innerHTML="تکایە نمرەکانت داخڵ بکە...";
        sessionStorage.removeItem(`confetti_25_${sem}_${idx}`); sessionStorage.removeItem(`confetti_50_${sem}_${idx}`);
    } catch(e){}
}

function resetSemesterGrades() {
    const sem=document.getElementById('gpa-sem-select').value;
    let msg = `دڵنیای لە سڕینەوەی هەموو نمرەکانی سمستەری ${sem}؟`; if(!confirm(msg)) return;
    try {
        let data=JSON.parse(localStorage.getItem('it_chamchamal_grades')||'{}');
        Object.keys(data).forEach(k=>{if(k.includes(`-${sem}-`))delete data[k];});
        localStorage.setItem('it_chamchamal_grades',JSON.stringify(data)); renderGrading();
    } catch(e){}
}

let examIntervals=[];
async function checkExams() {
    const container = document.getElementById('exams-container');
    const url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS2j8Z4JmuZ2Fq75MNmQ1siz3l9djVQqaIQhk9R9SrSbBx94k3zRfQHeuDpTx_SBW8ZYaWB0Bvxor7M/pub?output=csv&gid=1091649278";
    const GRACE_MS = 3 * 60 * 60 * 1000; // keep an exam visible for 3 hours after it starts
    try {
        const r = await fetch(url, { cache: "no-store" }); if(!r.ok) throw new Error("HTTP " + r.status); const csvText = await r.text(); const rows = csvText.split(/\r?\n/).slice(1);
        examIntervals.forEach(clearInterval); examIntervals = []; if(container) container.innerHTML = "";
        let activeExams = [];
        rows.forEach(row => {
            if(!row.trim()) return;
            const columns = splitCsvLine(row).map(c => c.trim());
            if(columns.length >= 2) {
                let title = columns[0]; let dateVal = columns[1];
                // no time written in the sheet -> end of that day, so the exam stays visible all day
                let timeVal = columns.length >= 3 && columns[2] !== "" ? columns[2] : "11:59 PM";
                if(title && dateVal) {
                    let dParts = dateVal.split(/[-\/]/);
                    if(dParts.length === 3) {
                        if(dParts[2].length === 4) dateVal = `${dParts[2]}-${dParts[1].padStart(2, '0')}-${dParts[0].padStart(2, '0')}`;
                        else if(dParts[0].length === 4) dateVal = `${dParts[0]}-${dParts[1].padStart(2, '0')}-${dParts[2].padStart(2, '0')}`;
                    }
                    let isPM = timeVal.toUpperCase().includes('PM'); let isAM = timeVal.toUpperCase().includes('AM');
                    let cleanTime = timeVal.replace(/AM|PM/i, '').trim(); let tParts = cleanTime.split(':');
                    let h = parseInt(tParts[0] || "0", 10); let m = (tParts[1] || "00").padStart(2, '0'); let s = (tParts[2] || "00").padStart(2, '0');
                    if(isPM && h < 12) h += 12; if(isAM && h === 12) h = 0;
                    let exDate = new Date(`${dateVal}T${h.toString().padStart(2, '0')}:${m}:${s}`);
                    if(!isNaN(exDate.getTime()) && exDate.getTime() + GRACE_MS > Date.now()) activeExams.push({ Title: title, dateObj: exDate });
                }
            }
        });
        activeExams.sort((a, b) => a.dateObj - b.dateObj);
        if(activeExams.length > 0) {
            activeExams.forEach(exam => {
                const divId = "timer-" + Math.random().toString(36).substr(2, 9);
                if(container) {
                    let lblDay = "ڕۆژ", lblHr = "کاژێر", lblMin = "خولەک", lblSec = "چرکە";
                    container.innerHTML += `<div class="countdown-box"><h2 class="exam-title">${esc(exam.Title)}</h2><p style="margin:5px 0 8px;opacity:0.8;font-size:0.78rem;">${esc(exam.dateObj.toLocaleString('ku-IQ'))}</p><div class="timer-row" id="row-${divId}"><div class="timer-unit"><div class="timer-box" id="d-${divId}">00</div><div class="timer-label">${lblDay}</div></div><div class="timer-unit"><div class="timer-box" id="h-${divId}">00</div><div class="timer-label">${lblHr}</div></div><div class="timer-unit"><div class="timer-box" id="m-${divId}">00</div><div class="timer-label">${lblMin}</div></div><div class="timer-unit"><div class="timer-box" id="s-${divId}">00</div><div class="timer-label">${lblSec}</div></div></div><div class="exam-started" id="st-${divId}" style="display:none;">تاقیکردنەوەکە دەستی پێکرد</div></div>`;
                }
            });
            // start the timers after the whole list is in the DOM (innerHTML += rebuilds earlier nodes)
            if(container) {
                const ids = [...container.querySelectorAll('.timer-row')].map(el => el.id.replace('row-', ''));
                ids.forEach((id, i) => startSpecificTimer(activeExams[i].dateObj, id));
            }
        } else { if(container) container.innerHTML = `<h3 style='text-align:center;opacity:0.5;color:var(--text);'>هیچ تاقیکردنەوەیەک نییە</h3>`; }

        let alertContainer = document.getElementById('today-exam-alerts');
        if (alertContainer) {
            if (activeExams.length > 0) {
                const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
                let alertsHTML = '';
                activeExams.forEach(exam => {
                    const diffDays = Math.round((dayStart(exam.dateObj) - dayStart(new Date())) / 86400000);
                    let timeText = diffDays <= 0 ? "ئەمڕۆ" : diffDays === 1 ? "سبەی" : `ماوە: ${diffDays} ڕۆژ`;
                    alertsHTML += `<div style="display:flex;align-items:center;gap:8px;background:rgba(220,38,38,0.08);border:1px solid rgba(220,38,38,0.25);border-radius:10px;padding:8px 12px;margin-bottom:6px;"><span style="color:#dc2626;font-weight:700;font-size:0.78rem;flex-shrink:0;">تاقیکردنەوە:</span><span style="font-weight:600;font-size:0.78rem;color:var(--text);flex:1;">${esc(exam.Title)}</span><span style="background:#dc2626;color:white;padding:2px 8px;border-radius:20px;font-size:0.7rem;font-weight:700;flex-shrink:0;white-space:nowrap;">${timeText}</span></div>`;
                }); alertContainer.innerHTML = alertsHTML;
            } else { alertContainer.innerHTML = ''; }
        }
    } catch(e) { if(container && !container.innerHTML.trim()) container.innerHTML = `<h3 style='text-align:center;opacity:0.5;color:var(--text);'>نەتوانرا کاتی تاقیکردنەوەکان بار بکرێت، ئینتەرنێتەکەت بپشکنە</h3>`; }
}

function startSpecificTimer(date,id) {
    const tick = () => {
        const dist = date.getTime() - Date.now();
        if (dist <= 0) {
            clearInterval(int);
            const row = document.getElementById(`row-${id}`); if (row) row.style.display = 'none';
            const st = document.getElementById(`st-${id}`); if (st) st.style.display = 'block';
            return;
        }
        const d=Math.floor(dist/(1000*60*60*24)),h=Math.floor((dist%(1000*60*60*24))/(1000*60*60)),m=Math.floor((dist%(1000*60*60))/(1000*60)),s=Math.floor((dist%(1000*60))/1000);
        const pad=n=>n<10?"0"+n:n;
        if(document.getElementById(`d-${id}`)){document.getElementById(`d-${id}`).innerText=pad(d);document.getElementById(`h-${id}`).innerText=pad(h);document.getElementById(`m-${id}`).innerText=pad(m);document.getElementById(`s-${id}`).innerText=pad(s);}
    };
    const int = setInterval(tick, 1000);
    tick();
    examIntervals.push(int);
}

function animateValue(obj, start, end, duration) {
    if(!obj) return; let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1); const current = Math.floor(progress * (end - start) + start);
        obj.textContent = String(current).padStart(7, '0'); if (progress < 1) { window.requestAnimationFrame(step); } else { obj.textContent = String(end).padStart(7, '0'); }
    }; window.requestAnimationFrame(step);
}

async function initVisitorCounter() {
    const counterEl = document.getElementById('visitor-counter'); if(!counterEl) return;
    const csvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS2j8Z4JmuZ2Fq75MNmQ1siz3l9djVQqaIQhk9R9SrSbBx94k3zRfQHeuDpTx_SBW8ZYaWB0Bvxor7M/pub?gid=352983700&single=true&output=csv";
    const scriptUrl = "https://script.google.com/macros/s/AKfycbzlRtpJXxMDCT7mU7hD_eXQ97NVoPm4s0xq6dnH1cb3qqX58wTtH3tw-S54fU-MrflrJQ/exec";
    try { fetch(scriptUrl, { mode: 'no-cors' }); } catch(e) {}
    try {
        const r = await fetch(csvUrl, { cache: "no-store" }); const text = await r.text(); const rows = text.split(/\r?\n/); let n = 0;
        for (const row of rows) {
            if (!row.trim()) continue; const cells = row.split(',');
            for (const cell of cells) {
                const cleanCell = cell.replace(/(^"|"$)/g, '').trim(); const val = parseInt(cleanCell, 10);
                if (!isNaN(val) && val > 0) { n = val; break; }
            }
            if (n > 0) break;
        } animateValue(counterEl, 0, n, 1500);
    } catch(e) { animateValue(counterEl, 0, 0, 1500); }
}

function updateClock() {
    try {
        const now=new Date(); let h=now.getHours(); const m=String(now.getMinutes()).padStart(2,'0'); const s=String(now.getSeconds()).padStart(2,'0');
        const ap=h>=12?'PM':'AM'; h=h%12||12;
        const el=document.getElementById('liveClock'); if(el) el.textContent=`${h}:${m}:${s} ${ap}`;
    } catch(e){}
}

window.addEventListener('load', function () {
    setTimeout(forceHideLoader, 1000);

    // ١. کارپێکردنی ڕووکار و دیزاین بەبێ چاوەڕێکردن (کردنەوەی دەستبەجێ)
    try {
        const savedTheme = localStorage.getItem('it_theme') || 'classic';
        applyTheme(savedTheme, true);
    } catch(e){}
    try {
        const savedStars = localStorage.getItem('it_stars');
        if (savedStars === '1') applyStarField(true, true); else applyStarField(false, true);
    } catch(e){}
    try { setInterval(updateClock,1000); updateClock(); } catch(e){}

    // ٢. هێنانەوەی زانیارییەکان لە پاشبنەما (بەبێ وەستاندنی ماڵپەڕەکە)
    try { fetchNews(); } catch(e){}
    try {
        fetchSchedule().then(() => {
            // نوێکردنەوەی خشتەی ئەمڕۆ کاتێک زانیارییەکان گەیشتن
            const todayMain = document.getElementById('today-main');
            if (todayMain && todayMain.style.display === 'block') renderTodayMain();
        });
    } catch(e){}
    try { initVisitorCounter(); } catch(e){}
    try { checkUpdate(); } catch(e){}
    try { checkExams(); } catch(e){}
});

// ===== نوێ: دوگمەی هاوبەشکردنی ماڵپەڕ =====
function shareSite() {
    triggerHaptic();
    const data = { title: 'بەشی IT – پەیمانگای تەکنیکی چەمچەماڵ', url: 'https://itchamchamal.site/' };
    if (navigator.share) {
        navigator.share(data).catch(() => {});
    } else if (navigator.clipboard) {
        navigator.clipboard.writeText(data.url).then(() => showToast('لینکەکە کۆپی کرا')).catch(() => {});
    }
}

// ===== تۆمارکردنی Service Worker (بۆ کارکردنی بێ ئینتەرنێت و ئاگادارییەکان) =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
