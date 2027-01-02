// Module: js/04-state-navigation.js | Karyakarta Stats & Deposits, Default State, LocalStorage, Helpers, Metrics, Navigation (Lines 5595-6659)
    function getKaryakartaDepositBreakdown(kName) {
      const target = String(kName || '').trim().toLowerCase();
      if (!target) return { total: 0, upi: 0, cash: 0, list: [] };
      const list = (state.karyakartaDeposits || []).filter(
        d => String(d.karyakartaName || '').trim().toLowerCase() === target
      );
      let total = 0, upi = 0, cash = 0;
      list.forEach(d => {
        const amt = Number(d.amount) || 0;
        const m = String(d.mode || 'Cash').trim().toLowerCase();
        total += amt;
        if (m === 'upi') upi += amt;
        else cash += amt;
      });
      return { total, upi, cash, list };
    }

    function getKaryakartaDepositTotal(kName) {
      return getKaryakartaDepositBreakdown(kName).total;
    }

    function getKaryakartaStats(kName) {
      const target = String(kName || '').trim().toLowerCase();
      let varganiPaid = 0, donPaid = 0, upiPaid = 0, cashPaid = 0, pendingFromMembers = 0, count = 0;
      const entries = [];

      (state.registrations.vargani || []).forEach(v => {
        if (String(v.receiverName || '').trim().toLowerCase() === target) {
          const amt = getVarganiParts(v).totalAmt;
          const modeNorm = String(v.mode || 'Cash').trim();
          const isUpi = modeNorm.toLowerCase() === 'upi';
          count++;
          if (v.status === 'Paid') {
            varganiPaid += amt;
            if (isUpi) upiPaid += amt;
            else cashPaid += amt;
          } else {
            pendingFromMembers += amt;
          }
          entries.push({
            id: v.id,
            type: 'वर्गणी',
            receiptNo: v.receiptNo || '-',
            memberName: v.name || '-',
            amount: amt,
            mode: isUpi ? 'UPI' : 'Cash',
            status: v.status || 'Pending',
            date: v.date || ''
          });
        }
      });

      (state.registrations.donations || []).forEach(d => {
        if (String(d.receiverName || '').trim().toLowerCase() === target) {
          const amt = Number(d.amount) || 0;
          const modeRaw = String(d.mode || 'Cash').trim();
          const isUpi = modeRaw.toLowerCase() === 'upi';
          const isCash = modeRaw.toLowerCase() === 'cash';
          count++;
          if (d.status === 'Paid') {
            donPaid += amt;
            if (isUpi) upiPaid += amt;
            else if (isCash) cashPaid += amt;
          } else {
            pendingFromMembers += amt;
          }
          entries.push({
            id: d.id,
            type: 'देणगी',
            receiptNo: d.receiptNo || '-',
            memberName: d.name || '-',
            amount: amt,
            mode: isUpi ? 'UPI' : (isCash ? 'Cash' : modeRaw),
            status: d.status || 'Pending',
            date: d.date || ''
          });
        }
      });

      const collected = varganiPaid + donPaid;
      const depInfo = getKaryakartaDepositBreakdown(kName);
      const deposited = depInfo.total;
      const depositedUpi = depInfo.upi;
      const depositedCash = depInfo.cash;
      const depositHistory = depInfo.list;
      const balanceDue = collected - deposited;
      return {
        varganiPaid, donPaid, upiPaid, cashPaid,
        collected, deposited, depositedUpi, depositedCash, depositHistory,
        balanceDue, pendingFromMembers, count, entries
      };
    }

    function openKaryakartaDepositModal(kName) {
      if (!isKhajindarOrAdmin()) return;
      const stats = getKaryakartaStats(kName);
      const target = String(kName || '').trim().toLowerCase();
      const history = (state.karyakartaDeposits || []).filter(
        d => String(d.karyakartaName || '').trim().toLowerCase() === target
      );

      const historyHtml = history.length === 0
        ? `<p class="text-[11px] text-gray-500">अद्याप कोणतीही जमा नोंद नाही.</p>`
        : `<div class="max-h-36 overflow-y-auto border border-gray-200 rounded divide-y divide-gray-100 text-xs">
            ${history.map(h => `
              <div class="px-2.5 py-1.5 flex items-center justify-between gap-2 bg-white">
                <div>
                  <span class="font-bold text-emerald-700">${formatINR(h.amount)}</span>
                  <span class="text-gray-500">(${esc(h.mode)} • ${esc(h.date)})</span>
                  ${h.remark ? `<div class="text-[11px] text-gray-500">${esc(h.remark)}</div>` : ''}
                </div>
                ${isAdminRole() ? `<button type="button" onclick="deleteKaryakartaDeposit('${h.id}', '${esc(kName)}')" class="text-[11px] text-red-600 hover:underline shrink-0" title="नोंद काढा (Delete)">🗑️ काढा</button>` : ''}
              </div>
            `).join('')}
          </div>`;

      const entriesListHtml = stats.entries.length === 0
        ? `<p class="text-[11px] text-gray-500">अद्याप कोणतीही पेमेंट नोंद नाही.</p>`
        : `<div class="max-h-44 overflow-y-auto border border-gray-200 rounded divide-y divide-gray-100 text-xs">
            ${stats.entries.map((en, idx) => `
              <div class="px-2.5 py-1.5 flex items-center justify-between gap-2 bg-white">
                <div class="min-w-0">
                  <div class="font-semibold text-gray-900 truncate">${idx + 1}. ${esc(en.memberName)} <span class="text-[10px] font-normal text-gray-500">(${esc(en.type)} • ${esc(en.receiptNo)})</span></div>
                  <div class="text-[10px] text-gray-500">${en.date ? esc(en.date) + ' • ' : ''}${en.status === 'Paid' ? '✔ जमा (Paid)' : '⏳ बाकी (Pending)'}</div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${en.mode === 'UPI' ? 'bg-indigo-50 text-indigo-800 border border-indigo-200' : 'bg-amber-50 text-amber-900 border border-amber-200'}">
                    ${en.mode === 'UPI' ? '📱 UPI' : '💵 Cash'}
                  </span>
                  <span class="font-bold text-navy">${formatINR(en.amount)}</span>
                </div>
              </div>
            `).join('')}
          </div>`;

      const bodyHtml = `
        <div class="grid grid-cols-3 gap-2 text-center text-xs">
          <div class="p-2.5 rounded-lg bg-navy-subtle border border-navy/15">
            <div class="text-[10px] text-gray-600">एकूण संकलन</div>
            <div class="font-bold text-sm text-navy">${formatINR(stats.collected)}</div>
            <div class="text-[10px] text-gray-600 mt-0.5">📱 ${formatINR(stats.upiPaid)} • 💵 ${formatINR(stats.cashPaid)}</div>
          </div>
          <div class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
            <div class="text-[10px] text-emerald-800">खजानचीकडे जमा</div>
            <div class="font-bold text-sm text-emerald-800">${formatINR(stats.deposited)}</div>
            <div class="text-[10px] text-emerald-700 mt-0.5">📱 ${formatINR(stats.depositedUpi)} • 💵 ${formatINR(stats.depositedCash)}</div>
          </div>
          <div class="p-2.5 rounded-lg ${stats.balanceDue > 0 ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'} border">
            <div class="text-[10px] ${stats.balanceDue > 0 ? 'text-red-800' : 'text-emerald-800'}">देणे बाकी</div>
            <div class="font-bold text-sm ${stats.balanceDue > 0 ? 'text-red-700' : 'text-emerald-700'}">${stats.balanceDue <= 0 ? '✔ ₹0' : formatINR(stats.balanceDue)}</div>
            <div class="text-[10px] text-gray-500 mt-0.5">${stats.count} नोंदी</div>
          </div>
        </div>

        <div class="space-y-1.5 pt-2 border-t border-gray-200">
          <div class="text-xs font-bold text-navy">१. कोणाकडून किती वर्गणी/देणगी घेतली (UPI / Cash यादी — ${stats.entries.length}):</div>
          ${entriesListHtml}
        </div>

        <div class="space-y-1.5 pt-2 border-t border-gray-200">
          <div class="text-xs font-bold text-emerald-800">२. खजानचीला जमा केलेला तपशील (UPI / Cash History — ${history.length}):</div>
          ${historyHtml}
        </div>

        <div class="space-y-2.5 pt-2.5 border-t border-gray-200 text-xs bg-stone-50 p-3 rounded-lg">
          <div class="font-bold text-navy">+ नवीन जमा रक्कम नोंदवा (Handover to Khajanchi)</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block font-semibold text-gray-700 mb-1">जमा केलेली रक्कम (₹) *</label>
              <input id="kd-amount" type="number" min="1" value="${Math.max(0, stats.balanceDue)}" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">कोणत्या मोडमध्ये जमा केले? *</label>
              <select id="kd-mode" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
                <option value="Cash">💵 रोख (Cash)</option>
                <option value="UPI">📱 UPI</option>
                <option value="Bank Transfer">🏦 बँक ट्रान्सफर</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">शेरा / तपशील (Optional)</label>
            <input id="kd-remark" type="text" placeholder="उदा. खजानचींकडे रोख / UPI जमा केले" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white" />
          </div>
        </div>
      `;

      showEditModal(`कार्यकर्ता हिशेब: ${kName}`, bodyHtml, () => {
        const amtVal = requireInput('kd-amount', 'जमा केलेली रक्कम');
        if (!amtVal) return;
        const amt = Number(amtVal) || 0;
        if (amt <= 0) {
          showToast('कृपया योग्य रक्कम टाका', true);
          return;
        }
        if (!Array.isArray(state.karyakartaDeposits)) state.karyakartaDeposits = [];
        state.karyakartaDeposits.push({
          id: uid('KD'),
          karyakartaName: kName,
          amount: amt,
          mode: document.getElementById('kd-mode').value,
          remark: document.getElementById('kd-remark').value.trim(),
          receivedBy: userSession.name || 'खजिनदार',
          date: new Date().toLocaleDateString('mr-IN')
        });
        saveState();
        renderAll();
        closeEditModal();
        showToast(`${kName} यांची ${formatINR(amt)} जमा नोंद सेव्ह झाली`);
      });
    }

    function deleteKaryakartaDeposit(depId, kName) {
      if (!isAdminRole()) return;
      markDeleted(depId);
      state.karyakartaDeposits = (state.karyakartaDeposits || []).filter(d => d.id !== depId);
      saveState();
      renderAll();
      openKaryakartaDepositModal(kName);
      showToast('जमा नोंद कायमची काढली गेली');
    }

    let karyakartaSummaryExpanded = true;
    function toggleKaryakartaSummary() {
      karyakartaSummaryExpanded = !karyakartaSummaryExpanded;
      renderAll();
    }

    function buildKaryakartaSummaryHTML() {
      if (!isKhajindarOrAdmin()) return '';
      const namesSet = new Map();
      (state.karyakartas || []).forEach(k => {
        const raw = String((k && k.name) || '').trim();
        const key = raw.toLowerCase();
        if (raw && !namesSet.has(key)) namesSet.set(key, raw);
      });
      (state.registrations.vargani || []).forEach(v => {
        const raw = (v.receiverName || 'नाव नोंदवलेले नाही').trim();
        const key = raw.toLowerCase();
        if (!namesSet.has(key)) namesSet.set(key, raw);
      });
      (state.registrations.donations || []).forEach(d => {
        const raw = (d.receiverName || 'नाव नोंदवलेले नाही').trim();
        const key = raw.toLowerCase();
        if (!namesSet.has(key)) namesSet.set(key, raw);
      });
      (state.karyakartaDeposits || []).forEach(dep => {
        const raw = (dep.karyakartaName || '').trim();
        const key = raw.toLowerCase();
        if (raw && !namesSet.has(key)) namesSet.set(key, raw);
      });

      const names = Array.from(namesSet.values());

      let grandCollected = 0, grandDeposited = 0, grandDue = 0, grandUpi = 0, grandCash = 0;
      const rowsData = names.length === 0 ? [] : names.map(kName => {
        const s = getKaryakartaStats(kName);
        grandCollected += s.collected;
        grandDeposited += s.deposited;
        grandDue += s.balanceDue;
        grandUpi += s.upiPaid;
        grandCash += s.cashPaid;
        return { kName, ...s };
      });

      return `
        <div class="rounded border border-emerald-200 bg-emerald-50/40 p-3 sm:p-3.5 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-xs sm:text-sm font-bold text-navy">कार्यकर्तानिहाय संकलन व जमा-बाकी हिशेब (खजिनदार / अध्यक्ष)</h4>
              <p class="text-[11px] text-gray-600">प्रत्येक कार्यकर्त्याचे UPI व Cash संकलन, प्रत्येक पेमेंटची नोंद आणि देणे बाकी हिशेब.</p>
            </div>
            <div class="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              <span class="px-2 py-0.5 rounded bg-white border border-gray-200 text-navy">एकूण: ${formatINR(grandCollected)}</span>
              <span class="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-900">📱 UPI: ${formatINR(grandUpi)}</span>
              <span class="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900">💵 Cash: ${formatINR(grandCash)}</span>
              <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">जमा: ${formatINR(grandDeposited)}</span>
              <span class="px-2 py-0.5 rounded ${grandDue > 0 ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}">देणे बाकी: ${formatINR(grandDue)}</span>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 pt-1">
            <span class="text-[11px] text-gray-600">${karyakartaSummaryExpanded ? 'सर्व कार्यकर्त्यांचा UPI/Cash संकलन तक्ता उघडा आहे.' : 'कार्यकर्तानिहाय UPI / Cash व प्रत्येक पेमेंटची यादी पाहण्यासाठी क्लिक करा.'}</span>
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" onclick="openPrintOptionsModal('karyakarta_collections')"
                class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 shadow-xs transition">
                🖨️ कार्यकर्ता संकलन प्रिंट
              </button>
              <button type="button" onclick="toggleKaryakartaSummary()"
                class="px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                  karyakartaSummaryExpanded
                    ? 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                    : 'bg-navy text-white border-navy hover:bg-navy-light shadow-xs'
                }">
                ${karyakartaSummaryExpanded ? '✕ तक्ता लपवा (Hide List)' : `📋 कार्यकर्ता यादी पहा (Show List - ${names.length})`}
              </button>
            </div>
          </div>
          ${karyakartaSummaryExpanded ? `
          <div class="table-scroll-hint text-[11px] text-gray-400 text-right">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
          <div class="overflow-x-auto bg-white border border-gray-200 rounded">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="bg-gray-50 border-b border-gray-200 text-gray-700 font-semibold">
                <tr>
                  <th class="py-2 px-2.5">कार्यकर्त्याचे नाव</th>
                  <th class="py-2 px-2.5 text-right">📱 UPI</th>
                  <th class="py-2 px-2.5 text-right">💵 Cash</th>
                  <th class="py-2 px-2.5 text-right">एकूण संकलन</th>
                  <th class="py-2 px-2.5 text-right">जमा / बाकी</th>
                  <th class="py-2 px-2.5 text-right">प्रत्येक पेमेंट / जमा</th>
                </tr>
              </thead>
              <tbody>
                ${rowsData.length === 0 ? `
                  <tr>
                    <td colspan="6" class="py-3 px-3 text-center text-gray-500 text-xs">
                      अद्याप कोणतीही कार्यकर्ता किंवा वर्गणी/देणगी नोंद नाही.
                    </td>
                  </tr>
                ` : rowsData.map((r, rIdx) => {
                  const detailRowId = 'krk-entries-' + rIdx;
                  const subEntriesHtml = r.entries.length === 0
                    ? '<div class="text-[11px] text-gray-500">कोणतीही पेमेंट नोंद नाही.</div>'
                    : `<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        ${r.entries.map((en, eIdx) => `
                          <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-white border border-gray-200 text-[11px]">
                            <div class="min-w-0">
                              <span class="font-semibold text-gray-900">${eIdx + 1}. ${esc(en.memberName)}</span>
                              <span class="text-gray-500"> (${esc(en.type)} • ${esc(en.receiptNo)})</span>
                              ${en.status !== 'Paid' ? '<span class="ml-1 text-[10px] text-red-600 font-semibold">[बाकी]</span>' : ''}
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                              <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${en.mode === 'UPI' ? 'bg-indigo-50 text-indigo-800 border border-indigo-200' : 'bg-amber-50 text-amber-900 border border-amber-200'}">
                                ${en.mode === 'UPI' ? '📱 UPI' : '💵 Cash'}
                              </span>
                              <span class="font-bold text-navy">${formatINR(en.amount)}</span>
                            </div>
                          </div>
                        `).join('')}
                      </div>`;
                  return `
                  <tr class="border-b border-gray-100">
                    <td class="py-2 px-2.5">
                      <button type="button" onclick="openKaryakartaDepositModal('${esc(r.kName)}')"
                        class="text-left font-bold text-navy underline hover:text-bhagwa-dark transition">
                        👤 ${esc(r.kName)} →
                      </button>
                      <div class="text-[10px] text-gray-500">वर्गणी: ${formatINR(r.varganiPaid)} • देणगी: ${formatINR(r.donPaid)} (${r.count} नोंदी)</div>
                    </td>
                    <td class="py-2 px-2.5 text-right font-semibold text-indigo-800 whitespace-nowrap">${formatINR(r.upiPaid)}</td>
                    <td class="py-2 px-2.5 text-right font-semibold text-amber-900 whitespace-nowrap">${formatINR(r.cashPaid)}</td>
                    <td class="py-2 px-2.5 text-right font-bold text-navy whitespace-nowrap">${formatINR(r.collected)}</td>
                    <td class="py-2 px-2.5 text-right whitespace-nowrap">
                      <div class="text-[11px] text-emerald-700 font-semibold">जमा: ${formatINR(r.deposited)}</div>
                      <div class="text-[11px] font-bold ${r.balanceDue > 0 ? 'text-red-700' : 'text-emerald-700'}">
                        ${r.balanceDue <= 0 ? '✔ ₹0 बाकी' : 'बाकी: ' + formatINR(r.balanceDue)}
                      </div>
                    </td>
                    <td class="py-2 px-2.5 text-right whitespace-nowrap space-x-1">
                      <button type="button" onclick="const el=document.getElementById('${detailRowId}'); if(el) el.classList.toggle('hidden');"
                        class="px-2 py-1 text-[11px] font-semibold text-navy bg-navy-subtle border border-navy/20 rounded hover:bg-navy hover:text-white">
                        🧾 नोंदी (${r.entries.length})
                      </button>
                      <button type="button" onclick="openKaryakartaDepositModal('${esc(r.kName)}')"
                        class="px-2.5 py-1 text-[11px] font-semibold text-white bg-navy rounded hover:bg-navy-light">
                        + जमा नोंदवा
                      </button>
                    </td>
                  </tr>
                  <tr id="${detailRowId}" class="hidden bg-stone-50/90 border-b border-gray-200">
                    <td colspan="6" class="p-2.5">
                      <div class="text-[11px] font-bold text-navy mb-1.5">${esc(r.kName)} — प्रत्येक पेमेंटची यादी (UPI / Cash):</div>
                      ${subEntriesHtml}
                    </td>
                  </tr>
                `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ` : ''}
        </div>
      `;
    }
    const EVENT_DATE_ISO = '2027-01-24T09:00:00+05:30';
    let printMode = 'report';
    let laniScannerInstance = null;
    let laniCameraActive = false;
    let laniLastScanResult = null;
    let laniFilterMode = 'ALL';
    let laniSearchQuery = '';
    let laniAutoWhatsApp = true;
    let laniLastCameraCode = '';
    let laniLastCameraTime = 0;

    // Page Metadata (Adhava, Checklist & Velapatrak removed; Member Directory is Page 1)
    const PAGES = [
      { id: 1, title: 'सदस्य निर्देशिका', sub: 'Member Directory' },
      { id: 2, title: 'कमिटी रचना', sub: 'Committees' },
      { id: 3, title: 'नोंदणी व यादी', sub: 'Registrations' },
      { id: 4, title: 'अंदाजपत्रक व हिशेब', sub: 'Budget & Hisheb' },
      { id: 5, title: 'लाणी QR स्कॅनर', sub: 'Lani QR Module' },
      { id: 6, title: 'ट्रस्ट ऑडिट व प्रशासन', sub: 'Trust Pro & Audit' }
    ];

    const PHASES = [
      { id: 'P1', label: 'टप्पा १: डिसेंबर बुकिंग (२३ नोव्हें – ६ डिसें)' },
      { id: 'P2', label: 'टप्पा २: वर्गणी व नोंदणी (७ डिसें – २७ डिसें)' },
      { id: 'P3', label: 'टप्पा ३: जानेवारी खरेदी व आढावा (२८ डिसें – १० जाने)' },
      { id: 'P4', label: 'टप्पा ४: अंतिम तपासणी (११ जाने – १८ जाने)' },
      { id: 'P5', label: 'टप्पा ५: संमेलन दिवस (२२ जाने – २४ जाने)' },
      { id: 'P6', label: 'टप्पा ६: संमेलनानंतर हिशेब (Post-Event)' }
    ];

    const TASK_STATUSES = [
      'बाकी',
      'सुरू आहे',
      'पूर्ण',
      'अडचण आहे - सेक्रेटरींना कळवा'
    ];

    // ==================== DEFAULT SAMPLE DATA ====================
    function getDefaultState() {
      return {
        currentPage: 1,
        regSubTab: 'vargani',
        filters: { phase: 'ALL', committee: 'ALL', status: 'ALL' },

        orgLeadership: {
          presidentName: 'श्री संतोष विश्वास गावडे',
          presidentMobile: '99740 14229',
          vicePresidentName: 'श्री रविकांत गावडे',
          vicePresidentMobile: '99138 10081',
          secretaryName: 'श्री हेमंत राणे',
          secretaryMobile: '99250 64071',
          jointSecretaryName: 'श्री रुपेश राऊळ',
          jointSecretaryMobile: '84603 00774',
          treasurerName: 'श्री सुधीर पेडणेकर',
          treasurerMobile: '99980 02187',
          jointTreasurerName: 'श्री कृणाल परब',
          jointTreasurerMobile: '90338 28837'
        },

        committees: [
          {
            id: 'C1',
            name: 'आर्थिक व छपाई कमिटी',
            scope: 'रजिस्ट्रेशन व बँक स्टेटस, ₹५०० वर्गणी, पावतीबुक व दर्शिका छपाई',
            seniorName: '',
            seniorMobile: '',
            youngName: '',
            youngMobile: '',
            volunteers: '',
            notes: ''
          },
          {
            id: 'C2',
            name: 'हॉल व व्यवस्था कमिटी',
            scope: 'पालडी हॉल व्यवस्थापन, पिण्याचे पाणी, साउंड सिस्टम, फुलहार, स्वीट देणगीदार बॅनर',
            seniorName: '',
            seniorMobile: '',
            youngName: '',
            youngMobile: '',
            volunteers: '',
            notes: ''
          },
          {
            id: 'C3',
            name: 'भोजन कमिटी',
            scope: 'जेवणाचा मेनू फायनल करणे, केटरर बुकिंग, अंतिम लोकसंख्या',
            seniorName: '',
            seniorMobile: '',
            youngName: '',
            youngMobile: '',
            volunteers: '',
            notes: ''
          },
          {
            id: 'C4',
            name: 'कार्यक्रम व सत्कार कमिटी',
            scope: 'स्वागत व पात्र परिचय, सांस्कृतिक कार्यक्रम, इनाम, १०वी/१२वी/डिग्री विद्यार्थी सत्कार',
            seniorName: '',
            seniorMobile: '',
            youngName: '',
            youngMobile: '',
            volunteers: '',
            notes: ''
          },
          {
            id: 'C5',
            name: 'महिला व लाणी कमिटी',
            scope: 'हळदीकुंकू कार्यक्रम व लाणी व्यवस्था',
            seniorName: 'हेतल जोशी व लेडीज टीम',
            seniorMobile: '',
            youngName: '',
            youngMobile: '',
            volunteers: '',
            notes: 'हळदीकुंकू व लाणीचे संपूर्ण नियोजन'
          }
        ],

        tasks: [
          // Phase 1
          { id: 'T1', phase: 'P1', committeeId: 'C1', title: 'सभेचे निर्णय व कमिटी यादी WhatsApp ग्रुपवर शेअर करणे', owner: 'सेक्रेटरी (श्री)', deadline: '2026-11-25', status: 'बाकी', remark: '' },
          { id: 'T2', phase: 'P1', committeeId: 'C1', title: 'रजिस्ट्रेशन आणि बँक कामकाज स्टेटस तपासणे', owner: 'आर्थिक कमिटी', deadline: '2026-12-06', status: 'बाकी', remark: '' },
          { id: 'T3', phase: 'P1', committeeId: 'C1', title: '₹५०० वर्गणी निश्चित करून पावतीबुक व दर्शिका छपाईला देणे', owner: 'आर्थिक व छपाई कमिटी', deadline: '2026-11-30', status: 'बाकी', remark: '' },
          { id: 'T4', phase: 'P1', committeeId: 'C3', title: 'जेवणाचा मेनू फायनल करून केटरर बुक करणे', owner: 'भोजन कमिटी', deadline: '2026-12-06', status: 'बाकी', remark: '' },
          { id: 'T5', phase: 'P1', committeeId: 'C2', title: 'साउंड सिस्टम बुक करणे', owner: 'हॉल व व्यवस्था कमिटी', deadline: '2026-12-06', status: 'बाकी', remark: '' },

          // Phase 2
          { id: 'T6', phase: 'P2', committeeId: 'C1', title: 'डिजिटल निमंत्रण व वर्गणी तपशील ग्रुपवर पाठवणे', owner: 'सेक्रेटरी (श्री)', deadline: '2026-12-10', status: 'बाकी', remark: '' },
          { id: 'T7', phase: 'P2', committeeId: 'C1', title: 'पावतीबुकद्वारे वर्गणी संकलन सुरू करणे', owner: 'सर्व कमिटी सदस्य', deadline: '2026-12-27', status: 'बाकी', remark: '' },
          { id: 'T8', phase: 'P2', committeeId: 'C2', title: 'स्वीट देणगीदारांची नावे निश्चित करून बॅनर डिझाइनला देणे', owner: 'हॉल व व्यवस्था कमिटी', deadline: '2026-12-20', status: 'बाकी', remark: '' },
          { id: 'T9', phase: 'P2', committeeId: 'C4', title: 'सांस्कृतिक कार्यक्रमाची नोंदणी पूर्ण करणे', owner: 'कार्यक्रम व सत्कार कमिटी', deadline: '2026-12-27', status: 'बाकी', remark: '' },
          { id: 'T10', phase: 'P2', committeeId: 'C4', title: '१०वी, १२वी व डिग्री उत्तीर्ण विद्यार्थ्यांची नावे व गुणपत्रिका गोळा करणे', owner: 'कार्यक्रम व सत्कार कमिटी', deadline: '2026-12-27', status: 'बाकी', remark: '' },

          // Phase 3
          { id: 'T11', phase: 'P3', committeeId: 'C5', title: 'हळदीकुंकू साहित्य व नियोजन (हेतल जोशी व लेडीज टीम)', owner: 'हेतल जोशी व लेडीज टीम', deadline: '2027-01-05', status: 'बाकी', remark: '' },
          { id: 'T12', phase: 'P3', committeeId: 'C5', title: 'लाणी व्यवस्था व खरेदी', owner: 'महिला व लाणी कमिटी', deadline: '2027-01-05', status: 'बाकी', remark: '' },
          { id: 'T13', phase: 'P3', committeeId: 'C4', title: 'इनाम (बक्षिसे) व विद्यार्थी भेटवस्तू खरेदी', owner: 'कार्यक्रम व सत्कार कमिटी', deadline: '2027-01-08', status: 'बाकी', remark: '' },
          { id: 'T14', phase: 'P3', committeeId: 'C1', title: 'सर्व कमिट्यांची आढावा मीटिंग घेणे (अडचण असल्यास सेक्रेटरी श्री यांना कळवणे)', owner: 'अध्यक्ष / सेक्रेटरी (श्री)', deadline: '2027-01-10', status: 'बाकी', remark: '' },

          // Phase 4
          { id: 'T15', phase: 'P4', committeeId: 'C3', title: 'फायनल लोकसंख्या (Headcount) केटररला कळवणे', owner: 'भोजन कमिटी', deadline: '2027-01-15', status: 'बाकी', remark: '' },
          { id: 'T16', phase: 'P4', committeeId: 'C2', title: 'पालडी हॉलची प्रत्यक्ष पाहणी (पिण्याचे पाणी, खुर्च्या, स्टेज)', owner: 'हॉल व व्यवस्था कमिटी', deadline: '2027-01-15', status: 'बाकी', remark: '' },
          { id: 'T17', phase: 'P4', committeeId: 'C2', title: 'फुलहार ऑर्डर कन्फर्म करणे', owner: 'हॉल व व्यवस्था कमिटी', deadline: '2027-01-16', status: 'बाकी', remark: '' },
          { id: 'T18', phase: 'P4', committeeId: 'C2', title: 'स्वीट देणगीदार बॅनर प्रिंट करून ताब्यात घेणे', owner: 'हॉल व व्यवस्था कमिटी', deadline: '2027-01-17', status: 'बाकी', remark: '' },
          { id: 'T19', phase: 'P4', committeeId: 'C4', title: 'स्वागत समारंभ व पात्र परिचय यादी तयार करणे', owner: 'कार्यक्रम व सत्कार कमिटी', deadline: '2027-01-18', status: 'बाकी', remark: '' },

          // Phase 5
          { id: 'T20', phase: 'P5', committeeId: 'C2', title: 'हॉलवर बॅनर, पाणी, लाणी, बक्षिसे पोहोचवणे व साउंड चेक', owner: 'हॉल व व्यवस्था कमिटी', deadline: '2027-01-23', status: 'बाकी', remark: '' },
          { id: 'T21', phase: 'P5', committeeId: 'C1', title: '२४ जानेवारीला १.५ तास आधी हजर राहून नोंदणी/दर्शिका डेस्क लावणे', owner: 'सर्व कमिटी सदस्य', deadline: '2027-01-24', status: 'बाकी', remark: '' },

          // Phase 6
          { id: 'T22', phase: 'P6', committeeId: 'C1', title: 'सर्व बिले चुकती करून जमा-खर्चाचा हिशेब सादर करणे', owner: 'आर्थिक कमिटी', deadline: '2027-02-07', status: 'बाकी', remark: '' },
          { id: 'T23', phase: 'P6', committeeId: 'C1', title: 'मागील व या वर्षाच्या चुकांची नोंद करून पुढील वर्षासाठी सुधारणा लिहिणे', owner: 'अध्यक्ष / सेक्रेटरी (श्री)', deadline: '2027-02-07', status: 'बाकी', remark: '' }
        ],

        registrations: {
          vargani: [],
          donations: [],
          students: [],
          cultural: [],
          sweetDonors: [],
          seniorCitizens: []
        },

        budget: {
          previousYearBalance: 0,
          otherDonations: 0,
          expenses: [
            { id: 'E1', category: 'पालडी हॉल भाडे', vendor: 'पालडी सभागृह', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E2', category: 'केटरिंग / भोजन', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E3', category: 'साउंड सिस्टम', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E4', category: 'पावतीबुक व दर्शिका छपाई', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E5', category: 'स्वीट देणगीदार बॅनर', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E6', category: 'फुलहार', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E7', category: 'पिण्याचे पाणी', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E8', category: 'हळदीकुंकू साहित्य', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E9', category: 'लाणी', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E10', category: 'इनाम व विद्यार्थी बक्षिसे', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
            { id: 'E11', category: 'इतर खर्च', vendor: '', estimated: 0, actual: 0, advance: 0, status: 'बाकी' }
          ]
        },

        runSheet: [
          { id: 'R1', time: 'सकाळी ०९:०० - १०:००', activity: 'नोंदणी व दर्शिका वाटप (Registration & Desk)', responsible: 'आर्थिक व छपाई कमिटी', status: 'बाकी' },
          { id: 'R2', time: 'सकाळी १०:०० - १०:४५', activity: 'स्वागत समारंभ व पात्र परिचय', responsible: 'कार्यक्रम व सत्कार कमिटी', status: 'बाकी' },
          { id: 'R3', time: 'सकाळी १०:४५ - ११:३०', activity: 'विद्यार्थी गुणगौरव (१०वी / १२वी / डिग्री)', responsible: 'कार्यक्रम व सत्कार कमिटी', status: 'बाकी' },
          { id: 'R4', time: 'सकाळी ११:३० - ०१:००', activity: 'सांस्कृतिक कार्यक्रम व इनाम वितरण', responsible: 'कार्यक्रम व सत्कार कमिटी', status: 'बाकी' },
          { id: 'R5', time: 'दुपारी ०१:०० - ०१:३०', activity: 'हळदीकुंकू व लाणी कार्यक्रम', responsible: 'हेतल जोशी व लेडीज टीम', status: 'बाकी' },
          { id: 'R6', time: 'दुपारी ०१:३० - ०३:००', activity: 'स्नेहभोजन (Lunch)', responsible: 'भोजन कमिटी', status: 'बाकी' },
          { id: 'R7', time: 'दुपारी ०३:०० - ०३:१५', activity: 'आभार प्रदर्शन व समारोप', responsible: 'अध्यक्ष / सेक्रेटरी (श्री)', status: 'बाकी' }
        ],

        karyakartas: [],

        memberAccounts: [],

        memberProfiles: [],

        karyakartaDeposits: [],

        escalations: [],

        deletedIds: [],
        usedReceiptNos: [],
        usedPassCodes: [],
        securityPins: {
          adminPin: 'SMM2027',
          khajindarPin: 'KHJ2027',
          karyakartaPin: 'KRK2027',
          adminUpdatedAt: 0,
          khajindarUpdatedAt: 0,
          karyakartaUpdatedAt: 0,
          updatedAt: 0
        },

        trustDetails: {
          certificateNo: '70526',
          formRef: 'Spl. C/C/BPT 2',
          regionAccount: 'અમદાવાદ',
          trustNameEnglish: 'Sindhudurg Mitra Mandal Trust',
          regNo: 'GUJ/23664/AHMEDABAD',
          societyRegNo: 'F/23245/Ahmedabad',
          societyRegDate: '30/10/2026',
          applicantName: 'સंतोष विश्वास गावडे',
          issueDate: '30/10/2026',
          authority: 'નાયબ ચેરિટી કમિશનર, અમદાવાદ પ્રદેશ, અમદાવાદ'
        },

        postEventReview: {
          wentWell: '',
          mistakes: '',
          improvements: ''
        }
      };
    }

    // ==================== STATE MANAGEMENT ====================
    let state = loadState();
    let pendingModalAction = null;
    let storageWarningShown = false;

    function loadState() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          const def = getDefaultState();
          let safePage = Number(parsed.currentPage) || 1;
          if (safePage === 7) safePage = 5;
          else if (safePage < 1 || safePage > 8) safePage = 1;
          return {
            ...def,
            ...parsed,
            currentPage: safePage,
            filters: { ...def.filters, ...(parsed.filters || {}) },
            orgLeadership: (() => {
          const merged = { ...def.orgLeadership, ...(parsed.orgLeadership || {}) };
          if (!merged.presidentName && !merged.vicePresidentName && (!merged.secretaryName || merged.secretaryName === 'श्री') && !merged.treasurerName) {
            return { ...def.orgLeadership };
          }
          return merged;
        })(),
            registrations: { ...def.registrations, ...(parsed.registrations || {}) },
            deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
            usedReceiptNos: Array.isArray(parsed.usedReceiptNos) ? parsed.usedReceiptNos : [],
            usedPassCodes: Array.isArray(parsed.usedPassCodes) ? parsed.usedPassCodes : [],
            securityPins: { ...def.securityPins, ...(parsed.securityPins || {}) },
            budget: { ...def.budget, ...(parsed.budget || {}) },
            postEventReview: { ...def.postEventReview, ...(parsed.postEventReview || {}) },
            trustDetails: {
              ...def.trustDetails,
              ...(parsed.trustDetails || {}),
              trustNameEnglish: 'Sindhudurg Mitra Mandal Trust',
              regNo: 'GUJ/23664/AHMEDABAD',
              societyRegNo: 'F/23245/Ahmedabad',
              societyRegDate: '30/10/2026',
              issueDate: '30/10/2026'
            }
          };
        }
      } catch (err) {
        console.error('Failed to load state:', err);
      }
      return getDefaultState();
    }

    function saveState(showIndicator = true, customToastMsg = '') {
      updateSidebarProgress();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        if (showIndicator) {
          const el = document.getElementById('autosave-indicator');
          const timeTag = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
          if (el) {
            el.textContent = `✔ सेव्ह (${timeTag})`;
            el.classList.remove('opacity-50', 'text-amber-700', 'bg-amber-50', 'border-amber-200');
            el.classList.add('text-emerald-700', 'bg-emerald-50', 'border-emerald-200');
          }
          const now = Date.now();
          if (customToastMsg) {
            window._lastSaveToastTs = now;
            showToast(customToastMsg, 'success');
          } else if (now - (window._lastSaveToastTs || 0) > 1800) {
            window._lastSaveToastTs = now;
            showToast('✔ बदल सेव्ह झाले (Changes saved)', 'success');
          }
          scheduleAutoDriveSync();
        }
      } catch (err) {
        console.error('Failed to save state:', err);
        const el = document.getElementById('autosave-indicator');
        if (el) {
          el.textContent = '⚠ Session Only';
        }
        if (!storageWarningShown) {
          storageWarningShown = true;
          showToast('ब्राउझर स्टोरेज बंद आहे — कृपया बॅकअप डाउनलोड करून ठेवा', 'error');
        }
      }
    }

    // ==================== HELPERS ====================
    function esc(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function uid(prefix) {
      return prefix + '_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    }

    function formatINR(num) {
      const n = Number(num) || 0;
      return '₹' + n.toLocaleString('en-IN');
    }

    const EXTRA_HALDI_PASS_RATE = 50;

    function getVarganiParts(v) {
      const varganiAmt = Number(v.varganiAmount !== undefined ? v.varganiAmount : v.amount) || 0;
      const extraPasses = v.extraHaldiPasses !== undefined
        ? Math.max(0, Math.floor(Number(v.extraHaldiPasses) || 0))
        : Math.max(0, Math.round((Number(v.haldiAmount) || 0) / EXTRA_HALDI_PASS_RATE));
      const haldiAmt = v.extraHaldiPasses !== undefined
        ? extraPasses * EXTRA_HALDI_PASS_RATE
        : (Number(v.haldiAmount) || 0);
      const totalPasses = 1 + extraPasses;
      const totalAmt = varganiAmt + haldiAmt;
      return { varganiAmt, extraPasses, totalPasses, haldiAmt, totalAmt };
    }

    function getCommitteeName(id) {
      const c = state.committees.find(x => x.id === id);
      return c ? c.name : 'इतर';
    }

    function getPhaseLabel(id) {
      const p = PHASES.find(x => x.id === id);
      return p ? p.label : id;
    }

    function getStatusBadgeClass(status) {
      if (status === 'पूर्ण' || status === 'सोडवले' || status === 'पूर्ण भरले' || status === 'Paid') {
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      }
      if (status === 'सुरू आहे' || status === 'आगाऊ दिले') {
        return 'bg-amber-50 text-amber-800 border-amber-200';
      }
      if (status.startsWith('अडचण आहे') || status === 'प्रलंबित' || status === 'Pending') {
        return 'bg-red-50 text-red-800 border-red-200';
      }
      return 'bg-slate-100 text-slate-700 border-slate-200';
    }

    function showToast(msg, typeOrIsError = false) {
      const box = document.getElementById('toast-box');
      const content = document.getElementById('toast-content');
      if (!box || !content) return;
      let kind = 'info';
      if (typeOrIsError === true || typeOrIsError === 'error') kind = 'error';
      else if (typeOrIsError === 'warning') kind = 'warning';
      else if (typeOrIsError === 'success' || String(msg || '').includes('✔') || String(msg || '').includes('✅') || /सेव्ह|अपडेट|मंजूर|यशस्वी|Saved|saved/i.test(String(msg || ''))) kind = 'success';

      const styleMap = {
        success: 'px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold shadow-2xl bg-emerald-700 text-white border-emerald-800 flex items-center justify-between gap-3',
        error:   'px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold shadow-2xl bg-red-700 text-white border-red-800 flex items-center justify-between gap-3',
        warning: 'px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold shadow-2xl bg-amber-600 text-white border-amber-700 flex items-center justify-between gap-3',
        info:    'px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold shadow-2xl bg-navy text-white border-navy-dark flex items-center justify-between gap-3'
      };
      content.className = styleMap[kind] || styleMap.info;
      const textEl = document.getElementById('toast-text');
      if (textEl) {
        textEl.textContent = msg;
      } else {
        content.textContent = msg;
      }
      box.classList.remove('hidden');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => box.classList.add('hidden'), kind === 'error' ? 4200 : 3200);
    }

    // Global input guardrails: mobile = digits only (max 10), email = valid @ domain
    if (!window._smmGuardrailsBound) {
      window._smmGuardrailsBound = true;
      document.addEventListener('input', (e) => {
        const el = e.target;
        if (!el || el.tagName !== 'INPUT') return;
        const type = String(el.getAttribute('type') || '').toLowerCase();
        if (type === 'tel') {
          el.setAttribute('inputmode', 'numeric');
          el.setAttribute('maxlength', '10');
          const cleaned = String(el.value || '').replace(/\D/g, '').slice(0, 10);
          if (el.value !== cleaned) el.value = cleaned;
          const isBadLen = cleaned.length > 0 && cleaned.length < 10;
          el.classList.toggle('border-amber-500', isBadLen);
        } else if (type === 'email') {
          const v = String(el.value || '').trim();
          const ok = !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
          el.classList.toggle('border-red-500', !ok);
          el.title = ok ? '' : 'कृपया वैध ईमेल (@ सह) टाका';
        }
      }, true);
    }

    function requireInput(id, label) {
      const el = document.getElementById(id);
      if (!el) return null;
      const val = el.value.trim();
      if (!val) {
        showToast(`कृपया '${label}' भरा`, true);
        el.focus();
        el.classList.add('border-red-500');
        setTimeout(() => el.classList.remove('border-red-500'), 2000);
        return null;
      }
      return val;
    }

    // ==================== COUNTDOWN ====================
    function updateCountdown() {
      const now = new Date();
      const target = new Date(EVENT_DATE_ISO);
      const diffMs = target - now;
      const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      const badge = document.getElementById('countdown-badge');
      if (!badge) return;
      if (days > 0) {
        badge.textContent = `${days} दिवस शिल्लक (Days Left)`;
      } else if (days === 0) {
        badge.textContent = 'आज संमेलन आहे! (Event Day)';
      } else {
        badge.textContent = `संमेलन संपन्न (${Math.abs(days)} दिवसांपूर्वी)`;
      }
    }

    // ==================== METRICS CALCULATOR ====================
    function computeMetrics() {
      const totalTasks = state.tasks.length;
      const doneTasks = state.tasks.filter(t => t.status === 'पूर्ण').length;
      const taskPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
      const stuckTasks = state.tasks.filter(t => t.status.startsWith('अडचण आहे'));

      const totalCommittees = state.committees.length;
      const readyCommittees = state.committees.filter(
        c => c.seniorName.trim() !== '' && c.youngName.trim() !== ''
      ).length;

      const varganiPaid = state.registrations.vargani
        .filter(v => v.status === 'Paid')
        .reduce((sum, v) => sum + getVarganiParts(v).totalAmt, 0);
      const varganiPending = state.registrations.vargani
        .filter(v => v.status !== 'Paid')
        .reduce((sum, v) => sum + getVarganiParts(v).totalAmt, 0);
      const totalHeadcount = state.registrations.vargani
        .reduce((sum, v) => sum + (Number(v.familyCount) || 0), 0);

      const studentCount = state.registrations.students.length;
      const culturalCount = state.registrations.cultural.length;

      const donationsList = state.registrations.donations || [];
      const donationsPaid = donationsList
        .filter(d => d.status === 'Paid')
        .reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
      const donationsPending = donationsList
        .filter(d => d.status !== 'Paid')
        .reduce((sum, d) => sum + (Number(d.amount) || 0), 0);

      const previousYearBalance = Number(state.budget.previousYearBalance) || 0;
      const otherDonations = Number(state.budget.otherDonations) || 0;
      const currentYearIncome = varganiPaid + donationsPaid + otherDonations;
      const totalIncome = previousYearBalance + currentYearIncome;
      const totalEstimated = state.budget.expenses.reduce((s, e) => s + (Number(e.estimated) || 0), 0);
      const totalActual = state.budget.expenses.reduce((s, e) => s + (Number(e.actual) || 0), 0);
      const totalAdvance = state.budget.expenses.reduce((s, e) => s + (Number(e.advance) || 0), 0);
      const netBalance = totalIncome - totalActual;

      return {
        totalTasks, doneTasks, taskPct, stuckTasks,
        totalCommittees, readyCommittees,
        varganiPaid, varganiPending, totalHeadcount,
        studentCount, culturalCount,
        donationsPaid, donationsPending, previousYearBalance, otherDonations, currentYearIncome, totalIncome, totalEstimated, totalActual, totalAdvance, netBalance
      };
    }

    function updateSidebarProgress() {
      const box = document.getElementById('sidebar-summary-body');
      if (!box) return;
      const m = computeMetrics();
      const memCount = Array.isArray(state.memberProfiles) ? state.memberProfiles.length : 0;
      if (isKhajindarOrAdmin()) {
        box.innerHTML = `
          <div class="flex justify-between"><span>नोंदणीकृत कुटुंबे:</span><strong class="text-navy">${memCount}</strong></div>
          <div class="flex justify-between"><span>एकूण उपलब्ध निधी:</span><strong class="text-emerald-700">${formatINR(m.totalIncome)}</strong></div>
          <div class="flex justify-between"><span>प्रत्यक्ष खर्च:</span><strong class="text-gray-800">${formatINR(m.totalActual)}</strong></div>
          <div class="flex justify-between"><span>निव्वळ शिल्लक:</span><strong class="${m.netBalance >= 0 ? 'text-emerald-700' : 'text-red-700'}">${formatINR(m.netBalance)}</strong></div>
        `;
      } else {
        box.innerHTML = `
          <div class="flex justify-between"><span>नोंदणीकृत कुटुंबे:</span><strong class="text-navy">${memCount}</strong></div>
          <div class="flex justify-between"><span>एकूण कमिट्या:</span><strong class="text-navy">${m.readyCommittees}/${m.totalCommittees}</strong></div>
          <div class="flex justify-between"><span>उपस्थिती (Headcount):</span><strong class="text-navy">${m.totalHeadcount} लोक</strong></div>
        `;
      }
    }

    // ==================== NAVIGATION ====================
    function getVisiblePages() {
      if (isKaryakartaRole()) {
        return [
          { id: 1, title: 'सदस्य Approval व यादी', sub: 'Approval' },
          { id: 8, title: 'पेमेंट कन्फर्मेशन', sub: 'Payments' },
          { id: 3, title: 'नोंदणी व यादी', sub: 'Registrations' },
          { id: 5, title: 'लाणी QR स्कॅनर', sub: 'Lani QR' },
          { id: 6, title: 'सभा व ठराव (MOM)', sub: 'MOM' }
        ];
      }
      if (isKhajindarRole()) {
        return [
          { id: 1, title: 'सदस्य Approval व यादी', sub: 'Approval' },
          { id: 3, title: 'नोंदणी व यादी', sub: 'Registrations' },
          { id: 4, title: 'अंदाजपत्रक व हिशेब', sub: 'Budget & Hisheb' },
          { id: 6, title: 'ट्रस्ट ऑडिट व प्रशासन', sub: 'Trust Audit' }
        ];
      }
      return PAGES;
    }

    function renderNavigation() {
      const desktopNav = document.getElementById('desktop-nav');
      const mobileNav = document.querySelector('#mobile-nav > div');
      const visiblePages = getVisiblePages();

      const PAGE_ICONS = isKaryakartaRole()
        ? { 1: '✅', 8: '💳', 3: '📝', 5: '📷', 6: '📜' }
        : isKhajindarRole()
          ? { 1: '✅', 3: '📝', 4: '💰', 6: '📊' }
          : { 1: '👥', 2: '🏛️', 3: '📝', 4: '💰', 5: '📷', 6: '📊' };
      const pendingMemCount = canVerifyMembers() ? getPendingMemberAccountsCount() : 0;
      const pendingPayCount = isKaryakartaRole() ? getPendingPaymentConfirmationCount() : 0;

      desktopNav.innerHTML = visiblePages.map((p, idx) => {
        const active = state.currentPage === p.id;
        const icon = PAGE_ICONS[p.id] || '•';
        const dispNum = (isKaryakartaRole() || isKhajindarRole()) ? (idx + 1) : p.id;
        const badge = (p.id === 1 && pendingMemCount > 0)
          ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950 shrink-0">${pendingMemCount}</span>`
          : (p.id === 8 && pendingPayCount > 0)
            ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-emerald-950 shrink-0">${pendingPayCount}</span>`
            : `<span class="text-[10px] uppercase tracking-wider shrink-0 ${active ? 'text-amber-200' : 'text-gray-400'}">${p.sub.split(' ')[0]}</span>`;
        return `
          <button type="button" onclick="goToPage(${p.id})" title="${esc(p.title)} (${esc(p.sub)})"
            class="w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition flex items-center justify-between gap-2 ${
              active
                ? 'heritage-hero-bg text-white font-semibold shadow-sm'
                : 'text-gray-700 hover:bg-navy-subtle/80 hover:text-navy font-medium'
            }">
            <span class="flex items-center gap-2.5 min-w-0">
              <span class="w-6 h-6 rounded-lg text-xs flex items-center justify-center shrink-0 ${
                active ? 'bg-white/20 text-white' : 'bg-stone-100 text-gray-700'
              }">${icon}</span>
              <span class="truncate">${dispNum}. ${p.title}</span>
            </span>
            ${badge}
          </button>
        `;
      }).join('');

      mobileNav.innerHTML = visiblePages.map(p => {
        const active = state.currentPage === p.id;
        const icon = PAGE_ICONS[p.id] || '•';
        const mBadge = (p.id === 1 && pendingMemCount > 0)
          ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950">${pendingMemCount}</span>`
          : (p.id === 8 && pendingPayCount > 0)
            ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-emerald-950">${pendingPayCount}</span>`
            : '';
        return `
          <button type="button" onclick="goToPage(${p.id})"
            class="px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap transition flex items-center gap-1.5 ${
              active
                ? 'bg-navy text-white font-semibold shadow-sm'
                : 'bg-[#F4EFEA] text-gray-700 hover:bg-[#EAE2D9] font-medium'
            }">
            <span>${icon}</span>
            <span>${p.title}</span>
            ${mBadge}
          </button>
        `;
      }).join('');

      // Bottom prev/next buttons (respect visiblePages)
      const prevBtn = document.getElementById('btn-prev-page');
      const nextBtn = document.getElementById('btn-next-page');
      const ind = document.getElementById('page-indicator');
      const curIdx = Math.max(0, visiblePages.findIndex(p => p.id === state.currentPage));
      prevBtn.disabled = curIdx <= 0;
      nextBtn.disabled = curIdx >= visiblePages.length - 1;
      ind.textContent = `पान ${curIdx + 1} / ${visiblePages.length}`;
    }

    function goToPage(pageId) {
      const visiblePages = getVisiblePages();
      if (!visiblePages.some(p => p.id === pageId)) {
        pageId = visiblePages[0] ? visiblePages[0].id : 1;
      }
      if (isKaryakartaRole() && pageId === 6) {
        page6SubTab = 'mom';
      }
      stopLaniCamera();
      state.currentPage = pageId;
      window._triggerPageAnim = true;
      saveState(false);
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function navigateRelative(delta) {
      const visiblePages = getVisiblePages();
      const curIdx = visiblePages.findIndex(p => p.id === state.currentPage);
      const nextIdx = (curIdx === -1 ? 0 : curIdx) + delta;
      if (nextIdx >= 0 && nextIdx < visiblePages.length) {
        goToPage(visiblePages[nextIdx].id);
      }
    }

    // ==================== RENDER DISPATCHER ====================
    function applyDynamicLayoutPrefs() {
      const grid = document.getElementById('dyn-main-grid');
      const rail = document.getElementById('dyn-left-rail');
      if (!grid) return;
      if (isMemberRole()) {
        grid.classList.remove('has-sidebar');
        if (rail) rail.style.display = 'none';
      } else {
        grid.classList.add('has-sidebar');
        if (rail) rail.style.display = '';
      }
    }


    // ==================== STAFF/ADMIN 3-CARD HUB (APPROVAL, PAYMENTS, LANI QR) ====================
    let staffPortalHubMode = false;
    let staffPortalActiveCard = ''; // '' | 'approval' | 'payments' | 'lani'

    function getStaffCardPageId(cardKey) {
      if (cardKey === 'payments') return 8;
      if (cardKey === 'lani') return 5;
      return 1;
    }

    function openStaffPortalCard(cardKey) {
      const targetPage = getStaffCardPageId(cardKey);
      staffPortalActiveCard = cardKey || 'approval';
      staffPortalHubMode = false;
      goToPage(targetPage);
    }

    function openStaffPortalHub() {
      stopLaniCamera();
      staffPortalHubMode = true;
      window._triggerPageAnim = true;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function backFromStaffCardToHub() {
      openStaffPortalHub();
    }

    function renderStaffThreeCardHub(currentPageId) {
      const pendingMem = typeof getPendingMemberAccountsCount === 'function' ? getPendingMemberAccountsCount() : 0;
      const pendingPay = typeof getPendingPaymentConfirmationCount === 'function' ? getPendingPaymentConfirmationCount() : 0;
      const vList = (state.registrations && Array.isArray(state.registrations.vargani)) ? state.registrations.vargani : [];
      const paidPasses = vList.filter(v => v && v.status === 'Paid').reduce((s, v) => s + getVarganiParts(v).totalPasses, 0);
      const roleLabel = isAdminRole() ? 'अध्यक्ष (Admin)' : (isKhajindarRole() ? 'खजिनदार (Khajanchi)' : 'कार्यकर्ता (Karyakarta)');

      const cards = [
        {
          key: 'approval',
          pageId: 1,
          icon: '✅',
          circleBg: 'bg-emerald-100',
          title: 'सदस्य Approval व यादी',
          sub: pendingMem > 0 ? `${pendingMem} अर्ज प्रलंबित` : 'मंजूर सदस्य यादी व निर्देशिका',
          badge: pendingMem > 0 ? `${pendingMem} Pending` : 'Ready',
          badgeCls: pendingMem > 0 ? 'bg-amber-100 text-amber-900 border-amber-300' : 'bg-emerald-50 text-emerald-800 border-emerald-200'
        },
        {
          key: 'payments',
          pageId: 8,
          icon: '💳',
          circleBg: 'bg-amber-100',
          title: 'पेमेंट कन्फर्मेशन',
          sub: pendingPay > 0 ? `${pendingPay} पेमेंट बाकी` : 'वर्गणी / देणगी पडताळणी',
          badge: pendingPay > 0 ? `${pendingPay} Pending` : 'Verified',
          badgeCls: pendingPay > 0 ? 'bg-red-100 text-red-800 border-red-300' : 'bg-sky-50 text-sky-800 border-sky-200'
        },
        {
          key: 'lani',
          pageId: 5,
          icon: '📷',
          circleBg: 'bg-teal-100',
          title: 'लाणी QR स्कॅनर',
          sub: `एकूण जारी पास: ${paidPasses}`,
          badge: 'QR Scan',
          badgeCls: 'bg-teal-50 text-teal-800 border-teal-200'
        }
      ];

      return `
        <div class="max-w-5xl mx-auto space-y-5 ufx-animate-page">
          <div class="heritage-hero-bg rounded-2xl p-4 sm:p-5 text-white shadow-md border border-gold/40 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-lg sm:text-xl font-bold">मुख्य कार्य कार्ड्स — ${esc(roleLabel)}</h2>
              <p class="text-xs text-amber-100 mt-0.5">कोणत्याही कार्डवर क्लिक करा — फक्त निवडलेला विभाग स्वच्छ उघडेल (stacking नाही).</p>
            </div>
            <button type="button" onclick="staffPortalHubMode = false; goToPage(${esc(currentPageId)});"
              class="px-4 py-2 text-xs font-bold text-navy bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl transition">
              ← मागील पानावर जा
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            ${cards.map(c => {
              const isCur = currentPageId === c.pageId;
              return `
                <button type="button" onclick="openStaffPortalCard('${c.key}')"
                  class="ufx-card group flex flex-col items-center justify-center text-center p-5 rounded-2xl border transition-all min-h-[175px] ${
                    isCur
                      ? 'border-navy bg-navy-subtle/50 ring-2 ring-navy/20 shadow-md'
                      : 'border-stone-200 bg-white hover:border-navy/40 hover:shadow-md shadow-xs'
                  }">
                  <div class="w-16 h-16 rounded-full ${c.circleBg} flex items-center justify-center text-3xl mb-3 transition-transform group-hover:scale-105">
                    ${c.icon}
                  </div>
                  <div class="text-sm sm:text-base font-bold text-navy">${esc(c.title)}</div>
                  <div class="text-xs text-gray-500 mt-1">${esc(c.sub)}</div>
                  <span class="mt-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${c.badgeCls}">${esc(c.badge)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    function wrapStaffCardView(pageId, innerHtml) {
      return `<div class="space-y-4">${innerHtml}</div>`;
    }

    function renderAll() {
      try { syncLiveFeeFormFromTrust(); } catch (_) {}
      updateRoleHeaderUI();
      applyDynamicLayoutPrefs();
      const sidebar = document.getElementById('dyn-left-rail');
      const mobileNav = document.getElementById('mobile-nav');
      const bottomNav = document.getElementById('btn-prev-page')?.parentElement;
      const container = document.getElementById('page-container');

      if (isMemberRole()) {
        const myMob = normMobile10(userSession.mobile);
        const myMid = String(userSession.membershipId || '').trim().toUpperCase();
        const myAcc = (state.memberAccounts || []).find(m =>
          m && ((myMid && String(m.membershipId || '').trim().toUpperCase() === myMid) || (myMob && normMobile10(m.mobile) === myMob))
        ) || null;
        if (myAcc && myAcc.status !== 'approved' && myAcc.status !== 'payment_pending' && myAcc.status !== 'payment_submitted') {
          userSession = { loggedIn: false, role: 'member', name: '', mobile: '' };
          saveUserSession();
          applyLoginVisibility();
          showToast('तुमचे सदस्य खाते अद्याप मंजूर (Approved) नाही. कृपया कार्यकर्त्यांशी संपर्क साधा.', true);
          return;
        }
        if (sidebar) sidebar.style.display = 'none';
        if (mobileNav) mobileNav.style.display = 'none';
        if (bottomNav) bottomNav.style.display = 'none';
        container.innerHTML = renderMemberPortalView();
        return;
      } else {
        if (sidebar) sidebar.style.display = '';
        if (mobileNav) mobileNav.style.display = '';
        if (bottomNav) bottomNav.style.display = '';
      }

      if (isKaryakartaRole()) {
        const allowedIds = [1, 3, 5, 6, 8];
        if (!allowedIds.includes(state.currentPage)) {
          state.currentPage = 1;
        }
        if (state.currentPage === 6) {
          page6SubTab = 'mom';
        }
      } else if (isKhajindarRole()) {
        const allowedIds = [1, 3, 4, 6];
        if (!allowedIds.includes(state.currentPage)) {
          state.currentPage = 4;
        }
      }

      renderNavigation();
      updateSidebarProgress();

      if (staffPortalHubMode && [1, 5, 8].includes(state.currentPage)) {
        container.innerHTML = renderStaffThreeCardHub(state.currentPage);
      } else {
      switch (state.currentPage) {
        case 1: container.innerHTML = wrapStaffCardView(1, renderPage1MemberDirectory()); break;
        case 2: container.innerHTML = renderPage2Committees(); break;
        case 3: container.innerHTML = renderPage4Registrations(); break;
        case 4: container.innerHTML = renderPage5Budget(); break;
        case 5: container.innerHTML = wrapStaffCardView(5, renderPage7LaniScannerModule()); break;
        case 6: container.innerHTML = renderPage6SammelansAndAudit(); break;
        case 8: container.innerHTML = wrapStaffCardView(8, renderPage8KaryakartaPaymentConfirmation()); break;
        default: container.innerHTML = wrapStaffCardView(1, renderPage1MemberDirectory()); break;
      }
      }
      if (window._triggerPageAnim) {
        window._triggerPageAnim = false;
        container.classList.remove('ufx-animate-page');
        void container.offsetWidth;
        container.classList.add('ufx-animate-page');
      }
    }

