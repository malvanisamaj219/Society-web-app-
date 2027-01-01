// Module: js/11-trust-audit-sammelans.js | Trust Audit & Multi-Sammelan Engine (v7), Audit Reports & CSV Export (Lines 14726-15760)
    // =========================================================================
    // ==================== TRUST AUDIT & MULTI-SAMMELAN ENGINE (v7) ===========
    // =========================================================================
    let selectedAuditSammelanId = null;

    function toMarathiDigits(val) {
      const map = { '0':'०','1':'१','2':'२','3':'३','4':'४','5':'५','6':'६','7':'७','8':'८','9':'९' };
      return String(val ?? '').replace(/[0-9]/g, d => map[d] || d);
    }

    function createDefaultExpenseList() {
      return [
        { id: uid('E'), category: 'पालडी हॉल भाडे', vendor: 'नरोत्तम झवेरी हॉल', voucherNo: '', paymentMode: 'Bank Transfer', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'केटरिंग / भोजन', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'साउंड सिस्टम', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'पावतीबुक व दर्शिका छपाई', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'स्वीट देणगीदार बॅनर', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'फुलहार', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'पिण्याचे पाणी', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'हळदीकुंकू साहित्य', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'लाणी', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'इनाम व विद्यार्थी बक्षिसे', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' },
        { id: uid('E'), category: 'इतर खर्च', vendor: '', voucherNo: '', paymentMode: 'Cash', estimated: 0, actual: 0, advance: 0, status: 'बाकी' }
      ];
    }

    function createSammelanObject(opts = {}) {
      const year = Number(opts.year) || 2027;
      const editionNo = Number(opts.editionNo) || 20;
      const defTitle = `${toMarathiDigits(editionNo)} वे वार्षिक स्नेहसंमेलन ${toMarathiDigits(year)}`;
      return {
        id: opts.id || `SMM_${year}_${Date.now()}`,
        editionNo,
        year,
        title: opts.title || defTitle,
        eventDate: opts.eventDate || (year === 2027 ? 'रविवार, २४ जानेवारी २०२७' : `जानेवारी ${toMarathiDigits(year)}`),
        eventDateISO: opts.eventDateISO || `${year}-01-24T09:00:00+05:30`,
        venue: opts.venue || 'नरोत्तम झवेरी हॉल, पालडी, अहमदाबाद',
        varganiPrefix: opts.varganiPrefix || `SMM-${year}-`,
        donationPrefix: opts.donationPrefix || `DON-${year}-`,
        passPrefix: opts.passPrefix || `HK-SMM-${year}-`,
        status: opts.status || 'active',
        closedAt: opts.closedAt || '',
        closedBy: opts.closedBy || '',
        finalAuditSnapshot: opts.finalAuditSnapshot || null,
        registrations: opts.registrations || {
          vargani: [], donations: [], students: [], cultural: [], sweetDonors: [], seniorCitizens: []
        },
        karyakartaDeposits: Array.isArray(opts.karyakartaDeposits) ? opts.karyakartaDeposits : [],
        budget: opts.budget || {
          previousYearBalance: Number(opts.openingBalance) || 0,
          otherDonations: 0,
          expenses: createDefaultExpenseList()
        },
        tasks: Array.isArray(opts.tasks) ? opts.tasks : [],
        runSheet: Array.isArray(opts.runSheet) ? opts.runSheet : [],
        postEventReview: opts.postEventReview || { wentWell: '', mistakes: '', improvements: '' },
        updatedAt: Date.now()
      };
    }

    function ensureMultiSammelanState(targetState) {
      if (!targetState || typeof targetState !== 'object') return;
      if (!Array.isArray(targetState.auditLogs)) targetState.auditLogs = [];
      if (!targetState.trustDetails) targetState.trustDetails = getDefaultState().trustDetails;

      if (!Array.isArray(targetState.sammelans) || targetState.sammelans.length === 0) {
        const sam2027 = createSammelanObject({
          id: 'SMM_2027',
          editionNo: 20,
          year: 2027,
          title: '२० वे वार्षिक स्नेहसंमेलन २०२७',
          eventDate: 'रविवार, २४ जानेवारी २०२७',
          venue: 'नरोत्तम झवेरी हॉल, पालडी, अहमदाबाद',
          varganiPrefix: 'SMM-2027-',
          donationPrefix: 'DON-2027-',
          passPrefix: 'HK-SMM-2027-',
          status: 'active',
          registrations: targetState.registrations || getDefaultState().registrations,
          karyakartaDeposits: targetState.karyakartaDeposits || [],
          budget: targetState.budget || getDefaultState().budget,
          tasks: targetState.tasks || getDefaultState().tasks,
          runSheet: targetState.runSheet || getDefaultState().runSheet,
          postEventReview: targetState.postEventReview || getDefaultState().postEventReview
        });
        targetState.sammelans = [sam2027];
        targetState.activeSammelanId = sam2027.id;
      }

      if (!targetState.activeSammelanId || !targetState.sammelans.some(s => s.id === targetState.activeSammelanId)) {
        targetState.activeSammelanId = targetState.sammelans[0].id;
      }

      const active = targetState.sammelans.find(s => s.id === targetState.activeSammelanId) || targetState.sammelans[0];
      if (!active.registrations) active.registrations = { vargani: [], donations: [], students: [], cultural: [], sweetDonors: [], seniorCitizens: [] };
      if (!active.budget) active.budget = { previousYearBalance: 0, otherDonations: 0, expenses: createDefaultExpenseList() };
      if (!Array.isArray(active.karyakartaDeposits)) active.karyakartaDeposits = [];
      if (!Array.isArray(active.tasks)) active.tasks = [];
      if (!Array.isArray(active.runSheet)) active.runSheet = [];
      if (!active.postEventReview) active.postEventReview = { wentWell: '', mistakes: '', improvements: '' };

      targetState.registrations = active.registrations;
      targetState.budget = active.budget;
      targetState.karyakartaDeposits = active.karyakartaDeposits;
      targetState.tasks = active.tasks;
      targetState.runSheet = active.runSheet;
      targetState.postEventReview = active.postEventReview;
    }

    function getActiveSammelan() {
      ensureMultiSammelanState(state);
      return state.sammelans.find(s => s.id === state.activeSammelanId) || state.sammelans[0];
    }

    function isActiveSammelanLocked() {
      const sam = getActiveSammelan();
      return sam && sam.status === 'completed';
    }

    function syncActiveSammelanBrandingUI() {
      const sam = getActiveSammelan();
      const subtitle = `${sam.title} • अहमदाबाद`;
      const spEl = document.getElementById('splash-sammelan-subtitle');
      if (spEl) spEl.textContent = subtitle;
      const lgEl = document.getElementById('login-sammelan-subtitle');
      if (lgEl) lgEl.textContent = subtitle;
      const hdrBtn = document.getElementById('header-active-sammelan-btn');
      if (hdrBtn) {
        const lockIcon = sam.status === 'completed' ? '🔒 ' : '📅 ';
        hdrBtn.textContent = `${lockIcon}${sam.title}`;
        hdrBtn.className = sam.status === 'completed'
          ? 'px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-300 rounded hover:bg-emerald-100 transition max-w-[65vw] truncate'
          : 'px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-amber-950 bg-amber-50 border border-amber-300 rounded hover:bg-amber-100 transition max-w-[65vw] truncate';
      }
      document.title = `${(state.trustDetails && state.trustDetails.trustNameEnglish) || 'Sindhudurg Mitra Mandal Trust'} — ${sam.title}`;
    }

    function switchActiveSammelan(sammelanId) {
      ensureMultiSammelanState(state);
      const target = state.sammelans.find(s => s.id === sammelanId);
      if (!target) return;
      state.activeSammelanId = target.id;
      ensureMultiSammelanState(state);
      syncActiveSammelanBrandingUI();
      saveState();
      renderAll();
      showToast(`✔ सक्रिय संमेलन बदलले: ${target.title}`);
    }

    function appendAuditLog(actionType, moduleName, summary) {
      if (!Array.isArray(state.auditLogs)) state.auditLogs = [];
      const sam = getActiveSammelan();
      state.auditLogs.unshift({
        id: uid('AUD'),
        sammelanId: sam.id,
        sammelanTitle: sam.title,
        timestamp: new Date().toLocaleString('mr-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        ts: Date.now(),
        actorName: (typeof userSession !== 'undefined' && userSession.name) ? userSession.name : ((typeof userSession !== 'undefined' && userSession.role) || 'System'),
        actorRole: (typeof userSession !== 'undefined' && userSession.role) || 'system',
        actionType,
        moduleName,
        summary
      });
      if (state.auditLogs.length > 1000) state.auditLogs = state.auditLogs.slice(0, 1000);
    }

    function refreshOpenReceiptAndPassModals(recordId) {
      if (!recordId) return;
      const recModal = document.getElementById('receipt-modal');
      if (recModal && !recModal.classList.contains('hidden')) {
        if ((state.registrations.vargani || []).some(x => x.id === recordId)) {
          openReceiptModal(recordId);
        } else if ((state.registrations.donations || []).some(x => x.id === recordId)) {
          openDonationReceiptModal(recordId);
        }
      }
      const passModal = document.getElementById('haldi-pass-modal');
      if (passModal && !passModal.classList.contains('hidden')) {
        if ((state.registrations.vargani || []).some(x => x.id === recordId)) {
          openHaldiPassModal(recordId);
        }
      }
    }

    // ==================== EXPENSE & BUDGET HANDLERS ====================
    function updatePreviousYearBalance(val) {
      if (isActiveSammelanLocked()) {
        showToast('हे संमेलन ऑडिटसाठी लॉक आहे. बदल करण्यासाठी आधी अनलॉक करा.', true);
        renderAll();
        return;
      }
      state.budget.previousYearBalance = Number(val) || 0;
      appendAuditLog('UPDATE', 'Budget', `मागील वर्षीची शिल्लक (Opening Balance) अपडेट: ${formatINR(state.budget.previousYearBalance)}`);
      saveState();
      renderAll();
    }

    function updateOtherDonations(val) {
      if (isActiveSammelanLocked()) {
        showToast('हे संमेलन ऑडिटसाठी लॉक आहे. बदल करण्यासाठी आधी अनलॉक करा.', true);
        renderAll();
        return;
      }
      state.budget.otherDonations = Math.max(0, Number(val) || 0);
      appendAuditLog('UPDATE', 'Budget', `इतर प्रायोजकत्व / जमा अपडेट: ${formatINR(state.budget.otherDonations)}`);
      saveState();
      renderAll();
    }

    function updateExpense(id, field, value, shouldRender = true) {
      if (isActiveSammelanLocked()) {
        showToast('हे संमेलन ऑडिटसाठी लॉक आहे. बदल करण्यासाठी आधी अनलॉक करा.', true);
        if (shouldRender) renderAll();
        return;
      }
      const ex = (state.budget.expenses || []).find(x => x.id === id);
      if (!ex) return;
      ex[field] = value;
      ex.updatedAt = Date.now();
      if (shouldRender) {
        appendAuditLog('UPDATE', 'Expense', `खर्च अपडेट (${ex.category}): ${field} = ${value}`);
      }
      saveState();
      if (shouldRender) renderAll();
    }

    function addExpense() {
      if (isActiveSammelanLocked()) {
        showToast('हे संमेलन ऑडिटसाठी लॉक आहे. बदल करण्यासाठी आधी अनलॉक करा.', true);
        return;
      }
      const cat = requireInput('ex-cat', 'खर्चाचा विषय');
      if (!cat) return;
      const vendor = (document.getElementById('ex-ven')?.value || '').trim();
      const estimated = Math.max(0, Number(document.getElementById('ex-est')?.value) || 0);
      const actual = Math.max(0, Number(document.getElementById('ex-act')?.value) || 0);
      const newEx = {
        id: uid('E'),
        category: cat,
        vendor,
        voucherNo: '',
        paymentMode: 'Cash',
        estimated,
        actual,
        advance: 0,
        status: actual > 0 ? 'पूर्ण भरले' : 'बाकी',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      if (!Array.isArray(state.budget.expenses)) state.budget.expenses = [];
      state.budget.expenses.push(newEx);
      appendAuditLog('CREATE', 'Expense', `नवीन खर्च जोडला: ${cat} — प्रत्यक्ष ${formatINR(actual)}`);
      saveState();
      renderAll();
      showToast('✔ नवीन खर्च नोंदवला गेला');
    }

    function deleteExpense(id) {
      if (isActiveSammelanLocked()) {
        showToast('हे संमेलन ऑडिटसाठी लॉक आहे.', true);
        return;
      }
      const ex = (state.budget.expenses || []).find(x => x.id === id);
      openConfirmModal('खर्च नोंद काढायची का?', `"${ex ? ex.category : ''}" ही खर्च नोंद कायमची हटवायची का?`, () => {
        markDeleted(id);
        state.budget.expenses = (state.budget.expenses || []).filter(x => x.id !== id);
        appendAuditLog('DELETE', 'Expense', `खर्च नोंद हटवली: ${ex ? ex.category : id}`);
        saveState();
        renderAll();
        showToast('खर्च नोंद हटवली गेली');
      });
    }

    // ==================== SAMMELAN METRICS FOR ANY SAMMELAN ====================
    function computeSammelanMetrics(sam) {
      const reg = (sam && sam.registrations) || {};
      const bud = (sam && sam.budget) || {};
      const vList = Array.isArray(reg.vargani) ? reg.vargani : [];
      const dList = Array.isArray(reg.donations) ? reg.donations : [];
      const eList = Array.isArray(bud.expenses) ? bud.expenses : [];

      const varganiPaid = vList.filter(v => v.status === 'Paid').reduce((s, v) => s + getVarganiParts(v).totalAmt, 0);
      const varganiPending = vList.filter(v => v.status !== 'Paid').reduce((s, v) => s + getVarganiParts(v).totalAmt, 0);
      const donationsPaid = dList.filter(d => d.status === 'Paid').reduce((s, d) => s + (Number(d.amount) || 0), 0);
      const donationsPending = dList.filter(d => d.status !== 'Paid').reduce((s, d) => s + (Number(d.amount) || 0), 0);
      const previousYearBalance = Number(bud.previousYearBalance) || 0;
      const otherDonations = Number(bud.otherDonations) || 0;
      const currentYearIncome = varganiPaid + donationsPaid + otherDonations;
      const totalIncome = previousYearBalance + currentYearIncome;
      const totalEstimated = eList.reduce((s, e) => s + (Number(e.estimated) || 0), 0);
      const totalActual = eList.reduce((s, e) => s + (Number(e.actual) || 0), 0);
      const totalAdvance = eList.reduce((s, e) => s + (Number(e.advance) || 0), 0);
      const netBalance = totalIncome - totalActual;
      const totalHeadcount = vList.reduce((s, v) => s + (Number(v.familyCount) || 0), 0);

      let upiTotal = 0, cashTotal = 0, bankTotal = 0;
      vList.filter(v => v.status === 'Paid').forEach(v => {
        const a = getVarganiParts(v).totalAmt;
        const m = String(v.mode || 'Cash').toLowerCase();
        if (m === 'upi') upiTotal += a;
        else if (m === 'cash') cashTotal += a;
        else bankTotal += a;
      });
      dList.filter(d => d.status === 'Paid').forEach(d => {
        const a = Number(d.amount) || 0;
        const m = String(d.mode || 'Cash').toLowerCase();
        if (m === 'upi') upiTotal += a;
        else if (m === 'cash') cashTotal += a;
        else bankTotal += a;
      });

      return {
        varganiCount: vList.length,
        donationCount: dList.length,
        expenseCount: eList.length,
        varganiPaid, varganiPending, donationsPaid, donationsPending,
        previousYearBalance, otherDonations, currentYearIncome, totalIncome,
        totalEstimated, totalActual, totalAdvance, netBalance, totalHeadcount,
        upiTotal, cashTotal, bankTotal
      };
    }

    // ==================== NEW SAMMELAN & TRUST PROFILE MODALS ====================
    function openNewSammelanModal() {
      if (!isKhajindarOrAdmin()) {
        showToast('फक्त अध्यक्ष किंवा खजिनदार नवीन संमेलन तयार करू शकतात.', true);
        return;
      }
      ensureMultiSammelanState(state);
      const sorted = [...state.sammelans].sort((a, b) => (b.year || 0) - (a.year || 0));
      const latest = sorted[0];
      const nextEd = latest ? (Number(latest.editionNo) || 20) + 1 : 21;
      const nextYr = latest ? (Number(latest.year) || 2027) + 1 : 2028;
      const latestMetrics = latest ? computeSammelanMetrics(latest) : { netBalance: 0 };

      document.getElementById('ns-edition').value = nextEd;
      document.getElementById('ns-year').value = nextYr;
      document.getElementById('ns-title').value = `${toMarathiDigits(nextEd)} वे वार्षिक स्नेहसंमेलन ${toMarathiDigits(nextYr)}`;
      document.getElementById('ns-date').value = `जानेवारी ${toMarathiDigits(nextYr)}`;
      document.getElementById('ns-venue').value = latest ? latest.venue : 'नरोत्तम झवेरी हॉल, पालडी, अहमदाबाद';
      document.getElementById('ns-vprefix').value = `SMM-${nextYr}-`;
      document.getElementById('ns-dprefix').value = `DON-${nextYr}-`;
      document.getElementById('ns-status').value = 'upcoming';
      document.getElementById('ns-opening').value = Math.max(0, Math.round(latestMetrics.netBalance || 0));
      document.getElementById('ns-set-active').checked = false;

      const modal = document.getElementById('new-sammelan-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeNewSammelanModal() {
      const modal = document.getElementById('new-sammelan-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function autoFillNewSammelanDefaults() {
      const ed = Number(document.getElementById('ns-edition').value) || 0;
      const yr = Number(document.getElementById('ns-year').value) || 0;
      if (ed > 0 && yr > 2000) {
        document.getElementById('ns-title').value = `${toMarathiDigits(ed)} वे वार्षिक स्नेहसंमेलन ${toMarathiDigits(yr)}`;
        document.getElementById('ns-vprefix').value = `SMM-${yr}-`;
        document.getElementById('ns-dprefix').value = `DON-${yr}-`;
      }
    }

    function createNewSammelanFromModal() {
      const editionNo = Number(document.getElementById('ns-edition').value) || 0;
      const year = Number(document.getElementById('ns-year').value) || 0;
      const title = requireInput('ns-title', 'संमेलनाचे नाव');
      if (!title || !year) return;

      const newSam = createSammelanObject({
        id: `SMM_${year}_${Date.now().toString(36)}`,
        editionNo: editionNo || 21,
        year,
        title,
        eventDate: document.getElementById('ns-date').value.trim() || `जानेवारी ${toMarathiDigits(year)}`,
        venue: document.getElementById('ns-venue').value.trim() || 'अहमदाबाद',
        varganiPrefix: document.getElementById('ns-vprefix').value.trim() || `SMM-${year}-`,
        donationPrefix: document.getElementById('ns-dprefix').value.trim() || `DON-${year}-`,
        passPrefix: `HK-SMM-${year}-`,
        status: document.getElementById('ns-status').value || 'upcoming',
        openingBalance: Number(document.getElementById('ns-opening').value) || 0
      });

      state.sammelans.push(newSam);
      if (document.getElementById('ns-set-active').checked) {
        state.activeSammelanId = newSam.id;
        ensureMultiSammelanState(state);
        syncActiveSammelanBrandingUI();
      }
      selectedAuditSammelanId = newSam.id;
      appendAuditLog('NEW_SAMMELAN', 'Sammelan', `नवीन संमेलन तयार केले: ${newSam.title} (Opening: ${formatINR(newSam.budget.previousYearBalance)})`);
      saveState();
      closeNewSammelanModal();
      renderAll();
      showToast(`✔ "${newSam.title}" यादीत जोडले गेले!`);
    }

    function openTrustProfileModal() {
      if (!isKhajindarOrAdmin()) {
        showToast('फक्त अध्यक्ष (Admin) किंवा खजिनदार (Khajanchi) ट्रस्टची माहिती व Membership Fee बदलू शकतात.', true);
        return;
      }
      const td = state.trustDetails || {};
      document.getElementById('tp-name').value = td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust';
      document.getElementById('tp-regno').value = td.regNo || 'GUJ/23664/AHMEDABAD';
      document.getElementById('tp-socno').value = td.societyRegNo || 'F/23245/Ahmedabad';
      document.getElementById('tp-regdate').value = td.societyRegDate || '30/10/2026';
      document.getElementById('tp-pan').value = td.panNo || '';
      document.getElementById('tp-80g').value = td.cert80G || '';
      document.getElementById('tp-upi').value = td.upiId || TRUST_UPI_ID;
      const feeEl = document.getElementById('tp-new-member-fee');
      if (feeEl) feeEl.value = getNewMemberFeeAmount();
      document.getElementById('tp-bank').value = td.bankDetails || '';
      document.getElementById('tp-address').value = td.officeAddress || 'अहमदाबाद, गुजरात • malvanisamaj219@gmail.com';

      const modal = document.getElementById('trust-profile-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeTrustProfileModal() {
      const modal = document.getElementById('trust-profile-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function saveTrustProfileFromModal() {
      const name = requireInput('tp-name', 'ट्रस्टचे नाव');
      if (!name) return;
      state.trustDetails = {
        ...(state.trustDetails || {}),
        trustNameEnglish: name,
        regNo: document.getElementById('tp-regno').value.trim() || 'GUJ/23664/AHMEDABAD',
        societyRegNo: document.getElementById('tp-socno').value.trim() || 'F/23245/Ahmedabad',
        societyRegDate: document.getElementById('tp-regdate').value.trim() || '30/10/2026',
        panNo: document.getElementById('tp-pan').value.trim().toUpperCase(),
        cert80G: document.getElementById('tp-80g').value.trim(),
        upiId: document.getElementById('tp-upi').value.trim() || TRUST_UPI_ID,
        bankDetails: document.getElementById('tp-bank').value.trim(),
        officeAddress: document.getElementById('tp-address').value.trim(),
        newMemberFee: Math.max(1, Number(document.getElementById('tp-new-member-fee')?.value || 1000)),
        updatedAt: Date.now()
      };
      const updatedFee = state.trustDetails.newMemberFee;
      if (Array.isArray(state.memberAccounts)) {
        state.memberAccounts.forEach(m => {
          if (m && (m.status === 'payment_pending' || m.feeStatus === 'unpaid' || m.feeStatus === 'exempt' && m.memberType === 'new')) {
            m.feeAmount = updatedFee;
          }
        });
      }
      appendAuditLog('TRUST_UPDATE', 'TrustProfile', `ट्रस्ट प्रोफाइल व New Member Fee (₹${updatedFee}) अपडेट: ${name} (${state.trustDetails.regNo})`);
      saveState();
      syncActiveSammelanBrandingUI();
      closeTrustProfileModal();
      renderAll();
      showToast('✔ ट्रस्टची माहिती सेव्ह झाली — सर्व पावत्या व ऑडिटवर आपोआप दिसेल!');
    }

    function finalizeSammelanAudit(sammelanId) {
      if (!isKhajindarOrAdmin()) {
        showToast('फक्त अध्यक्ष किंवा खजिनदार संमेलन ऑडिट फायनल करू शकतात.', true);
        return;
      }
      const sam = state.sammelans.find(s => s.id === sammelanId);
      if (!sam) return;
      openConfirmModal(
        `"${sam.title}" पूर्ण व ऑडिट-रेडी म्हणून सेव्ह करायचे का?`,
        'संमेलन पूर्ण केल्यावर त्याचा अंतिम हिशेब ऑडिटसाठी सेव्ह व लॉक केला जाईल. भविष्यात कधीही या नावावर क्लिक करून पूर्ण ऑडिट हिशेब पाहता व प्रिंट करता येईल.',
        () => {
          const metrics = computeSammelanMetrics(sam);
          sam.status = 'completed';
          sam.closedAt = new Date().toLocaleString('mr-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
          sam.closedBy = userSession.name || userSession.role || 'Admin';
          sam.finalAuditSnapshot = {
            savedName: sam.title,
            finalizedAt: sam.closedAt,
            finalizedBy: sam.closedBy,
            trustRegNo: (state.trustDetails && state.trustDetails.regNo) || 'GUJ/23664/AHMEDABAD',
            societyRegNo: (state.trustDetails && state.trustDetails.societyRegNo) || 'F/23245/Ahmedabad',
            metrics
          };
          selectedAuditSammelanId = sam.id;
          appendAuditLog('FINALIZE', 'Sammelan', `"${sam.title}" चा हिशेब ऑडिट-रेडी म्हणून फायनल व लॉक केला (निव्वळ शिल्लक: ${formatINR(metrics.netBalance)})`);
          saveState();
          syncActiveSammelanBrandingUI();
          renderAll();
          showToast(`✔ "${sam.title}" ऑडिट-रेडी म्हणून सेव्ह झाले!`);
        }
      );
    }

    function unlockSammelanAudit(sammelanId) {
      if (!isAdminRole()) {
        showToast('फक्त अध्यक्ष (Admin) लॉक केलेले संमेलन अनलॉक करू शकतात.', true);
        return;
      }
      const sam = state.sammelans.find(s => s.id === sammelanId);
      if (!sam) return;
      sam.status = 'active';
      appendAuditLog('UNLOCK', 'Sammelan', `"${sam.title}" ऑडिट एडिटसाठी अनलॉक केले.`);
      saveState();
      syncActiveSammelanBrandingUI();
      renderAll();
      showToast(`🔓 "${sam.title}" पुन्हा संपादनासाठी खुले झाले.`);
    }

    function selectAuditSammelan(sammelanId) {
      selectedAuditSammelanId = sammelanId;
      renderAll();
      setTimeout(() => {
        document.getElementById('sammelan-audit-detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }

    // ==================== AUDIT-READY REPORT HTML, PRINT & CSV EXPORT ====================
    function buildSammelanAuditReportHTML(sam, isPrintMode = false) {
      const td = state.trustDetails || {};
      const m = computeSammelanMetrics(sam);
      const vList = (sam.registrations && sam.registrations.vargani) || [];
      const dList = (sam.registrations && sam.registrations.donations) || [];
      const eList = (sam.budget && sam.budget.expenses) || [];
      const logs = (state.auditLogs || []).filter(l => l.sammelanId === sam.id);
      const todayStr = new Date().toLocaleDateString('mr-IN');

      return `
        <div class="space-y-5 bg-white ${isPrintMode ? 'p-1' : 'p-4 sm:p-6 rounded-2xl border-2 border-navy/25 shadow-sm'}">
          <div class="border-b-2 border-navy pb-3 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <img src="${OFFICIAL_LOGO_URL}" alt="लोगो" class="w-14 h-14 object-contain shrink-0" />
              <div>
                <div class="text-[10px] font-bold uppercase tracking-wider text-bhagwa-dark">TRUST AUDIT-READY FINANCIAL STATEMENT • लेखापरीक्षण अहवाल</div>
                <h2 class="text-lg sm:text-xl font-bold text-navy">${esc(td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust')}</h2>
                <div class="text-[11px] font-semibold text-gray-700">
                  Trust Reg. No.: ${esc(td.regNo || 'GUJ/23664/AHMEDABAD')} • Society Reg. No.: ${esc(td.societyRegNo || 'F/23245/Ahmedabad')} (Dt. ${esc(td.societyRegDate || '30/10/2026')})
                  ${td.panNo ? ` • PAN: ${esc(td.panNo)}` : ''}${td.cert80G ? ` • 12A/80G: ${esc(td.cert80G)}` : ''}
                </div>
                <div class="text-xs font-bold text-emerald-800 mt-1">
                  संमेलन: ${esc(sam.title)} • 📅 ${esc(sam.eventDate)} • 📍 ${esc(sam.venue)}
                </div>
                ${td.bankDetails ? `<div class="text-[11px] text-gray-600">बँक तपशील: ${esc(td.bankDetails)}</div>` : ''}
              </div>
            </div>
            <div class="text-right text-xs">
              <span class="inline-block px-2.5 py-1 rounded-full font-bold ${sam.status === 'completed' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300'}">
                ${sam.status === 'completed' ? '✔ पूर्ण / Audit Locked' : '● चालू संमेलन (Draft Audit)'}
              </span>
              ${sam.closedAt ? `<div class="text-[10px] text-gray-500 mt-1">फायनल दिनांक: ${esc(sam.closedAt)}</div>` : `<div class="text-[10px] text-gray-500 mt-1">अहवाल दिनांक: ${todayStr}</div>`}
            </div>
          </div>

          ${!isPrintMode ? `
          <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-navy-subtle/70 border border-navy/15 no-print">
            <div class="text-xs font-semibold text-navy">या संमेलनाचा ऑडिट अहवाल प्रिंट करा किंवा Excel (CSV) डाउनलोड करा:</div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="printSingleSammelanAudit('${sam.id}')" class="px-3.5 py-1.5 text-xs font-bold text-white bg-navy rounded-full hover:bg-navy-light">
                🖨️ ऑडिट अहवाल प्रिंट / PDF
              </button>
              <button type="button" onclick="exportSammelanAuditCSV('${sam.id}')" class="px-3.5 py-1.5 text-xs font-bold text-emerald-900 bg-emerald-100 border border-emerald-300 rounded-full hover:bg-emerald-200">
                ⬇ Excel / CSV डाउनलोड
              </button>
              ${sam.status !== 'completed'
                ? `<button type="button" onclick="finalizeSammelanAudit('${sam.id}')" class="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-700 rounded-full hover:bg-emerald-800">✔ संमेलन पूर्ण व ऑडिट लॉक करा</button>`
                : (isAdminRole() ? `<button type="button" onclick="unlockSammelanAudit('${sam.id}')" class="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-full hover:bg-amber-200">🔓 अनलॉक (Admin)</button>` : '')
              }
            </div>
          </div>` : ''}

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div class="p-3 rounded-xl border border-amber-200 bg-amber-50/70">
              <div class="text-amber-900 font-semibold">मागील शिल्लक (Opening)</div>
              <div class="text-base font-bold text-amber-950 mt-0.5">${formatINR(m.previousYearBalance)}</div>
            </div>
            <div class="p-3 rounded-xl border border-emerald-200 bg-emerald-50/70">
              <div class="text-emerald-900 font-semibold">एकूण जमा (Total Income)</div>
              <div class="text-base font-bold text-emerald-900 mt-0.5">${formatINR(m.totalIncome)}</div>
              <div class="text-[10px] text-emerald-700">वर्गणी: ${formatINR(m.varganiPaid)} • देणगी: ${formatINR(m.donationsPaid + m.otherDonations)}</div>
            </div>
            <div class="p-3 rounded-xl border border-red-200 bg-red-50/60">
              <div class="text-red-900 font-semibold">एकूण प्रत्यक्ष खर्च (Expenses)</div>
              <div class="text-base font-bold text-red-800 mt-0.5">${formatINR(m.totalActual)}</div>
              <div class="text-[10px] text-red-700">अंदाजित: ${formatINR(m.totalEstimated)} • आगाऊ: ${formatINR(m.totalAdvance)}</div>
            </div>
            <div class="p-3 rounded-xl border border-navy/30 bg-navy-subtle/70">
              <div class="text-navy font-semibold">अंतिम शिल्लक (Closing Balance)</div>
              <div class="text-base font-bold ${m.netBalance >= 0 ? 'text-emerald-800' : 'text-red-700'} mt-0.5">${formatINR(m.netBalance)}</div>
              <div class="text-[10px] text-gray-600">UPI: ${formatINR(m.upiTotal)} • Cash: ${formatINR(m.cashTotal)} • Bank: ${formatINR(m.bankTotal)}</div>
            </div>
          </div>

          <div class="space-y-1.5">
            <h3 class="text-sm font-bold text-navy">१. वर्गणी पावती रजिस्टर (Vargani Receipts — ${vList.length} नोंदी)</h3>
            <div class="overflow-x-auto border border-gray-200 rounded-xl">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th class="py-2 px-2.5">पावती क्र.</th>
                    <th class="py-2 px-2.5">दिनांक</th>
                    <th class="py-2 px-2.5">सदस्याचे नाव</th>
                    <th class="py-2 px-2.5">मोबाईल</th>
                    <th class="py-2 px-2.5">माध्यम</th>
                    <th class="py-2 px-2.5">स्थिती</th>
                    <th class="py-2 px-2.5">स्वीकारणारे</th>
                    <th class="py-2 px-2.5 text-right">रक्कम (₹)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  ${vList.length ? vList.map(v => `
                    <tr>
                      <td class="py-1.5 px-2.5 font-mono font-semibold text-navy">${esc(v.receiptNo || '-')}</td>
                      <td class="py-1.5 px-2.5">${esc(v.date || '-')}</td>
                      <td class="py-1.5 px-2.5 font-medium">${esc(v.name)}</td>
                      <td class="py-1.5 px-2.5">${esc(v.mobile || '-')}</td>
                      <td class="py-1.5 px-2.5">${esc(v.mode || 'Cash')}</td>
                      <td class="py-1.5 px-2.5">${v.status === 'Paid' ? 'जमा (Paid)' : 'बाकी (Pending)'}</td>
                      <td class="py-1.5 px-2.5">${esc(v.receiverName || '-')}</td>
                      <td class="py-1.5 px-2.5 text-right font-bold">${formatINR(getVarganiParts(v).totalAmt)}</td>
                    </tr>`).join('') : '<tr><td colspan="8" class="py-3 text-center text-gray-400">या संमेलनात अद्याप वर्गणी नोंदी नाहीत.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>

          <div class="space-y-1.5">
            <h3 class="text-sm font-bold text-navy">२. देणगी पावती रजिस्टर (Donation Receipts — ${dList.length} नोंदी)</h3>
            <div class="overflow-x-auto border border-gray-200 rounded-xl">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th class="py-2 px-2.5">पावती क्र.</th>
                    <th class="py-2 px-2.5">दिनांक</th>
                    <th class="py-2 px-2.5">देणगीदाराचे नाव</th>
                    <th class="py-2 px-2.5">हेतू (Purpose)</th>
                    <th class="py-2 px-2.5">माध्यम</th>
                    <th class="py-2 px-2.5">स्थिती</th>
                    <th class="py-2 px-2.5">स्वीकारणारे</th>
                    <th class="py-2 px-2.5 text-right">रक्कम (₹)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  ${dList.length ? dList.map(d => `
                    <tr>
                      <td class="py-1.5 px-2.5 font-mono font-semibold text-navy">${esc(d.receiptNo || '-')}</td>
                      <td class="py-1.5 px-2.5">${esc(d.date || '-')}</td>
                      <td class="py-1.5 px-2.5 font-medium">${esc(d.name)}</td>
                      <td class="py-1.5 px-2.5">${esc(d.purpose || '-')}</td>
                      <td class="py-1.5 px-2.5">${esc(d.mode || 'Cash')}</td>
                      <td class="py-1.5 px-2.5">${d.status === 'Paid' ? 'जमा (Paid)' : 'बाकी (Pending)'}</td>
                      <td class="py-1.5 px-2.5">${esc(d.receiverName || '-')}</td>
                      <td class="py-1.5 px-2.5 text-right font-bold">${formatINR(d.amount || 0)}</td>
                    </tr>`).join('') : '<tr><td colspan="8" class="py-3 text-center text-gray-400">या संमेलनात अद्याप देणगी नोंदी नाहीत.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>

          <div class="space-y-1.5">
            <h3 class="text-sm font-bold text-navy">३. खर्च व व्हाउचर रजिस्टर (Expenses & Vouchers — ${eList.length} नोंदी)</h3>
            <div class="overflow-x-auto border border-gray-200 rounded-xl">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th class="py-2 px-2.5">#</th>
                    <th class="py-2 px-2.5">खर्चाचा विषय</th>
                    <th class="py-2 px-2.5">विक्रेता / तपशील</th>
                    <th class="py-2 px-2.5">व्हाउचर/बिल क्र.</th>
                    <th class="py-2 px-2.5">माध्यम</th>
                    <th class="py-2 px-2.5 text-right">अंदाजित (₹)</th>
                    <th class="py-2 px-2.5 text-right">प्रत्यक्ष खर्च (₹)</th>
                    <th class="py-2 px-2.5">स्थिती</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  ${eList.map((e, idx) => `
                    <tr>
                      <td class="py-1.5 px-2.5 text-gray-500">${idx + 1}</td>
                      <td class="py-1.5 px-2.5 font-medium">${esc(e.category)}</td>
                      <td class="py-1.5 px-2.5">${esc(e.vendor || '-')}</td>
                      <td class="py-1.5 px-2.5 font-mono">${esc(e.voucherNo || '-')}</td>
                      <td class="py-1.5 px-2.5">${esc(e.paymentMode || 'Cash')}</td>
                      <td class="py-1.5 px-2.5 text-right">${formatINR(e.estimated || 0)}</td>
                      <td class="py-1.5 px-2.5 text-right font-bold text-navy">${formatINR(e.actual || 0)}</td>
                      <td class="py-1.5 px-2.5">${esc(e.status || 'बाकी')}</td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="space-y-1.5">
            <h3 class="text-sm font-bold text-navy">४. ऑडिट बदल नोंद (Audit Trail / Change Log — ${logs.length} नोंदी)</h3>
            <div class="overflow-x-auto border border-gray-200 rounded-xl max-h-64 overflow-y-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th class="py-2 px-2.5">दिनांक व वेळ</th>
                    <th class="py-2 px-2.5">वापरकर्ता (रोल)</th>
                    <th class="py-2 px-2.5">क्रिया</th>
                    <th class="py-2 px-2.5">तपशील</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  ${logs.length ? logs.slice(0, 60).map(l => `
                    <tr>
                      <td class="py-1.5 px-2.5 whitespace-nowrap text-gray-600">${esc(l.timestamp)}</td>
                      <td class="py-1.5 px-2.5 font-medium">${esc(l.actorName)} <span class="text-[10px] text-gray-500">(${esc(l.actorRole)})</span></td>
                      <td class="py-1.5 px-2.5 font-mono font-bold text-navy">${esc(l.actionType)}</td>
                      <td class="py-1.5 px-2.5">${esc(l.summary)}</td>
                    </tr>`).join('') : '<tr><td colspan="4" class="py-3 text-center text-gray-400">या संमेलनासाठी अद्याप बदल लॉग नाही.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 mt-4 border-t border-dashed border-gray-300 text-center text-xs">
            <div>
              <div class="h-8"></div>
              <div class="border-t border-gray-400 pt-1 font-bold text-navy">खजिनदार (Treasurer)</div>
              <div class="text-[10px] text-gray-500">${esc(getOrgLeadership().treasurerName || '')}</div>
            </div>
            <div>
              <div class="h-8"></div>
              <div class="border-t border-gray-400 pt-1 font-bold text-navy">सेक्रेटरी (Secretary)</div>
              <div class="text-[10px] text-gray-500">${esc(getOrgLeadership().secretaryName || '')}</div>
            </div>
            <div>
              <div class="h-8"></div>
              <div class="border-t border-gray-400 pt-1 font-bold text-navy">अध्यक्ष (President)</div>
              <div class="text-[10px] text-gray-500">${esc(getOrgLeadership().presidentName || '')}</div>
            </div>
            <div>
              <div class="h-8"></div>
              <div class="border-t border-gray-400 pt-1 font-bold text-navy">लेखापरीक्षक (Auditor / CA)</div>
              <div class="text-[10px] text-gray-500">शिक्का व स्वाक्षरी</div>
            </div>
          </div>
        </div>
      `;
    }

    function printSingleSammelanAudit(sammelanId) {
      const sam = state.sammelans.find(s => s.id === sammelanId);
      if (!sam) return;
      printMode = 'audit';
      const printEl = document.getElementById('print-report-container');
      printEl.innerHTML = buildSammelanAuditReportHTML(sam, true);
      setTimeout(() => window.print(), 80);
    }

    function exportSammelanAuditCSV(sammelanId) {
      const sam = state.sammelans.find(s => s.id === sammelanId);
      if (!sam) return;
      const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const rows = [
        ['Trust Name', (state.trustDetails && state.trustDetails.trustNameEnglish) || 'Sindhudurg Mitra Mandal Trust'],
        ['Trust Reg No', (state.trustDetails && state.trustDetails.regNo) || 'GUJ/23664/AHMEDABAD'],
        ['Society Reg No', (state.trustDetails && state.trustDetails.societyRegNo) || 'F/23245/Ahmedabad'],
        ['Sammelan', sam.title],
        ['Status', sam.status],
        [],
        ['Type', 'Receipt/Voucher No', 'Date', 'Party / Category', 'Mobile / Purpose / Vendor', 'Mode', 'Status', 'Receiver', 'Amount (INR)']
      ];
      ((sam.registrations && sam.registrations.vargani) || []).forEach(v => {
        rows.push(['Vargani', v.receiptNo || '', v.date || '', v.name || '', v.mobile || '', v.mode || '', v.status || '', v.receiverName || '', getVarganiParts(v).totalAmt]);
      });
      ((sam.registrations && sam.registrations.donations) || []).forEach(d => {
        rows.push(['Donation', d.receiptNo || '', d.date || '', d.name || '', d.purpose || '', d.mode || '', d.status || '', d.receiverName || '', Number(d.amount) || 0]);
      });
      ((sam.budget && sam.budget.expenses) || []).forEach(e => {
        rows.push(['Expense', e.voucherNo || '', '', e.category || '', e.vendor || '', e.paymentMode || 'Cash', e.status || '', '', -(Number(e.actual) || 0)]);
      });
      const csvContent = '\uFEFF' + rows.map(r => r.map(csvEsc).join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const safeName = `Audit_${sam.year}_${sam.editionNo}`.replace(/[^a-zA-Z0-9_-]/g, '_');
      triggerBlobDownload(blob, `${safeName}.csv`);
      showToast('✔ ऑडिट CSV फाईल डाउनलोड झाली (Excel मध्ये उघडा)');
    }

    // ==================== PAGE 6: SAMMELANS ARCHIVE, FUTURE EVENTS & TRUST AUDIT ====================
    function renderPage6SammelansAndAudit() {
      ensureMultiSammelanState(state);
      const td = state.trustDetails || {};
      const activeId = state.activeSammelanId;
      if (!selectedAuditSammelanId || !state.sammelans.some(s => s.id === selectedAuditSammelanId)) {
        selectedAuditSammelanId = activeId;
      }

      const sortedSammelans = [...state.sammelans].sort((a, b) => (b.year || 0) - (a.year || 0));
      const cardsHtml = sortedSammelans.map(sam => {
        const m = computeSammelanMetrics(sam);
        const isAct = sam.id === activeId;
        const isSel = sam.id === selectedAuditSammelanId;
        const statusBadge = sam.status === 'completed'
          ? '<span class="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">✔ पूर्ण / Audit Ready</span>'
          : sam.status === 'upcoming'
          ? '<span class="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200">भविष्यातील (Upcoming)</span>'
          : '<span class="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-sky-100 text-sky-800 border border-sky-200">● चालू (Active)</span>';

        return `
          <div class="ufx-card p-4 bg-white border ${isSel ? 'border-navy ring-2 ring-navy/25' : 'border-gray-200'} transition">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="cursor-pointer flex-1" onclick="selectAuditSammelan('${sam.id}')">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-base sm:text-lg font-bold text-navy hover:underline">${esc(sam.title)}</h3>
                  ${statusBadge}
                  ${isAct ? '<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-navy text-white">सध्याचे सक्रिय</span>' : ''}
                </div>
                <p class="text-xs text-gray-600 mt-1">📅 ${esc(sam.eventDate)} • 📍 ${esc(sam.venue)} • पावती सिरीज: <span class="font-mono font-semibold">${esc(sam.varganiPrefix)}</span></p>
                <div class="text-[11px] text-navy font-semibold mt-1.5">👉 पूर्ण ऑडिट-रेडी हिशेब पाहण्यासाठी नावावर क्लिक करा</div>
              </div>
              <div class="flex flex-col items-start sm:items-end gap-2">
                <div class="grid grid-cols-3 gap-2 text-center text-[11px] w-full sm:w-auto">
                  <div class="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200">
                    <div class="text-emerald-700">जमा</div>
                    <div class="font-bold text-emerald-900">${formatINR(m.totalIncome)}</div>
                  </div>
                  <div class="px-2.5 py-1.5 rounded-lg bg-red-50 border border-red-200">
                    <div class="text-red-700">खर्च</div>
                    <div class="font-bold text-red-900">${formatINR(m.totalActual)}</div>
                  </div>
                  <div class="px-2.5 py-1.5 rounded-lg bg-navy-subtle border border-navy/20">
                    <div class="text-navy">शिल्लक</div>
                    <div class="font-bold text-navy">${formatINR(m.netBalance)}</div>
                  </div>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <button type="button" onclick="selectAuditSammelan('${sam.id}')" class="px-3 py-1 text-xs font-bold text-navy bg-navy-subtle border border-navy/25 rounded-full hover:bg-navy hover:text-white">
                    📊 ऑडिट हिशेब पहा
                  </button>
                  ${!isAct ? `<button type="button" onclick="switchActiveSammelan('${sam.id}')" class="px-3 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-300 rounded-full hover:bg-gray-200">या वर्षात काम करा</button>` : ''}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');

      const selectedSam = state.sammelans.find(s => s.id === selectedAuditSammelanId) || state.sammelans[0];

      return `
        <div class="space-y-6">
          <div class="mod-page-header">
            <div class="flex items-center gap-3">
              <span class="mod-icon-badge">📊</span>
              <div>
                <h2 class="text-lg sm:text-xl font-bold text-navy">६. सर्व वार्षिक संमेलने व ट्रस्ट ऑडिट केंद्र (Multi-Year Audit Hub)</h2>
                <p class="text-xs text-gray-600 mt-0.5">कोणत्याही वर्षाच्या संमेलनाच्या नावावर क्लिक करा आणि संपूर्ण ऑडिट-रेडी हिशेब पहा, प्रिंट किंवा Excel डाउनलोड करा.</p>
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              ${isKhajindarOrAdmin() ? `<button type="button" onclick="openTrustProfileModal()" class="px-3.5 py-2 text-xs font-semibold text-navy bg-white border border-navy/30 rounded-full hover:bg-navy-subtle">🏛️ ट्रस्ट माहिती व Fee एडिट</button>` : ''}
              ${isKhajindarOrAdmin() ? `<button type="button" onclick="openNewSammelanModal()" class="px-4 py-2 text-xs font-bold text-white bg-navy rounded-full hover:bg-navy-light shadow-xs">+ नवीन संमेलन जोडा (२०२८ / पुढे)</button>` : ''}
            </div>
          </div>

          <div class="p-4 rounded-2xl border border-gold/40 bg-amber-50/50 text-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="font-bold text-navy text-sm">${esc(td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust')}</div>
              <div class="text-gray-700 mt-0.5">
                Trust Reg. No.: <strong>${esc(td.regNo || 'GUJ/23664/AHMEDABAD')}</strong> • Society Reg. No.: <strong>${esc(td.societyRegNo || 'F/23245/Ahmedabad')}</strong> (Dt. ${esc(td.societyRegDate || '30/10/2026')})
                ${td.panNo ? ` • PAN: <strong class="font-mono">${esc(td.panNo)}</strong>` : ''}
              </div>
              ${td.bankDetails ? `<div class="text-gray-600 mt-0.5">🏦 बँक: ${esc(td.bankDetails)}</div>` : ''}
            </div>
            <div class="text-[11px] font-semibold text-emerald-800 bg-emerald-100/80 border border-emerald-200 px-3 py-1.5 rounded-xl">
              एकूण संमेलने: ${state.sammelans.length} • ऑडिट लॉग नोंदी: ${(state.auditLogs || []).length}
            </div>
          </div>

          <section class="space-y-3">
            <h3 class="text-sm font-bold text-navy">सर्व वार्षिक संमेलनांची यादी (Past, Current & Future Sammelans):</h3>
            <div class="space-y-3">${cardsHtml}</div>
          </section>

          <section id="sammelan-audit-detail-panel" class="space-y-3 pt-2">
            ${isKhajindarOrAdmin()
              ? buildSammelanAuditReportHTML(selectedSam, false)
              : `<div class="p-6 rounded-xl border border-amber-200 bg-amber-50 text-center text-xs text-gray-700">संपूर्ण आर्थिक ऑडिट तपशील पाहण्यासाठी <strong>खजिनदार</strong> किंवा <strong>अध्यक्ष</strong> लॉगिन आवश्यक आहे.</div>`
            }
          </section>
        </div>
      `;
    }

    ensureMultiSammelanState(state);

    function mergeSingleSammelanDeep(remSam, locSam, delSet) {
      if (!remSam) return locSam;
      if (!locSam) return remSam;
      const remReg = remSam.registrations || {};
      const locReg = locSam.registrations || {};
      const remBud = remSam.budget || {};
      const locBud = locSam.budget || {};
      const remTs = Number(remSam.updatedAt) || 0;
      const locTs = Number(locSam.updatedAt) || 0;
      const newerMeta = remTs > locTs ? remSam : locSam;

      return {
        ...locSam,
        ...remSam,
        title: newerMeta.title || remSam.title || locSam.title,
        eventDate: newerMeta.eventDate || remSam.eventDate || locSam.eventDate,
        venue: newerMeta.venue || remSam.venue || locSam.venue,
        status: newerMeta.status || remSam.status || locSam.status,
        closedAt: newerMeta.closedAt || remSam.closedAt || locSam.closedAt || '',
        closedBy: newerMeta.closedBy || remSam.closedBy || locSam.closedBy || '',
        finalAuditSnapshot: newerMeta.finalAuditSnapshot || remSam.finalAuditSnapshot || locSam.finalAuditSnapshot || null,
        registrations: {
          vargani: mergeById(remReg.vargani, locReg.vargani, delSet),
          donations: mergeById(remReg.donations, locReg.donations, delSet),
          students: mergeById(remReg.students, locReg.students, delSet),
          cultural: mergeById(remReg.cultural, locReg.cultural, delSet),
          sweetDonors: mergeById(remReg.sweetDonors, locReg.sweetDonors, delSet),
          seniorCitizens: mergeById(remReg.seniorCitizens, locReg.seniorCitizens, delSet)
        },
        karyakartaDeposits: mergeById(remSam.karyakartaDeposits, locSam.karyakartaDeposits, delSet),
        tasks: mergeById(remSam.tasks, locSam.tasks, delSet),
        runSheet: mergeById(remSam.runSheet, locSam.runSheet, delSet),
        budget: {
          ...locBud,
          ...remBud,
          previousYearBalance: (remTs > locTs && remBud.previousYearBalance !== undefined) ? remBud.previousYearBalance : (locBud.previousYearBalance ?? remBud.previousYearBalance ?? 0),
          otherDonations: (remTs > locTs && remBud.otherDonations !== undefined) ? remBud.otherDonations : (locBud.otherDonations ?? remBud.otherDonations ?? 0),
          expenses: mergeById(remBud.expenses, locBud.expenses, delSet)
        },
        postEventReview: { ...(remSam.postEventReview || {}), ...(locSam.postEventReview || {}) },
        updatedAt: Math.max(remTs, locTs)
      };
    }

    function mergeSammelansDeep(remoteSammelans, localSammelans, delSet) {
      const del = delSet || new Set();
      const map = new Map();
      (Array.isArray(remoteSammelans) ? remoteSammelans : []).forEach(s => {
        if (s && s.id && !del.has(s.id)) map.set(s.id, s);
      });
      (Array.isArray(localSammelans) ? localSammelans : []).forEach(s => {
        if (s && s.id && !del.has(s.id)) {
          if (map.has(s.id)) {
            map.set(s.id, mergeSingleSammelanDeep(map.get(s.id), s, del));
          } else {
            map.set(s.id, s);
          }
        }
      });
      return Array.from(map.values());
    }

    const _origApplyMergedDriveState = applyMergedDriveState;
    applyMergedDriveState = function(remoteData) {
      if (!remoteData || typeof remoteData !== 'object') return;
      ensureMultiSammelanState(state);
      const delSet = getDeletedSet(remoteData.deletedIds);

      const locActiveId = state.activeSammelanId;
      const locActiveSam = (state.sammelans || []).find(s => s.id === locActiveId);

      // 1. Merge root-level fields first
      _origApplyMergedDriveState(remoteData);

      // 2. Deep-merge all sammelans so nested arrays never overwrite root-merged records
      const remSammelans = Array.isArray(remoteData.sammelans) ? remoteData.sammelans : [];
      state.sammelans = mergeSammelansDeep(remSammelans, state.sammelans, delSet);

      const activeSam = state.sammelans.find(s => s.id === state.activeSammelanId) || state.sammelans[0];
      if (activeSam) {
        const remActiveSam = remSammelans.find(s => s.id === activeSam.id);
        const remSubReg = (remActiveSam && remActiveSam.registrations) || {};
        activeSam.registrations = {
          vargani: mergeById(remSubReg.vargani, state.registrations.vargani, delSet),
          donations: mergeById(remSubReg.donations, state.registrations.donations, delSet),
          students: mergeById(remSubReg.students, state.registrations.students, delSet),
          cultural: mergeById(remSubReg.cultural, state.registrations.cultural, delSet),
          sweetDonors: mergeById(remSubReg.sweetDonors, state.registrations.sweetDonors, delSet),
          seniorCitizens: mergeById(remSubReg.seniorCitizens, state.registrations.seniorCitizens, delSet)
        };
        const remSubBud = (remActiveSam && remActiveSam.budget) || {};
        activeSam.budget = {
          ...(state.budget || {}),
          expenses: mergeById(remSubBud.expenses, (state.budget && state.budget.expenses) || [], delSet)
        };
        activeSam.karyakartaDeposits = mergeById(remActiveSam && remActiveSam.karyakartaDeposits, state.karyakartaDeposits, delSet);
        activeSam.tasks = mergeById(remActiveSam && remActiveSam.tasks, state.tasks, delSet);
        activeSam.runSheet = mergeById(remActiveSam && remActiveSam.runSheet, state.runSheet, delSet);
        if (locActiveSam && remActiveSam) {
          const rTs = Number(remActiveSam.updatedAt) || 0;
          const lTs = Number(locActiveSam.updatedAt) || 0;
          if (rTs > lTs) {
            activeSam.status = remActiveSam.status || activeSam.status;
            activeSam.closedAt = remActiveSam.closedAt || activeSam.closedAt;
            activeSam.closedBy = remActiveSam.closedBy || activeSam.closedBy;
          }
        }
      }

      if (Array.isArray(remoteData.auditLogs)) {
        state.auditLogs = mergeById(remoteData.auditLogs, state.auditLogs || [], delSet)
          .sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
      }
      if (remoteData.trustDetails) {
        const localTd = state.trustDetails || {};
        const remoteTd = remoteData.trustDetails || {};
        const localTs = Number(localTd.updatedAt) || 0;
        const remoteTs = Number(remoteTd.updatedAt) || 0;
        if (remoteTs >= localTs) {
          state.trustDetails = { ...localTd, ...remoteTd };
        }
      }

      const latestFee = getNewMemberFeeAmount();
      if (Array.isArray(state.memberAccounts)) {
        state.memberAccounts.forEach(m => {
          if (m && (m.status === 'payment_pending' || m.feeStatus === 'unpaid' || (m.feeStatus === 'exempt' && m.memberType === 'new'))) {
            m.feeAmount = latestFee;
          }
        });
      }
      ensureMultiSammelanState(state);
      syncActiveSammelanBrandingUI();
      try { syncLiveFeeFormFromTrust(); } catch (_) {}
    };

    const _origRenderAll = renderAll;
    renderAll = function() {
      ensureMultiSammelanState(state);
      syncActiveSammelanBrandingUI();
      _origRenderAll();
    };


