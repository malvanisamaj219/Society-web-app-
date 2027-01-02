// Module: js/09-budget-hisheb.js | Page 4 Budget & Hisheb (Khajanchi Hub) (Lines 12359-12815)
    // ==================== PAGE 4 (BUDGET & HISHEB — COMPLETE KHAJANCHI HUB) ====================
    function computeKhajanchiModeBreakdown() {
      let varganiUpi = 0, varganiCash = 0, varganiOther = 0;
      let donUpi = 0, donCash = 0, donOther = 0;

      (state.registrations.vargani || []).forEach(v => {
        if (v.status !== 'Paid') return;
        const amt = getVarganiParts(v).totalAmt;
        const m = String(v.mode || 'Cash').trim().toLowerCase();
        if (m === 'upi') varganiUpi += amt;
        else if (m === 'cash') varganiCash += amt;
        else varganiOther += amt;
      });

      (state.registrations.donations || []).forEach(d => {
        if (d.status !== 'Paid') return;
        const amt = Number(d.amount) || 0;
        const m = String(d.mode || 'Cash').trim().toLowerCase();
        if (m === 'upi') donUpi += amt;
        else if (m === 'cash') donCash += amt;
        else donOther += amt;
      });

      let depUpi = 0, depCash = 0, depTotal = 0;
      (state.karyakartaDeposits || []).forEach(dep => {
        const amt = Number(dep.amount) || 0;
        const m = String(dep.mode || 'Cash').trim().toLowerCase();
        depTotal += amt;
        if (m === 'upi') depUpi += amt;
        else depCash += amt;
      });

      const totalUpi = varganiUpi + donUpi;
      const totalCash = varganiCash + donCash;
      const totalOther = varganiOther + donOther;
      const totalCollected = totalUpi + totalCash + totalOther;
      const pendingWithKaryakartas = totalCollected - depTotal;

      return {
        varganiUpi, varganiCash, varganiOther,
        donUpi, donCash, donOther,
        totalUpi, totalCash, totalOther,
        totalCollected, depTotal, depUpi, depCash, pendingWithKaryakartas
      };
    }

    let page4SubCardOpen = false;
    let page4ActiveSubTab = 'overview';

    function openPage4SubCard(tabId) {
      page4ActiveSubTab = tabId || 'overview';
      page4SubCardOpen = true;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function closePage4SubCard() {
      page4SubCardOpen = false;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderPage5Budget() {
      if (!isKhajindarOrAdmin()) {
        return `
          <div class="p-8 rounded border border-amber-200 bg-amber-50 text-center space-y-3 max-w-lg mx-auto my-8">
            <h2 class="text-lg font-bold text-navy">अंदाजपत्रक व हिशेब — मर्यादित प्रवेश</h2>
            <p class="text-xs sm:text-sm text-gray-700">हा विभाग फक्त <strong>खजिनदार (Khajindar)</strong> किंवा <strong>अध्यक्ष / Admin</strong> यांच्यासाठी आहे.</p>
            <button type="button" onclick="openRoleModal()" class="px-4 py-2 text-xs font-semibold text-white bg-navy rounded hover:bg-navy-light">
              खजिनदार / अध्यक्ष लॉगिन करा
            </button>
          </div>
        `;
      }
      const m = computeMetrics();
      const mb = computeKhajanchiModeBreakdown();
      const payStatuses = ['बाकी', 'आगाऊ दिले', 'पूर्ण भरले'];
      const totalDueExpenses = Math.max(0, m.totalActual - m.totalAdvance);

      // Donation purpose breakdown
      const donList = state.registrations.donations || [];
      const byPurpose = (kw) => donList.filter(d => d.status === 'Paid' && String(d.purpose || '').includes(kw)).reduce((s, d) => s + (Number(d.amount) || 0), 0);
      const schoolDon = byPurpose('School Students');
      const giftsDon = byPurpose('Participants Gifts');
      const laniDon = byPurpose('Haldi Kunku');
      const generalDon = Math.max(0, m.donationsPaid - (schoolDon + giftsDon + laniDon));

      const rowsHtml = state.budget.expenses.map((ex, i) => {
        const due = (Number(ex.actual) || 0) - (Number(ex.advance) || 0);
        return `
          <tr class="border-b border-gray-200 hover:bg-gray-50/70">
            <td class="py-2.5 px-2.5 text-xs text-gray-500">${i + 1}</td>
            <td class="py-2.5 px-2.5 min-w-[160px]">
              <input type="text" value="${esc(ex.category)}"
                onchange="updateExpense('${ex.id}', 'category', this.value)"
                class="w-full px-2 py-1 text-xs font-medium bg-white border border-gray-300 rounded" />
            </td>
            <td class="py-2.5 px-2.5 min-w-[140px]">
              <input type="text" value="${esc(ex.vendor)}" placeholder="विक्रेता / तपशील"
                oninput="updateExpense('${ex.id}', 'vendor', this.value, false)"
                class="w-full px-2 py-1 text-xs bg-white border border-gray-300 rounded" />
            </td>
            <td class="py-2.5 px-2.5 w-28">
              <input type="text" value="${esc(ex.voucherNo || '')}" placeholder="बिल/व्हाउचर क्र."
                oninput="updateExpense('${ex.id}', 'voucherNo', this.value, false)"
                class="w-full px-2 py-1 text-xs font-mono bg-white border border-gray-300 rounded" />
            </td>
            <td class="py-2.5 px-2.5 w-28">
              <select onchange="updateExpense('${ex.id}', 'paymentMode', this.value)"
                class="w-full px-2 py-1 text-xs bg-white border border-gray-300 rounded">
                ${['Cash', 'UPI', 'Bank Transfer', 'Cheque'].map(pm => `<option value="${pm}" ${(ex.paymentMode || 'Cash') === pm ? 'selected' : ''}>${pm}</option>`).join('')}
              </select>
            </td>
            <td class="py-2.5 px-2.5 w-28">
              <input type="number" min="0" value="${ex.estimated}"
                onchange="updateExpense('${ex.id}', 'estimated', Number(this.value) || 0)"
                class="w-full px-2 py-1 text-xs text-right bg-white border border-gray-300 rounded" />
            </td>
            <td class="py-2.5 px-2.5 w-28">
              <input type="number" min="0" value="${ex.actual}"
                onchange="updateExpense('${ex.id}', 'actual', Number(this.value) || 0)"
                class="w-full px-2 py-1 text-xs text-right bg-white border border-gray-300 rounded" />
            </td>
            <td class="py-2.5 px-2.5 w-28">
              <input type="number" min="0" value="${ex.advance}"
                onchange="updateExpense('${ex.id}', 'advance', Number(this.value) || 0)"
                class="w-full px-2 py-1 text-xs text-right bg-white border border-gray-300 rounded" />
            </td>
            <td class="py-2.5 px-2.5 text-right text-xs font-semibold ${due > 0 ? 'text-red-700' : 'text-emerald-700'}">
              ${formatINR(due)}
            </td>
            <td class="py-2.5 px-2.5 w-32">
              <select onchange="updateExpense('${ex.id}', 'status', this.value)"
                class="w-full px-2 py-1 text-xs font-semibold rounded border ${getStatusBadgeClass(ex.status)}">
                ${payStatuses.map(s => `<option value="${s}" ${ex.status === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </td>
            <td class="py-2.5 px-2 text-right whitespace-nowrap space-x-1">
              <label title="${ex.billImg ? 'बिल फोटो बदलवा (Uploaded)' : 'खर्चाचे बिल अपलोड करा'}" class="inline-block cursor-pointer px-2 py-1 text-[11px] font-semibold rounded border ${ex.billImg ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'}">
                ${ex.billImg ? '📎 बिल ✔' : '📎 बिल'}
                <input type="file" accept="image/*" class="hidden" onchange="uploadExpenseBillImage('${ex.id}', this)" />
              </label>
              <button type="button" onclick="openExpenseVoucherModal('${ex.id}')" title="डिजिटल पेमेंट व्हाउचर पहा व प्रिंट करा" class="px-2 py-1 text-[11px] font-semibold text-navy bg-navy-subtle border border-navy/25 rounded hover:bg-navy hover:text-white transition">
                🧾 व्हाउचर
              </button>
              <button type="button" onclick="deleteExpense('${ex.id}')" class="text-xs text-red-600 hover:bg-red-50 px-1.5 py-1 rounded">✕</button>
            </td>
          </tr>
        `;
      }).join('');

      const cards = [
        { id: 'overview', label: 'आर्थिक आढावा व प्रिंट', sub: `शिल्लक: ${formatINR(m.netBalance)}`, bg: 'bg-emerald-100', icon: '📊' },
        { id: 'reconcile', label: 'UPI/Cash व कार्यकर्ता', sub: `जमा: ${formatINR(mb.depTotal)}`, bg: 'bg-indigo-100', icon: '💳' },
        { id: 'income', label: 'उत्पन्न स्रोतनिहाय', sub: `एकूण निधी: ${formatINR(m.totalIncome)}`, bg: 'bg-amber-100', icon: '💰' },
        { id: 'expenses', label: 'खर्च व व्हाउचर', sub: `प्रत्यक्ष खर्च: ${formatINR(m.totalActual)}`, bg: 'bg-rose-100', icon: '🧾' }
      ];

      if (!page4SubCardOpen) {
        return `
          <div class="space-y-5 ufx-animate-page">
            <div class="mod-page-header">
              <div class="flex items-center gap-3">
                <span class="mod-icon-badge">💰</span>
                <div>
                  <h2 class="text-lg sm:text-xl font-bold text-navy">४. अंदाजपत्रक व संपूर्ण आर्थिक हिशेब</h2>
                  <p class="text-xs text-gray-500 mt-0.5">कोणताही आर्थिक विभाग उघडण्यासाठी खालील कार्डवर क्लिक करा</p>
                </div>
              </div>
              <button type="button" onclick="openPrintOptionsModal('budget')" class="px-4 py-2 text-xs font-bold text-white bg-navy rounded-full hover:bg-navy-light shadow-xs transition">
                🖨️ सानुकूल प्रिंट पर्याय
              </button>
            </div>
            <div class="smm-tile-grid">
              ${cards.map(c => `
                <button type="button" onclick="openPage4SubCard('${c.id}')" class="smm-tile-card">
                  <div class="smm-tile-circle ${c.bg} text-3xl">${c.icon}</div>
                  <div class="smm-tile-title">${esc(c.label)}</div>
                  <div class="text-[11px] text-gray-500 mt-1">${esc(c.sub)}</div>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      const activeCard = cards.find(c => c.id === page4ActiveSubTab) || cards[0];
      let innerHtml = '';
      if (activeCard.id === 'overview') {
        innerHtml = `<div class="space-y-5">
<!-- KHAJANCHI DIRECT PRINT TOOLBAR (PRINT IN ANY FORMAT NEEDED) -->
          <section class="p-4 rounded-xl border border-navy/25 bg-navy-subtle/60 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-xs sm:text-sm font-bold text-navy">🖨️ खजिनदार प्रिंट सेंटर — हव्या त्या पद्धतीने हिशेब प्रिंट करा:</h3>
                <p class="text-[11px] text-gray-600">खालीलपैकी कोणताही अहवाल थेट १-क्लिकमध्ये प्रिंट करा किंवा 'सानुकूल प्रिंट' मधून फिल्टर लावा.</p>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <button type="button" onclick="printKhajanchiPreset('complete')"
                class="px-3 py-2 text-xs font-bold text-white bg-navy rounded-lg hover:bg-navy-light text-left shadow-xs transition">
                🖨️ १. संपूर्ण आर्थिक हिशेब<br/>
                <span class="text-[10px] font-normal text-white/85">उत्पन्न + खर्च + कार्यकर्ता सारांश</span>
              </button>
              <button type="button" onclick="printSingleModule('karyakarta_collections')"
                class="px-3 py-2 text-xs font-bold text-emerald-900 bg-emerald-100 border border-emerald-300 rounded-lg hover:bg-emerald-200 text-left transition">
                🖨️ २. कार्यकर्तानिहाय संकलन<br/>
                <span class="text-[10px] font-normal text-emerald-800">पावती क्र., रक्कम, UPI/Cash, जमा-बाकी</span>
              </button>
              <button type="button" onclick="printKhajanchiPreset('registers')"
                class="px-3 py-2 text-xs font-bold text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 text-left transition">
                🖨️ ३. वर्गणी व देणगी रजिस्टर<br/>
                <span class="text-[10px] font-normal text-indigo-800">सर्व पावत्यांची संपूर्ण यादी</span>
              </button>
              <button type="button" onclick="printSingleModule('budget')"
                class="px-3 py-2 text-xs font-bold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg hover:bg-amber-200 text-left transition">
                🖨️ ४. फक्त खर्च व आगाऊ पत्रक<br/>
                <span class="text-[10px] font-normal text-amber-800">अंदाजित, प्रत्यक्ष, आगाऊ व देणे बाकी</span>
              </button>
            </div>
          </section>

          <!-- PRIMARY FINANCIAL KPI CARDS -->
          <div class="grid grid-cols-2 lg:grid-cols-6 gap-2.5 sm:gap-3">
            <div class="ufx-card p-3.5 rounded-lg border border-amber-300 bg-amber-50/70">
              <div class="text-[11px] text-amber-900 font-semibold">मागील वर्षीची शिल्लक</div>
              <div class="text-lg sm:text-xl font-bold text-amber-900 mt-1">${formatINR(m.previousYearBalance)}</div>
              <div class="text-[10px] text-amber-800 mt-0.5">Opening Balance</div>
            </div>
            <div class="ufx-card p-3.5 rounded-lg border border-navy/20 bg-navy-subtle/50">
              <div class="text-[11px] text-navy font-semibold">वर्गणी जमा (Paid)</div>
              <div class="text-lg sm:text-xl font-bold text-navy mt-1">${formatINR(m.varganiPaid)}</div>
              <div class="text-[10px] text-amber-800 mt-0.5">बाकी: ${formatINR(m.varganiPending)}</div>
            </div>
            <div class="ufx-card p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/60">
              <div class="text-[11px] text-emerald-900 font-semibold">देणगी + इतर जमा</div>
              <div class="text-lg sm:text-xl font-bold text-emerald-800 mt-1">${formatINR(m.donationsPaid + m.otherDonations)}</div>
              <div class="text-[10px] text-amber-800 mt-0.5">बाकी: ${formatINR(m.donationsPending)}</div>
            </div>
            <div class="ufx-card p-3.5 rounded-lg border border-gold/25 bg-white">
              <div class="text-[11px] text-gray-500 font-semibold">एकूण उपलब्ध निधी</div>
              <div class="text-lg sm:text-xl font-bold text-emerald-700 mt-1">${formatINR(m.totalIncome)}</div>
              <div class="text-[10px] text-gray-500 mt-0.5">मागील + चालू जमा</div>
            </div>
            <div class="ufx-card p-3.5 rounded-lg border border-gold/25 bg-white">
              <div class="text-[11px] text-gray-500 font-semibold">प्रत्यक्ष खर्च (Actual)</div>
              <div class="text-lg sm:text-xl font-bold text-navy mt-1">${formatINR(m.totalActual)}</div>
              <div class="text-[10px] text-gray-500 mt-0.5">आगाऊ: ${formatINR(m.totalAdvance)} • देणे: ${formatINR(totalDueExpenses)}</div>
            </div>
            <div class="col-span-2 lg:col-span-1 ufx-card p-3.5 rounded-lg border border-gold/25 bg-white">
              <div class="text-[11px] text-gray-500 font-semibold">निव्वळ शिल्लक (Net)</div>
              <div class="text-lg sm:text-xl font-bold ${m.netBalance >= 0 ? 'text-emerald-700' : 'text-red-700'} mt-1">${formatINR(m.netBalance)}</div>
              <div class="text-[10px] text-gray-500 mt-0.5">एकूण निधी − प्रत्यक्ष खर्च</div>
            </div>
          </div>

          
</div>`;
      } else if (activeCard.id === 'reconcile') {
        innerHtml = `<div class="space-y-5">
<!-- PAYMENT MODE & KARYAKARTA CASH RECONCILIATION -->
          <section class="p-4 rounded-xl border border-stone-200 bg-stone-50/80 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-xs sm:text-sm font-bold text-navy">💳 व्यवहार माध्यम व रोकड ताळमेळ (UPI / Cash / Bank Reconciliation)</h3>
              <span class="text-[11px] text-gray-500">जमा वर्गणी व जमा देणगी यांनुसार</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
              <div class="p-3 rounded-lg bg-indigo-50 border border-indigo-200">
                <div class="text-indigo-900 font-medium">📱 एकूण UPI संकलन</div>
                <div class="text-base sm:text-lg font-bold text-indigo-950 mt-0.5">${formatINR(mb.totalUpi)}</div>
                <div class="text-[10px] text-indigo-700">वर्गणी: ${formatINR(mb.varganiUpi)} • देणगी: ${formatINR(mb.donUpi)}</div>
              </div>
              <div class="p-3 rounded-lg bg-amber-50 border border-amber-200">
                <div class="text-amber-900 font-medium">💵 एकूण रोख (Cash)</div>
                <div class="text-base sm:text-lg font-bold text-amber-950 mt-0.5">${formatINR(mb.totalCash)}</div>
                <div class="text-[10px] text-amber-800">वर्गणी: ${formatINR(mb.varganiCash)} • देणगी: ${formatINR(mb.donCash)}</div>
              </div>
              <div class="p-3 rounded-lg bg-white border border-gray-200">
                <div class="text-gray-600 font-medium">🏦 बँक / चेक (Other)</div>
                <div class="text-base sm:text-lg font-bold text-gray-900 mt-0.5">${formatINR(mb.totalOther)}</div>
                <div class="text-[10px] text-gray-500">Bank Transfer / Cheque</div>
              </div>
              <div class="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                <div class="text-emerald-900 font-medium">🤝 खजिनदाराकडे जमा</div>
                <div class="text-base sm:text-lg font-bold text-emerald-900 mt-0.5">${formatINR(mb.depTotal)}</div>
                <div class="text-[10px] text-emerald-800">UPI: ${formatINR(mb.depUpi)} • Cash: ${formatINR(mb.depCash)}</div>
              </div>
              <div class="col-span-2 sm:col-span-1 p-3 rounded-lg ${mb.pendingWithKaryakartas > 0 ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'} border">
                <div class="${mb.pendingWithKaryakartas > 0 ? 'text-red-900' : 'text-emerald-900'} font-medium">⏳ कार्यकर्त्यांकडे बाकी</div>
                <div class="text-base sm:text-lg font-bold ${mb.pendingWithKaryakartas > 0 ? 'text-red-700' : 'text-emerald-800'} mt-0.5">${formatINR(mb.pendingWithKaryakartas)}</div>
                <div class="text-[10px] text-gray-600">एकूण संकलन − जमा</div>
              </div>
            </div>
          </section>

          <!-- KARYAKARTA-WISE COLLECTION & DEPOSIT LEDGER (FULL ACCESS FOR KHAJANCHI) -->
          ${buildKaryakartaSummaryHTML()}

          
</div>`;
      } else if (activeCard.id === 'income') {
        innerHtml = `<div class="space-y-5">
<!-- PREVIOUS YEAR BALANCE & OTHER DONATIONS INPUTS -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div class="p-3.5 rounded border border-amber-200 bg-amber-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div class="text-xs sm:text-sm font-bold text-amber-900">
                  मागील वर्षीची शिल्लक / बाकी रक्कम (Previous Year Balance ₹):
                </div>
                <div class="text-[11px] text-amber-800">मागील संमेलनाची शिल्लक रक्कम येथे टाका (हिशेबात आपोआप जमा होईल)</div>
              </div>
              <input type="number" value="${state.budget.previousYearBalance || 0}"
                onchange="updatePreviousYearBalance(Number(this.value) || 0)"
                class="w-full sm:w-40 px-3 py-1.5 text-sm font-bold text-right bg-white border border-amber-300 rounded focus:outline-none focus:border-navy shrink-0" />
            </div>

            <div class="p-3.5 rounded border border-gray-200 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div class="text-xs sm:text-sm font-medium text-gray-800">
                  इतर देणग्या / प्रायोजकत्व उत्पन्न (Other Donations ₹):
                </div>
                <div class="text-[11px] text-gray-500">वर्गणी व देणगी पावती व्यतिरिक्त इतर जमा</div>
              </div>
              <input type="number" min="0" value="${state.budget.otherDonations}"
                onchange="updateOtherDonations(Number(this.value) || 0)"
                class="w-full sm:w-40 px-3 py-1.5 text-sm font-semibold text-right bg-white border border-gray-300 rounded focus:outline-none focus:border-navy shrink-0" />
            </div>
          </div>

          <!-- INCOME SOURCE BREAKDOWN TABLE -->
          <section class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm sm:text-base font-bold text-navy">अ) उत्पन्न स्रोतनिहाय तपशील (Income Statement)</h3>
              <button type="button" onclick="printSingleModule('income_summary')"
                class="px-3 py-1 text-xs font-semibold text-navy bg-navy-subtle border border-navy/25 rounded-full hover:bg-navy hover:text-white transition">
                🖨️ उत्पन्न पत्रक प्रिंट
              </button>
            </div>
            <div class="overflow-x-auto border border-gray-200 rounded">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="bg-gray-50 border-b border-gray-200 font-semibold text-gray-700">
                  <tr>
                    <th class="py-2 px-3">#</th>
                    <th class="py-2 px-3">उत्पन्नाचा स्रोत (Income Source)</th>
                    <th class="py-2 px-3">तपशील</th>
                    <th class="py-2 px-3 text-right">बाकी रक्कम (Pending)</th>
                    <th class="py-2 px-3 text-right">प्रत्यक्ष जमा (Received ₹)</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-100">
                  <tr>
                    <td class="py-2 px-3 text-gray-500">1</td>
                    <td class="py-2 px-3 font-semibold">मागील वर्षीची शिल्लक (Opening Balance)</td>
                    <td class="py-2 px-3 text-gray-600">मागील संमेलनाची बाकी शिल्लक</td>
                    <td class="py-2 px-3 text-right text-gray-400">—</td>
                    <td class="py-2 px-3 text-right font-bold text-amber-900">${formatINR(m.previousYearBalance)}</td>
                  </tr>
                  <tr>
                    <td class="py-2 px-3 text-gray-500">2</td>
                    <td class="py-2 px-3 font-semibold">संमेलन वर्गणी व अतिरिक्त पास (Vargani)</td>
                    <td class="py-2 px-3 text-gray-600">भरले: ${(state.registrations.vargani || []).filter(v => v.status === 'Paid').length} पावत्या • व्यक्ती: ${m.totalHeadcount}</td>
                    <td class="py-2 px-3 text-right text-amber-700">${formatINR(m.varganiPending)}</td>
                    <td class="py-2 px-3 text-right font-bold text-navy">${formatINR(m.varganiPaid)}</td>
                  </tr>
                  <tr>
                    <td class="py-2 px-3 text-gray-500">3</td>
                    <td class="py-2 px-3 font-semibold">देणगी — शालेय विद्यार्थी मदत</td>
                    <td class="py-2 px-3 text-gray-600">विद्यार्थी गुणगौरव व बक्षिसे</td>
                    <td class="py-2 px-3 text-right text-gray-400">—</td>
                    <td class="py-2 px-3 text-right font-semibold">${formatINR(schoolDon)}</td>
                  </tr>
                  <tr>
                    <td class="py-2 px-3 text-gray-500">4</td>
                    <td class="py-2 px-3 font-semibold">देणगी — सहभागी भेटवस्तू (Gifts)</td>
                    <td class="py-2 px-3 text-gray-600">सांस्कृतिक व कार्यक्रम भेटवस्तू</td>
                    <td class="py-2 px-3 text-right text-gray-400">—</td>
                    <td class="py-2 px-3 text-right font-semibold">${formatINR(giftsDon)}</td>
                  </tr>
                  <tr>
                    <td class="py-2 px-3 text-gray-500">5</td>
                    <td class="py-2 px-3 font-semibold">देणगी — हळदीकुंकू व लाणी</td>
                    <td class="py-2 px-3 text-gray-600">महिला व लाणी कार्यक्रम निधी</td>
                    <td class="py-2 px-3 text-right text-gray-400">—</td>
                    <td class="py-2 px-3 text-right font-semibold">${formatINR(laniDon)}</td>
                  </tr>
                  <tr>
                    <td class="py-2 px-3 text-gray-500">6</td>
                    <td class="py-2 px-3 font-semibold">देणगी — इतर / सामान्य देणग्या</td>
                    <td class="py-2 px-3 text-gray-600">सदस्य व हितचिंतक देणगी</td>
                    <td class="py-2 px-3 text-right text-amber-700">${formatINR(m.donationsPending)}</td>
                    <td class="py-2 px-3 text-right font-semibold">${formatINR(generalDon)}</td>
                  </tr>
                  <tr>
                    <td class="py-2 px-3 text-gray-500">7</td>
                    <td class="py-2 px-3 font-semibold">इतर प्रायोजकत्व / जमा (Other Donations)</td>
                    <td class="py-2 px-3 text-gray-600">जाहिरात / विशेष प्रायोजकत्व</td>
                    <td class="py-2 px-3 text-right text-gray-400">—</td>
                    <td class="py-2 px-3 text-right font-semibold">${formatINR(m.otherDonations)}</td>
                  </tr>
                </tbody>
                <tfoot class="bg-emerald-50/80 border-t-2 border-emerald-200 font-bold text-xs">
                  <tr>
                    <td colspan="3" class="py-2.5 px-3 text-right text-emerald-950">एकूण उपलब्ध निधी (Total Available Income):</td>
                    <td class="py-2.5 px-3 text-right text-amber-800">${formatINR(m.varganiPending + m.donationsPending)}</td>
                    <td class="py-2.5 px-3 text-right text-emerald-800 text-sm">${formatINR(m.totalIncome)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          
</div>`;
      } else {
        innerHtml = `<div class="space-y-5">
<!-- EXPENSE TABLE -->
          <section class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm sm:text-base font-bold text-navy">ब) संमेलन खर्च व आगाऊ तपशील (Expenses & Advance Statement)</h3>
              <button type="button" onclick="printSingleModule('budget')"
                class="px-3 py-1 text-xs font-semibold text-navy bg-navy-subtle border border-navy/25 rounded-full hover:bg-navy hover:text-white transition">
                🖨️ खर्च पत्रक प्रिंट
              </button>
            </div>
            <div class="table-scroll-hint text-[11px] text-gray-400 text-right mb-1">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
            <div class="overflow-x-auto border border-gray-200 rounded">
              <table class="w-full text-left border-collapse">
                <thead class="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700">
                  <tr>
                    <th class="py-2.5 px-2.5">#</th>
                    <th class="py-2.5 px-2.5">खर्चाचा विषय (Category)</th>
                    <th class="py-2.5 px-2.5">विक्रेता / तपशील</th>
                    <th class="py-2.5 px-2.5">व्हाउचर/बिल क्र.</th>
                    <th class="py-2.5 px-2.5">माध्यम</th>
                    <th class="py-2.5 px-2.5 text-right">अंदाजित (₹)</th>
                    <th class="py-2.5 px-2.5 text-right">प्रत्यक्ष (₹)</th>
                    <th class="py-2.5 px-2.5 text-right">आगाऊ (₹)</th>
                    <th class="py-2.5 px-2.5 text-right">देणे बाकी</th>
                    <th class="py-2.5 px-2.5">स्थिती</th>
                    <th class="py-2.5 px-2 text-right">बिल / व्हाउचर</th>
                  </tr>
                </thead>
                <tbody class="bg-white">
                  ${rowsHtml}
                </tbody>
                <tfoot class="bg-stone-100 border-t-2 border-stone-300 text-xs font-bold">
                  <tr>
                    <td colspan="5" class="py-2.5 px-2.5 text-right text-gray-800">एकूण खर्च बेरीज (Total Expenses):</td>
                    <td class="py-2.5 px-2.5 text-right text-gray-800">${formatINR(m.totalEstimated)}</td>
                    <td class="py-2.5 px-2.5 text-right text-navy">${formatINR(m.totalActual)}</td>
                    <td class="py-2.5 px-2.5 text-right text-amber-900">${formatINR(m.totalAdvance)}</td>
                    <td class="py-2.5 px-2.5 text-right ${totalDueExpenses > 0 ? 'text-red-700' : 'text-emerald-700'}">${formatINR(totalDueExpenses)}</td>
                    <td colspan="2" class="py-2.5 px-2.5"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <!-- ADD EXPENSE PANEL -->
          <div class="p-4 rounded border border-gray-200 bg-gray-50">
            <h3 class="text-sm font-bold text-navy mb-2.5">+ नवीन खर्च जोडा (Add Expense Item)</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <input id="ex-cat" type="text" placeholder="खर्चाचा विषय *" onkeydown="if(event.key==='Enter') addExpense()" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <input id="ex-ven" type="text" placeholder="विक्रेता / तपशील" onkeydown="if(event.key==='Enter') addExpense()" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <input id="ex-est" type="number" min="0" placeholder="अंदाजित ₹" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <input id="ex-act" type="number" min="0" placeholder="प्रत्यक्ष ₹" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <button type="button" onclick="addExpense()" class="px-4 py-2 text-xs font-semibold text-white bg-navy rounded hover:bg-navy-light">+ खर्च जोडा</button>
            </div>
          </div>

</div>`;
      }

      return `
        <div class="space-y-4 ufx-animate-page">
          <div class="smm-view-topbar">
            <button type="button" onclick="closePage4SubCard()"
              class="px-4 py-2 text-xs sm:text-sm font-bold text-white bg-navy hover:bg-navy-light rounded-xl shadow-xs transition">
              ← सर्व हिशेब विभाग (Back)
            </button>
            <span class="text-xs sm:text-sm font-bold text-navy truncate">${esc(activeCard.label)}</span>
          </div>
          ${innerHtml}
        </div>
      `;
    }

    function printKhajanchiPreset(presetType) {
      if (presetType === 'complete') {
        activePrintSections = ['income_summary', 'budget', 'karyakarta_collections'];
      } else if (presetType === 'registers') {
        activePrintSections = ['vargani', 'donations'];
      } else {
        activePrintSections = ['budget'];
      }
      printMode = 'report';
      buildPrintReport();
      setTimeout(() => window.print(), 80);
    }

    function moveCulturalItem(index, delta) {
      if (!canManageCommitteeSection('cultural')) {
        showToast('फक्त सांस्कृतिक समिती जबाबदार कार्यकर्ता (किंवा अध्यक्ष) क्रम बदलू शकतात.', true);
        return;
      }
      const list = state.registrations.cultural || [];
      const target = index + delta;
      if (target < 0 || target >= list.length) return;
      const temp = list[index];
      list[index] = list[target];
      list[target] = temp;
      saveState();
      renderAll();
      showToast('सांस्कृतिक कार्यक्रमाचा क्रम अपडेट झाला');
    }

