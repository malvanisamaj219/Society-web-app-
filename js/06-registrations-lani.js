// Module: js/06-registrations-lani.js | Page 3 Registrations, Vargani/Students/Cultural Lists, Lani QR Scanner (Lines 8013-9268)
    // ==================== PAGE 4: REGISTRATIONS & LISTS ====================
        let regSubCardOpen = false;

    function openRegSubCard(tabId) {
      stopLaniCamera();
      state.regSubTab = tabId;
      regSubCardOpen = true;
      saveState(false);
      renderAll();
      window.scrollTo(0, 0);
    }

    function closeRegSubCard() {
      stopLaniCamera();
      regSubCardOpen = false;
      saveState(false);
      renderAll();
      window.scrollTo(0, 0);
    }

    function renderPage4Registrations() {
      const tab = state.regSubTab || 'vargani';
      const laniStats = getLaniStats();
      const donCount = (state.registrations.donations || []).length;
      const activeTab = (tab === 'laniScanner') ? 'vargani' : tab;
      const tabs = [
        { id: 'vargani', label: `वर्गणी (${getVisibleVargani().length})`, bg: 'bg-orange-100', svg: `<svg class="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2"><path d="M14 17l7-7 13 7" fill="#86EFAC"/><rect x="9" y="17" width="28" height="21" rx="3.5" fill="#D97706"/><rect x="29" y="24" width="10" height="7" rx="2" fill="#F59E0B"/></svg>` },
        { id: 'donations', label: `देणगी (${getVisibleDonations().length})`, bg: 'bg-rose-100', svg: `<svg class="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2"><path d="M24 38s-13-8.2-13-17.5A7.5 7.5 0 0 1 24 15a7.5 7.5 0 0 1 13 5.5C37 29.8 24 38 24 38z" fill="#FB7185"/></svg>` },
        { id: 'regFees', label: `नोंदणी फी (${getVisibleRegFeeAccounts().length})`, bg: 'bg-cyan-100', svg: `<svg class="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2"><rect x="8" y="12" width="32" height="24" rx="3" fill="#FFFFFF"/><rect x="8" y="12" width="32" height="7" rx="2" fill="#38BDF8"/><path d="M14 27h10M14 31h6" stroke="#1E6F72"/></svg>` },
        { id: 'students', label: `विद्यार्थी (${state.registrations.students.length})`, bg: 'bg-emerald-100', svg: `<svg class="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2"><path d="M24 12L6 20l18 8 18-8-18-8z" fill="#475569"/><path d="M13 23.5v8c0 3 5 5.5 11 5.5s11-2.5 11-5.5v-8" fill="#64748B"/></svg>` },
        { id: 'cultural', label: `सांस्कृतिक (${state.registrations.cultural.length})`, bg: 'bg-purple-100', svg: `<svg class="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2"><path d="M10 13c5-2 11-2 16 0v10c0 6-4 10-8 11-4-1-8-5-8-11V13z" fill="#C4B5FD"/><path d="M22 17c5-2 11-2 16 0v10c0 6-4 10-8 11-4-1-8-5-8-11V17z" fill="#FDE047"/></svg>` },
        { id: 'sweetDonors', label: `स्वीट बॅनर (${state.registrations.sweetDonors.length})`, bg: 'bg-amber-100', svg: `<svg class="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2"><rect x="10" y="20" width="28" height="18" rx="2.5" fill="#FDE68A"/><rect x="8" y="14" width="32" height="7" rx="2" fill="#F59E0B"/><path d="M24 14v24" stroke="#B45309"/></svg>` },
        { id: 'seniorCitizens', label: `वरिष्ठ नागरिक (${getAutoAndManualSeniorCitizens().pending.length})`, bg: 'bg-sky-100', svg: `<svg class="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2"><circle cx="24" cy="16" r="6" fill="#FDE68A"/><path d="M12 37c0-6.5 5.5-10 12-10s12 3.5 12 10" fill="#93C5FD"/></svg>` }
      ];

      let contentHtml = '';
      if (activeTab === 'vargani') contentHtml = renderSubTabVargani();
      if (activeTab === 'donations') contentHtml = renderSubTabDonations();
      if (activeTab === 'regFees') contentHtml = renderSubTabRegFees();
      if (activeTab === 'students') contentHtml = renderSubTabStudents();
      if (activeTab === 'cultural') contentHtml = renderSubTabCultural();
      if (activeTab === 'sweetDonors') contentHtml = renderSubTabSweetDonors();
      if (activeTab === 'seniorCitizens') contentHtml = renderSubTabSeniorCitizens();

      const activeTabObj = tabs.find(x => x.id === activeTab) || tabs[0];

      return `
        <div class="space-y-5">
          <div class="mod-page-header">
            <div class="flex items-center gap-3">
              <span class="mod-icon-badge">📝</span>
              <div>
                <h2 class="text-lg sm:text-xl font-bold text-navy">३. नोंदणी व यादी (Registrations)</h2>
                <p class="text-xs text-gray-500 mt-0.5">वर्गणी, देणगी, नवीन सदस्य नोंदणी फी व पावती, विद्यार्थी, सांस्कृतिक कार्यक्रम व स्वीट बॅनर</p>
              </div>
            </div>
            ${isMemberRole() ? '' : `<button type="button" onclick="openPrintOptionsModal(state.regSubTab || 'vargani')" class="px-3.5 py-2 text-xs font-semibold text-white bg-navy rounded-full hover:bg-navy-light shadow-xs transition">🖨️ डेटा प्रिंट करा</button>`}
          </div>

          ${regSubCardOpen ? `
            <div class="space-y-4 ufx-animate-page">
              <div class="flex items-center justify-between gap-2 pb-3 border-b border-stone-200 bg-white rounded-2xl p-3.5 shadow-xs">
                <button type="button" onclick="closeRegSubCard()"
                  class="px-4 py-2 text-xs sm:text-sm font-bold text-white bg-navy hover:bg-navy-light rounded-xl shadow-xs transition">
                  ← सर्व नोंदणी प्रकार (Back)
                </button>
                <span class="text-xs sm:text-sm font-bold text-navy">${esc(activeTabObj.label)}</span>
              </div>
              ${contentHtml}
            </div>
          ` : `
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
              ${tabs.map(t => `
                <button type="button" onclick="openRegSubCard('${t.id}')"
                  class="ufx-card group flex flex-col items-center justify-center text-center p-4 sm:p-5 rounded-2xl border-2 transition min-h-[152px] ${
                    activeTab === t.id
                      ? 'border-navy bg-navy-subtle/70 shadow-md ring-2 ring-navy/20'
                      : 'border-stone-200/80 bg-white hover:border-navy/40 hover:shadow-md shadow-xs'
                  }">
                  <div class="w-16 h-16 rounded-full ${t.bg} flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    ${t.svg}
                  </div>
                  <span class="text-xs sm:text-sm font-bold text-navy leading-tight">${t.label}</span>
                </button>
              `).join('')}
            </div>
          `}
        </div>
      `;
    }

    function setRegSubTab(tabId) {
      stopLaniCamera();
      state.regSubTab = tabId;
      saveState(false);
      renderAll();
    }

    let regListExpanded = {
      vargani: false,
      donations: false,
      students: false,
      cultural: false,
      sweetDonors: false,
      seniorCitizens: false,
      karyakartas: false,
      memberAccounts: false
    };

    function toggleRegList(key) {
      regListExpanded[key] = !regListExpanded[key];
      renderAll();
    }

    function renderShowListButton(key, count, label = 'यादी पहा (Show List)') {
      const isOpen = !!regListExpanded[key];
      return `
        <div class="flex flex-wrap items-center justify-between gap-2.5 p-3.5 rounded-xl border border-stone-200 bg-stone-50/80">
          <div class="text-xs text-gray-700">
            <strong class="text-navy">नोंदी (${count}):</strong> ${isOpen ? 'यादी उघडलेली आहे.' : 'स्क्रीन स्वच्छ ठेवण्यासाठी यादी लपवलेली आहे.'}
          </div>
          <button type="button" onclick="toggleRegList('${key}')"
            class="px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition ${
              isOpen
                ? 'bg-white text-gray-700 border-stone-300 hover:bg-stone-100'
                : 'bg-navy text-white border-navy hover:bg-navy-light shadow-xs'
            }">
            ${isOpen ? '✕ यादी लपवा (Hide List)' : `📋 ${label} (${count})`}
          </button>
        </div>
      `;
    }

    function updateVarganiLiveTotal() {
      var vEl = document.getElementById('v-amount');
      var epEl = document.getElementById('v-extra-passes');
      var totalEl = document.getElementById('v-live-total');
      var passSummaryEl = document.getElementById('v-live-passes');
      var breakdownEl = document.getElementById('v-live-breakdown');
      var vAmt = vEl ? Math.max(0, Number(vEl.value) || 0) : 0;
      var extraPasses = epEl ? Math.max(0, Math.floor(Number(epEl.value) || 0)) : 0;
      var haldiAmt = extraPasses * EXTRA_HALDI_PASS_RATE;
      var grandTotal = vAmt + haldiAmt;
      if (totalEl) {
        totalEl.textContent = formatINR(grandTotal);
      }
      if (passSummaryEl) {
        passSummaryEl.textContent = extraPasses > 0
          ? `१ समाविष्ट + ${extraPasses} अतिरिक्त (${formatINR(haldiAmt)}) = एकूण ${1 + extraPasses} पास`
          : '१ पास समाविष्ट (Complimentary)';
      }
      if (breakdownEl) {
        breakdownEl.textContent = `सदस्याकडून घ्यायची रक्कम: वर्गणी ${formatINR(vAmt)} + अतिरिक्त पास ${formatINR(haldiAmt)} = ${formatINR(grandTotal)}`;
      }
      refreshUpiPaymentBox('vargani');
    }

    let varganiFormOpen = false;
    let varganiSearchQuery = '';
    function setVarganiSearch(val) {
      varganiSearchQuery = val;
      renderAll();
      const inp = document.getElementById('vargani-search-input');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    }
    function toggleVarganiForm() {
      varganiFormOpen = !varganiFormOpen;
      renderAll();
      if (varganiFormOpen) {
        const el = document.getElementById('v-name');
        if (el) setTimeout(() => el.focus(), 50);
      }
    }

    function renderSubTabVargani() {
      const rows = getVisibleVargani();
      const paidRows = rows.filter(v => v.status === 'Paid');
      const totalVarganiCount = rows.length;
      const paidVarganiCount = paidRows.length;
      const paidAmt = paidRows.reduce((s, v) => s + getVarganiParts(v).totalAmt, 0);
      const pendingAmt = rows.filter(v => v.status !== 'Paid').reduce((s, v) => s + getVarganiParts(v).totalAmt, 0);
      const headcount = rows.reduce((s, v) => s + (Number(v.familyCount) || 0), 0);
      const totalIssuedPasses = rows
        .filter(r => r.status === 'Paid')
        .reduce((sum, r) => sum + getVarganiParts(r).totalPasses, 0);
      const laniClaimed = getLaniStats().claimed;

      // Compact single-line role status bar (no extra 3-box wall!)
      let roleStrip = '';
      if (isKaryakartaRole()) {
        if (!userSession.name) {
          roleStrip = `
            <div class="px-4 py-2.5 rounded-lg border border-amber-200 bg-amber-50/70 text-xs text-amber-900 flex items-center justify-between gap-2">
              <span><strong>कार्यकर्ता मोड:</strong> तुमचे संकलन पाहण्यासाठी नाव सेट करा.</span>
              <button type="button" onclick="openRoleModal()" class="px-3 py-1 font-semibold text-white bg-navy rounded-md">नाव सेट करा</button>
            </div>`;
        } else {
          const ks = getKaryakartaStats(userSession.name);
          roleStrip = `
            <div class="px-4 py-2.5 rounded-lg border border-stone-200 bg-stone-50/80 text-xs flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-gray-700">
                <span class="font-semibold text-navy">कार्यकर्ता: ${esc(userSession.name)}</span>
                <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 border border-indigo-200 font-semibold">📱 UPI: ${formatINR(ks.upiPaid)}</span>
                <span class="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-semibold">💵 Cash: ${formatINR(ks.cashPaid)}</span>
                <span>खजिनदाराकडे जमा: <strong class="text-emerald-700">${formatINR(ks.deposited)}</strong></span>
                <span>देणे बाकी: <strong class="${ks.balanceDue > 0 ? 'text-red-700' : 'text-emerald-700'}">${ks.balanceDue <= 0 ? '✔ ₹0' : formatINR(ks.balanceDue)}</strong></span>
              </div>
              <button type="button" onclick="openRoleModal()" class="text-navy font-semibold hover:underline">रोल बदला</button>
            </div>`;
        }
      } else {
        roleStrip = buildKaryakartaSummaryHTML();
      }

      const showForm = varganiFormOpen;

      return `
        <div class="space-y-5">
          ${roleStrip}

          <!-- SINGLE CLEAN UNIFIED METRICS BAR -->
          <div class="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-stone-200 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden">
            <div class="p-4">
              <div class="text-xs text-gray-500">एकूण वर्गणी जमा</div>
              <div class="text-xl font-bold text-emerald-700 mt-0.5">${formatINR(paidAmt)}</div>
              <div class="text-[11px] font-semibold text-navy mt-0.5">एकूण ${totalVarganiCount} वर्गणी (भरले: ${paidVarganiCount})</div>
            </div>
            <div class="p-4">
              <div class="text-xs text-gray-500">बाकी रक्कम</div>
              <div class="text-xl font-bold ${pendingAmt > 0 ? 'text-amber-700' : 'text-gray-800'} mt-0.5">${formatINR(pendingAmt)}</div>
            </div>
            <div class="p-4">
              <div class="text-xs text-gray-500">अपेक्षित लोकसंख्या</div>
              <div class="text-xl font-bold text-navy mt-0.5">${headcount} लोक</div>
            </div>
            <div class="p-4 flex items-center justify-between gap-2">
              <div>
                <div class="text-xs text-gray-500">हळदीकुंकू पास</div>
                <div class="text-xl font-bold text-navy mt-0.5">${totalIssuedPasses} <span class="text-xs font-medium text-emerald-700">(✔ ${laniClaimed})</span></div>
              </div>
              <button type="button" onclick="goToPage(5)" class="px-2.5 py-1.5 text-xs font-semibold text-navy bg-navy-subtle border border-gold/40 rounded-lg hover:bg-navy hover:text-white transition">
                QR मॉड्यूल →
              </button>
            </div>
          </div>

          <!-- SAMMELAN HALL COUNTER QUICK LOOKUP (1-SCREEN CHECK) -->
          <div class="p-3.5 sm:p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs font-bold text-navy">⚡ संमेलन हॉल Counter Quick Lookup (नाव / मोबाईल / पावती क्र.)</div>
              <span class="text-[11px] text-gray-500">वर्गणी स्थिती + कुटुंब + पास एकाच ठिकाणी पहा</span>
            </div>
            <input id="hall-counter-lookup-input" type="text" value="${esc(window.hallCounterQuery || '')}"
              oninput="window.hallCounterQuery=this.value; renderAll(); const el=document.getElementById('hall-counter-lookup-input'); if(el){el.focus(); el.setSelectionRange(el.value.length, el.value.length);}"
              placeholder="सदस्याचे नाव, १० अंकी मोबाईल किंवा पावती क्र. टाका..."
              class="w-full px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg" />
            ${(() => {
              const hq = String(window.hallCounterQuery || '').trim().toLowerCase();
              if (!hq) return '';
              const matches = (state.registrations.vargani || []).filter(v =>
                (`${v.name || ''} ${v.mobile || ''} ${v.receiptNo || ''}`).toLowerCase().includes(hq)
              ).slice(0, 5);
              if (!matches.length) {
                return `<div class="text-xs text-amber-800 font-semibold">⚠ या नावाची/नंबरची वर्गणी नोंद सापडली नाही.</div>`;
              }
              return `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">${matches.map(m => {
                const pts = getVarganiParts(m);
                const claimedCnt = Object.keys(m.laniClaims || {}).filter(k => m.laniClaims[k] && m.laniClaims[k].claimed).length;
                const isPd = m.status === 'Paid';
                return `<div class="p-2.5 rounded-lg bg-white border ${isPd ? 'border-emerald-200' : 'border-amber-300'} flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div class="font-bold text-navy">${esc(m.name)} <span class="font-mono text-[11px] text-gray-500">(${esc(m.receiptNo || '-')})</span></div>
                    <div class="text-[11px] text-gray-600">📱 ${esc(m.mobile || '-')} • 👨‍👩‍👧‍👦 ${m.familyCount} व्यक्ती • 🎟️ ${pts.totalPasses} पास (लाणी: ${claimedCnt}/${pts.totalPasses})</div>
                  </div>
                  <div class="flex flex-col items-end gap-1 shrink-0">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isPd ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">${isPd ? '✔ भरले' : '⏳ बाकी'}</span>
                    ${isPd ? `<button type="button" onclick="openHaldiPassModal('${m.id}')" class="px-2 py-0.5 text-[11px] font-semibold text-white bg-navy rounded">पास पहा</button>` : ''}
                  </div>
                </div>`;
              }).join('')}</div>`;
            })()}
          </div>

          <!-- CLEAN ACTION HEADER FOR FORM & LIST -->
          <div class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
              <h3 class="text-sm font-bold text-gray-800 whitespace-nowrap">वर्गणी यादी (${rows.length})</h3>
              <input id="vargani-search-input" type="text" value="${esc(varganiSearchQuery)}" oninput="setVarganiSearch(this.value)"
                placeholder="नाव, मोबाईल किंवा पावती क्र. शोधा..."
                class="flex-1 min-w-[160px] max-w-xs px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg" />
              <div class="flex items-center gap-1 text-[11px]">
                <button type="button" onclick="window.varganiStatusFilter='ALL'; renderAll();" class="px-2.5 py-1 rounded-full font-semibold border ${(window.varganiStatusFilter || 'ALL') === 'ALL' ? 'bg-navy text-white border-navy' : 'bg-white text-gray-700 border-stone-300'}">सर्व (${rows.length})</button>
                <button type="button" onclick="window.varganiStatusFilter='Paid'; renderAll();" class="px-2.5 py-1 rounded-full font-semibold border ${window.varganiStatusFilter === 'Paid' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-emerald-800 border-emerald-200'}">✔ भरले (${paidVarganiCount})</button>
                <button type="button" onclick="window.varganiStatusFilter='Pending'; regListExpanded.vargani=true; renderAll();" class="px-2.5 py-1 rounded-full font-semibold border ${window.varganiStatusFilter === 'Pending' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-amber-800 border-amber-300'}">⏳ बाकी (${rows.length - paidVarganiCount})</button>
              </div>
            </div>
            <button type="button" onclick="toggleVarganiForm()"
              class="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg shadow-xs transition ${
                showForm
                  ? 'bg-stone-100 text-gray-700 border border-stone-300 hover:bg-stone-200'
                  : 'bg-navy text-white hover:bg-navy-light'
              }">
              ${showForm ? '✕ फॉर्म बंद करा' : '+ नवीन वर्गणी नोंदवा'}
            </button>
          </div>

          <!-- COLLAPSIBLE, SPACIOUS VARGANI FORM -->
          ${showForm ? `
          <div class="p-5 rounded-xl border border-gold/35 bg-[#FFFDF9] space-y-4 shadow-xs">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200">
              <div>
                <div class="text-sm font-bold text-navy">नवीन वर्गणी नोंद</div>
                <div class="text-[11px] text-gray-500 mt-0.5">₹५०० वर्गणीत १ हळदीकुंकू पास समाविष्ट • अतिरिक्त पास ₹५०/पास</div>
              </div>
              <div class="flex items-center gap-2">
                <span id="v-live-passes" class="text-[11px] font-medium text-navy bg-navy-subtle px-2.5 py-1 rounded-full">१ पास समाविष्ट</span>
                <span class="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  सदस्याकडून घ्यायची एकूण रक्कम: <span id="v-live-total">₹500</span>
                </span>
              </div>
            </div>
            <div id="v-live-breakdown" class="px-3.5 py-2 rounded-lg bg-emerald-50/80 border border-emerald-200/80 text-xs font-semibold text-emerald-900">
              सदस्याकडून घ्यायची रक्कम: वर्गणी ₹500 + अतिरिक्त पास ₹0 = ₹500
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">सदस्याचे पूर्ण नाव *</label>
                <input id="v-name" type="text" placeholder="उदा. राजेश सावंत" onkeydown="if(event.key==='Enter') addVargani()" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">मोबाईल क्रमांक (WhatsApp)</label>
                <input id="v-mobile" type="tel" inputmode="numeric" maxlength="10" placeholder="१० अंकी नंबर" oninput="this.value=this.value.replace(/\D/g,'').slice(0,10)" onkeydown="if(event.key==='Enter') addVargani()" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">कुटुंबातील व्यक्ती</label>
                <input id="v-family" type="number" value="2" min="1" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">वर्गणी रक्कम (₹)</label>
                <input id="v-amount" type="number" value="500" min="0" oninput="updateVarganiLiveTotal()" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">अतिरिक्त हळदीकुंकू पास (₹५०)</label>
                <input id="v-extra-passes" type="number" value="0" min="0" step="1" oninput="updateVarganiLiveTotal()" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-xs font-medium text-gray-700 mb-1">माध्यम</label>
                  <select id="v-mode" onchange="refreshUpiPaymentBox('vargani')" class="w-full px-2.5 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                    <option value="UPI">UPI</option>
                    <option value="Cash">रोख</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-700 mb-1">स्थिती</label>
                  <select id="v-status" class="w-full px-2.5 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                    <option value="Paid">भरले</option>
                    <option value="Pending">बाकी</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">स्वीकारणारे (Receiver) *</label>
                <input id="v-receiver" type="text" value="${isKaryakartaRole() ? esc(userSession.name) : ''}" ${isKaryakartaRole() && userSession.name ? 'readonly' : ''} placeholder="पावती देणाऱ्याचे नाव" onkeydown="if(event.key==='Enter') addVargani()" class="w-full px-3 py-2 text-sm ${isKaryakartaRole() && userSession.name ? 'bg-stone-100 text-gray-600' : 'bg-white'} border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">पावती क्र. (पर्यायी)</label>
                <input id="v-receipt" type="text" placeholder="रिकामे सोडल्यास Auto" onkeydown="if(event.key==='Enter') addVargani()" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div class="flex items-end">
                <button id="btn-add-vargani" type="button" onclick="addVargani()" class="w-full py-2.5 px-4 text-sm font-semibold text-white bg-navy rounded-lg hover:bg-navy-light shadow-xs">
                  सेव्ह करा व पावती काढा
                </button>
              </div>
            </div>

            <!-- UPI QR & Mandatory Receipt Upload Panel -->
            <div id="v-upi-qr-panel" class="p-4 rounded-xl border-2 border-navy/30 bg-navy-subtle/40 flex flex-col sm:flex-row items-center gap-4">
              <div class="bg-white p-2.5 rounded-xl border border-stone-300 shadow-xs text-center shrink-0">
                <img id="v-upi-qr-img" src="${buildUpiPaymentQrDataURL(500, 'Sammelan 2027 Vargani')}" alt="UPI QR Code" class="w-36 h-36 mx-auto object-contain" />
                <div class="text-[11px] font-mono font-bold text-navy mt-1">9033262351@yescred</div>
              </div>
              <div class="flex-1 space-y-2 text-xs w-full">
                <div class="font-bold text-navy text-sm">📱 UPI पेमेंट स्कॅन करा (रक्कम: <span id="v-upi-qr-amt">₹500</span>)</div>
                <p class="text-gray-600">कोणत्याही UPI ॲपने (GPay / PhonePe / Paytm) वरील QR कोड स्कॅन करून पेमेंट करा व खाली पेमेंटची पावती अपलोड करा.</p>
                <div>
                  <label class="block text-xs font-bold text-gray-800 mb-1">UPI पेमेंट पावती अपलोड करा (Receipt Screenshot/Photo) *</label>
                  <input id="v-upi-receipt-file" type="file" accept="image/*" onchange="handlePaymentReceiptFileChange('vargani', this)"
                    class="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg" />
                  <div id="v-upi-receipt-preview">
                    ${varganiReceiptUploadData
                      ? `<div class="mt-2 flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                           <img src="${varganiReceiptUploadData}" alt="Uploaded Receipt" class="w-12 h-12 object-cover rounded border border-emerald-300" />
                           <span>✔ पेमेंट पावती जोडली गेली आहे</span>
                         </div>`
                      : `<div class="mt-1 text-[11px] text-red-600 font-semibold">* UPI पेमेंट केल्यानंतर पावतीचा स्क्रीनशॉट/फोटो अपलोड करणे अनिवार्य आहे.</div>`
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
          ` : ''}

          <!-- CLEAN VARGANI TABLE (TOGGLED BY SHOW LIST BUTTON) -->
          ${renderShowListButton('vargani', rows.length, 'वर्गणी यादी पहा (Show List)')}
          ${regListExpanded.vargani ? `
          <div class="table-scroll-hint text-[11px] text-gray-400 text-right mb-1">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
          <div class="overflow-x-auto bg-white border border-stone-200 rounded-xl">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead class="border-b border-stone-200 text-xs">
                <tr>
                  <th class="py-3 px-3.5">#</th>
                  <th class="py-3 px-3.5">सदस्य व पावती</th>
                  <th class="py-3 px-3.5">रक्कम व पास</th>
                  <th class="py-3 px-3.5">स्थिती</th>
                  <th class="py-3 px-3.5 text-right">पावती / WhatsApp</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                ${(() => {
                  const q = (varganiSearchQuery || '').trim().toLowerCase();
                  const stFilt = window.varganiStatusFilter || 'ALL';
                  const filteredVargani = rows.filter(r => {
                    if (stFilt !== 'ALL' && r.status !== stFilt) return false;
                    if (q && !(`${r.name || ''} ${r.mobile || ''} ${r.receiptNo || ''} ${r.receiverName || ''}`).toLowerCase().includes(q)) return false;
                    return true;
                  });
                  if (filteredVargani.length === 0) {
                    return `<tr><td colspan="5" class="py-10 text-center text-xs text-gray-500">${q ? 'शोधलेल्या नावाची नोंद सापडली नाही.' : "अद्याप कोणतीही वर्गणी नोंदवलेली नाही. वरील <strong>'+ नवीन वर्गणी नोंदवा'</strong> बटणावर क्लिक करा."}</td></tr>`;
                  }
                  return filteredVargani.map((r, i) => {
                      const parts = getVarganiParts(r);
                      const isPaid = r.status === 'Paid';
                      return `
                      <tr class="hover:bg-stone-50/70 transition">
                        <td class="py-3 px-3.5 text-gray-400 text-xs">${i + 1}</td>
                        <td class="py-3 px-3.5">
                          <div class="font-semibold text-gray-900">${esc(r.name)}</div>
                          <div class="text-[11px] text-gray-500 mt-0.5">
                            <span class="font-mono text-navy">${esc(r.receiptNo || '-')}</span>
                            ${r.mobile ? ' • ' + esc(r.mobile) : ''} • ${r.familyCount} व्यक्ती
                          </div>
                        </td>
                        <td class="py-3 px-3.5">
                          <div class="font-bold text-navy">${formatINR(parts.totalAmt)} <span class="text-[11px] font-normal text-gray-500">(${esc(r.mode)})</span></div>
                          <div class="text-[11px] text-gray-500">${parts.totalPasses} हळदीकुंकू पास • ${esc(r.receiverName || '-')}</div>
                        </td>
                        <td class="py-3 px-3.5">
                          <button type="button" onclick="toggleRegField('vargani', '${r.id}', 'status', 'Paid', 'Pending')"
                            class="px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusBadgeClass(r.status)}">
                            ${isPaid ? 'भरले' : 'बाकी'}
                          </button>
                          ${!isPaid && r.visitStatus ? `<div class="mt-1"><span class="inline-block px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-900 border border-amber-200">${esc(r.visitStatus)}</span></div>` : ''}
                          ${isPaid && r.utrNo ? `<div class="mt-1 text-[10px] font-mono text-emerald-700">UTR: ${esc(r.utrNo)}</div>` : ''}
                        </td>
                        <td class="py-3 px-3.5 text-right whitespace-nowrap space-x-1">
                          ${!isPaid ? `
                          <button type="button" onclick="sendVarganiUpiLinkWhatsApp('${r.id}')" title="WhatsApp वर UPI पेमेंट लिंक पाठवा"
                            class="px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 transition">
                            📲 Send UPI Link
                          </button>
                          <button type="button" onclick="openMarkOnlinePaidModal('${r.id}')" title="UTR टाकून Online Paid करा"
                            class="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 rounded-md hover:bg-emerald-700 transition">
                            ✔ Mark Paid (Online)
                          </button>
                          <button type="button" onclick="openReassignVarganiModal('${r.id}')" title="Visit Pending टॅग लावा किंवा दुसऱ्या कार्यकर्त्याला Assign करा"
                            class="px-2.5 py-1 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-md hover:bg-amber-100 transition">
                            🔄 Re-assign
                          </button>
                          ` : ''}
                          <button type="button" onclick="openReceiptModal('${r.id}')" class="px-2.5 py-1 text-xs font-semibold text-navy bg-navy-subtle rounded-md hover:bg-navy hover:text-white transition">
                            पावती
                          </button>
                          ${isPaid
                            ? (() => {
                                const cCount = getRecordClaimedCount(r);
                                const allDone = cCount >= parts.totalPasses;
                                return `<button type="button" onclick="openHaldiPassModal('${r.id}')" class="px-2.5 py-1 text-xs font-semibold ${allDone ? 'text-emerald-800 bg-emerald-50 border-emerald-200' : 'text-amber-900 bg-amber-50 border-amber-200'} border rounded-md transition">
                                  ${allDone ? '✔ ' : ''}पास (${cCount}/${parts.totalPasses})
                                </button>`;
                              })()
                            : ''
                          }
                          <button type="button" onclick="sendWhatsAppReceiptAndPass('${r.id}')" class="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 rounded-md hover:bg-emerald-700 transition">
                            पावती WA
                          </button>
                          <button type="button" onclick="sendWhatsAppInvitation('${r.id}')" class="px-2.5 py-1 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-md hover:bg-teal-700 hover:text-white transition">
                            निमंत्रण WA
                          </button>
                          ${isKhajindarOrAdmin() ? `
                          <button type="button" onclick="openEditVarganiModal('${r.id}')" title="नोंद एडिट करा (Edit)" class="px-2 py-1 text-xs text-gray-600 hover:text-navy">✏️ एडिट</button>
                          <button type="button" onclick="deleteRegItem('vargani', '${r.id}')" class="text-red-600 hover:underline text-xs" title="नोंद काढा (Delete)">🗑️ काढा</button>` : ''}
                        </td>
                      </tr>
                    `;
                    }).join('');
                })()}
              </tbody>
            </table>
          </div>
          ` : ''}
        </div>
      `;
    }

    // ==================== LANI QR SCANNER SUB-TAB & ONE-TIME VERIFICATION ====================
    function playBeep(isSuccess) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = isSuccess ? 'sine' : 'sawtooth';
        osc.frequency.value = isSuccess ? 880 : 240;
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + (isSuccess ? 0.16 : 0.35));
      } catch (e) {}
    }

    function buildLaniReceivedMessage(record, passIndex, claimInfo) {
      const parts = getVarganiParts(record);
      const passCode = getPassCode(record, passIndex);
      const timeStr = (claimInfo && claimInfo.claimedAt) ? claimInfo.claimedAt : new Date().toLocaleString('mr-IN');

      return [
        `नमस्कार ${record.name} जी,`,
        ``,
        `✔ *हळदीकुंकू व लाणी वितरण पुष्टी (Lani Received)*`,
        `Sindhudurg Mitra Mandal Trust — वार्षिक संमेलन २०२७ मध्ये आपणास हळदीकुंकू कार्यक्रमाची *लाणी यशस्वीरित्या मिळाली आहे*.`,
        ``,
        `• पास क्र.: ${passCode} (${passIndex}/${parts.totalPasses})`,
        `• पावती क्र.: ${record.receiptNo || '-'}`,
        `• वितरण वेळ: ${timeStr}`,
        ``,
        `आपल्या उपस्थितीबद्दल मनःपूर्वक धन्यवाद!`,
        `— महिला व लाणी कमिटी, सिंधुदुर्ग मित्र मंडळ (अहमदाबाद)`
      ].join('\n');
    }

    function sendWhatsAppLaniReceived(varganiId, passIndex) {
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record) return;
      const claimInfo = getPassClaimInfo(record, passIndex);
      const message = buildLaniReceivedMessage(record, passIndex, claimInfo);
      openDirectWhatsApp(record.mobile, message);
      showToast(record.mobile ? 'थेट मोबाईल नंबरवर लाणी WhatsApp उघडले' : 'लाणी मिळाल्याचा WhatsApp मेसेज उघडला');
    }

    function adminSetLaniStatus(varganiId, passIndex, shouldClaim, refreshPassModal = false) {
      if (!isKhajindarOrAdmin()) {
        showToast('फक्त अध्यक्ष (Admin) किंवा खजिनदार लाणी स्थिती बदलू शकतात', true);
        return;
      }
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record) return;
      if (shouldClaim && record.status !== 'Paid') {
        showToast('पेमेंट बाकी आहे — आधी पेमेंट भरले (Paid) करा', true);
        return;
      }
      if (!record.laniClaims) record.laniClaims = {};
      const key = String(passIndex);
      const passCode = getPassCode(record, passIndex);

      if (shouldClaim) {
        const nowStr = new Date().toLocaleString('mr-IN', {
          day: '2-digit', month: '2-digit', year: 'numeric',
          hour: '2-digit', minute: '2-digit'
        });
        record.laniClaims[key] = {
          claimed: true,
          claimedAt: nowStr,
          passCode,
          editedByAdmin: true
        };
      } else {
        delete record.laniClaims[key];
      }
      record.updatedAt = Date.now();
      saveState();
      renderAll();
      if (refreshPassModal) {
        openHaldiPassModal(varganiId);
      }
      showToast(shouldClaim
        ? `✔ अध्यक्ष बदल: ${record.name} (${passCode}) — लाणी मिळाली म्हणून नोंदवले`
        : `✎ अध्यक्ष बदल: ${record.name} (${passCode}) — लाणी पुन्हा 'बाकी' केली`);
    }

    function adminResetLaniConfirm(varganiId, passIndex, refreshPassModal = false) {
      if (!isKhajindarOrAdmin()) return;
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record) return;
      const passCode = getPassCode(record, passIndex);
      openConfirmModal(
        'लाणी स्थिती बदलायची का? (Admin Edit)',
        `${record.name} यांचा पास (${passCode}) सध्या '✔ लाणी मिळाली' असा आहे. तो बदलून पुन्हा 'लाणी बाकी (Pending)' करायचा का?`,
        () => adminSetLaniStatus(varganiId, passIndex, false, refreshPassModal)
      );
    }

    function findPassByCode(rawInput) {
      const cleaned = String(rawInput || '').trim().toUpperCase();
      if (!cleaned) return null;

      // Support entering only digits (e.g. "0001" or "1") -> auto-match "HK-SMM-2027-0001"
      let targetFull = cleaned;
      if (/^\d{1,4}$/.test(cleaned)) {
        targetFull = `HK-SMM-2027-${cleaned.padStart(4, '0')}`;
      }

      for (const r of state.registrations.vargani) {
        const parts = getVarganiParts(r);
        for (let i = 1; i <= parts.totalPasses; i++) {
          const code = getPassCode(r, i).toUpperCase();
          if (code === cleaned || code === targetFull) {
            return { record: r, passIndex: i, passCode: getPassCode(r, i), totalPasses: parts.totalPasses };
          }
        }
      }
      return null;
    }

    function processLaniPassScan(rawCode, fromCamera = false) {
      const trimmed = String(rawCode || '').trim();
      if (!trimmed) {
        showToast('कृपया पास क्रमांक टाका किंवा QR स्कॅन करा', true);
        return;
      }

      // Debounce rapid duplicate frames from camera within 2.5 seconds for the exact same scan
      if (fromCamera) {
        const now = Date.now();
        if (trimmed.toUpperCase() === laniLastCameraCode && (now - laniLastCameraTime) < 2500) {
          return;
        }
        laniLastCameraCode = trimmed.toUpperCase();
        laniLastCameraTime = now;
      }

      const match = findPassByCode(trimmed);
      if (!match) {
        playBeep(false);
        laniLastScanResult = {
          type: 'invalid',
          code: trimmed,
          message: `पास क्रमांक '${trimmed}' सिस्टीममध्ये सापडला नाही. कृपया अचूक QR कोड स्कॅन करा.`
        };
        renderAll();
          showToast('अवैध पास क्रमांक (Invalid Pass)', true);
        return;
      }

      const { record, passIndex, passCode, totalPasses } = match;

      if (record.status !== 'Paid') {
        playBeep(false);
        laniLastScanResult = {
          type: 'unpaid',
          code: passCode,
          recordId: record.id,
          name: record.name,
          message: `${record.name} यांचे वर्गणी पेमेंट अद्याप 'बाकी (Pending)' आहे. पेमेंट भरल्यावरच लाणी देता येईल.`
        };
        renderAll();
          showToast('पेमेंट बाकी आहे — लाणी देता येणार नाही', true);
        return;
      }

      // ONE-TIME SCAN LOCK CHECK
      const existingClaim = getPassClaimInfo(record, passIndex);
      if (existingClaim) {
        playBeep(false);
        laniLastScanResult = {
          type: 'duplicate',
          code: passCode,
          recordId: record.id,
          passIndex,
          totalPasses,
          name: record.name,
          claimedAt: existingClaim.claimedAt,
          message: `हा पास आधीच स्कॅन झाला आहे! ${record.name} यांना या पासवर (${passCode}) लाणी यापूर्वीच दिली गेली आहे.`
        };
        renderAll();
          showToast('थांबा! हा QR पास आधीच वापरला गेला आहे!', true);
        return;
      }

      // FIRST VALID SCAN -> MARK GREEN TICK & LOCK
      if (!record.laniClaims) record.laniClaims = {};
      const nowStr = new Date().toLocaleString('mr-IN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
      record.laniClaims[String(passIndex)] = {
        claimed: true,
        claimedAt: nowStr,
        passCode
      };
      record.updatedAt = Date.now();

      saveState();
      playBeep(true);

      laniLastScanResult = {
        type: 'success',
        code: passCode,
        recordId: record.id,
        passIndex,
        totalPasses,
        name: record.name,
        mobile: record.mobile || '',
        claimedAt: nowStr,
        message: `${record.name} यांच्या पासवर (${passCode}) लाणी यशस्वीरित्या नोंदवली गेली (✔ Green Tick).`
      };

      renderAll();
      showToast(`✔ ${record.name} — लाणी नोंदवली गेली!`);

      if (laniAutoWhatsApp) {
        sendWhatsAppLaniReceived(record.id, passIndex);
      }
    }

    function getLaniReaderElementId() {
      if (userSession && userSession.loggedIn && document.getElementById('lani-qr-reader')) {
        return 'lani-qr-reader';
      }
      return 'login-lani-qr-reader';
    }

    function openLoginLaniScannerFromApp() {
      stopLaniCamera();
      userSession = { loggedIn: false, role: userSession.role || 'member', name: userSession.name || '' };
      saveUserSession();
      applyLoginVisibility();
      const sec = document.getElementById('login-lani-scanner-section');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderLoginLaniScannerUI() {
      const stats = getLaniStats();
      const statsEl = document.getElementById('login-lani-stats-strip');
      if (statsEl) {
        statsEl.innerHTML = `
          <span class="px-2 py-0.5 rounded bg-navy-subtle border border-gold/30 text-navy">एकूण: ${stats.total}</span>
          <span class="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800">✔ मिळाली: ${stats.claimed}</span>
          <span class="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800">बाकी: ${stats.pending}</span>
        `;
      }

      const autoWaChk = document.getElementById('login-lani-auto-wa');
      if (autoWaChk) autoWaChk.checked = !!laniAutoWhatsApp;

      const box = document.getElementById('login-lani-result-box');
      if (!box) return;

      if (!laniLastScanResult) {
        box.innerHTML = '';
        return;
      }

      const res = laniLastScanResult;
      if (res.type === 'success') {
        box.innerHTML = `
          <div class="p-3.5 rounded-lg border-2 border-emerald-500 bg-emerald-50 space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold shrink-0">✔</span>
                <div>
                  <div class="text-xs sm:text-sm font-bold text-emerald-900">लाणी यशस्वीरित्या दिली गेली! (Green Tick Marked)</div>
                  <div class="text-xs text-emerald-800 mt-0.5">${esc(res.message)}</div>
                  <div class="text-[11px] text-emerald-700 mt-0.5">वेळ: ${esc(res.claimedAt)} • पास: <span class="font-mono font-bold">${esc(res.code)}</span> (${res.passIndex}/${res.totalPasses})</div>
                </div>
              </div>
              <button type="button" onclick="laniLastScanResult=null; renderLoginLaniScannerUI();" class="text-xs text-emerald-700 hover:underline">✕</button>
            </div>
            <div class="flex flex-wrap gap-2 pt-0.5">
              <button type="button" onclick="sendWhatsAppLaniReceived('${res.recordId}', ${res.passIndex})" class="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded hover:bg-emerald-700">
                लाणी मिळाली — WhatsApp पाठवा
              </button>
              <button type="button" onclick="openHaldiPassModal('${res.recordId}')" class="px-3 py-1.5 text-xs font-semibold text-navy bg-white border border-navy/30 rounded hover:bg-navy-subtle">
                ✔ Green Tick पास पहा
              </button>
            </div>
          </div>
        `;
      } else if (res.type === 'duplicate') {
        box.innerHTML = `
          <div class="p-3.5 rounded-lg border-2 border-red-600 bg-red-50">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center text-sm font-bold shrink-0">✕</span>
                <div>
                  <div class="text-xs sm:text-sm font-bold text-red-900">थांबा! हा QR पास आधीच स्कॅन झाला आहे (Duplicate Blocked)</div>
                  <div class="text-xs text-red-800 mt-0.5">${esc(res.message)}</div>
                  <div class="text-[11px] text-red-700 font-semibold mt-0.5">मागील वितरण वेळ: ${esc(res.claimedAt)} • पुन्हा लाणी देऊ नका!</div>
                </div>
              </div>
              <button type="button" onclick="laniLastScanResult=null; renderLoginLaniScannerUI();" class="text-xs text-red-700 hover:underline">✕</button>
            </div>
          </div>
        `;
      } else {
        box.innerHTML = `
          <div class="p-3 rounded-lg border border-red-300 bg-red-50 flex items-center justify-between gap-2">
            <div class="text-xs font-semibold text-red-800">⚠ ${esc(res.message)}</div>
            <button type="button" onclick="laniLastScanResult=null; renderLoginLaniScannerUI();" class="text-xs text-red-700 hover:underline">✕</button>
          </div>
        `;
      }
    }

    function submitManualLaniCode() {
      const el = document.getElementById('login-lani-manual-code') || document.getElementById('lani-manual-code');
      if (!el) return;
      const code = el.value.trim();
      el.value = '';
      processLaniPassScan(code, false);
    }

    async function decodeQRFromImageElement(img) {
      // 1. Try native BarcodeDetector first (Android Chrome built-in, very fast & offline)
      if ('BarcodeDetector' in window) {
        try {
          const detector = new BarcodeDetector({ formats: ['qr_code'] });
          const barcodes = await detector.detect(img);
          if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
            return barcodes[0].rawValue;
          }
        } catch (e) {}
      }

      // 2. Try jsQR across multiple scales (handles high-res 12MP-50MP mobile camera photos)
      if (typeof jsQR === 'function') {
        const maxSizes = [1200, 800, 1600];
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        for (const maxDim of maxSizes) {
          const w = img.naturalWidth || img.width;
          const h = img.naturalHeight || img.height;
          if (!w || !h) break;
          const scale = Math.min(1, maxDim / Math.max(w, h));
          canvas.width = Math.max(1, Math.round(w * scale));
          canvas.height = Math.max(1, Math.round(h * scale));
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'attemptBoth' });
          if (code && code.data) {
            return code.data;
          }
        }
      }
      return null;
    }

    async function scanLaniQRFromFile(event) {
      const file = event && event.target && event.target.files && event.target.files[0];
      if (!file) return;

      showToast('QR कोड तपासत आहे...');
      try {
        let decoded = null;

        // Decode via Image + BarcodeDetector / jsQR
        const objUrl = URL.createObjectURL(file);
        try {
          const img = await new Promise((resolve, reject) => {
            const i = new Image();
            i.onload = () => resolve(i);
            i.onerror = reject;
            i.src = objUrl;
          });
          decoded = await decodeQRFromImageElement(img);
        } finally {
          URL.revokeObjectURL(objUrl);
        }

        // 3. Fallback to Html5Qrcode.scanFile if available
        if (!decoded && typeof Html5Qrcode === 'function') {
          try {
            const tempId = 'lani-qr-file-temp';
            let tempEl = document.getElementById(tempId);
            if (!tempEl) {
              tempEl = document.createElement('div');
              tempEl.id = tempId;
              tempEl.style.display = 'none';
              document.body.appendChild(tempEl);
            }
            const fileScanner = new Html5Qrcode(tempId);
            decoded = await fileScanner.scanFile(file, false);
            try { fileScanner.clear(); } catch (e) {}
          } catch (e) {}
        }

        if (decoded) {
          processLaniPassScan(decoded, false);
        } else {
          playBeep(false);
          laniLastScanResult = {
            type: 'invalid',
            code: '',
            message: 'फोटोमध्ये QR कोड स्पष्ट दिसला नाही. कृपया QR कोडच्या थोडे जवळून व स्पष्ट प्रकाशात पुन्हा फोटो काढा.'
          };
          renderAll();
              showToast('QR कोड वाचता आला नाही — जवळून स्पष्ट फोटो काढा', true);
        }
      } catch (err) {
        console.error('File QR scan error:', err);
        showToast('फोटो स्कॅन करताना अडचण आली — कृपया पुन्हा प्रयत्न करा', true);
      } finally {
        if (event && event.target) event.target.value = '';
      }
    }

    async function startLaniCamera() {
      // Mobile browsers block live camera stream on file:// or content:// URLs
      if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        laniLastScanResult = {
          type: 'invalid',
          code: '',
          message: 'ही फाईल थेट मोबाईल स्टोरेजवरून (Local File) उघडली असल्यामुळे ब्राउझर Live Video कॅमेरा ब्लॉक करतो. त्याऐवजी हिरवे बटण "मोबाईल कॅमेराने QR फोटो काढा" वापरा — ते लगेच काम करेल!'
        };
        renderAll();
          showToast('Local फाईलवर "कॅमेराने QR फोटो काढा" बटण वापरा!', true);
        return;
      }

      if (typeof Html5Qrcode !== 'function') {
        showToast('Live QR स्कॅनर लोड झाले नाही — "कॅमेराने QR फोटो काढा" बटण वापरा', true);
        return;
      }
      if (laniCameraActive) return;

      const readerId = getLaniReaderElementId();
      const readerEl = document.getElementById(readerId);
      if (!readerEl) return;

      try {
        laniScannerInstance = new Html5Qrcode(readerId);
        laniCameraActive = true;
        updateCameraButtonsUI();

        try {
          await laniScannerInstance.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 220, height: 220 } },
            (decodedText) => { processLaniPassScan(decodedText, true); },
            () => {}
          );
        } catch (envErr) {
          // Fallback to first available camera
          const cams = await Html5Qrcode.getCameras();
          if (!cams || cams.length === 0) throw envErr;
          const backCam = cams.find(c => /back|rear|environment/i.test(c.label)) || cams[cams.length - 1];
          await laniScannerInstance.start(
            backCam.id,
            { fps: 10, qrbox: { width: 220, height: 220 } },
            (decodedText) => { processLaniPassScan(decodedText, true); },
            () => {}
          );
        }
      } catch (err) {
        console.error('Camera start error:', err);
        laniCameraActive = false;
        laniScannerInstance = null;
        updateCameraButtonsUI();
        showToast('Live कॅमेरा सुरू झाला नाही — "कॅमेराने QR फोटो काढा" बटण वापरा', true);
      }
    }

    async function stopLaniCamera() {
      if (laniScannerInstance && laniCameraActive) {
        try {
          await laniScannerInstance.stop();
          await laniScannerInstance.clear();
        } catch (e) {}
      }
      laniScannerInstance = null;
      laniCameraActive = false;
      updateCameraButtonsUI();
    }

    function updateCameraButtonsUI() {
      ['btn-start-lani-cam', 'login-btn-start-lani-cam'].forEach(id => {
        const b = document.getElementById(id);
        if (b) b.classList.toggle('hidden', laniCameraActive);
      });
      ['btn-stop-lani-cam', 'login-btn-stop-lani-cam'].forEach(id => {
        const b = document.getElementById(id);
        if (b) b.classList.toggle('hidden', !laniCameraActive);
      });
    }

    function toggleLaniAutoWA(checked) {
      laniAutoWhatsApp = !!checked;
    }

    function setLaniFilter(mode) {
      laniFilterMode = mode;
      renderAll();
    }

    function setLaniSearch(val) {
      laniSearchQuery = val;
      renderAll();
      const inp = document.getElementById('lani-search-input');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    }

    let page5SubCardOpen = false;
    let page5ActiveSubTab = 'scanner';

    function openPage5SubCard(tabId) {
      stopLaniCamera();
      page5ActiveSubTab = tabId || 'scanner';
      page5SubCardOpen = true;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function closePage5SubCard() {
      stopLaniCamera();
      page5SubCardOpen = false;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderPage7LaniScannerModule() {
      if (isMemberRole()) {
        return `
          <div class="p-8 rounded-xl border border-amber-200 bg-amber-50 text-center space-y-3 max-w-lg mx-auto my-8">
            <h2 class="text-lg font-bold text-navy">लाणी QR स्कॅनर मॉड्यूल — मर्यादित प्रवेश</h2>
            <p class="text-xs sm:text-sm text-gray-700">
              हा विभाग फक्त <strong>कार्यकर्ता (Karyakarta)</strong>, <strong>खजिनदार (Khajindar)</strong> व <strong>अध्यक्ष (Adhyaksha / Admin)</strong> यांच्यासाठी आहे.
            </p>
          </div>
        `;
      }

      const roleLabel = isAdminRole()
        ? 'अध्यक्ष / Admin'
        : isKhajindarOrAdmin()
          ? 'खजिनदार (Khajindar)'
          : `कार्यकर्ता (${userSession.name || 'Karyakarta'})`;
      const laniStats = getLaniStats();

      const cards = [
        { id: 'scanner', label: 'QR स्कॅनर व तपासणी', sub: 'कॅमेरा / पास कोड स्कॅन', bg: 'bg-teal-100', icon: '📷' },
        { id: 'list', label: `पास वितरण यादी (${laniStats.total})`, sub: `मिळाली: ${laniStats.claimed} • बाकी: ${laniStats.pending}`, bg: 'bg-amber-100', icon: '🎟️' }
      ];

      if (!page5SubCardOpen) {
        return `
          <div class="space-y-5 ufx-animate-page">
            <div class="mod-page-header">
              <div class="flex items-center gap-3">
                <span class="mod-icon-badge">📷</span>
                <div>
                  <h2 class="text-lg sm:text-xl font-bold text-navy">५. हळदीकुंकू व लाणी पास QR स्कॅनर</h2>
                  <p class="text-xs text-gray-500 mt-0.5">वन-टाईम QR तपासणी मॉड्यूल • प्रवेश: <strong>${esc(roleLabel)}</strong></p>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="openPrintOptionsModal('laniPasses')" class="px-3.5 py-1.5 text-xs font-semibold text-navy bg-white border border-navy/30 rounded-full hover:bg-navy hover:text-white transition">🖨️ लाणी यादी प्रिंट</button>
                <span class="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  एकूण पास: ${laniStats.total}
                </span>
              </div>
            </div>
            <div class="smm-tile-grid">
              ${cards.map(c => `
                <button type="button" onclick="openPage5SubCard('${c.id}')" class="smm-tile-card">
                  <div class="smm-tile-circle ${c.bg} text-3xl">${c.icon}</div>
                  <div class="smm-tile-title">${esc(c.label)}</div>
                  <div class="text-[11px] text-gray-500 mt-1">${esc(c.sub)}</div>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      const activeCard = cards.find(c => c.id === page5ActiveSubTab) || cards[0];
      return `
        <div class="space-y-4 ufx-animate-page">
          <div class="smm-view-topbar">
            <button type="button" onclick="closePage5SubCard()"
              class="px-4 py-2 text-xs sm:text-sm font-bold text-white bg-navy hover:bg-navy-light rounded-xl shadow-xs transition">
              ← लाणी विभाग (Back)
            </button>
            <span class="text-xs sm:text-sm font-bold text-navy truncate">${esc(activeCard.label)}</span>
          </div>
          ${renderSubTabLaniScanner(activeCard.id)}
        </div>
      `;
    }

    function renderSubTabLaniScanner(viewMode = 'all') {
      const stats = getLaniStats();

      // Build flat list of all Paid passes
      const allPasses = [];
      state.registrations.vargani.forEach(r => {
        if (r.status === 'Paid') {
          const parts = getVarganiParts(r);
          for (let i = 1; i <= parts.totalPasses; i++) {
            const passCode = getPassCode(r, i);
            const claimInfo = getPassClaimInfo(r, i);
            allPasses.push({
              record: r,
              passIndex: i,
              totalPasses: parts.totalPasses,
              passCode,
              isComp: i === 1,
              claimed: !!claimInfo,
              claimedAt: claimInfo ? claimInfo.claimedAt : ''
            });
          }
        }
      });

      const q = laniSearchQuery.trim().toLowerCase();
      const filteredPasses = allPasses.filter(p => {
        if (laniFilterMode === 'CLAIMED' && !p.claimed) return false;
        if (laniFilterMode === 'PENDING' && p.claimed) return false;
        if (q) {
          const hay = `${p.record.name} ${p.record.mobile || ''} ${p.passCode} ${p.record.receiptNo || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      // Render last scan alert card
      let resultHtml = '';
      if (laniLastScanResult) {
        const res = laniLastScanResult;
        if (res.type === 'success') {
          resultHtml = `
            <div class="p-4 rounded-md border-2 border-emerald-500 bg-emerald-50 space-y-2.5">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2.5">
                  <span class="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-lg font-bold shrink-0">✔</span>
                  <div>
                    <div class="text-sm font-bold text-emerald-900">लाणी यशस्वीरित्या दिली गेली! (Green Tick Marked)</div>
                    <div class="text-xs text-emerald-800 mt-0.5">${esc(res.message)}</div>
                    <div class="text-[11px] text-emerald-700 mt-0.5">वेळ: ${esc(res.claimedAt)} • पास: <span class="font-mono font-bold">${esc(res.code)}</span> (${res.passIndex}/${res.totalPasses})</div>
                  </div>
                </div>
                <button type="button" onclick="laniLastScanResult=null; renderAll();" class="text-xs text-emerald-700 hover:underline">✕</button>
              </div>
              <div class="flex flex-wrap gap-2 pt-1">
                <button type="button" onclick="sendWhatsAppLaniReceived('${res.recordId}', ${res.passIndex})" class="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded hover:bg-emerald-700">
                  लाणी मिळाली — WhatsApp पाठवा
                </button>
                <button type="button" onclick="openHaldiPassModal('${res.recordId}')" class="px-3 py-1.5 text-xs font-semibold text-navy bg-white border border-navy/30 rounded hover:bg-navy-subtle">
                  ✔ Green Tick पास पहा
                </button>
              </div>
            </div>
          `;
        } else if (res.type === 'duplicate') {
          resultHtml = `
            <div class="p-4 rounded-md border-2 border-red-600 bg-red-50 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2.5">
                  <span class="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center text-lg font-bold shrink-0">✕</span>
                  <div>
                    <div class="text-sm font-bold text-red-900">थांबा! हा QR पास आधीच स्कॅन झाला आहे (Duplicate Blocked)</div>
                    <div class="text-xs text-red-800 mt-0.5">${esc(res.message)}</div>
                    <div class="text-[11px] text-red-700 font-semibold mt-0.5">मागील वितरण वेळ: ${esc(res.claimedAt)} • पुन्हा लाणी देऊ नका!</div>
                  </div>
                </div>
                <button type="button" onclick="laniLastScanResult=null; renderAll();" class="text-xs text-red-700 hover:underline">✕</button>
              </div>
            </div>
          `;
        } else {
          resultHtml = `
            <div class="p-3.5 rounded-md border border-red-300 bg-red-50 flex items-center justify-between gap-2">
              <div class="text-xs font-semibold text-red-800">⚠ ${esc(res.message)}</div>
              <button type="button" onclick="laniLastScanResult=null; renderAll();" class="text-xs text-red-700 hover:underline">✕</button>
            </div>
          `;
        }
      }

      return `
        <div class="space-y-5">
          <!-- Stats Strip -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="p-3.5 rounded border border-navy/20 bg-navy-subtle">
              <div class="text-xs text-navy">एकूण जारी हळदीकुंकू पास (Paid)</div>
              <div class="text-xl font-bold text-navy mt-0.5">${stats.total} पास</div>
            </div>
            <div class="p-3.5 rounded border border-emerald-200 bg-emerald-50">
              <div class="text-xs text-emerald-800">✔ लाणी मिळाली (Distributed)</div>
              <div class="text-xl font-bold text-emerald-900 mt-0.5">${stats.claimed} पास</div>
            </div>
            <div class="p-3.5 rounded border border-amber-200 bg-amber-50">
              <div class="text-xs text-amber-800">लाणी बाकी (Pending)</div>
              <div class="text-xl font-bold text-amber-900 mt-0.5">${stats.pending} पास</div>
            </div>
          </div>

          ${resultHtml}

          ${viewMode !== 'list' ? `
          <!-- Scanner Workspace -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <!-- Camera QR Scanner (Mobile Photo Capture + Live Camera) -->
            <div class="p-4 rounded border border-gray-200 bg-gray-50 space-y-3">
              <div>
                <h3 class="text-sm font-bold text-navy">मोबाईल कॅमेरा QR कोड स्कॅनर</h3>
                <p class="text-[11px] text-gray-600 mt-0.5">मोबाईलवर खालील हिरवे बटण दाबून पासवरील QR कोडचा फोटो काढा — एकदा स्कॅन झाल्यावर पास लॉक होतो.</p>
              </div>

              <!-- 100% Reliable Mobile Native Camera Capture (Works on Local HTML Files) -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label class="flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-white bg-emerald-600 rounded hover:bg-emerald-700 cursor-pointer transition text-center shadow-sm">
                  <span>📷 मोबाईल कॅमेराने QR फोटो काढा</span>
                  <input type="file" accept="image/*" capture="environment" class="hidden" onchange="scanLaniQRFromFile(event)" />
                </label>
                <label class="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-navy bg-white border border-navy/30 rounded hover:bg-navy-subtle cursor-pointer transition text-center">
                  <span>🖼 गॅलरीतून QR इमेज निवडा</span>
                  <input type="file" accept="image/*" class="hidden" onchange="scanLaniQRFromFile(event)" />
                </label>
              </div>

              <!-- Optional Live Video Camera (Works on HTTPS / Laptop) -->
              <div class="pt-2 border-t border-gray-200">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <span class="text-[11px] font-medium text-gray-600">Live व्हिडिओ कॅमेरा (फक्त HTTPS / लॅपटॉपसाठी):</span>
                  <button id="btn-start-lani-cam" type="button" onclick="startLaniCamera()" class="px-3 py-1.5 text-[11px] font-semibold text-white bg-navy rounded hover:bg-navy-light">
                    Live कॅमेरा सुरू करा
                  </button>
                  <button id="btn-stop-lani-cam" type="button" onclick="stopLaniCamera()" class="hidden px-3 py-1.5 text-[11px] font-semibold text-white bg-red-600 rounded hover:bg-red-700">
                    कॅमेरा बंद करा
                  </button>
                </div>
                <div id="lani-qr-reader" class="w-full min-h-[110px] bg-white border border-dashed border-gray-300 rounded flex items-center justify-center text-[11px] text-gray-400 overflow-hidden px-3 text-center">
                  मोबाईलवर वरील "📷 मोबाईल कॅमेराने QR फोटो काढा" बटण वापरा
                </div>
              </div>
            </div>

            <!-- Manual Pass Code / USB Scanner Input -->
            <div class="p-4 rounded border border-gray-200 bg-gray-50 flex flex-col justify-between space-y-3">
              <div class="space-y-3">
                <div>
                  <h3 class="text-sm font-bold text-navy">जलद पास क्रमांक एन्ट्री (४ अंक किंवा पूर्ण क्र.)</h3>
                  <p class="text-[11px] text-gray-500">फक्त शेवटचे ४ अंक (उदा. <span class="font-mono font-bold text-navy">0001</span>) किंवा पूर्ण पास क्र. (<span class="font-mono">HK-SMM-2027-0001</span>) टाका — दोन्ही चालतील.</p>
                </div>
                <div class="flex gap-2">
                  <input id="lani-manual-code" type="text" placeholder="उदा. 0001 किंवा HK-SMM-2027-0001"
                    onkeydown="if(event.key==='Enter') submitManualLaniCode()"
                    class="flex-1 px-3 py-2 text-xs font-mono bg-white border border-gray-300 rounded focus:outline-none focus:border-navy" />
                  <button type="button" onclick="submitManualLaniCode()" class="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded hover:bg-emerald-700">
                    ✔ तपासा व लाणी द्या
                  </button>
                </div>
              </div>

              <div class="p-3 rounded bg-white border border-gray-200">
                <label class="flex items-center gap-2 text-xs text-gray-800 cursor-pointer">
                  <input type="checkbox" ${laniAutoWhatsApp ? 'checked' : ''} onchange="toggleLaniAutoWA(this.checked)" class="rounded border-gray-300 text-navy" />
                  <span>स्कॅन यशस्वी झाल्यावर <strong>'लाणी मिळाली' WhatsApp मेसेज</strong> आपोआप उघडा</span>
                </label>
                <p class="text-[11px] text-gray-500 mt-1.5">
                  टीप: एकाच पासवर दुसऱ्यांदा स्कॅन करण्याचा प्रयत्न केल्यास लाल चेतावणी (Duplicate Alert) येईल आणि पुन्हा लाणी नोंदवली जाणार नाही.
                </p>
              </div>
            </div>
          </div>

          ` : ''}
          ${viewMode !== 'scanner' ? `
          <!-- Passes Tracking List -->
          <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap gap-1.5">
                <button type="button" onclick="setLaniFilter('ALL')" class="px-3 py-1.5 text-xs rounded border ${laniFilterMode === 'ALL' ? 'bg-navy text-white border-navy font-semibold' : 'bg-white text-gray-700 border-gray-300'}">सर्व (${allPasses.length})</button>
                <button type="button" onclick="setLaniFilter('PENDING')" class="px-3 py-1.5 text-xs rounded border ${laniFilterMode === 'PENDING' ? 'bg-amber-600 text-white border-amber-600 font-semibold' : 'bg-white text-gray-700 border-gray-300'}">लाणी बाकी (${stats.pending})</button>
                <button type="button" onclick="setLaniFilter('CLAIMED')" class="px-3 py-1.5 text-xs rounded border ${laniFilterMode === 'CLAIMED' ? 'bg-emerald-600 text-white border-emerald-600 font-semibold' : 'bg-white text-gray-700 border-gray-300'}">✔ लाणी मिळाली (${stats.claimed})</button>
              </div>
              <input id="lani-search-input" type="text" value="${esc(laniSearchQuery)}" oninput="setLaniSearch(this.value)" placeholder="नाव, मोबाईल किंवा पास क्र. शोधा..." class="px-3 py-1.5 text-xs bg-white border border-gray-300 rounded w-full sm:w-64" />
            </div>

            <div class="table-scroll-hint text-[11px] text-gray-400 text-right mb-1">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
          <div class="overflow-x-auto border border-gray-200 rounded">
              <table class="w-full text-left border-collapse text-xs sm:text-sm">
                <thead class="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700">
                  <tr>
                    <th class="py-2.5 px-3">पास क्र. (QR Code)</th>
                    <th class="py-2.5 px-3">सदस्याचे नाव</th>
                    <th class="py-2.5 px-3">प्रकार</th>
                    <th class="py-2.5 px-3">लाणी स्थिती</th>
                    <th class="py-2.5 px-3">वेळ</th>
                    <th class="py-2.5 px-3 text-right">कृती</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredPasses.length === 0
                    ? `<tr><td colspan="6" class="py-6 text-center text-xs text-gray-500">कोणतेही पेड (Paid) हळदीकुंकू पास उपलब्ध नाहीत.</td></tr>`
                    : filteredPasses.map(p => `
                      <tr class="border-b border-gray-100 ${p.claimed ? 'bg-emerald-50/30' : ''}">
                        <td class="py-2.5 px-3 font-mono text-xs font-bold text-navy">${esc(p.passCode)}</td>
                        <td class="py-2.5 px-3">
                          <div class="font-medium">${esc(p.record.name)}</div>
                          ${p.record.mobile ? `<div class="text-[11px] text-gray-500">${esc(p.record.mobile)}</div>` : ''}
                        </td>
                        <td class="py-2.5 px-3 text-xs">${p.isComp ? 'वर्गणीत समाविष्ट' : 'अतिरिक्त (₹५०)'} (${p.passIndex}/${p.totalPasses})</td>
                        <td class="py-2.5 px-3">
                          ${p.claimed
                            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 text-white text-xs font-bold">✔ लाणी मिळाली</span>`
                            : `<span class="inline-flex items-center px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">बाकी</span>`
                          }
                        </td>
                        <td class="py-2.5 px-3 text-xs text-gray-600">${esc(p.claimedAt || '-')}</td>
                        <td class="py-2.5 px-3 text-right whitespace-nowrap space-x-1">
                          ${!p.claimed
                            ? `<button type="button" onclick="processLaniPassScan('${esc(p.passCode)}', false)" class="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 rounded hover:bg-emerald-700">✔ लाणी द्या</button>`
                            : `<button type="button" onclick="sendWhatsAppLaniReceived('${p.record.id}', ${p.passIndex})" class="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 rounded hover:bg-emerald-700">लाणी WA</button>
                               ${isKhajindarOrAdmin() ? `<button type="button" onclick="adminResetLaniConfirm('${p.record.id}', ${p.passIndex}, false)" class="px-2 py-1 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded hover:bg-amber-100" title="अध्यक्ष एडिट: लाणी बाकी करा">✎ बाकी करा</button>` : ''}`
                          }
                          <button type="button" onclick="openHaldiPassModal('${p.record.id}')" class="px-2 py-1 text-xs font-medium text-navy bg-navy-subtle border border-navy/20 rounded hover:bg-navy hover:text-white">पास पहा</button>
                        </td>
                      </tr>
                    `).join('')
                  }
                </tbody>
              </table>
            </div>
          </div>
          ` : ''}
        </div>
      `;
    }



    // ==================== REMOTE / ONLINE VARGANI COLLECTION ====================
    const DEFAULT_MANDAL_UPI_ID = 'mandal@upi'; // <-- इथे मंडळाचा खरा UPI ID टाका
    const DEFAULT_MANDAL_UPI_NAME = 'Sindhudurg Mitra Mandal Trust';

    function getMandalUpiId() {
      const td = (typeof state !== 'undefined' && state && state.trustDetails) ? state.trustDetails : {};
      return String(td.upiId || DEFAULT_MANDAL_UPI_ID).trim();
    }

    function sendVarganiUpiLinkWhatsApp(varganiId) {
      const v = (state.registrations.vargani || []).find(x => x.id === varganiId);
      if (!v) return;

      const mob10 = normMobile10(v.mobile);
      if (!mob10 || mob10.length !== 10) {
        showToast('या सदस्याचा वैध १० अंकी मोबाईल नंबर नाही!', true);
        return;
      }

      const parts = getVarganiParts(v);
      const amount = parts.totalAmt || 500;
      const upiId = getMandalUpiId();
      const note = encodeURIComponent(`Vargani ${v.receiptNo || ''} - ${v.name || ''}`);
      const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(DEFAULT_MANDAL_UPI_NAME)}&am=${amount}&cu=INR&tn=${note}`;

      const msg =
        `🙏 नमस्कार ${v.name || 'सदस्य'},\n` +
        `*सिंधुदुर्ग मित्र मंडळ ट्रस्ट (अहमदाबाद)* ची वार्षिक वर्गणी ऑनलाइन भरण्यासाठी खालील तपशील वापरा:\n\n` +
        `🧾 *पावती क्र.:* ${v.receiptNo || '-'}\n` +
        `💰 *एकूण रक्कम:* ₹${amount}\n` +
        `📱 *UPI ID:* ${upiId}\n\n` +
        `👇 *डायरेक्ट पेमेंट लिंक (GPay / PhonePe / Paytm):*\n${upiLink}\n\n` +
        `पेमेंट झाल्यावर कृपया *स्क्रीनशॉट किंवा १२ अंकी UTR नंबर* येथे पाठवा, जेणेकरून तुम्हाला डिजिटल पावती व हळदीकुंकू पास पाठवता येईल.`;

      v.visitStatus = v.visitStatus || 'Online Link Sent';
      v.updatedAt = Date.now();
      saveState();
      renderAll();

      openMemberWhatsAppMessage(mob10, msg);
      showToast(`💬 ${v.name} यांना UPI पेमेंट लिंक WhatsApp वर उघडली आहे.`);
    }

    function openMarkOnlinePaidModal(varganiId) {
      const v = (state.registrations.vargani || []).find(x => x.id === varganiId);
      if (!v) return;
      const parts = getVarganiParts(v);

      const bodyHtml = `
        <div class="space-y-3 text-xs">
          <div class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
            <div class="font-bold text-navy">${esc(v.name)} (${esc(v.receiptNo || '-')})</div>
            <div class="text-emerald-800 font-semibold mt-0.5">रक्कम: ${formatINR(parts.totalAmt)} • पास: ${parts.totalPasses}</div>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">१२ अंकी UTR / Transaction ID *</label>
            <input id="online-utr-input" type="text" maxlength="25" value="${esc(v.utrNo || '')}"
              placeholder="उदा. 402198765432"
              class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg font-mono" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">शेरा (Optional)</label>
            <input id="online-remark-input" type="text" value="${esc(v.onlineRemark || '')}"
              placeholder="उदा. GPay स्क्रीनशॉट तपासला"
              class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
          </div>
          <label class="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
            <input id="online-send-wa-chk" type="checkbox" checked class="rounded border-gray-300" />
            <span>सेव्ह झाल्यावर लगेच डिजिटल पावती WhatsApp वर पाठवा</span>
          </label>
        </div>
      `;

      showEditModal('✔ Mark Paid (Online / UPI)', bodyHtml, () => {
        const utr = requireInput('online-utr-input', 'UTR / Transaction ID');
        if (!utr) return;
        const remark = (document.getElementById('online-remark-input')?.value || '').trim();
        const sendWa = !!document.getElementById('online-send-wa-chk')?.checked;

        v.status = 'Paid';
        v.mode = 'UPI';
        v.utrNo = utr;
        v.onlineRemark = remark;
        v.visitStatus = 'Completed';
        v.verifiedBy = userSession.name || userSession.role || 'कार्यकर्ता';
        v.paidAt = new Date().toLocaleDateString('mr-IN');
        v.updatedAt = Date.now();

        saveState();
        closeEditModal();
        renderAll();
        showToast(`✔ ${v.name} यांची वर्गणी Online (UPI) जमा झाली!`);

        if (sendWa && normMobile10(v.mobile).length === 10) {
          const receiptMsg =
            `✅ *डिजिटल वर्गणी पावती — सिंधुदुर्ग मित्र मंडळ ट्रस्ट*\n\n` +
            `🙏 नमस्कार ${v.name},\n` +
            `तुमची ऑनलाइन वर्गणी प्राप्त झाली आहे.\n\n` +
            `🧾 *पावती क्र.:* ${v.receiptNo || '-'}\n` +
            `💰 *रक्कम:* ₹${parts.totalAmt} (UPI)\n` +
            `🔢 *UTR / Ref No.:* ${utr}\n` +
            `🎟️ *हळदीकुंकू पास:* ${parts.totalPasses}\n` +
            `📅 *दिनांक:* ${v.paidAt}\n\n` +
            `धन्यवाद! 🙏`;
          openMemberWhatsAppMessage(v.mobile, receiptMsg);
        }
      });
    }

    function openReassignVarganiModal(varganiId) {
      const v = (state.registrations.vargani || []).find(x => x.id === varganiId);
      if (!v) return;

      const kList = (state.karyakartas || []).filter(k => k && k.name);
      const kOptions = kList.map(k => {
        const sel = String(v.receiverName || '').trim() === String(k.name).trim() ? 'selected' : '';
        return `<option value="${esc(k.name)}" ${sel}>${esc(k.name)}${k.area ? ' (' + esc(k.area) + ')' : ''}</option>`;
      }).join('');

      const bodyHtml = `
        <div class="space-y-3 text-xs">
          <div class="p-2.5 rounded-lg bg-amber-50 border border-amber-200">
            <div class="font-bold text-navy">${esc(v.name)}</div>
            <div class="text-[11px] text-gray-600">सध्याचे कार्यकर्ता: <strong>${esc(v.receiverName || 'नेमलेले नाही')}</strong></div>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">फॉलो-अप स्टेटस (Tag)</label>
            <select id="ra-visit-status" class="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg">
              <option value="Visit Pending" ${v.visitStatus === 'Visit Pending' ? 'selected' : ''}>⏳ Visit Pending (भेट बाकी)</option>
              <option value="Online Link Sent" ${v.visitStatus === 'Online Link Sent' ? 'selected' : ''}>📲 Online Link Sent</option>
              <option value="Not Available" ${v.visitStatus === 'Not Available' ? 'selected' : ''}>🏠 घरी नव्हते (Follow-up)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">दुसऱ्या कार्यकर्त्याला Assign करा (Re-assign)</label>
            <select id="ra-karyakarta" class="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg">
              <option value="">-- कार्यकर्ता निवडा --</option>
              ${kOptions}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">नोंद / कारण (Note)</label>
            <input id="ra-note" type="text" value="${esc(v.followUpNote || '')}"
              placeholder="उदा. मी जाऊ शकलो नाही, कृपया रविवारी भेट द्या"
              class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
          </div>
        </div>
      `;

      showEditModal('🔄 Visit Pending / Re-assign करा', bodyHtml, () => {
        const newStatus = document.getElementById('ra-visit-status')?.value || 'Visit Pending';
        const newKrk = (document.getElementById('ra-karyakarta')?.value || '').trim();
        const note = (document.getElementById('ra-note')?.value || '').trim();

        v.visitStatus = newStatus;
        if (newKrk) v.receiverName = newKrk;
        v.followUpNote = note;
        v.updatedAt = Date.now();

        saveState();
        closeEditModal();
        renderAll();
        showToast(`✔ स्टेटस '${newStatus}' अपडेट झाले${newKrk ? ' • ' + newKrk + ' यांना Assign केले' : ''}`);
      });
    }
