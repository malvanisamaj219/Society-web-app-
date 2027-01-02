// Module: js/13-archive-init.js | Central Delete Archive & Admin Restore Hub, App Init, Karyakarta Payment Confirmation (Page 8) (Lines 17485-18125)
    // ==================== CENTRAL DELETE ARCHIVE & ADMIN RESTORE HUB ====================
    function ensureCentralArchiveState() {
      if (!Array.isArray(state.deletedRecordsArchive)) state.deletedRecordsArchive = [];
      if (!Array.isArray(state.deletedMemberArchive)) state.deletedMemberArchive = [];
      if (!Array.isArray(state.masterVaultArchive)) state.masterVaultArchive = [];
      if (!Array.isArray(state.deletedIds)) state.deletedIds = [];
    }

    function archiveDeletedRecord(category, record, listKey, extraMeta) {
      if (!record) return;
      ensureCentralArchiveState();
      const recId = record.id || record.archiveId || ('ARC-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6));
      const actor = (typeof userSession !== 'undefined' && (userSession?.name || userSession?.role)) || 'Karyakarta / Admin';
      const label = record.fullName || record.name || record.memberName || record.title || record.category || record.membershipId || record.receiptNo || recId;
      const mobile = record.mobile || record.phone || '';
      const area = record.area || record.vibhag || '';
      const amount = Number(record.amount || record.total || record.fee || 0) || 0;
      const entry = {
        archiveId: 'ARC-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        id: recId,
        category: category || listKey || 'record',
        listKey: listKey || '',
        label,
        mobile,
        area,
        amount,
        deletedAt: new Date().toISOString(),
        deletedBy: actor,
        extraMeta: extraMeta || null,
        snapshot: JSON.parse(JSON.stringify(record))
      };
      state.deletedRecordsArchive.unshift(entry);
      if (state.deletedRecordsArchive.length > 500) state.deletedRecordsArchive.length = 500;
      // Also mirror into Master Immutable Vault so even if Admin purges it, Master Developer can always recover it
      state.masterVaultArchive.unshift({ ...JSON.parse(JSON.stringify(entry)), vaultId: 'VLT-' + entry.archiveId });
      if (state.masterVaultArchive.length > 1000) state.masterVaultArchive.length = 1000;
      if (typeof markDeleted === 'function') markDeleted(recId);
    }

    function restoreRecordFromCentralArchive(archiveId) {
      if (!isAdminRole() && !isKhajindarRole()) {
        if (typeof showToast === 'function') showToast('फक्त Admin / Khajanchi Archive मधून डेटा Restore करू शकतात.', true);
        return;
      }
      ensureCentralArchiveState();
      const idx = state.deletedRecordsArchive.findIndex(x => x.archiveId === archiveId || x.id === archiveId);
      if (idx < 0) return;
      const entry = state.deletedRecordsArchive[idx];
      const snap = entry.snapshot ? JSON.parse(JSON.stringify(entry.snapshot)) : { id: entry.id, fullName: entry.label };
      const cat = entry.category;
      const listKey = entry.listKey;

      if (cat === 'memberAccounts' || listKey === 'memberAccounts') {
        if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];
        snap.status = 'approved';
        snap.restoredAt = new Date().toISOString();
        if (!state.memberAccounts.some(m => m.id === snap.id)) state.memberAccounts.unshift(snap);
        if (snap.mobile || snap.fullName) {
          if (!Array.isArray(state.memberProfiles)) state.memberProfiles = [];
          const mob = typeof normMobile10 === 'function' ? normMobile10(snap.mobile) : (snap.mobile || '');
          if (!state.memberProfiles.some(p => (mob && typeof normMobile10 === 'function' && normMobile10(p.mobile) === mob) || (p.fullName || p.name) === snap.fullName)) {
            state.memberProfiles.unshift({
              id: 'MP-' + Date.now(),
              membershipId: snap.membershipId || '',
              fullName: snap.fullName || snap.name || '-',
              name: snap.fullName || snap.name || '-',
              mobile: snap.mobile || '',
              area: snap.area || ''
            });
          }
        }
      } else if (cat === 'memberProfiles' || listKey === 'memberProfiles') {
        if (!Array.isArray(state.memberProfiles)) state.memberProfiles = [];
        if (!state.memberProfiles.some(p => p.id === snap.id)) state.memberProfiles.unshift(snap);
      } else if (cat === 'karyakartaDeposits') {
        if (!Array.isArray(state.karyakartaDeposits)) state.karyakartaDeposits = [];
        if (!state.karyakartaDeposits.some(d => d.id === snap.id)) state.karyakartaDeposits.unshift(snap);
      } else if (cat === 'expenses') {
        if (!state.budget) state.budget = {};
        if (!Array.isArray(state.budget.expenses)) state.budget.expenses = [];
        if (!state.budget.expenses.some(e => e.id === snap.id)) state.budget.expenses.unshift(snap);
      } else if (cat === 'trustGeneralTx') {
        if (!Array.isArray(state.trustGeneralTx)) state.trustGeneralTx = [];
        if (!state.trustGeneralTx.some(t => t.id === snap.id)) state.trustGeneralTx.unshift(snap);
      } else if (cat === 'bankCashLedger') {
        if (!Array.isArray(state.bankCashLedger)) state.bankCashLedger = [];
        if (!state.bankCashLedger.some(b => b.id === snap.id)) state.bankCashLedger.unshift(snap);
      } else if (cat === 'trustAssets') {
        if (!Array.isArray(state.trustAssets)) state.trustAssets = [];
        if (!state.trustAssets.some(a => a.id === snap.id)) state.trustAssets.unshift(snap);
      } else if (cat === 'meetingMinutes') {
        if (!Array.isArray(state.meetingMinutes)) state.meetingMinutes = [];
        if (!state.meetingMinutes.some(m => m.id === snap.id)) state.meetingMinutes.unshift(snap);
      } else if (cat === 'complianceReminders') {
        if (!Array.isArray(state.complianceReminders)) state.complianceReminders = [];
        if (!state.complianceReminders.some(c => c.id === snap.id)) state.complianceReminders.unshift(snap);
      } else if (listKey && Array.isArray(state[listKey])) {
        if (!state[listKey].some(r => r.id === snap.id)) state[listKey].unshift(snap);
      } else if (state.registrations && listKey && Array.isArray(state.registrations[listKey])) {
        if (!state.registrations[listKey].some(r => r.id === snap.id)) state.registrations[listKey].unshift(snap);
      }

      if (Array.isArray(state.deletedIds)) {
        state.deletedIds = state.deletedIds.filter(id => id !== entry.id);
      }
      state.deletedRecordsArchive.splice(idx, 1);
      if (typeof appendAuditLog === 'function') appendAuditLog('RESTORE', 'Archive', `Archive मधून नोंद पुन्हा System मध्ये आणली: ${entry.label} (${cat})`);
      if (typeof saveState === 'function') saveState();
      if (typeof renderAll === 'function') renderAll();
      if (typeof showToast === 'function') showToast(`✅ "${entry.label}" पुन्हा System मध्ये Restore झाला.`);
    }

    function restoreAllFromCentralArchive() {
      if (!isAdminRole() && !isKhajindarRole()) return;
      ensureCentralArchiveState();
      const list = [...state.deletedRecordsArchive];
      if (!list.length) return;
      list.forEach(item => restoreRecordFromCentralArchive(item.archiveId || item.id));
    }

    function purgeCentralArchiveEntry(archiveId) {
      if (!isAdminRole()) return;
      ensureCentralArchiveState();
      const target = state.deletedRecordsArchive.find(x => x.archiveId === archiveId || x.id === archiveId);
      if (target) {
        const alreadyInVault = state.masterVaultArchive.some(v => v.archiveId === target.archiveId || v.id === target.id);
        if (!alreadyInVault) {
          state.masterVaultArchive.unshift({
            ...JSON.parse(JSON.stringify(target)),
            vaultId: 'VLT-' + (target.archiveId || Date.now()),
            purgedByAdminAt: new Date().toISOString()
          });
        }
      }
      state.deletedRecordsArchive = state.deletedRecordsArchive.filter(x => x.archiveId !== archiveId && x.id !== archiveId);
      if (typeof saveState === 'function') saveState();
      if (typeof renderAll === 'function') renderAll();
      if (typeof showToast === 'function') showToast('Archive मधून नोंद कायमची काढली.');
    }

    function restoreFromMasterVault(vaultId) {
      if (typeof isMasterRole !== 'function' || !isMasterRole()) return;
      ensureCentralArchiveState();
      const idx = state.masterVaultArchive.findIndex(x => x.vaultId === vaultId || x.archiveId === vaultId || x.id === vaultId);
      if (idx < 0) return;
      const entry = state.masterVaultArchive[idx];
      // Push temporarily to deletedRecordsArchive and reuse restoreRecordFromCentralArchive
      const tempId = entry.archiveId || entry.vaultId || ('TMP-' + Date.now());
      if (!state.deletedRecordsArchive.some(x => x.archiveId === tempId)) {
        state.deletedRecordsArchive.unshift({ ...JSON.parse(JSON.stringify(entry)), archiveId: tempId });
      }
      restoreRecordFromCentralArchive(tempId);
      state.masterVaultArchive.splice(idx, 1);
      if (typeof saveState === 'function') saveState();
      if (typeof renderAll === 'function') renderAll();
      if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
    }

    function renderMasterVaultCard() {
      if (typeof isMasterRole !== 'function' || !isMasterRole()) return '';
      ensureCentralArchiveState();
      const list = state.masterVaultArchive || [];
      const rows = list.length ? list.map(item => {
        const key = esc(item.vaultId || item.archiveId || item.id || '');
        const dt = item.deletedAt ? new Date(item.deletedAt).toLocaleString('mr-IN') : '-';
        return `
          <tr class="border-b border-slate-200">
            <td class="px-2.5 py-2 font-mono text-[11px] text-slate-900 font-bold">${esc(item.category || 'record')}</td>
            <td class="px-2.5 py-2 font-semibold text-gray-900">${esc(item.label || '-')}</td>
            <td class="px-2.5 py-2 text-[11px]">${esc(item.mobile || '-')}</td>
            <td class="px-2.5 py-2 text-[11px] text-gray-600">${esc(item.deletedBy || '-')}</td>
            <td class="px-2.5 py-2 text-[11px] text-gray-500">${esc(dt)}</td>
            <td class="px-2.5 py-2 text-right">
              <button type="button" onclick="restoreFromMasterVault('${key}')"
                class="px-2.5 py-1 text-[11px] font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg">
                🛡️ Master Restore
              </button>
            </td>
          </tr>
        `;
      }).join('') : `<tr><td colspan="6" class="px-4 py-5 text-center text-gray-500">Master Vault मध्ये सध्या कोणताही डिलीट डेटा नाही.</td></tr>`;

      return `
        <section class="rounded-2xl border-2 border-slate-900 bg-slate-100 p-4 sm:p-5 space-y-3 mt-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-base font-bold text-slate-900">🛡️ Master Developer Immutable Vault (${list.length})</h3>
              <p class="text-xs text-slate-600">हा विभाग फक्त Developer ला दिसतो. Admin ने Archive मधून कायमचे (✕) डिलीट केलेले रेकॉर्ड्स सुद्धा येथून १००% Recover करता येतात.</p>
            </div>
            <button type="button" onclick="openMasterControlModal()" class="px-3 py-1.5 text-xs font-bold text-amber-300 bg-slate-900 rounded-lg hover:bg-slate-800">
              🔑 Master Security Center
            </button>
          </div>
          <div class="overflow-x-auto rounded-xl border border-slate-300 bg-white">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-900 text-white">
                  <th class="px-2.5 py-2">प्रकार</th>
                  <th class="px-2.5 py-2">नाव / तपशील</th>
                  <th class="px-2.5 py-2">मोबाईल</th>
                  <th class="px-2.5 py-2">Deleted By</th>
                  <th class="px-2.5 py-2">वेळ</th>
                  <th class="px-2.5 py-2 text-right">Recovery</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>
      `;
    }

    function filterCentralArchive(inputEl) {
      const q = String(inputEl?.value || '').trim().toLowerCase();
      document.querySelectorAll('#central-archive-tbody tr[data-q]').forEach(tr => {
        const hay = tr.getAttribute('data-q') || '';
        tr.style.display = (!q || hay.includes(q)) ? '' : 'none';
      });
    }

    function renderAdminArchiveHubCard() {
      if (!isAdminRole() && !isKhajindarRole()) return '';
      ensureCentralArchiveState();
      const allArchive = [
        ...state.deletedRecordsArchive,
        ...(Array.isArray(state.deletedMemberArchive) ? state.deletedMemberArchive.map(m => ({
          archiveId: m.archiveId || m.id,
          id: m.id,
          category: 'memberAccounts',
          listKey: 'memberAccounts',
          label: m.fullName || m.membershipId || 'Member',
          mobile: m.mobile || '',
          area: m.area || '',
          deletedAt: m.deletedAt || '',
          deletedBy: m.deletedBy || 'Admin'
        })) : [])
      ];

      const rows = allArchive.length ? allArchive.map(item => {
        const hay = `${item.category || ''} ${item.label || ''} ${item.mobile || ''} ${item.area || ''} ${item.deletedBy || ''}`.toLowerCase();
        const key = esc(item.archiveId || item.id || '');
        const dt = item.deletedAt ? new Date(item.deletedAt).toLocaleString('mr-IN') : '-';
        return `
          <tr data-q="${esc(hay)}" class="border-b border-stone-200">
            <td class="px-2.5 py-2 font-mono text-[11px] text-navy font-semibold">${esc(item.category || 'record')}</td>
            <td class="px-2.5 py-2 font-semibold text-gray-900">${esc(item.label || '-')}</td>
            <td class="px-2.5 py-2 text-[11px]">${esc(item.mobile || '-')}</td>
            <td class="px-2.5 py-2 text-[11px] text-gray-600">${esc(item.deletedBy || '-')}</td>
            <td class="px-2.5 py-2 text-[11px] text-gray-500">${esc(dt)}</td>
            <td class="px-2.5 py-2 text-right whitespace-nowrap space-x-1">
              <button type="button" onclick="restoreRecordFromCentralArchive('${key}')"
                class="px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg">
                ↩ Restore
              </button>
              ${isAdminRole() ? `<button type="button" onclick="purgeCentralArchiveEntry('${key}')" class="px-2 py-1 text-[11px] font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg">✕</button>` : ''}
            </td>
          </tr>
        `;
      }).join('') : `<tr><td colspan="6" class="px-4 py-6 text-center text-gray-500">Archive मध्ये सध्या कोणताही Delete झालेला डेटा नाही.</td></tr>`;

      return `
        <section class="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4 sm:p-5 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-base font-bold text-navy">🗄️ Admin Archive Hub (Deleted Data Recovery: ${allArchive.length})</h3>
              <p class="text-xs text-gray-600">कार्यकर्ता किंवा कोणीही Delete केलेला डेटा (Members, Registrations, Deposits, Expenses, Audit) इथे येतो; Admin / Khajanchi येथून पुन्हा System मध्ये आणू शकतात.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input type="text" placeholder="नाव / प्रकार / मोबाईल शोधा..." oninput="filterCentralArchive(this)"
                class="px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg" />
              ${allArchive.length ? `<button type="button" onclick="restoreAllFromCentralArchive()" class="px-3 py-1.5 text-xs font-bold text-white bg-navy hover:bg-navy-light rounded-lg">↩ सर्व Restore करा</button>` : ''}
            </div>
          </div>
          <div class="overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-stone-100 text-gray-700">
                  <th class="px-2.5 py-2">प्रकार</th>
                  <th class="px-2.5 py-2">नाव / तपशील</th>
                  <th class="px-2.5 py-2">मोबाईल</th>
                  <th class="px-2.5 py-2">Deleted By</th>
                  <th class="px-2.5 py-2">वेळ</th>
                  <th class="px-2.5 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody id="central-archive-tbody">${rows}</tbody>
            </table>
          </div>
        </section>
      `;
    }

    function renderPage6ArchiveTab() {
      return `<div class="space-y-4">${renderAdminArchiveHubCard()}${renderMasterVaultCard()}</div>`;
    }

    // Hook central archive into existing delete functions safely
    (function hookDeleteFunctionsToArchive() {
      if (typeof deleteApprovedMemberLinkedById === 'function') {
        const _origDelMem = deleteApprovedMemberLinkedById;
        window.deleteApprovedMemberLinkedById = function(id) {
          const m = (state.memberAccounts || []).find(x => x.id === id);
          if (m) archiveDeletedRecord('memberAccounts', m, 'memberAccounts');
          return _origDelMem.apply(this, arguments);
        };
      }
      if (typeof deleteKaryakartaDeposit === 'function') {
        const _origDelDep = deleteKaryakartaDeposit;
        window.deleteKaryakartaDeposit = function(depId, kName) {
          const d = (state.karyakartaDeposits || []).find(x => x.id === depId);
          if (d) archiveDeletedRecord('karyakartaDeposits', d, 'karyakartaDeposits');
          return _origDelDep.apply(this, arguments);
        };
      }
      if (typeof deleteTrustGeneralTx === 'function') {
        const _orig = deleteTrustGeneralTx;
        window.deleteTrustGeneralTx = function(id) {
          const t = (state.trustGeneralTx || []).find(x => x.id === id);
          if (t) archiveDeletedRecord('trustGeneralTx', t, 'trustGeneralTx');
          return _orig.apply(this, arguments);
        };
      }
      if (typeof deleteBankCashEntry === 'function') {
        const _orig = deleteBankCashEntry;
        window.deleteBankCashEntry = function(id) {
          const b = (state.bankCashLedger || []).find(x => x.id === id);
          if (b) archiveDeletedRecord('bankCashLedger', b, 'bankCashLedger');
          return _orig.apply(this, arguments);
        };
      }
      if (typeof deleteTrustAsset === 'function') {
        const _orig = deleteTrustAsset;
        window.deleteTrustAsset = function(id) {
          const a = (state.trustAssets || []).find(x => x.id === id);
          if (a) archiveDeletedRecord('trustAssets', a, 'trustAssets');
          return _orig.apply(this, arguments);
        };
      }
      if (typeof deleteMeetingMinute === 'function') {
        const _orig = deleteMeetingMinute;
        window.deleteMeetingMinute = function(id) {
          const m = (state.meetingMinutes || []).find(x => x.id === id);
          if (m) archiveDeletedRecord('meetingMinutes', m, 'meetingMinutes');
          return _orig.apply(this, arguments);
        };
      }
      if (typeof deleteComplianceReminder === 'function') {
        const _orig = deleteComplianceReminder;
        window.deleteComplianceReminder = function(id) {
          const c = (state.complianceReminders || []).find(x => x.id === id);
          if (c) archiveDeletedRecord('complianceReminders', c, 'complianceReminders');
          return _orig.apply(this, arguments);
        };
      }
    })();

    // ==================== INITIALIZE ====================
    window.addEventListener('DOMContentLoaded', () => {
      applyOfficialLogos();
      ensureAllPassCodes();
      updateCountdown();
      selectLoginRole('member');
      backToRoleGrid();
      applyLoginVisibility();
      if (userSession.loggedIn) {
        renderAll();
        setTimeout(() => syncWithGoogleDrive(true), 500);
      } else {
        // Auto-pull latest Firebase data on login screen for new mobiles
        fetchLatestFromDriveBeforeCreate().catch(() => {});
      }
    });
// ==================== KARYAKARTA PAYMENT CONFIRMATION TAB (PAGE 8) ====================
    let payConfirmMemberFilter = '';

    function getPendingPaymentConfirmationCount() {
      const feeCount = (state.memberAccounts || []).filter(m => m && isFeeConfirmationForMe(m)).length;
      const pendingVargani = getVisibleVargani().filter(v => v && v.status !== 'Paid').length;
      const pendingDon = getVisibleDonations().filter(d => d && d.status !== 'Paid').length;
      return feeCount + pendingVargani + pendingDon;
    }

    function onPayConfirmMemberSelect(profileId) {
      const profiles = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const p = profiles.find(x => String(x.id) === String(profileId));
      const nameEl = document.getElementById('kpc-name');
      const mobEl = document.getElementById('kpc-mobile');
      const famEl = document.getElementById('kpc-family');
      if (!p) return;
      if (nameEl) nameEl.value = p.fullName || p.name || '';
      if (mobEl) mobEl.value = normMobile10(p.mobile || '');
      if (famEl) {
        const famCnt = 1 + (Array.isArray(p.familyMembers) ? p.familyMembers.length : 0);
        famEl.value = String(Math.max(1, famCnt));
      }
    }

    async function receiveRegisteredMemberVarganiPayment() {
      const name = requireInput('kpc-name', 'सदस्याचे पूर्ण नाव');
      if (!name) return;
      const mobile = normMobile10(document.getElementById('kpc-mobile')?.value || '');
      if (!mobile || mobile.length !== 10) {
        showToast('कृपया वैध १० अंकी मोबाईल नंबर टाका.', true);
        document.getElementById('kpc-mobile')?.focus();
        return;
      }
      const varganiAmount = Math.max(0, Number(document.getElementById('kpc-amount')?.value) || 0);
      const extraPasses = Math.max(0, Math.floor(Number(document.getElementById('kpc-extra-passes')?.value) || 0));
      const familyCount = Math.max(1, Math.floor(Number(document.getElementById('kpc-family')?.value) || 1));
      const mode = document.getElementById('kpc-mode')?.value || 'Cash';
      const remark = (document.getElementById('kpc-remark')?.value || '').trim();

      if (varganiAmount <= 0) {
        showToast('कृपया योग्य वर्गणी रक्कम (₹) टाका.', true);
        return;
      }

      await fetchLatestFromDriveBeforeCreate();
      if (!Array.isArray(state.registrations.vargani)) state.registrations.vargani = [];

      const dupKpcV = state.registrations.vargani.find(v =>
        v && (
          (mobile && normMobile10(v.mobile) === mobile) ||
          (name && String(v.name || '').trim().toLowerCase() === name.toLowerCase())
        )
      );
      if (dupKpcV) {
        showToast(`You have already paid! (${dupKpcV.name} यांची वर्गणी आधीच नोंदवलेली आहे — पावती: ${dupKpcV.receiptNo || '-'})`, true);
        return;
      }

      const receiptNo = getNextVarganiReceiptNo();
      const totalPasses = 1 + extraPasses;
      const takenPasses = new Set();
      const passCodes = [];
      for (let i = 0; i < totalPasses; i++) {
        const code = getNextPassCode(takenPasses);
        takenPasses.add(code.toUpperCase());
        passCodes.push(code);
      }

      const nowTs = Date.now();
      const haldiAmount = extraPasses * EXTRA_HALDI_PASS_RATE;
      const newRec = {
        id: uid('V'),
        receiptNo,
        name,
        mobile,
        familyCount,
        varganiAmount,
        extraHaldiPasses: extraPasses,
        haldiAmount,
        amount: varganiAmount + haldiAmount,
        mode,
        status: 'Paid',
        receiverName: userSession.name || 'कार्यकर्ता',
        remark,
        passCodes,
        laniClaims: {},
        date: new Date().toLocaleDateString('mr-IN'),
        createdAt: nowTs,
        updatedAt: nowTs
      };

      state.registrations.vargani.push(newRec);
      recordUsedNumbersFromState();
      saveState();
      renderAll();
      showToast(`✔ ${name} यांचे ${formatINR(newRec.amount)} (${mode}) पेमेंट Confirm झाले! पावती क्र.: ${receiptNo}`);
    }

    function confirmPendingVarganiPayment(varganiId) {
      const rec = (state.registrations.vargani || []).find(v => v.id === varganiId);
      if (!rec) return;
      const modeSel = document.getElementById(`kpc-mode-${varganiId}`);
      if (modeSel && modeSel.value) rec.mode = modeSel.value;
      rec.status = 'Paid';
      rec.receiverName = rec.receiverName || userSession.name || 'कार्यकर्ता';
      rec.date = new Date().toLocaleDateString('mr-IN');
      rec.updatedAt = Date.now();

      const parts = getVarganiParts(rec);
      if (!Array.isArray(rec.passCodes)) rec.passCodes = [];
      const taken = new Set(rec.passCodes.map(c => String(c || '').toUpperCase()));
      while (rec.passCodes.length < parts.totalPasses) {
        const code = getNextPassCode(taken);
        taken.add(code.toUpperCase());
        rec.passCodes.push(code);
      }

      recordUsedNumbersFromState();
      saveState();
      renderAll();
      showToast(`✔ ${rec.name} यांची ${formatINR(parts.totalAmt)} वर्गणी Confirm (Paid) झाली! पावती तयार आहे.`);
      if (typeof openReceiptModal === 'function') openReceiptModal(rec.id);
    }

    function confirmPendingDonationPayment(donationId) {
      const rec = (state.registrations.donations || []).find(d => d.id === donationId);
      if (!rec) return;
      const modeSel = document.getElementById(`kpc-dmode-${donationId}`);
      if (modeSel && modeSel.value) rec.mode = modeSel.value;
      rec.status = 'Paid';
      rec.receiverName = rec.receiverName || userSession.name || 'कार्यकर्ता';
      rec.date = new Date().toLocaleDateString('mr-IN');
      rec.updatedAt = Date.now();
      saveState();
      renderAll();
      showToast(`✔ ${rec.name} यांची ${formatINR(rec.amount)} देणगी Confirm (Paid) झाली! पावती तयार आहे.`);
      if (typeof openDonationReceiptModal === 'function') openDonationReceiptModal(rec.id);
    }

    function rejectPendingVarganiPayment(varganiId) {
      const rec = (state.registrations.vargani || []).find(v => v.id === varganiId);
      if (!rec) return;
      openConfirmModal(
        'पेमेंट मिळाले नाही (Not Received / Reject)?',
        `'${rec.name}' (${rec.receiptNo || '-'}) यांची ${formatINR(getVarganiParts(rec).totalAmt)} वर्गणी मिळाली नसल्यास ही नोंद Reject करून काढायची का? (यानंतर सदस्य पुन्हा पेमेंट सबमिट करू शकतील.)`,
        () => {
          if (typeof archiveDeletedRecord === 'function') archiveDeletedRecord('vargani', rec, 'vargani', { reason: 'Payment Not Received / Rejected by Karyakarta' });
          if (typeof markDeleted === 'function') markDeleted(varganiId);
          state.registrations.vargani = (state.registrations.vargani || []).filter(v => v.id !== varganiId);
          saveState();
          renderAll();
          showToast(`✕ ${rec.name} यांचे वर्गणी पेमेंट Not Received (Reject) केले गेले.`);
          if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
        }
      );
    }

    function rejectPendingDonationPayment(donationId) {
      const rec = (state.registrations.donations || []).find(d => d.id === donationId);
      if (!rec) return;
      openConfirmModal(
        'देणगी पेमेंट मिळाले नाही (Not Received / Reject)?',
        `'${rec.name}' (${rec.receiptNo || '-'}) यांची ${formatINR(rec.amount)} देणगी मिळाली नसल्यास ही नोंद Reject करून काढायची का?`,
        () => {
          if (typeof archiveDeletedRecord === 'function') archiveDeletedRecord('donations', rec, 'donations', { reason: 'Payment Not Received / Rejected by Karyakarta' });
          if (typeof markDeleted === 'function') markDeleted(donationId);
          state.registrations.donations = (state.registrations.donations || []).filter(d => d.id !== donationId);
          saveState();
          renderAll();
          showToast(`✕ ${rec.name} यांचे देणगी पेमेंट Not Received (Reject) केले गेले.`);
          if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
        }
      );
    }

    let page8SubCardOpen = false;
    let page8ActiveSubTab = 'regfee';

    function openPage8SubCard(tabId) {
      page8ActiveSubTab = tabId || 'regfee';
      page8SubCardOpen = true;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function closePage8SubCard() {
      page8SubCardOpen = false;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderPage8KaryakartaPaymentConfirmation() {
      const mList = Array.isArray(state.memberAccounts) ? state.memberAccounts : [];
      const pendingFeeList = mList.filter(m => m && isFeeConfirmationForMe(m));

      const myVargani = getVisibleVargani();
      const pendingVargani = myVargani.filter(v => v && v.status !== 'Paid');
      const paidVargani = myVargani.filter(v => v && v.status === 'Paid');
      const pendingDonations = getVisibleDonations().filter(d => d && d.status !== 'Paid');

      const profiles = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const q = payConfirmMemberFilter.trim().toLowerCase();
      const filteredProfiles = q
        ? profiles.filter(p =>
            String(p.fullName || p.name || '').toLowerCase().includes(q) ||
            String(p.mobile || '').includes(q) ||
            String(p.membershipId || '').toLowerCase().includes(q)
          )
        : profiles;

      const myStats = getKaryakartaStats(userSession.name || '');

      const cards = [
        { id: 'regfee', label: `नवीन सदस्य फी (${pendingFeeList.length})`, sub: 'Fee Confirmation', bg: 'bg-blue-100', icon: '💳' },
        { id: 'pending', label: `प्रलंबित पेमेंट (${pendingVargani.length + pendingDonations.length})`, sub: 'वर्गणी / देणगी बाकी', bg: 'bg-amber-100', icon: '⏳' },
        { id: 'confirmed', label: `Confirm यादी (${paidVargani.length})`, sub: 'पूर्ण झालेली पेमेंट्स', bg: 'bg-emerald-100', icon: '✅' }
      ];

      if (!page8SubCardOpen) {
        return `
          <div class="space-y-5 ufx-animate-page">
            <div class="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-base sm:text-lg font-bold text-navy">💳 पेमेंट कन्फर्मेशन (Payment Confirmation)</h2>
                <p class="text-xs text-gray-600 mt-0.5">एकूण संकलन: ${formatINR(myStats.collected)} • 📱 UPI: ${formatINR(myStats.upiPaid)} • 💵 Cash: ${formatINR(myStats.cashPaid)}</p>
              </div>
            </div>
            <div class="smm-tile-grid">
              ${cards.map(c => `
                <button type="button" onclick="openPage8SubCard('${c.id}')" class="smm-tile-card">
                  <div class="smm-tile-circle ${c.bg} text-3xl">${c.icon}</div>
                  <div class="smm-tile-title">${esc(c.label)}</div>
                  <div class="text-[11px] text-gray-500 mt-1">${esc(c.sub)}</div>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      const activeCard = cards.find(c => c.id === page8ActiveSubTab) || cards[0];
      let innerHtml = '';
      if (activeCard.id === 'regfee') {
        innerHtml = `<section class="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
            <h3 class="text-sm font-bold text-blue-950">1. नवीन सदस्य फी Confirmation (${pendingFeeList.length})</h3>
            ${pendingFeeList.length === 0
              ? `<p class="text-xs text-gray-600 bg-white p-3 rounded-lg border border-blue-100">✔ सध्या कोणतेही प्रलंबित नवीन सदस्य फी पेमेंट नाही.</p>`
              : `<div class="space-y-2">
                  ${pendingFeeList.map(m => `
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-lg bg-white border border-blue-200 text-xs">
                      <div>
                        <div class="font-bold text-navy text-sm">${esc(m.name || 'सदस्य')} — <span class="text-emerald-700">${formatINR(m.feeAmount || 0)}</span> (${esc(m.feeMode || 'Cash')})</div>
                        <div class="text-[11px] text-gray-600 mt-0.5">📱 ${esc(m.mobile || '-')}${m.area ? ' • 📍 ' + esc(m.area) : ''}${m.feeRef ? ' • Ref: ' + esc(m.feeRef) : ''}</div>
                      </div>
                      <div class="flex flex-wrap gap-1.5 shrink-0">
                        <button type="button" onclick="confirmMemberFeePayment('${esc(m.id)}')"
                          class="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700">
                          ✔ Payment Received
                        </button>
                        <button type="button" onclick="rejectMemberFeePayment('${esc(m.id)}')"
                          class="px-2.5 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100">
                          ↩ नाकारा
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>`
            }
          </section>

          `;
      } else if (activeCard.id === 'pending') {
        innerHtml = `<section class="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-3">
            <h3 class="text-sm font-bold text-amber-950">2. प्रलंबित वर्गणी / देणगी Confirm करा (${pendingVargani.length + pendingDonations.length})</h3>
            ${pendingVargani.length === 0 && pendingDonations.length === 0
              ? `<p class="text-xs text-gray-600 bg-white p-3 rounded-lg border border-amber-100">✔ तुमच्याकडे कोणतीही बाकी (Pending) वर्गणी किंवा देणगी नोंद नाही.</p>`
              : `<div class="space-y-2">
                  ${pendingVargani.map(v => {
                    const parts = getVarganiParts(v);
                    return `
                      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-white border border-amber-200 text-xs">
                        <div>
                          <div class="font-bold text-navy">${esc(v.name)} <span class="font-mono text-[11px] text-gray-500">(${esc(v.receiptNo || '-')})</span> ${v.submittedByMember ? '<span class="px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 text-[10px] font-bold">📲 Member कडून</span>' : ''}</div>
                          <div class="text-[11px] text-gray-600">वर्गणी: <strong>${formatINR(parts.totalAmt)}</strong> • 📱 ${esc(v.mobile || '-')}${v.utrNo ? ' • <span class="font-mono text-emerald-700 font-semibold">UTR: ' + esc(v.utrNo) + '</span>' : ''}</div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                          <select id="kpc-mode-${esc(v.id)}" class="px-2 py-1.5 text-xs bg-white border border-stone-300 rounded-lg">
                            <option value="Cash" ${v.mode !== 'UPI' ? 'selected' : ''}>💵 Cash</option>
                            <option value="UPI" ${v.mode === 'UPI' ? 'selected' : ''}>📱 UPI</option>
                          </select>
                          <button type="button" onclick="confirmPendingVarganiPayment('${esc(v.id)}')"
                            class="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700">
                            ✔ Confirm Paid
                          </button>
                          <button type="button" onclick="rejectPendingVarganiPayment('${esc(v.id)}')" title="पेमेंट मिळाले नसल्यास Reject करा"
                            class="px-3 py-1.5 text-xs font-bold text-red-700 bg-red-50 border border-red-300 rounded-lg hover:bg-red-100">
                            ✕ Not Received
                          </button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                  ${pendingDonations.map(d => `
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-white border border-amber-200 text-xs">
                      <div>
                        <div class="font-bold text-navy">${esc(d.name)} <span class="text-[11px] text-amber-800">(देणगी • ${esc(d.receiptNo || '-')})</span> ${d.submittedByMember ? '<span class="px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 text-[10px] font-bold">📲 Member कडून</span>' : ''}</div>
                        <div class="text-[11px] text-gray-600">रक्कम: <strong>${formatINR(d.amount)}</strong>${d.purpose ? ' • ' + esc(d.purpose) : ''} • 📱 ${esc(d.mobile || '-')}${d.utrNo ? ' • <span class="font-mono text-emerald-700 font-semibold">UTR: ' + esc(d.utrNo) + '</span>' : ''}</div>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <select id="kpc-dmode-${esc(d.id)}" class="px-2 py-1.5 text-xs bg-white border border-stone-300 rounded-lg">
                          <option value="Cash" ${d.mode !== 'UPI' ? 'selected' : ''}>💵 Cash</option>
                          <option value="UPI" ${d.mode === 'UPI' ? 'selected' : ''}>📱 UPI</option>
                        </select>
                        <button type="button" onclick="confirmPendingDonationPayment('${esc(d.id)}')"
                          class="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700">
                          ✔ Confirm Paid
                        </button>
                        <button type="button" onclick="rejectPendingDonationPayment('${esc(d.id)}')" title="पेमेंट मिळाले नसल्यास Reject करा"
                          class="px-3 py-1.5 text-xs font-bold text-red-700 bg-red-50 border border-red-300 rounded-lg hover:bg-red-100">
                          ✕ Not Received
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>`
            }
          </section>

          `;
      } else {
        innerHtml = `<section class="rounded-xl border border-stone-200 bg-white p-4 space-y-2.5">
            <h3 class="text-sm font-bold text-navy">3. Confirm केलेली पेमेंट्स (${paidVargani.length})</h3>
            ${paidVargani.length === 0
              ? `<p class="text-xs text-gray-500">अद्याप कोणतीही Confirm केलेली पेमेंट नोंद नाही.</p>`
              : `<div class="divide-y divide-stone-100 text-xs">
                  ${paidVargani.slice().reverse().map(v => {
                    const parts = getVarganiParts(v);
                    return `
                      <div class="py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div class="font-bold text-navy">${esc(v.name)} <span class="font-mono text-[11px] text-gray-500">(${esc(v.receiptNo || '-')})</span></div>
                          <div class="text-[11px] text-gray-500">${esc(v.date || '-')} • ${v.mode === 'UPI' ? '📱 UPI' : '💵 Cash'} • <strong>${formatINR(parts.totalAmt)}</strong></div>
                        </div>
                        <div class="flex items-center gap-1.5">
                          <button type="button" onclick="openReceiptModal('${esc(v.id)}')"
                            class="px-2.5 py-1 text-[11px] font-semibold text-white bg-navy rounded-lg hover:bg-navy-light">
                            🧾 पावती
                          </button>
                          <button type="button" onclick="openHaldiPassModal('${esc(v.id)}')"
                            class="px-2.5 py-1 text-[11px] font-semibold text-amber-950 bg-amber-100 border border-amber-300 rounded-lg hover:bg-amber-200">
                            🎟️ पास (${parts.totalPasses})
                          </button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>`
            }
          </section>
`;
      }

      return `
        <div class="space-y-4 ufx-animate-page">
          <div class="smm-view-topbar">
            <button type="button" onclick="closePage8SubCard()"
              class="px-4 py-2 text-xs sm:text-sm font-bold text-white bg-navy hover:bg-navy-light rounded-xl shadow-xs transition">
              ← सर्व पेमेंट कार्ड्स (Back)
            </button>
            <span class="text-xs sm:text-sm font-bold text-navy truncate">${esc(activeCard.label)}</span>
          </div>
          ${innerHtml}
        </div>
      `;
    }
