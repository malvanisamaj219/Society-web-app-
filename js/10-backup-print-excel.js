// Module: js/10-backup-print-excel.js | Backup Export/Import, Reset, Modular Print System, Excel (.xlsx) Export Engine (Lines 12816-14725)
    // ==================== BACKUP EXPORT / IMPORT / AUTHORISED RESET ====================
    const LAST_BACKUP_META_KEY = 'smm_sammelan_2027_last_backup_iso';
    function refreshBackupStatusBadge() {
      const badgeEl = document.getElementById('sidebar-backup-badge');
      if (!badgeEl) return;
      try {
        const rawIso = localStorage.getItem(LAST_BACKUP_META_KEY);
        if (!rawIso) {
          badgeEl.textContent = '💾 शेवटचा JSON बॅकअप: अद्याप घेतलेला नाही';
          badgeEl.className = 'pt-1.5 border-t border-stone-200/70 text-[10px] text-amber-800 font-semibold';
          return;
        }
        const dt = new Date(rawIso);
        const daysOld = Math.floor((Date.now() - dt.getTime()) / (1000 * 60 * 60 * 24));
        const fmt = dt.toLocaleString('mr-IN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        if (daysOld >= 7) {
          badgeEl.textContent = `⚠️ JSON बॅकअप जुना (${daysOld} दिवस): ${fmt}`;
          badgeEl.className = 'pt-1.5 border-t border-stone-200/70 text-[10px] text-red-700 font-bold';
        } else {
          badgeEl.textContent = `✔ शेवटचा JSON बॅकअप: ${fmt}`;
          badgeEl.className = 'pt-1.5 border-t border-stone-200/70 text-[10px] text-emerald-700 font-semibold';
        }
      } catch (e) {}
    }

    function exportBackup() {
      if (typeof isMemberRole === 'function' && isMemberRole()) { showToast('हा पर्याय सदस्यांसाठी उपलब्ध नाही.', 'warning'); return; }
      try { localStorage.setItem(LAST_BACKUP_META_KEY, new Date().toISOString()); } catch (e) {}
      refreshBackupStatusBadge();
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SMM_Trust_All_Sammelans_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('बॅकअप JSON फाईल डाउनलोड झाली');
    }

    function importBackup(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (e) {
        try {
          const parsed = JSON.parse(e.target.result);
          if (!parsed.committees || !parsed.tasks) {
            throw new Error('Invalid structure');
          }
          const def = getDefaultState();
          state = {
            ...def,
            ...parsed,
            filters: { ...def.filters, ...(parsed.filters || {}) },
            orgLeadership: { ...def.orgLeadership, ...(parsed.orgLeadership || {}) },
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
          saveState();
          renderAll();
          showToast('बॅकअप यशस्वीरित्या रिस्टोअर झाला');
        } catch (err) {
          showToast('चुकीची JSON बॅकअप फाईल आहे', true);
        }
        event.target.value = '';
      };
      reader.readAsText(file);
    }

    function openResetModal() {
      document.getElementById('reset-pin-input').value = '';
      document.getElementById('reset-text-input').value = '';
      const errEl = document.getElementById('reset-error-msg');
      errEl.textContent = '';
      errEl.classList.add('hidden');

      const modal = document.getElementById('reset-auth-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.getElementById('reset-pin-input').focus();
    }

    function closeResetModal() {
      const modal = document.getElementById('reset-auth-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function confirmAuthorizedReset() {
      const enteredPin = document.getElementById('reset-pin-input').value.trim();
      const enteredText = document.getElementById('reset-text-input').value.trim();
      const errEl = document.getElementById('reset-error-msg');

      if (enteredPin !== getAdminPin()) {
        errEl.textContent = 'चुकीचा Admin PIN! फक्त अधिकृत व्यक्तीच डेटा रीसेट करू शकते.';
        errEl.classList.remove('hidden');
        return;
      }

      if (enteredText !== 'RESET') {
        errEl.textContent = 'पुष्टीसाठी मोठ्या अक्षरात RESET टाईप करा.';
        errEl.classList.remove('hidden');
        return;
      }

      // Safety: Reset chya aadhi aapoap backup download kara
      exportBackup();

      // Collect all existing dynamic IDs as tombstones so Drive sync does not bring back old data
      const allOldIds = new Set(Array.isArray(state.deletedIds) ? state.deletedIds : []);
      ['vargani', 'donations', 'students', 'cultural', 'sweetDonors', 'seniorCitizens'].forEach(k => {
        (state.registrations && state.registrations[k] || []).forEach(x => { if (x && x.id) allOldIds.add(x.id); });
      });
      (state.karyakartaDeposits || []).forEach(x => { if (x && x.id) allOldIds.add(x.id); });
      (state.escalations || []).forEach(x => { if (x && x.id) allOldIds.add(x.id); });

      const preservedPins = state.securityPins ? { ...state.securityPins } : getDefaultState().securityPins;
      state = getDefaultState();
      state.deletedIds = Array.from(allOldIds);
      state.securityPins = preservedPins;
      saveState();
      renderAll();
      closeResetModal();
      showToast('बॅकअप सेव्ह झाला आणि सर्व डेटा कायमचा रीसेट केला गेला');
    }

    function openConfirmModal(title, message, onConfirm) {
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-message').textContent = message;
      pendingModalAction = onConfirm;
      const modal = document.getElementById('custom-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeModal() {
      const modal = document.getElementById('custom-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      pendingModalAction = null;
    }

    document.getElementById('modal-confirm-btn').addEventListener('click', () => {
      if (typeof pendingModalAction === 'function') {
        pendingModalAction();
      }
      closeModal();
    });

    // ==================== MODULAR & FINANCIAL PRINT SYSTEM ====================
    let activePrintSections = ['karyakarta_collections'];

    const PRINT_MODULE_CATALOG = [
      {
        id: 'karyakarta_collections',
        group: 'financial',
        title: '१. कार्यकर्तानिहाय संकलन व जमा-बाकी सविस्तर यादी (Karyakarta-wise Collection List)',
        desc: 'प्रत्येक कार्यकर्त्याचे नाव, पावती क्र. (Receipt No.), तारीख, सदस्य नाव, मोबाईल, रक्कम, व्यवहार माध्यम (UPI / Cash / Bank / Cheque), जमा व देणे बाकी हिशेब.',
        roles: ['khajindar', 'admin', 'karyakarta']
      },
      {
        id: 'income_summary',
        group: 'financial',
        title: '२. उत्पन्न स्रोतनिहाय व UPI/Cash ताळमेळ अहवाल (Income & Mode Statement)',
        desc: 'मागील शिल्लक, वर्गणी, हेतूनिहाय देणग्या, इतर जमा, तसेच एकूण UPI, Cash व बँक संकलनाचा संपूर्ण ताळमेळ.',
        roles: ['khajindar', 'admin']
      },
      {
        id: 'budget',
        group: 'financial',
        title: '३. अंदाजपत्रक व खर्च-आगाऊ हिशेब पत्रक (Budget & Expenses Statement)',
        desc: 'खर्चाचा विषय, विक्रेता, अंदाजित खर्च, प्रत्यक्ष खर्च, आगाऊ रक्कम, देणे बाकी व निव्वळ शिल्लक.',
        roles: ['khajindar', 'admin']
      },
      {
        id: 'vargani',
        group: 'financial',
        title: '४. संपूर्ण वर्गणी नोंदणी यादी (Detailed Vargani Register)',
        desc: 'पावती क्र., दिनांक, सदस्याचे नाव, मोबाईल, कुटुंब व्यक्ती, वर्गणी रक्कम, अतिरिक्त पास रक्कम, एकूण रक्कम, माध्यम (UPI/Cash), स्थिती व स्वीकारणारे.',
        roles: ['khajindar', 'admin', 'karyakarta']
      },
      {
        id: 'donations',
        group: 'financial',
        title: '५. संपूर्ण देणगी नोंदणी यादी (Detailed Donations Register)',
        desc: 'पावती क्र., दिनांक, देणगीदाराचे नाव, मोबाईल, देणगीचा हेतू (Purpose), तपशील, रक्कम, माध्यम, स्थिती व स्वीकारणारे.',
        roles: ['khajindar', 'admin', 'karyakarta']
      },
      {
        id: 'memberDirectory',
        group: 'modules',
        title: '६. नोंदणीकृत सदस्य व कुटुंब निर्देशिका (Member & Family Directory)',
        desc: 'कुटुंब प्रमुखाचे नाव, मोबाईल, मूळ गाव/तालुका, अहमदाबाद पत्ता, शिक्षण/व्यवसाय व कुटुंबातील सर्व सदस्यांची नावे.',
        roles: ['khajindar', 'admin', 'karyakarta', 'member']
      },
      {
        id: 'laniPasses',
        group: 'modules',
        title: '७. हळदीकुंकू व लाणी QR पास यादी (Haldi Kunku & Lani Pass Status)',
        desc: 'पावती क्र., सदस्याचे नाव, मोबाईल, एकूण पास संख्या, पास कोड्स व लाणी मिळाल्याची स्थिती.',
        roles: ['khajindar', 'admin', 'karyakarta']
      },
      {
        id: 'students',
        group: 'modules',
        title: '८. विद्यार्थी गुणगौरव यादी (Students Felicitation List)',
        desc: 'विद्यार्थ्याचे नाव, पालकांचे नाव, परीक्षा (१०वी/१२वी/डिग्री), टक्केवारी, गुणपत्रिका व भेटवस्तू स्थिती.',
        roles: ['khajindar', 'admin', 'karyakarta', 'member']
      },
      {
        id: 'cultural',
        group: 'modules',
        title: '९. सांस्कृतिक कार्यक्रम यादी (Cultural Program Lineup)',
        desc: 'सादरीकरण क्रम, कलाकार/ग्रुप नाव, प्रकार, गाण्याचे नाव, कालावधी (मिनिटे), ट्रॅक स्थिती व संपर्क.',
        roles: ['khajindar', 'admin', 'karyakarta', 'member']
      },
      {
        id: 'sweetDonors',
        group: 'modules',
        title: '१०. स्वीट बॅनर देणगीदार यादी (Sweet Donors Banner List)',
        desc: 'बॅनरसाठी अचूक देणगीदाराचे नाव, रक्कम/मिठाई तपशील व नाव तपासणी स्थिती.',
        roles: ['khajindar', 'admin', 'karyakarta', 'member']
      },
      {
        id: 'seniorCitizens',
        group: 'modules',
        title: '११. वरिष्ठ नागरिक सत्कार यादी (Senior Citizens Felicitation List)',
        desc: 'वरिष्ठ नागरिकाचे नाव, वय, मूळ गाव/तालुका, मोबाईल, विशेष परिचय व सत्कार स्थिती.',
        roles: ['khajindar', 'admin', 'karyakarta', 'member']
      },
      {
        id: 'committees',
        group: 'modules',
        title: '१२. कमिटी रचना, पदाधिकारी व मंजूर कार्यकर्ता यादी (Leadership & Committees)',
        desc: 'मुख्य पदाधिकारी, मंजूर कार्यकर्ते व सर्व ५ कमिट्यांचे सीनियर-तरुण सदस्य व संपर्क.',
        roles: ['khajindar', 'admin', 'karyakarta', 'member']
      }
    ];

    function getAllowedPrintModules() {
      const role = userSession.role || 'member';
      return PRINT_MODULE_CATALOG.filter(m => m.roles.includes(role));
    }

    function openPrintOptionsModal(defaultModuleId = null) {
      if (typeof isMemberRole === 'function' && isMemberRole()) { showToast('सदस्यांसाठी प्रिंट / Excel पर्याय उपलब्ध नाही.', 'warning'); return; }
      const modal = document.getElementById('print-options-modal');
      if (!modal) return;

      const allowed = getAllowedPrintModules();
      const finFilterBox = document.getElementById('print-financial-filters');
      const finPresetBtn = document.getElementById('btn-print-sel-fin');
      if (finFilterBox) finFilterBox.classList.toggle('hidden', isMemberRole());
      if (finPresetBtn) finPresetBtn.classList.toggle('hidden', isMemberRole());

      // Populate Karyakarta filter dropdown
      const krkSel = document.getElementById('print-filter-karyakarta');
      if (krkSel) {
        if (isKaryakartaRole()) {
          const myNm = userSession.name || 'स्वतःचे संकलन';
          krkSel.innerHTML = `<option value="${esc(myNm)}">${esc(myNm)} (फक्त स्वतःचे संकलन)</option>`;
        } else {
          const namesMap = new Map();
          (state.karyakartas || []).forEach(k => {
            const nm = String(k.name || '').trim();
            if (nm && !namesMap.has(nm.toLowerCase())) namesMap.set(nm.toLowerCase(), nm);
          });
          (state.registrations.vargani || []).forEach(v => {
            const nm = String(v.receiverName || '').trim();
            if (nm && !namesMap.has(nm.toLowerCase())) namesMap.set(nm.toLowerCase(), nm);
          });
          (state.registrations.donations || []).forEach(d => {
            const nm = String(d.receiverName || '').trim();
            if (nm && !namesMap.has(nm.toLowerCase())) namesMap.set(nm.toLowerCase(), nm);
          });
          (state.karyakartaDeposits || []).forEach(dep => {
            const nm = String(dep.karyakartaName || '').trim();
            if (nm && !namesMap.has(nm.toLowerCase())) namesMap.set(nm.toLowerCase(), nm);
          });
          const sortedNames = Array.from(namesMap.values()).sort((a, b) => a.localeCompare(b));
          krkSel.innerHTML = `<option value="ALL">सर्व कार्यकर्ता एकत्रित (All - ${sortedNames.length})</option>` +
            sortedNames.map(nm => `<option value="${esc(nm)}">${esc(nm)}</option>`).join('');
        }
      }

      // Auto-select relevant module based on active page/tab if not explicitly passed
      let autoId = defaultModuleId;
      if (!autoId) {
        if (isMemberRole()) {
          autoId = 'memberDirectory';
        } else if (state.currentPage === 1) {
          autoId = 'memberDirectory';
        } else if (state.currentPage === 2) {
          autoId = 'committees';
        } else if (state.currentPage === 3) {
          autoId = state.regSubTab || 'vargani';
        } else if (state.currentPage === 4) {
          autoId = 'budget';
        } else if (state.currentPage === 5) {
          autoId = 'laniPasses';
        } else if (isKhajindarOrAdmin()) {
          autoId = 'karyakarta_collections';
        } else {
          autoId = allowed[0] ? allowed[0].id : 'memberDirectory';
        }
      }

      const listEl = document.getElementById('print-options-list');
      if (listEl) {
        listEl.innerHTML = allowed.map(mod => {
          const isChecked = mod.id === autoId;
          const isFin = mod.group === 'financial';
          return `
            <div class="flex items-start justify-between gap-3 p-3 rounded-xl border ${isFin ? 'border-emerald-200 bg-emerald-50/30' : 'border-gray-200 bg-gray-50/60'} hover:border-navy transition">
              <label class="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                <input type="checkbox" name="print-mod-chk" value="${mod.id}" ${isChecked ? 'checked' : ''}
                  class="mt-0.5 rounded border-gray-300 text-navy w-4 h-4 shrink-0" />
                <div class="min-w-0">
                  <div class="font-bold text-gray-900 text-xs sm:text-sm">${esc(mod.title)}</div>
                  <div class="text-[11px] text-gray-600 mt-0.5 leading-relaxed">${esc(mod.desc)}</div>
                </div>
              </label>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" onclick="exportSingleModuleExcel('${mod.id}')"
                  class="px-2.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-xs transition">
                  📊 Excel
                </button>
                <button type="button" onclick="printSingleModule('${mod.id}')"
                  class="px-2.5 py-1.5 text-xs font-semibold text-navy bg-white border border-navy/30 rounded-lg hover:bg-navy hover:text-white transition">
                  🖨️ प्रिंट
                </button>
              </div>
            </div>
          `;
        }).join('');
      }

      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closePrintOptionsModal() {
      const modal = document.getElementById('print-options-modal');
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    // ==================== EXCEL (.XLSX) EXPORT ENGINE ====================
    function _getActiveKaryakartaFilterForExport() {
      const sel = document.getElementById('print-filter-karyakarta');
      if (isKaryakartaRole()) return String(userSession.name || '').trim();
      const val = sel ? String(sel.value || 'ALL').trim() : 'ALL';
      return val === 'ALL' ? '' : val;
    }

    function _csvEscapeCell(v) {
      const str = String(v == null ? '' : v);
      return '"' + str.replace(/"/g, '""') + '"';
    }

    function _downloadCsvFallback(rows, filenameBase) {
      const csv = '\uFEFF' + rows.map(r => r.map(_csvEscapeCell).join(',')).join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filenameBase}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function buildExcelSheetData(modId) {
      const krkFilter = _getActiveKaryakartaFilterForExport().toLowerCase();
      const matchKrk = (name) => !krkFilter || String(name || '').trim().toLowerCase() === krkFilter;

      if (modId === 'memberDirectory') {
        const list = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
        const rows = [['क्र.', 'कुटुंब प्रमुख', 'मोबाईल', 'विभाग / एरिया', 'मूळ गाव', 'पत्ता', 'एकूण सदस्य', 'कुटुंबातील सदस्य नावे']];
        list.forEach((p, idx) => {
          const fm = Array.isArray(p.familyMembers) ? p.familyMembers : [];
          const fmNames = fm.map(m => `${m.name || ''}${m.relation ? ' (' + m.relation + ')' : ''}`).filter(Boolean).join(', ');
          rows.push([
            idx + 1,
            p.fullName || p.name || '',
            p.mobile || '',
            p.area || '',
            p.gav || p.nativeVillage || '',
            p.address || '',
            1 + fm.length,
            fmNames
          ]);
        });
        return { sheetName: 'Members', rows };
      }

      if (modId === 'vargani') {
        const list = (state.registrations.vargani || []).filter(v => matchKrk(v.receiverName));
        const rows = [['क्र.', 'पावती क्र.', 'तारीख', 'सदस्य नाव', 'मोबाईल', 'रक्कम (₹)', 'पेमेंट पद्धत', 'स्थिती', 'स्वीकारणारा कार्यकर्ता', 'टिप']];
        list.forEach((v, idx) => {
          rows.push([
            idx + 1,
            v.receiptNo || '',
            v.date || '',
            v.name || '',
            v.mobile || '',
            Number(v.totalAmount != null ? v.totalAmount : (v.amount || 0)),
            v.mode || '',
            v.status || '',
            v.receiverName || '',
            v.note || v.remark || ''
          ]);
        });
        return { sheetName: 'Vargani', rows };
      }

      if (modId === 'donations') {
        const list = (state.registrations.donations || []).filter(d => matchKrk(d.receiverName));
        const rows = [['क्र.', 'पावती क्र.', 'तारीख', 'देणगीदार नाव', 'मोबाईल', 'देणगी प्रकार', 'रक्कम (₹)', 'पेमेंट पद्धत', 'स्वीकारणारा कार्यकर्ता', 'टिप']];
        list.forEach((d, idx) => {
          rows.push([
            idx + 1,
            d.receiptNo || '',
            d.date || '',
            d.name || '',
            d.mobile || '',
            d.purpose || d.category || d.type || '',
            Number(d.amount || 0),
            d.mode || '',
            d.receiverName || '',
            d.note || d.remark || ''
          ]);
        });
        return { sheetName: 'Donations', rows };
      }

      if (modId === 'students') {
        const list = state.registrations.students || [];
        const rows = [['क्र.', 'विद्यार्थी नाव', 'पालक नाव', 'परीक्षा / इयत्ता', 'निकाल / टक्केवारी', 'मोबाईल', 'गुणपत्रिका जमा', 'भेट दिली?']];
        list.forEach((st, idx) => {
          rows.push([
            idx + 1,
            st.name || '',
            st.parent || '',
            st.exam || '',
            st.result || '',
            st.mobile || '',
            st.marksheet || '',
            st.gift || ''
          ]);
        });
        return { sheetName: 'Students', rows };
      }

      if (modId === 'cultural') {
        const list = state.registrations.cultural || [];
        const rows = [['क्र.', 'सहभागी नाव', 'कार्यक्रम / कला प्रकार', 'गट / वय', 'मोबाईल', 'टिप']];
        list.forEach((c, idx) => {
          rows.push([
            idx + 1,
            c.name || c.participantName || '',
            c.item || c.program || c.category || c.type || '',
            c.group || c.age || '',
            c.mobile || '',
            c.note || c.notes || c.remark || ''
          ]);
        });
        return { sheetName: 'Cultural', rows };
      }

      if (modId === 'sweetDonors') {
        const list = state.registrations.sweetDonors || [];
        const rows = [['क्र.', 'देणगीदार नाव', 'स्वीट / वस्तू तपशील', 'प्राप्त झाले?']];
        list.forEach((sd, idx) => {
          rows.push([
            idx + 1,
            sd.name || '',
            sd.item || '',
            sd.checked || ''
          ]);
        });
        return { sheetName: 'Sweet_Donors', rows };
      }

      if (modId === 'seniorCitizens') {
        const list = state.registrations.seniorCitizens || [];
        const rows = [['क्र.', 'वरिष्ठ नागरिक नाव', 'वय', 'मूळ गाव', 'मोबाईल', 'सत्कार झाला?', 'टिप']];
        list.forEach((sc, idx) => {
          rows.push([
            idx + 1,
            sc.name || '',
            sc.age || '',
            sc.gav || '',
            sc.mobile || '',
            sc.honoured || '',
            sc.notes || ''
          ]);
        });
        return { sheetName: 'Senior_Citizens', rows };
      }

      if (modId === 'laniPasses') {
        const rows = [['क्र.', 'पावती क्र.', 'पास कोड', 'सदस्य नाव', 'मोबाईल', 'लाणी दिली?', 'वितरित वेळ']];
        let idx = 0;
        (state.registrations.vargani || []).forEach(v => {
          const passes = Array.isArray(v.haldiPasses) ? v.haldiPasses : (Array.isArray(v.laniPasses) ? v.laniPasses : []);
          if (passes.length === 0 && v.passCode) {
            idx++;
            rows.push([idx, v.receiptNo || '', v.passCode, v.name || '', v.mobile || '', v.laniGiven ? 'होय' : 'नाही', v.laniGivenAt || '']);
          } else {
            passes.forEach(p => {
              idx++;
              rows.push([idx, v.receiptNo || '', p.code || p.passCode || '', p.holderName || v.name || '', v.mobile || '', (p.redeemed || p.used || p.given) ? 'होय' : 'नाही', p.redeemedAt || p.givenAt || '']);
            });
          }
        });
        return { sheetName: 'Lani_Passes', rows };
      }

      if (modId === 'committees') {
        const list = state.committees || [];
        const rows = [['क्र.', 'कमिटी नाव', 'कार्यक्षेत्र', 'वरिष्ठ प्रमुख', 'मोबाईल', 'युवा प्रमुख', 'मोबाईल', 'स्वयंसेवक', 'टिप']];
        list.forEach((c, idx) => {
          rows.push([
            idx + 1,
            c.name || '',
            c.scope || '',
            c.seniorName || '',
            c.seniorMobile || '',
            c.youngName || '',
            c.youngMobile || '',
            c.volunteers || '',
            c.notes || ''
          ]);
        });
        return { sheetName: 'Committees', rows };
      }

      if (modId === 'budget') {
        const expenses = (state.budget && Array.isArray(state.budget.expenses)) ? state.budget.expenses : [];
        const rows = [['क्र.', 'खर्च प्रकार', 'विक्रेता / तपशील', 'अंदाजित (₹)', 'प्रत्यक्ष खर्च (₹)', 'आगाऊ (₹)', 'स्थिती']];
        expenses.forEach((e, idx) => {
          rows.push([
            idx + 1,
            e.category || '',
            e.vendor || '',
            Number(e.estimated || 0),
            Number(e.actual || 0),
            Number(e.advance || 0),
            e.status || ''
          ]);
        });
        return { sheetName: 'Budget_Expenses', rows };
      }

      if (modId === 'karyakarta_collections') {
        const map = new Map();
        const getEntry = (raw) => {
          const nm = String(raw || 'अज्ञात').trim() || 'अज्ञात';
          const key = nm.toLowerCase();
          if (!map.has(key)) map.set(key, { name: nm, vargani: 0, donations: 0, deposited: 0 });
          return map.get(key);
        };
        (state.registrations.vargani || []).forEach(v => {
          if (v.status === 'Paid' || !v.status) getEntry(v.receiverName).vargani += Number(v.totalAmount != null ? v.totalAmount : (v.amount || 0));
        });
        (state.registrations.donations || []).forEach(d => {
          getEntry(d.receiverName).donations += Number(d.amount || 0);
        });
        (state.karyakartaDeposits || []).forEach(dep => {
          getEntry(dep.karyakartaName).deposited += Number(dep.amount || 0);
        });
        const rows = [['क्र.', 'कार्यकर्ता नाव', 'वर्गणी (₹)', 'देणगी (₹)', 'एकूण संकलन (₹)', 'खजिनदाराकडे जमा (₹)', 'बाकी रक्कम (₹)']];
        let idx = 0;
        Array.from(map.values()).filter(x => matchKrk(x.name)).sort((a, b) => a.name.localeCompare(b.name)).forEach(x => {
          idx++;
          const total = x.vargani + x.donations;
          rows.push([idx, x.name, x.vargani, x.donations, total, x.deposited, total - x.deposited]);
        });
        return { sheetName: 'Karyakarta_Coll', rows };
      }

      if (modId === 'income_summary') {
        const vTotal = (state.registrations.vargani || []).filter(v => v.status === 'Paid' || !v.status).reduce((s, v) => s + Number(v.totalAmount != null ? v.totalAmount : (v.amount || 0)), 0);
        const dTotal = (state.registrations.donations || []).reduce((s, d) => s + Number(d.amount || 0), 0);
        const prevBal = Number((state.budget && state.budget.previousYearBalance) || 0);
        const otherDon = Number((state.budget && state.budget.otherDonations) || 0);
        const totalExp = ((state.budget && state.budget.expenses) || []).reduce((s, e) => s + Number(e.actual || 0), 0);
        const totalInc = prevBal + vTotal + dTotal + otherDon;
        const rows = [
          ['तपशील', 'रक्कम (₹)'],
          ['मागील वर्षाची शिल्लक', prevBal],
          ['एकूण वर्गणी संकलन', vTotal],
          ['एकूण देणगी संकलन', dTotal],
          ['इतर देणग्या', otherDon],
          ['एकूण जमा (Total Income)', totalInc],
          ['एकूण प्रत्यक्ष खर्च (Total Expense)', totalExp],
          ['निव्वळ शिल्लक (Net Balance)', totalInc - totalExp]
        ];
        return { sheetName: 'Income_Summary', rows };
      }

      return null;
    }

    function _extractTablesFromAppHtml(htmlStr, fallbackTitle) {
      const temp = document.createElement('div');
      temp.innerHTML = htmlStr || '';
      const tables = Array.from(temp.querySelectorAll('table'));
      if (tables.length === 0) return null;

      const allRows = [];
      const merges = [];
      let maxCols = 1;

      const trustName = (state.trustDetails && state.trustDetails.trustNameEnglish) || 'Sindhudurg Mitra Mandal Trust';
      const sammelanTitle = (typeof getActiveSammelan === 'function' && getActiveSammelan().title) || '';
      const todayStr = new Date().toLocaleDateString('mr-IN');
      const secHeadingEl = temp.querySelector('h2, h3');
      const secTitle = (secHeadingEl ? secHeadingEl.textContent : fallbackTitle || '').replace(/\s+/g, ' ').trim();

      allRows.push([`${trustName}${sammelanTitle ? ' — ' + sammelanTitle : ''}`]);
      allRows.push([`${secTitle}   |   तारीख: ${todayStr}`]);
      allRows.push([]);

      tables.forEach((tbl, tIdx) => {
        if (tIdx > 0) allRows.push([]);
        // If there is a subheading right before this table inside its wrapper, include it
        let subTitle = '';
        const prevEl = tbl.previousElementSibling || (tbl.parentElement && tbl.parentElement.previousElementSibling);
        if (prevEl && /^H[2-5]$/i.test(prevEl.tagName)) {
          subTitle = prevEl.textContent.replace(/\s+/g, ' ').trim();
          if (subTitle && subTitle !== secTitle) {
            allRows.push([subTitle]);
          }
        }

        const startRow = allRows.length;
        const grid = [];
        const trs = Array.from(tbl.querySelectorAll('tr'));
        trs.forEach((tr, rOffset) => {
          if (!grid[rOffset]) grid[rOffset] = [];
          let cIdx = 0;
          const cells = Array.from(tr.querySelectorAll('th, td'));
          cells.forEach(cell => {
            while (grid[rOffset][cIdx] !== undefined) cIdx++;
            const rawText = (cell.innerText || cell.textContent || '').replace(/\s+/g, ' ').trim();
            const colspan = Math.max(1, parseInt(cell.getAttribute('colspan') || '1', 10));
            const rowspan = Math.max(1, parseInt(cell.getAttribute('rowspan') || '1', 10));
            // Keep clean numeric value for pure INR/number cells where safe
            let val = rawText;
            const cleanedNum = rawText.replace(/[₹,\s]/g, '');
            if (cleanedNum !== '' && /^-?\d+(\.\d+)?$/.test(cleanedNum) && !/^0\d{5,}$/.test(cleanedNum) && cleanedNum.length < 10) {
              val = Number(cleanedNum);
            }
            grid[rOffset][cIdx] = val;
            for (let dr = 0; dr < rowspan; dr++) {
              if (!grid[rOffset + dr]) grid[rOffset + dr] = [];
              for (let dc = 0; dc < colspan; dc++) {
                if (dr === 0 && dc === 0) continue;
                grid[rOffset + dr][cIdx + dc] = '';
              }
            }
            if (colspan > 1 || rowspan > 1) {
              merges.push({
                s: { r: startRow + rOffset, c: cIdx },
                e: { r: startRow + rOffset + rowspan - 1, c: cIdx + colspan - 1 }
              });
            }
            cIdx += colspan;
            if (cIdx > maxCols) maxCols = cIdx;
          });
        });
        grid.forEach(row => allRows.push(row));
      });

      // Merge top banner title rows across full table width
      if (maxCols > 1) {
        merges.unshift({ s: { r: 1, c: 0 }, e: { r: 1, c: maxCols - 1 } });
        merges.unshift({ s: { r: 0, c: 0 }, e: { r: 0, c: maxCols - 1 } });
      }
      return { rows: allRows, merges, maxCols };
    }

    function _getSheetNameForMod(modId) {
      const names = {
        memberDirectory: 'Member_Directory',
        vargani: 'Vargani',
        donations: 'Donations',
        students: 'Students',
        cultural: 'Cultural',
        sweetDonors: 'Sweet_Donors',
        seniorCitizens: 'Senior_Citizens',
        laniPasses: 'Lani_Passes',
        committees: 'Committees',
        budget: 'Budget_Hisheb',
        karyakarta_collections: 'Karyakarta_Coll',
        income_summary: 'Income_Summary',
        mom: 'MOM'
      };
      return names[modId] || modId;
    }

    function _exportModulesToExcel(modIds, filenameBase) {
      const krkFilter = document.getElementById('print-filter-karyakarta')?.value || 'ALL';
      const statusFilter = document.getElementById('print-filter-status')?.value || 'ALL';
      const modeFilter = document.getElementById('print-filter-mode')?.value || 'ALL';
      const opts = {
        krkFilter: isKaryakartaRole() ? (userSession.name || 'ALL') : krkFilter,
        statusFilter,
        modeFilter
      };

      const sheets = [];
      modIds.forEach(id => {
        const modMeta = (typeof PRINT_MODULE_CATALOG !== 'undefined' ? PRINT_MODULE_CATALOG : []).find(m => m.id === id);
        let built = null;
        if (typeof buildPrintSectionHTML === 'function') {
          try {
            const htmlStr = buildPrintSectionHTML(id, opts);
            built = _extractTablesFromAppHtml(htmlStr, modMeta ? modMeta.title : id);
          } catch (e) {}
        }
        if (built && built.rows && built.rows.length > 0) {
          sheets.push({ sheetName: _getSheetNameForMod(id), rows: built.rows, merges: built.merges || [] });
        } else {
          const fallback = buildExcelSheetData(id);
          if (fallback) sheets.push({ sheetName: fallback.sheetName, rows: fallback.rows, merges: [] });
        }
      });

      if (sheets.length === 0) {
        showToast('Excel साठी किमान एक विभाग निवडा.', true);
        return;
      }
      const dateTag = new Date().toISOString().slice(0, 10);
      const fname = `${filenameBase}_${dateTag}`;

      if (typeof XLSX !== 'undefined' && XLSX.utils && XLSX.writeFile) {
        const wb = XLSX.utils.book_new();
        sheets.forEach(sh => {
          const ws = XLSX.utils.aoa_to_sheet(sh.rows);
          if (sh.merges && sh.merges.length > 0) {
            ws['!merges'] = sh.merges;
          }
          // Auto-size columns reasonably (skip merged banner rows 0-1 so width matches real data columns)
          const colWidths = [];
          sh.rows.forEach((r, rIdx) => {
            if (rIdx <= 1) return;
            r.forEach((cell, cIdx) => {
              const len = String(cell == null ? '' : cell).length;
              colWidths[cIdx] = Math.min(48, Math.max(colWidths[cIdx] || 10, len + 4));
            });
          });
          ws['!cols'] = colWidths.map(w => ({ wch: w }));
          const safeName = sh.sheetName.slice(0, 31).replace(/[\\/?*[\]:]/g, '_');
          XLSX.utils.book_append_sheet(wb, ws, safeName);
        });
        XLSX.writeFile(wb, `${fname}.xlsx`);
        showToast(`✔ App table format मध्ये Excel फाईल (${fname}.xlsx) डाउनलोड झाली!`);
      } else {
        const combinedRows = [];
        sheets.forEach((sh, i) => {
          if (i > 0) combinedRows.push([]);
          sh.rows.forEach(r => combinedRows.push(r));
        });
        _downloadCsvFallback(combinedRows, fname);
        showToast(`✔ CSV फाईल (${fname}.csv) डाउनलोड झाली (Excel मध्ये उघडू शकता)!`);
      }
    }

    function exportSingleModuleExcel(modId) {
      if (typeof isMemberRole === 'function' && isMemberRole()) { showToast('सदस्यांसाठी Excel डाउनलोड उपलब्ध नाही.', 'warning'); return; }
      const allowed = getAllowedPrintModules();
      if (!allowed.some(m => m.id === modId)) {
        showToast('तुम्हाला हा विभाग डाउनलोड करण्याची परवानगी नाही.', true);
        return;
      }
      _exportModulesToExcel([modId], `Sindhudurg_${modId}`);
    }

    function exportSelectedModulesExcel() {
      if (typeof isMemberRole === 'function' && isMemberRole()) { showToast('सदस्यांसाठी Excel डाउनलोड उपलब्ध नाही.', 'warning'); return; }
      const chks = Array.from(document.querySelectorAll('input[name="print-mod-chk"]:checked'));
      const ids = chks.map(c => c.value).filter(Boolean);
      if (ids.length === 0) {
        showToast('कृपया किमान एक विभाग निवडा.', true);
        return;
      }
      _exportModulesToExcel(ids, ids.length === 1 ? `Sindhudurg_${ids[0]}` : 'Sindhudurg_Trust_Report');
    }

    function selectPrintPreset(preset) {
      const chks = document.querySelectorAll('input[name="print-mod-chk"]');
      chks.forEach(chk => {
        if (preset === 'all') chk.checked = true;
        else if (preset === 'none') chk.checked = false;
        else if (preset === 'financial') {
          chk.checked = ['karyakarta_collections', 'income_summary', 'budget', 'vargani', 'donations'].includes(chk.value);
        }
      });
    }

    function printSingleModule(moduleId) {
      if (typeof isMemberRole === 'function' && isMemberRole()) { showToast('सदस्यांसाठी प्रिंट पर्याय उपलब्ध नाही.', 'warning'); return; }
      activePrintSections = [moduleId];
      closePrintOptionsModal();
      printMode = 'report';
      buildPrintReport();
      setTimeout(() => window.print(), 80);
    }

    function printSelectedModules() {
      if (typeof isMemberRole === 'function' && isMemberRole()) { showToast('सदस्यांसाठी प्रिंट पर्याय उपलब्ध नाही.', 'warning'); return; }
      const selected = Array.from(document.querySelectorAll('input[name="print-mod-chk"]:checked')).map(el => el.value);
      if (selected.length === 0) {
        showToast('कृपया प्रिंट करण्यासाठी किमान एक विभाग निवडा', true);
        return;
      }
      activePrintSections = selected;
      closePrintOptionsModal();
      printMode = 'report';
      buildPrintReport();
      setTimeout(() => window.print(), 80);
    }

    function printFullReport() {
      if (typeof isMemberRole === 'function' && isMemberRole()) { showToast('सदस्यांसाठी प्रिंट पर्याय उपलब्ध नाही.', 'warning'); return; }
      openPrintOptionsModal();
    }

    function buildPrintSectionHTML(secId, opts) {
      if (secId === 'mom') {
        const moms = state.meetingMinutes || [];
        return `
          <div class="mb-6">
            <h2 class="text-base font-bold text-navy border-b border-navy pb-1 mb-2">📜 अधिकृत सभा इतिवृत्ते व ठराव (Minutes of Meeting — ${moms.length})</h2>
            ${moms.map(m => `
              <div class="border border-gray-300 rounded p-3 mb-3 text-xs print-break-inside-avoid">
                <div class="font-bold text-navy">${esc(m.resolutionNo)} | दिनांक: ${esc(formatMomDisplayDate(m.date))} | स्थळ: ${esc(m.venue)}</div>
                <div class="text-gray-700 mt-0.5"><strong>सभेचा प्रकार:</strong> ${esc(m.meetingType)} | <strong>अध्यक्ष:</strong> ${esc(m.chairperson || '')}</div>
                <div class="mt-1"><strong>उपस्थित:</strong> ${esc(m.attendees || '')}</div>
                <div class="mt-1.5 whitespace-pre-line bg-gray-50 p-2 rounded border border-gray-200">${esc(m.details || '')}</div>
              </div>
            `).join('') || '<p class="text-xs text-gray-500">नोंद उपलब्ध नाही.</p>'}
          </div>
        `;
      }

      const { krkFilter, statusFilter, modeFilter } = opts;
      const matchStatus = (st) => {
        if (statusFilter === 'ALL') return true;
        if (statusFilter === 'Paid') return st === 'Paid';
        return st !== 'Paid';
      };
      const matchTxMode = (md) => {
        if (!modeFilter || modeFilter === 'ALL') return true;
        const m = String(md || 'Cash').trim().toLowerCase();
        if (modeFilter === 'UPI') return m === 'upi';
        if (modeFilter === 'Cash') return m === 'cash';
        return m !== 'upi' && m !== 'cash';
      };

      // 1. KARYAKARTA-WISE DETAILED COLLECTION & FINANCIAL REPORT
      if (secId === 'karyakarta_collections' && !isMemberRole()) {
        const namesMap = new Map();
        const addName = (raw) => {
          const nm = String(raw || '').trim();
          if (!nm) return;
          if (!namesMap.has(nm.toLowerCase())) namesMap.set(nm.toLowerCase(), nm);
        };
        if (isKaryakartaRole()) {
          addName(userSession.name);
        } else {
          (state.karyakartas || []).forEach(k => addName(k.name));
          (state.registrations.vargani || []).forEach(v => addName(v.receiverName || 'नाव नोंदवलेले नाही'));
          (state.registrations.donations || []).forEach(d => addName(d.receiverName || 'नाव नोंदवलेले नाही'));
          (state.karyakartaDeposits || []).forEach(dep => addName(dep.karyakartaName));
        }

        let names = Array.from(namesMap.values());
        if (krkFilter && krkFilter !== 'ALL') {
          names = names.filter(n => n.toLowerCase() === krkFilter.toLowerCase());
        }

        let grandVargani = 0, grandDon = 0, grandUpi = 0, grandCash = 0, grandCollected = 0, grandDeposited = 0, grandDue = 0;
        const krkReports = names.map(kName => {
          const target = kName.toLowerCase();
          const kMeta = (state.karyakartas || []).find(k => String(k.name || '').trim().toLowerCase() === target);
          let varganiPaid = 0, donPaid = 0, upiPaid = 0, cashPaid = 0, pendingAmt = 0;
          const txList = [];

          (state.registrations.vargani || []).forEach(v => {
            const rec = String(v.receiverName || 'नाव नोंदवलेले नाही').trim().toLowerCase();
            if (rec === target && matchStatus(v.status) && matchTxMode(v.mode)) {
              const parts = getVarganiParts(v);
              const modeStr = String(v.mode || 'Cash').trim();
              const isUpi = modeStr.toLowerCase() === 'upi';
              if (v.status === 'Paid') {
                varganiPaid += parts.totalAmt;
                if (isUpi) upiPaid += parts.totalAmt;
                else cashPaid += parts.totalAmt;
              } else {
                pendingAmt += parts.totalAmt;
              }
              txList.push({
                receiptNo: v.receiptNo || '-',
                date: v.date || '-',
                type: 'वर्गणी',
                name: v.name || '-',
                mobile: v.mobile || '-',
                details: `${v.familyCount || 1} व्यक्ती, ${parts.totalPasses} पास (वर्गणी ${formatINR(parts.varganiAmt)}${parts.haldiAmt > 0 ? ' + पास ' + formatINR(parts.haldiAmt) : ''})`,
                mode: modeStr,
                status: v.status === 'Paid' ? 'जमा (Paid)' : 'बाकी (Pending)',
                amount: parts.totalAmt
              });
            }
          });

          (state.registrations.donations || []).forEach(d => {
            const rec = String(d.receiverName || 'नाव नोंदवलेले नाही').trim().toLowerCase();
            if (rec === target && matchStatus(d.status) && matchTxMode(d.mode)) {
              const amt = Number(d.amount) || 0;
              const modeStr = String(d.mode || 'Cash').trim();
              const isUpi = modeStr.toLowerCase() === 'upi';
              if (d.status === 'Paid') {
                donPaid += amt;
                if (isUpi) upiPaid += amt;
                else cashPaid += amt;
              } else {
                pendingAmt += amt;
              }
              txList.push({
                receiptNo: d.receiptNo || '-',
                date: d.date || '-',
                type: 'देणगी',
                name: d.name || '-',
                mobile: d.mobile || '-',
                details: `${d.purpose || 'देणगी'}${d.notes ? ' — ' + d.notes : ''}`,
                mode: modeStr,
                status: d.status === 'Paid' ? 'जमा (Paid)' : 'बाकी (Pending)',
                amount: amt
              });
            }
          });

          const collected = varganiPaid + donPaid;
          const depInfo = getKaryakartaDepositBreakdown(kName);
          const due = collected - depInfo.total;

          grandVargani += varganiPaid;
          grandDon += donPaid;
          grandUpi += upiPaid;
          grandCash += cashPaid;
          grandCollected += collected;
          grandDeposited += depInfo.total;
          grandDue += due;

          return { kName, kMeta, varganiPaid, donPaid, upiPaid, cashPaid, collected, depInfo, due, pendingAmt, txList };
        });

        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">
              कार्यकर्तानिहाय आर्थिक संकलन व जमा-बाकी अहवाल (Karyakarta-wise Financial Report)
            </h2>
            <p class="text-[11px] text-gray-600 mb-3">
              कार्यकर्ता: <strong>${krkFilter === 'ALL' ? 'सर्व कार्यकर्ता' : esc(krkFilter)}</strong> | स्थिती: <strong>${esc(statusFilter)}</strong> | माध्यम: <strong>${esc(modeFilter || 'ALL')}</strong>
            </p>

            <!-- Summary Table -->
            <table class="w-full text-[11px] border-collapse border border-gray-400 mb-5">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">#</th>
                  <th class="border border-gray-400 p-1.5 text-left">कार्यकर्त्याचे नाव</th>
                  <th class="border border-gray-400 p-1.5 text-center">पावती नोंदी</th>
                  <th class="border border-gray-400 p-1.5 text-right">वर्गणी जमा</th>
                  <th class="border border-gray-400 p-1.5 text-right">देणगी जमा</th>
                  <th class="border border-gray-400 p-1.5 text-right">UPI संकलन</th>
                  <th class="border border-gray-400 p-1.5 text-right">Cash / इतर</th>
                  <th class="border border-gray-400 p-1.5 text-right">एकूण संकलन</th>
                  <th class="border border-gray-400 p-1.5 text-right">खजिनदाराकडे जमा</th>
                  <th class="border border-gray-400 p-1.5 text-right">देणे बाकी</th>
                </tr>
              </thead>
              <tbody>
                ${krkReports.map((r, idx) => `
                  <tr>
                    <td class="border border-gray-300 p-1.5">${idx + 1}</td>
                    <td class="border border-gray-300 p-1.5 font-bold">${esc(r.kName)} ${r.kMeta && r.kMeta.mobile ? `<span class="font-normal text-gray-600">(${esc(r.kMeta.mobile)})</span>` : ''}</td>
                    <td class="border border-gray-300 p-1.5 text-center">${r.txList.length}</td>
                    <td class="border border-gray-300 p-1.5 text-right">${formatINR(r.varganiPaid)}</td>
                    <td class="border border-gray-300 p-1.5 text-right">${formatINR(r.donPaid)}</td>
                    <td class="border border-gray-300 p-1.5 text-right">${formatINR(r.upiPaid)}</td>
                    <td class="border border-gray-300 p-1.5 text-right">${formatINR(r.cashPaid)}</td>
                    <td class="border border-gray-300 p-1.5 text-right font-bold">${formatINR(r.collected)}</td>
                    <td class="border border-gray-300 p-1.5 text-right text-emerald-800">${formatINR(r.depInfo.total)}</td>
                    <td class="border border-gray-300 p-1.5 text-right font-bold ${r.due > 0 ? 'text-red-700' : 'text-emerald-800'}">${formatINR(r.due)}</td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot class="bg-gray-100 font-bold">
                <tr>
                  <td colspan="3" class="border border-gray-400 p-1.5 text-right">एकूण बेरीज (Grand Total):</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(grandVargani)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(grandDon)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(grandUpi)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(grandCash)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(grandCollected)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(grandDeposited)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(grandDue)}</td>
                </tr>
              </tfoot>
            </table>

            <!-- Receipt-by-Receipt Detailed Transaction List per Karyakarta -->
            ${krkReports.map(r => `
              <div class="mb-5 border border-gray-300 rounded p-2.5">
                <div class="flex flex-wrap justify-between items-center bg-gray-100 px-2.5 py-1.5 mb-2 border-b border-gray-300 text-xs">
                  <div>
                    <strong>कार्यकर्ता: ${esc(r.kName)}</strong>
                    ${r.kMeta && r.kMeta.area ? ` • विभाग: ${esc(r.kMeta.area)}` : ''}
                    ${r.kMeta && r.kMeta.mobile ? ` • मोबाईल: ${esc(r.kMeta.mobile)}` : ''}
                  </div>
                  <div>
                    UPI: <strong>${formatINR(r.upiPaid)}</strong> | Cash/इतर: <strong>${formatINR(r.cashPaid)}</strong> | एकूण: <strong>${formatINR(r.collected)}</strong> | जमा: <strong>${formatINR(r.depInfo.total)}</strong> | बाकी: <strong>${formatINR(r.due)}</strong>
                  </div>
                </div>

                ${r.txList.length === 0
                  ? `<p class="text-xs text-gray-500 p-2">या फिल्टरनुसार कोणतीही पावती नोंद उपलब्ध नाही.</p>`
                  : `<table class="w-full text-[11px] border-collapse border border-gray-300">
                      <thead class="bg-gray-50">
                        <tr>
                          <th class="border border-gray-300 p-1 text-left">#</th>
                          <th class="border border-gray-300 p-1 text-left">पावती क्र.</th>
                          <th class="border border-gray-300 p-1 text-left">दिनांक</th>
                          <th class="border border-gray-300 p-1 text-left">प्रकार</th>
                          <th class="border border-gray-300 p-1 text-left">सदस्य / देणगीदाराचे नाव</th>
                          <th class="border border-gray-300 p-1 text-left">मोबाईल</th>
                          <th class="border border-gray-300 p-1 text-left">तपशील</th>
                          <th class="border border-gray-300 p-1 text-center">माध्यम (Mode)</th>
                          <th class="border border-gray-300 p-1 text-center">स्थिती</th>
                          <th class="border border-gray-300 p-1 text-right">रक्कम (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${r.txList.map((t, i) => `
                          <tr>
                            <td class="border border-gray-300 p-1">${i + 1}</td>
                            <td class="border border-gray-300 p-1 font-mono font-semibold">${esc(t.receiptNo)}</td>
                            <td class="border border-gray-300 p-1">${esc(t.date)}</td>
                            <td class="border border-gray-300 p-1">${esc(t.type)}</td>
                            <td class="border border-gray-300 p-1 font-semibold">${esc(t.name)}</td>
                            <td class="border border-gray-300 p-1">${esc(t.mobile)}</td>
                            <td class="border border-gray-300 p-1">${esc(t.details)}</td>
                            <td class="border border-gray-300 p-1 text-center font-semibold">${esc(t.mode)}</td>
                            <td class="border border-gray-300 p-1 text-center">${esc(t.status)}</td>
                            <td class="border border-gray-300 p-1 text-right font-bold">${formatINR(t.amount)}</td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>`
                }

                ${r.depInfo.list.length > 0 ? `
                  <div class="mt-2 pt-2 border-t border-dashed border-gray-300">
                    <div class="text-[11px] font-bold text-gray-700 mb-1">खजिनदाराकडे जमा केलेला तपशील (Deposited to Khajanchi):</div>
                    <table class="w-full text-[11px] border-collapse border border-gray-300">
                      <thead class="bg-gray-50">
                        <tr>
                          <th class="border border-gray-300 p-1 text-left">दिनांक</th>
                          <th class="border border-gray-300 p-1 text-left">माध्यम</th>
                          <th class="border border-gray-300 p-1 text-left">शेरा / तपशील</th>
                          <th class="border border-gray-300 p-1 text-right">जमा रक्कम (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${r.depInfo.list.map(dep => `
                          <tr>
                            <td class="border border-gray-300 p-1">${esc(dep.date || '-')}</td>
                            <td class="border border-gray-300 p-1">${esc(dep.mode || 'Cash')}</td>
                            <td class="border border-gray-300 p-1">${esc(dep.remark || '-')}</td>
                            <td class="border border-gray-300 p-1 text-right font-semibold">${formatINR(dep.amount)}</td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        `;
      }

      // 2. DETAILED VARGANI REGISTER
      if (secId === 'vargani' && !isMemberRole()) {
        let rows = getVisibleVargani().filter(v => matchStatus(v.status) && matchTxMode(v.mode));
        if (krkFilter && krkFilter !== 'ALL') {
          rows = rows.filter(v => String(v.receiverName || '').trim().toLowerCase() === krkFilter.toLowerCase());
        }
        let totVargani = 0, totHaldi = 0, totAll = 0, totHead = 0, totPasses = 0, paidSum = 0, pendSum = 0;
        rows.forEach(v => {
          const p = getVarganiParts(v);
          totVargani += p.varganiAmt;
          totHaldi += p.haldiAmt;
          totAll += p.totalAmt;
          totHead += Number(v.familyCount) || 0;
          totPasses += p.totalPasses;
          if (v.status === 'Paid') paidSum += p.totalAmt;
          else pendSum += p.totalAmt;
        });

        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">संपूर्ण वर्गणी नोंदणी यादी (Vargani Register — ${rows.length} नोंदी)</h2>
            <p class="text-[11px] mb-2">
              जमा वर्गणी (Paid): <strong>${formatINR(paidSum)}</strong> | बाकी (Pending): <strong>${formatINR(pendSum)}</strong> | एकूण व्यक्ती: <strong>${totHead}</strong> | एकूण पास: <strong>${totPasses}</strong>
            </p>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1 text-left">#</th>
                  <th class="border border-gray-400 p-1 text-left">पावती क्र.</th>
                  <th class="border border-gray-400 p-1 text-left">दिनांक</th>
                  <th class="border border-gray-400 p-1 text-left">सदस्याचे नाव</th>
                  <th class="border border-gray-400 p-1 text-left">मोबाईल</th>
                  <th class="border border-gray-400 p-1 text-center">व्यक्ती</th>
                  <th class="border border-gray-400 p-1 text-center">पास</th>
                  <th class="border border-gray-400 p-1 text-right">वर्गणी (₹)</th>
                  <th class="border border-gray-400 p-1 text-right">पास (₹)</th>
                  <th class="border border-gray-400 p-1 text-right">एकूण (₹)</th>
                  <th class="border border-gray-400 p-1 text-center">माध्यम</th>
                  <th class="border border-gray-400 p-1 text-center">स्थिती</th>
                  <th class="border border-gray-400 p-1 text-left">स्वीकारणारे</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((v, i) => {
                  const p = getVarganiParts(v);
                  return `
                    <tr>
                      <td class="border border-gray-300 p-1">${i + 1}</td>
                      <td class="border border-gray-300 p-1 font-mono font-semibold">${esc(v.receiptNo || '-')}</td>
                      <td class="border border-gray-300 p-1">${esc(v.date || '-')}</td>
                      <td class="border border-gray-300 p-1 font-semibold">${esc(v.name)}</td>
                      <td class="border border-gray-300 p-1">${esc(v.mobile || '-')}</td>
                      <td class="border border-gray-300 p-1 text-center">${v.familyCount || 1}</td>
                      <td class="border border-gray-300 p-1 text-center">${p.totalPasses}</td>
                      <td class="border border-gray-300 p-1 text-right">${formatINR(p.varganiAmt)}</td>
                      <td class="border border-gray-300 p-1 text-right">${formatINR(p.haldiAmt)}</td>
                      <td class="border border-gray-300 p-1 text-right font-bold">${formatINR(p.totalAmt)}</td>
                      <td class="border border-gray-300 p-1 text-center">${esc(v.mode || 'Cash')}</td>
                      <td class="border border-gray-300 p-1 text-center">${v.status === 'Paid' ? 'भरले' : 'बाकी'}</td>
                      <td class="border border-gray-300 p-1">${esc(v.receiverName || '-')}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
              <tfoot class="bg-gray-100 font-bold">
                <tr>
                  <td colspan="5" class="border border-gray-400 p-1 text-right">एकूण बेरीज:</td>
                  <td class="border border-gray-400 p-1 text-center">${totHead}</td>
                  <td class="border border-gray-400 p-1 text-center">${totPasses}</td>
                  <td class="border border-gray-400 p-1 text-right">${formatINR(totVargani)}</td>
                  <td class="border border-gray-400 p-1 text-right">${formatINR(totHaldi)}</td>
                  <td class="border border-gray-400 p-1 text-right">${formatINR(totAll)}</td>
                  <td colspan="3" class="border border-gray-400 p-1"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        `;
      }

      // 3. DETAILED DONATIONS REGISTER
      if (secId === 'donations' && !isMemberRole()) {
        let rows = getVisibleDonations().filter(d => matchStatus(d.status) && matchTxMode(d.mode));
        if (krkFilter && krkFilter !== 'ALL') {
          rows = rows.filter(d => String(d.receiverName || '').trim().toLowerCase() === krkFilter.toLowerCase());
        }
        const paidSum = rows.filter(d => d.status === 'Paid').reduce((s, d) => s + (Number(d.amount) || 0), 0);
        const pendSum = rows.filter(d => d.status !== 'Paid').reduce((s, d) => s + (Number(d.amount) || 0), 0);

        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">संपूर्ण देणगी नोंदणी यादी (Donations Register — ${rows.length} नोंदी)</h2>
            <p class="text-[11px] mb-2">जमा देणगी (Paid): <strong>${formatINR(paidSum)}</strong> | बाकी (Pending): <strong>${formatINR(pendSum)}</strong></p>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1 text-left">#</th>
                  <th class="border border-gray-400 p-1 text-left">पावती क्र.</th>
                  <th class="border border-gray-400 p-1 text-left">दिनांक</th>
                  <th class="border border-gray-400 p-1 text-left">देणगीदाराचे नाव</th>
                  <th class="border border-gray-400 p-1 text-left">मोबाईल</th>
                  <th class="border border-gray-400 p-1 text-left">देणगीचा हेतू</th>
                  <th class="border border-gray-400 p-1 text-left">तपशील / शेरा</th>
                  <th class="border border-gray-400 p-1 text-right">रक्कम (₹)</th>
                  <th class="border border-gray-400 p-1 text-center">माध्यम</th>
                  <th class="border border-gray-400 p-1 text-center">स्थिती</th>
                  <th class="border border-gray-400 p-1 text-left">स्वीकारणारे</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((d, i) => `
                  <tr>
                    <td class="border border-gray-300 p-1">${i + 1}</td>
                    <td class="border border-gray-300 p-1 font-mono font-semibold">${esc(d.receiptNo || '-')}</td>
                    <td class="border border-gray-300 p-1">${esc(d.date || '-')}</td>
                    <td class="border border-gray-300 p-1 font-semibold">${esc(d.name)}</td>
                    <td class="border border-gray-300 p-1">${esc(d.mobile || '-')}</td>
                    <td class="border border-gray-300 p-1">${esc(d.purpose || '-')}</td>
                    <td class="border border-gray-300 p-1">${esc(d.notes || '-')}</td>
                    <td class="border border-gray-300 p-1 text-right font-bold">${formatINR(d.amount)}</td>
                    <td class="border border-gray-300 p-1 text-center">${esc(d.mode || 'Cash')}</td>
                    <td class="border border-gray-300 p-1 text-center">${d.status === 'Paid' ? 'जमा' : 'बाकी'}</td>
                    <td class="border border-gray-300 p-1">${esc(d.receiverName || '-')}</td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot class="bg-gray-100 font-bold">
                <tr>
                  <td colspan="7" class="border border-gray-400 p-1 text-right">एकूण जमा देणगी (Paid Total):</td>
                  <td class="border border-gray-400 p-1 text-right">${formatINR(paidSum)}</td>
                  <td colspan="3" class="border border-gray-400 p-1"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        `;
      }

      // 2B. INCOME SOURCE & UPI/CASH RECONCILIATION STATEMENT
      if (secId === 'income_summary' && isKhajindarOrAdmin()) {
        const m = computeMetrics();
        const mb = computeKhajanchiModeBreakdown();
        const donList = state.registrations.donations || [];
        const byPurpose = (kw) => donList.filter(d => d.status === 'Paid' && String(d.purpose || '').includes(kw)).reduce((s, d) => s + (Number(d.amount) || 0), 0);
        const schoolDon = byPurpose('School Students');
        const giftsDon = byPurpose('Participants Gifts');
        const laniDon = byPurpose('Haldi Kunku');
        const generalDon = Math.max(0, m.donationsPaid - (schoolDon + giftsDon + laniDon));

        return `
          <div class="mb-6 print-break-inside-avoid">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">उत्पन्न स्रोतनिहाय व UPI / Cash ताळमेळ अहवाल (Income & Mode Statement)</h2>
            <p class="text-xs mb-2">
              UPI संकलन: <strong>${formatINR(mb.totalUpi)}</strong> | रोख (Cash) संकलन: <strong>${formatINR(mb.totalCash)}</strong> | बँक/चेक: <strong>${formatINR(mb.totalOther)}</strong> | खजिनदाराकडे जमा: <strong>${formatINR(mb.depTotal)}</strong> | कार्यकर्त्यांकडे बाकी: <strong>${formatINR(mb.pendingWithKaryakartas)}</strong>
            </p>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">#</th>
                  <th class="border border-gray-400 p-1.5 text-left">उत्पन्नाचा स्रोत</th>
                  <th class="border border-gray-400 p-1.5 text-left">तपशील</th>
                  <th class="border border-gray-400 p-1.5 text-right">बाकी (Pending ₹)</th>
                  <th class="border border-gray-400 p-1.5 text-right">प्रत्यक्ष जमा (Received ₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="border border-gray-300 p-1.5">1</td>
                  <td class="border border-gray-300 p-1.5 font-semibold">मागील वर्षीची शिल्लक (Opening Balance)</td>
                  <td class="border border-gray-300 p-1.5">मागील संमेलनाची शिल्लक</td>
                  <td class="border border-gray-300 p-1.5 text-right">—</td>
                  <td class="border border-gray-300 p-1.5 text-right font-bold">${formatINR(m.previousYearBalance)}</td>
                </tr>
                <tr>
                  <td class="border border-gray-300 p-1.5">2</td>
                  <td class="border border-gray-300 p-1.5 font-semibold">संमेलन वर्गणी व अतिरिक्त पास (Vargani)</td>
                  <td class="border border-gray-300 p-1.5">व्यक्ती: ${m.totalHeadcount}</td>
                  <td class="border border-gray-300 p-1.5 text-right">${formatINR(m.varganiPending)}</td>
                  <td class="border border-gray-300 p-1.5 text-right font-bold">${formatINR(m.varganiPaid)}</td>
                </tr>
                <tr>
                  <td class="border border-gray-300 p-1.5">3</td>
                  <td class="border border-gray-300 p-1.5 font-semibold">देणगी — शालेय विद्यार्थी मदत</td>
                  <td class="border border-gray-300 p-1.5">विद्यार्थी गुणगौरव निधी</td>
                  <td class="border border-gray-300 p-1.5 text-right">—</td>
                  <td class="border border-gray-300 p-1.5 text-right">${formatINR(schoolDon)}</td>
                </tr>
                <tr>
                  <td class="border border-gray-300 p-1.5">4</td>
                  <td class="border border-gray-300 p-1.5 font-semibold">देणगी — सहभागी भेटवस्तू</td>
                  <td class="border border-gray-300 p-1.5">कार्यक्रम भेटवस्तू निधी</td>
                  <td class="border border-gray-300 p-1.5 text-right">—</td>
                  <td class="border border-gray-300 p-1.5 text-right">${formatINR(giftsDon)}</td>
                </tr>
                <tr>
                  <td class="border border-gray-300 p-1.5">5</td>
                  <td class="border border-gray-300 p-1.5 font-semibold">देणगी — हळदीकुंकू व लाणी</td>
                  <td class="border border-gray-300 p-1.5">महिला व लाणी कार्यक्रम निधी</td>
                  <td class="border border-gray-300 p-1.5 text-right">—</td>
                  <td class="border border-gray-300 p-1.5 text-right">${formatINR(laniDon)}</td>
                </tr>
                <tr>
                  <td class="border border-gray-300 p-1.5">6</td>
                  <td class="border border-gray-300 p-1.5 font-semibold">देणगी — इतर / सामान्य देणग्या</td>
                  <td class="border border-gray-300 p-1.5">सदस्य व हितचिंतक देणगी</td>
                  <td class="border border-gray-300 p-1.5 text-right">${formatINR(m.donationsPending)}</td>
                  <td class="border border-gray-300 p-1.5 text-right">${formatINR(generalDon)}</td>
                </tr>
                <tr>
                  <td class="border border-gray-300 p-1.5">7</td>
                  <td class="border border-gray-300 p-1.5 font-semibold">इतर प्रायोजकत्व / जमा</td>
                  <td class="border border-gray-300 p-1.5">विशेष प्रायोजकत्व</td>
                  <td class="border border-gray-300 p-1.5 text-right">—</td>
                  <td class="border border-gray-300 p-1.5 text-right">${formatINR(m.otherDonations)}</td>
                </tr>
              </tbody>
              <tfoot class="bg-gray-100 font-bold">
                <tr>
                  <td colspan="3" class="border border-gray-400 p-1.5 text-right">एकूण उपलब्ध निधी (Total Available Income):</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(m.varganiPending + m.donationsPending)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(m.totalIncome)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        `;
      }

      // 4. BUDGET & EXPENSES
      if (secId === 'budget' && isKhajindarOrAdmin()) {
        const m = computeMetrics();
        return `
          <div class="mb-6 print-break-inside-avoid">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">अंदाजपत्रक व जमा-खर्च हिशेब (Budget & Expenses)</h2>
            <p class="text-xs mb-2">
              मागील वर्षीची शिल्लक: <strong>${formatINR(m.previousYearBalance)}</strong> | वर्गणी जमा: <strong>${formatINR(m.varganiPaid)}</strong> | देणगी जमा: <strong>${formatINR(m.donationsPaid)}</strong> | इतर जमा: <strong>${formatINR(m.otherDonations)}</strong> | एकूण निधी: <strong>${formatINR(m.totalIncome)}</strong> | प्रत्यक्ष खर्च: <strong>${formatINR(m.totalActual)}</strong> | निव्वळ शिल्लक: <strong>${formatINR(m.netBalance)}</strong>
            </p>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">#</th>
                  <th class="border border-gray-400 p-1.5 text-left">खर्चाचा विषय</th>
                  <th class="border border-gray-400 p-1.5 text-left">विक्रेता / तपशील</th>
                  <th class="border border-gray-400 p-1.5 text-right">अंदाजित (₹)</th>
                  <th class="border border-gray-400 p-1.5 text-right">प्रत्यक्ष (₹)</th>
                  <th class="border border-gray-400 p-1.5 text-right">आगाऊ (₹)</th>
                  <th class="border border-gray-400 p-1.5 text-right">बाकी देणे (₹)</th>
                  <th class="border border-gray-400 p-1.5 text-left">स्थिती</th>
                </tr>
              </thead>
              <tbody>
                ${state.budget.expenses.map((ex, i) => {
                  const due = (Number(ex.actual) || 0) - (Number(ex.advance) || 0);
                  return `
                    <tr>
                      <td class="border border-gray-300 p-1.5">${i + 1}</td>
                      <td class="border border-gray-300 p-1.5 font-medium">${esc(ex.category)}</td>
                      <td class="border border-gray-300 p-1.5">${esc(ex.vendor || '-')}</td>
                      <td class="border border-gray-300 p-1.5 text-right">${formatINR(ex.estimated)}</td>
                      <td class="border border-gray-300 p-1.5 text-right">${formatINR(ex.actual)}</td>
                      <td class="border border-gray-300 p-1.5 text-right">${formatINR(ex.advance)}</td>
                      <td class="border border-gray-300 p-1.5 text-right font-semibold">${formatINR(due)}</td>
                      <td class="border border-gray-300 p-1.5">${esc(ex.status)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
              <tfoot class="bg-gray-100 font-bold">
                <tr>
                  <td colspan="3" class="border border-gray-400 p-1.5 text-right">एकूण खर्च बेरीज:</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(m.totalEstimated)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(m.totalActual)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(m.totalAdvance)}</td>
                  <td class="border border-gray-400 p-1.5 text-right">${formatINR(m.totalActual - m.totalAdvance)}</td>
                  <td class="border border-gray-400 p-1.5"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        `;
      }

      // 5. LANI QR PASSES
      if (secId === 'laniPasses' && !isMemberRole()) {
        const paidRecords = getVisibleVargani().filter(v => v.status === 'Paid');
        const ls = getLaniStats();
        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">हळदीकुंकू व लाणी पास वितरण यादी (Haldi Kunku & Lani Passes)</h2>
            <p class="text-[11px] mb-2">एकूण पास: <strong>${ls.totalPasses}</strong> | लाणी मिळाली (Claimed): <strong>${ls.claimed}</strong> | बाकी (Pending): <strong>${ls.remaining}</strong></p>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1 text-left">#</th>
                  <th class="border border-gray-400 p-1 text-left">पावती क्र.</th>
                  <th class="border border-gray-400 p-1 text-left">सदस्याचे नाव</th>
                  <th class="border border-gray-400 p-1 text-left">मोबाईल</th>
                  <th class="border border-gray-400 p-1 text-center">एकूण पास</th>
                  <th class="border border-gray-400 p-1 text-left">पास कोड व लाणी स्थिती</th>
                </tr>
              </thead>
              <tbody>
                ${paidRecords.map((r, i) => {
                  const parts = getVarganiParts(r);
                  const codesList = [];
                  for (let idx = 1; idx <= parts.totalPasses; idx++) {
                    const c = getPassCode(r, idx);
                    const cl = getPassClaimInfo(r, idx);
                    codesList.push(`${c}: ${cl ? '✔ मिळाले (' + cl.claimedAt + ')' : 'बाकी'}`);
                  }
                  return `
                    <tr>
                      <td class="border border-gray-300 p-1">${i + 1}</td>
                      <td class="border border-gray-300 p-1 font-mono">${esc(r.receiptNo || '-')}</td>
                      <td class="border border-gray-300 p-1 font-semibold">${esc(r.name)}</td>
                      <td class="border border-gray-300 p-1">${esc(r.mobile || '-')}</td>
                      <td class="border border-gray-300 p-1 text-center">${parts.totalPasses}</td>
                      <td class="border border-gray-300 p-1">${esc(codesList.join(' | '))}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      // 6. STUDENTS
      if (secId === 'students') {
        const rows = state.registrations.students || [];
        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">विद्यार्थी गुणगौरव यादी (${rows.length} विद्यार्थी)</h2>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">#</th>
                  <th class="border border-gray-400 p-1.5 text-left">विद्यार्थ्याचे नाव</th>
                  <th class="border border-gray-400 p-1.5 text-left">पालकांचे नाव</th>
                  <th class="border border-gray-400 p-1.5 text-left">परीक्षा</th>
                  <th class="border border-gray-400 p-1.5 text-left">निकाल / टक्केवारी</th>
                  <th class="border border-gray-400 p-1.5 text-center">गुणपत्रिका</th>
                  <th class="border border-gray-400 p-1.5 text-center">भेटवस्तू</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((r, i) => `
                  <tr>
                    <td class="border border-gray-300 p-1.5">${i + 1}</td>
                    <td class="border border-gray-300 p-1.5 font-semibold">${esc(r.name)}</td>
                    <td class="border border-gray-300 p-1.5">${esc(r.parent || '-')}</td>
                    <td class="border border-gray-300 p-1.5">${esc(r.exam)}</td>
                    <td class="border border-gray-300 p-1.5 font-semibold">${esc(r.result || '-')}</td>
                    <td class="border border-gray-300 p-1.5 text-center">${esc(r.marksheet)}</td>
                    <td class="border border-gray-300 p-1.5 text-center">${esc(r.gift)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      // 7. CULTURAL
      if (secId === 'cultural') {
        const rows = state.registrations.cultural || [];
        const totalMins = rows.reduce((s, r) => s + (Number(r.duration) || 0), 0);
        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">सांस्कृतिक कार्यक्रम यादी (${rows.length} सादरीकरणे • एकूण ${totalMins} मिनिटे)</h2>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">क्रम</th>
                  <th class="border border-gray-400 p-1.5 text-left">कलाकार / ग्रुप</th>
                  <th class="border border-gray-400 p-1.5 text-left">प्रकार</th>
                  <th class="border border-gray-400 p-1.5 text-left">गाण्याचे नाव</th>
                  <th class="border border-gray-400 p-1.5 text-center">कालावधी</th>
                  <th class="border border-gray-400 p-1.5 text-center">ट्रॅक तयार</th>
                  <th class="border border-gray-400 p-1.5 text-left">संपर्क</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((r, i) => `
                  <tr>
                    <td class="border border-gray-300 p-1.5">${i + 1}</td>
                    <td class="border border-gray-300 p-1.5 font-semibold">${esc(r.name)}</td>
                    <td class="border border-gray-300 p-1.5">${esc(r.type)}</td>
                    <td class="border border-gray-300 p-1.5">${esc(r.songName || '-')}</td>
                    <td class="border border-gray-300 p-1.5 text-center">${r.duration || 0} मिनिटे</td>
                    <td class="border border-gray-300 p-1.5 text-center">${esc(r.ready)}</td>
                    <td class="border border-gray-300 p-1.5">${esc(r.contact || '-')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      // 8. SWEET DONORS
      if (secId === 'sweetDonors') {
        const rows = state.registrations.sweetDonors || [];
        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">स्वीट बॅनर देणगीदार यादी (${rows.length} देणगीदार)</h2>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">#</th>
                  <th class="border border-gray-400 p-1.5 text-left">देणगीदाराचे नाव (बॅनरसाठी)</th>
                  <th class="border border-gray-400 p-1.5 text-left">रक्कम / मिठाई तपशील</th>
                  <th class="border border-gray-400 p-1.5 text-center">नाव तपासले का?</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((r, i) => `
                  <tr>
                    <td class="border border-gray-300 p-1.5">${i + 1}</td>
                    <td class="border border-gray-300 p-1.5 font-semibold">${esc(r.name)}</td>
                    <td class="border border-gray-300 p-1.5">${esc(r.item || '-')}</td>
                    <td class="border border-gray-300 p-1.5 text-center">${esc(r.checked)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      // 9. SENIOR CITIZENS
      if (secId === 'seniorCitizens') {
        const rows = state.registrations.seniorCitizens || [];
        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">वरिष्ठ नागरिक सत्कार यादी (${rows.length} नोंदी)</h2>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">#</th>
                  <th class="border border-gray-400 p-1.5 text-left">वरिष्ठ नागरिकाचे नाव</th>
                  <th class="border border-gray-400 p-1.5 text-center">वय</th>
                  <th class="border border-gray-400 p-1.5 text-left">मूळ गाव / तालुका</th>
                  <th class="border border-gray-400 p-1.5 text-left">मोबाईल</th>
                  <th class="border border-gray-400 p-1.5 text-left">विशेष परिचय</th>
                  <th class="border border-gray-400 p-1.5 text-center">सत्कार स्थिती</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((r, i) => `
                  <tr>
                    <td class="border border-gray-300 p-1.5">${i + 1}</td>
                    <td class="border border-gray-300 p-1.5 font-semibold">${esc(r.name)}</td>
                    <td class="border border-gray-300 p-1.5 text-center">${r.age ? esc(r.age) + ' वर्षे' : '-'}</td>
                    <td class="border border-gray-300 p-1.5">${esc(r.gav || '-')}</td>
                    <td class="border border-gray-300 p-1.5">${esc(r.mobile || '-')}</td>
                    <td class="border border-gray-300 p-1.5">${esc(r.notes || '-')}</td>
                    <td class="border border-gray-300 p-1.5 text-center">${r.honoured === 'होय' ? '✔ पूर्ण' : 'बाकी'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      // 10. MEMBER DIRECTORY
      if (secId === 'memberDirectory') {
        const all = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
        const q = String(memberDirectoryQuery || '').trim().toLowerCase();
        const filtered = all.filter(p => {
          const fam = Array.isArray(p.familyMembers) ? p.familyMembers : [];
          const searchable = [
            p.fullName, p.mobile, p.taluka, p.gav, p.area, p.address, p.education, p.occupation, p.gender, p.maritalStatus,
            ...fam.flatMap(f => [f.name, f.mobile, f.relation, f.gender, f.maritalStatus, f.education, f.occupation, f.area, f.taluka, f.gav, f.address])
          ].join(' ').toLowerCase();
          const areaMatch = memberDirectoryArea === 'ALL'
            || String(p.area || '').trim() === memberDirectoryArea
            || fam.some(f => String(f.area || '').trim() === memberDirectoryArea);
          return (!q || searchable.includes(q)) && areaMatch;
        }).sort((a, b) => String(a.fullName || '').localeCompare(String(b.fullName || ''), 'mr'));

        const totalPersons = filtered.reduce((sum, p) => {
          const famLen = Array.isArray(p.familyMembers) ? p.familyMembers.length : 0;
          return sum + 1 + famLen;
        }, 0);

        const filterBadges = [];
        if (memberDirectoryArea && memberDirectoryArea !== 'ALL') filterBadges.push(`विभाग: ${esc(memberDirectoryArea)}`);
        if (q) filterBadges.push(`शोध: "${esc(memberDirectoryQuery)}"`);
        const filterSuffix = filterBadges.length ? ` | फिल्टर: ${filterBadges.join(', ')}` : '';

        const rowsHtml = filtered.map((p, famIdx) => {
          const fam = Array.isArray(p.familyMembers) ? p.familyMembers : [];
          const people = [
            {
              name: p.fullName || '-',
              relation: 'स्वतः (Self)',
              gender: p.gender || '-',
              maritalStatus: p.maritalStatus || '-',
              age: p.age || '-',
              education: p.education || '-',
              mobile: p.mobile || '-',
              area: p.area || '-',
              address: p.address || '-',
              taluka: p.taluka || '-',
              gav: p.gav || '-',
              occupation: p.occupation || '-',
              isPrimary: true
            },
            ...fam.map(f => {
              const loc = resolveFamilyMemberLocation(f, p);
              return {
                name: f.name || '-',
                relation: f.relation || '-',
                gender: f.gender || '-',
                maritalStatus: f.maritalStatus || '-',
                age: f.age || '-',
                education: f.education || '-',
                mobile: f.mobile || '-',
                area: loc.area || '-',
                address: loc.address || '-',
                taluka: loc.taluka || '-',
                gav: loc.gav || '-',
                occupation: f.occupation || '-',
                isPrimary: false
              };
            })
          ];

          const areaSpans = computeConsecutiveSpans(people, 'area');
          const addressSpans = computeConsecutiveSpans(people, 'address');
          const talukaSpans = computeConsecutiveSpans(people, 'taluka');
          const gavSpans = computeConsecutiveSpans(people, 'gav');
          const rowBg = famIdx % 2 === 1 ? 'bg-gray-50' : 'bg-white';

          return people.map((person, pIdx) => {
            const isLastInFamily = pIdx === people.length - 1;
            const bottomBorder = isLastInFamily ? 'border-b-2 border-b-gray-500' : '';
            const mergedBottom = (span) => (pIdx + span === people.length) ? 'border-b-2 border-b-gray-500' : '';

            const areaCell = areaSpans[pIdx] > 0
              ? `<td rowspan="${areaSpans[pIdx]}" class="border border-gray-300 px-1.5 py-1 font-semibold text-navy align-middle ${mergedBottom(areaSpans[pIdx])}">${esc(person.area)}</td>`
              : '';
            const addressCell = addressSpans[pIdx] > 0
              ? `<td rowspan="${addressSpans[pIdx]}" class="border border-gray-300 px-1.5 py-1 text-gray-800 align-middle ${mergedBottom(addressSpans[pIdx])}">${esc(person.address)}</td>`
              : '';
            const talukaCell = talukaSpans[pIdx] > 0
              ? `<td rowspan="${talukaSpans[pIdx]}" class="border border-gray-300 px-1.5 py-1 text-gray-800 align-middle ${mergedBottom(talukaSpans[pIdx])}">${esc(person.taluka)}</td>`
              : '';
            const gavCell = gavSpans[pIdx] > 0
              ? `<td rowspan="${gavSpans[pIdx]}" class="border border-gray-300 px-1.5 py-1 text-gray-800 align-middle ${mergedBottom(gavSpans[pIdx])}">${esc(person.gav)}</td>`
              : '';

            return `<tr class="${rowBg} ${bottomBorder} align-middle">
              ${pIdx === 0 ? `<td rowspan="${people.length}" class="border border-gray-300 border-b-2 border-b-gray-500 px-1.5 py-1 text-center font-bold text-navy align-middle bg-gray-100">${famIdx + 1}</td>` : ''}
              <td class="border border-gray-300 ${bottomBorder} px-1.5 py-1 ${person.isPrimary ? 'font-bold text-navy' : 'font-medium text-gray-900'}">${esc(person.name)}</td>
              <td class="border border-gray-300 ${bottomBorder} px-1.5 py-1 text-gray-800">${esc(person.relation)}</td>
              <td class="border border-gray-300 ${bottomBorder} px-1.5 py-1 text-gray-800">${esc(person.gender)}</td>
              <td class="border border-gray-300 ${bottomBorder} px-1.5 py-1 text-gray-800">${esc(person.maritalStatus)}</td>
              <td class="border border-gray-300 ${bottomBorder} px-1.5 py-1 text-center text-gray-800">${esc(person.age)}</td>
              <td class="border border-gray-300 ${bottomBorder} px-1.5 py-1 text-gray-800">${esc(person.education)}</td>
              <td class="border border-gray-300 ${bottomBorder} px-1.5 py-1 whitespace-nowrap font-medium text-gray-900">${esc(person.mobile)}</td>
              ${areaCell}
              ${addressCell}
              ${talukaCell}
              ${gavCell}
              <td class="border border-gray-300 ${bottomBorder} px-1.5 py-1 text-gray-800">${esc(person.occupation)}</td>
            </tr>`;
          }).join('');
        }).join('');

        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">नोंदणीकृत सदस्य व कुटुंब निर्देशिका (${filtered.length} कुटुंबे • एकूण ${totalPersons} व्यक्ती${filterSuffix})</h2>
            ${filtered.length ? `
              <table class="w-full text-[9.5px] leading-tight border-collapse border border-gray-400">
                <thead class="bg-gray-100 font-bold text-gray-800">
                  <tr>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-center">Sr. No.</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Name</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Relation</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Gender</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Marital Status</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-center">Age</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Education</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Contact No.</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Area</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Address</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Taluka</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Gav</th>
                    <th class="border border-gray-400 px-1.5 py-1.5 text-left">Occupation</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            ` : '<p class="text-xs text-gray-500">नोंदणीकृत सदस्य उपलब्ध नाहीत.</p>'}
          </div>
        `;
      }

      // 11. COMMITTEES & LEADERSHIP
      if (secId === 'committees') {
        const org = getOrgLeadership();
        const leaders = [
          { role: 'अध्यक्ष (President)', name: org.presidentName, mobile: org.presidentMobile },
          { role: 'उपाध्यक्ष (Vice President)', name: org.vicePresidentName, mobile: org.vicePresidentMobile },
          { role: 'सेक्रेटरी (Secretary)', name: org.secretaryName, mobile: org.secretaryMobile },
          { role: 'सह सेक्रेटरी (Joint Secretary)', name: org.jointSecretaryName, mobile: org.jointSecretaryMobile },
          { role: 'खजानची (Treasurer)', name: org.treasurerName, mobile: org.treasurerMobile },
          { role: 'सह खजानची (Joint Treasurer)', name: org.jointTreasurerName, mobile: org.jointTreasurerMobile }
        ];
        const kList = Array.isArray(state.karyakartas) ? state.karyakartas : [];
        return `
          <div class="mb-6 print-break-inside-avoid">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">ट्रस्ट पदाधिकारी व कमिटी रचना (Leadership & Committees)</h2>
            <table class="w-full text-[11px] border-collapse border border-gray-400 mb-3">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">पद</th>
                  <th class="border border-gray-400 p-1.5 text-left">पदाधिकाऱ्याचे नाव</th>
                  <th class="border border-gray-400 p-1.5 text-left">मोबाईल क्रमांक</th>
                </tr>
              </thead>
              <tbody>
                ${leaders.map(l => `
                  <tr>
                    <td class="border border-gray-300 p-1.5 font-semibold">${esc(l.role)}</td>
                    <td class="border border-gray-300 p-1.5">${esc(l.name || '-')}</td>
                    <td class="border border-gray-300 p-1.5">${esc(l.mobile || '-')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <table class="w-full text-[11px] border-collapse border border-gray-400 mb-3">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">कमिटी</th>
                  <th class="border border-gray-400 p-1.5 text-left">सीनियर सदस्य</th>
                  <th class="border border-gray-400 p-1.5 text-left">तरुण सदस्य</th>
                  <th class="border border-gray-400 p-1.5 text-left">स्वयंसेवक / तपशील</th>
                  <th class="border border-gray-400 p-1.5 text-center">स्थिती</th>
                </tr>
              </thead>
              <tbody>
                ${state.committees.map(c => {
                  const ok = c.seniorName.trim() && c.youngName.trim();
                  return `
                    <tr>
                      <td class="border border-gray-300 p-1.5 font-semibold">${esc(c.name)}</td>
                      <td class="border border-gray-300 p-1.5">${esc(c.seniorName || '-')} ${c.seniorMobile ? '(' + esc(c.seniorMobile) + ')' : ''}</td>
                      <td class="border border-gray-300 p-1.5">${esc(c.youngName || '-')} ${c.youngMobile ? '(' + esc(c.youngMobile) + ')' : ''}</td>
                      <td class="border border-gray-300 p-1.5">${esc(c.volunteers || '-')}</td>
                      <td class="border border-gray-300 p-1.5 text-center">${ok ? 'पूर्ण' : 'अपूर्ण'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
            ${kList.length > 0 ? `
              <h3 class="text-xs font-bold text-navy mb-1">मंजूर कार्यकर्ते यादी (${kList.length}):</h3>
              <table class="w-full text-[11px] border-collapse border border-gray-400">
                <thead class="bg-gray-100">
                  <tr>
                    <th class="border border-gray-400 p-1 text-left">#</th>
                    <th class="border border-gray-400 p-1 text-left">कार्यकर्त्याचे नाव</th>
                    <th class="border border-gray-400 p-1 text-left">विभाग / क्षेत्र</th>
                    <th class="border border-gray-400 p-1 text-left">मोबाईल क्रमांक</th>
                  </tr>
                </thead>
                <tbody>
                  ${kList.map((k, idx) => `
                    <tr>
                      <td class="border border-gray-300 p-1">${idx + 1}</td>
                      <td class="border border-gray-300 p-1 font-semibold">${esc(k.name)}</td>
                      <td class="border border-gray-300 p-1">${esc(k.area || '-')}</td>
                      <td class="border border-gray-300 p-1">${esc(k.mobile || '-')}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : ''}
          </div>
        `;
      }

      // 12. TASKS CHECKLIST
      if (secId === 'tasks' && !isMemberRole()) {
        return `
          <div class="mb-6">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">टप्पावार चेकलिस्ट स्थिती (Phase-wise Task Monitor)</h2>
            <table class="w-full text-[11px] border-collapse border border-gray-400">
              <thead class="bg-gray-100">
                <tr>
                  <th class="border border-gray-400 p-1.5 text-left">टप्पा</th>
                  <th class="border border-gray-400 p-1.5 text-left">कामाचा तपशील</th>
                  <th class="border border-gray-400 p-1.5 text-left">जबाबदार</th>
                  <th class="border border-gray-400 p-1.5 text-left">तारीख</th>
                  <th class="border border-gray-400 p-1.5 text-left">स्थिती</th>
                  <th class="border border-gray-400 p-1.5 text-left">शेरा</th>
                </tr>
              </thead>
              <tbody>
                ${state.tasks.map(t => `
                  <tr>
                    <td class="border border-gray-300 p-1.5">${esc(t.phase)}</td>
                    <td class="border border-gray-300 p-1.5">${esc(t.title)}</td>
                    <td class="border border-gray-300 p-1.5">${esc(t.owner || '-')}</td>
                    <td class="border border-gray-300 p-1.5">${esc(t.deadline || '-')}</td>
                    <td class="border border-gray-300 p-1.5 font-semibold">${esc(t.status)}</td>
                    <td class="border border-gray-300 p-1.5">${esc(t.remark || '-')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      // 14. EXECUTIVE OVERVIEW
      if (secId === 'overview' && isKhajindarOrAdmin()) {
        const m = computeMetrics();
        return `
          <div class="mb-6 print-break-inside-avoid">
            <h2 class="text-sm font-bold text-navy border-b-2 border-navy pb-1 mb-2">संक्षिप्त कार्यकारी आढावा (Executive Overview)</h2>
            <div class="grid grid-cols-4 gap-2 text-xs">
              <div class="border border-gray-300 p-2 rounded">
                <div class="text-gray-500">एकूण प्रगती</div>
                <div class="font-bold text-sm text-navy">${m.taskPct}% (${m.doneTasks}/${m.totalTasks})</div>
              </div>
              <div class="border border-gray-300 p-2 rounded">
                <div class="text-gray-500">कमिट्या सज्ज</div>
                <div class="font-bold text-sm text-navy">${m.readyCommittees} / ${m.totalCommittees}</div>
              </div>
              <div class="border border-gray-300 p-2 rounded">
                <div class="text-gray-500">जमा वर्गणी / उपस्थिती</div>
                <div class="font-bold text-sm text-navy">${formatINR(m.varganiPaid)} (${m.totalHeadcount} लोक)</div>
              </div>
              <div class="border border-gray-300 p-2 rounded">
                <div class="text-gray-500">निव्वळ शिल्लक</div>
                <div class="font-bold text-sm text-navy">${formatINR(m.netBalance)}</div>
              </div>
            </div>
          </div>
        `;
      }

      return '';
    }

    function buildPrintReport() {
      const printEl = document.getElementById('print-report-container');
      const todayStr = new Date().toLocaleDateString('mr-IN');
      const krkFilter = document.getElementById('print-filter-karyakarta')?.value || 'ALL';
      const statusFilter = document.getElementById('print-filter-status')?.value || 'ALL';
      const modeFilter = document.getElementById('print-filter-mode')?.value || 'ALL';
      const sectionsToRender = (Array.isArray(activePrintSections) && activePrintSections.length > 0)
        ? activePrintSections
        : ['karyakarta_collections'];

      let dynPageStyle = document.getElementById('dynamic-print-page-style');
      if (!dynPageStyle) {
        dynPageStyle = document.createElement('style');
        dynPageStyle.id = 'dynamic-print-page-style';
        document.head.appendChild(dynPageStyle);
      }
      dynPageStyle.textContent = sectionsToRender.includes('memberDirectory')
        ? '@media print { @page { size: A4 landscape; margin: 8mm; } }'
        : '@media print { @page { size: A4 portrait; margin: 12mm; } }';

      const bodyHtml = sectionsToRender.map(secId => buildPrintSectionHTML(secId, { krkFilter, statusFilter, modeFilter })).join('');

      printEl.innerHTML = `
        <div class="border-b-2 border-navy pb-3 mb-4 flex items-center gap-3">
          <img src="${OFFICIAL_LOGO_URL}" alt="अधिकृत लोगो" class="w-14 h-14 object-contain shrink-0" />
          <div>
            <h1 class="text-xl font-bold text-navy">${esc((state.trustDetails && state.trustDetails.trustNameEnglish) || 'Sindhudurg Mitra Mandal Trust')} — ${esc(getActiveSammelan().title)}</h1>
            <p class="text-xs text-gray-700 mt-0.5">
              Trust Reg. No.: ${esc((state.trustDetails && state.trustDetails.regNo) || 'GUJ/23664/AHMEDABAD')} | Society Reg. No.: ${esc((state.trustDetails && state.trustDetails.societyRegNo) || 'F/23245/Ahmedabad')} (Dt. ${esc((state.trustDetails && state.trustDetails.societyRegDate) || '30/10/2026')}) | संमेलन दिनांक: ${esc(getActiveSammelan().eventDate)} | ${esc(getActiveSammelan().venue)}
            </p>
            <p class="text-[11px] text-gray-500 mt-0.5">
              अहवाल दिनांक: ${todayStr} | प्रिंट काढणारे: ${esc(userSession.name || userSession.role || 'Admin')}
            </p>
          </div>
        </div>
        ${bodyHtml || '<p class="text-xs text-gray-500">निवडलेल्या विभागासाठी डेटा उपलब्ध नाही.</p>'}
      `;
    }

    window.addEventListener('beforeprint', () => {
      if (printMode === 'report') {
        buildPrintReport();
      }
    });

    window.addEventListener('afterprint', () => {
      printMode = 'report';
      const dynPageStyle = document.getElementById('dynamic-print-page-style');
      if (dynPageStyle) dynPageStyle.textContent = '';
    });


