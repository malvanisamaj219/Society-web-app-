// Module: js/02-auth-roles.js | Security PINs, Role Session, Karyakarta & Member Approvals, Login Flow (Lines 1090-3464)
    const DEFAULT_ADMIN_PIN = 'SMM2027';       // <-- डिफॉल्ट अध्यक्ष / Admin PIN
    const DEFAULT_KHAJINDAR_PIN = 'KHJ2027';   // <-- डिफॉल्ट खजिनदार (Treasurer) PIN
    const DEFAULT_KARYAKARTA_PIN = 'KRK2027';  // <-- डिफॉल्ट सर्व कार्यकर्ता (All Karyakarta) PIN
    const MASTER_RECOVERY_KEY = 'MALVANI2027'; // <-- PIN विसरल्यास Master Recovery Code
    const MASTER_DEV_USERNAME = 'MASTERDEV';   // <-- Hidden Master/Developer Login ID
    const MASTER_DEV_PIN = 'MALVANI@2027#';    // <-- Hidden Master/Developer Secret Password
    const SESSION_ROLE_KEY = 'smm_2027_active_role_v1';

    function getAdminPin() {
      const p = state && state.securityPins && state.securityPins.adminPin;
      return String(p || DEFAULT_ADMIN_PIN).trim();
    }

    function getKhajindarPin() {
      const p = state && state.securityPins && state.securityPins.khajindarPin;
      return String(p || DEFAULT_KHAJINDAR_PIN).trim();
    }

    function getKaryakartaPin() {
      const p = state && state.securityPins && state.securityPins.karyakartaPin;
      return String(p || DEFAULT_KARYAKARTA_PIN).trim();
    }

    function toggleInputVisibility(inputId, btnEl) {
      const inp = document.getElementById(inputId);
      if (!inp) return;
      if (inp.type === 'password') {
        inp.type = 'text';
        if (btnEl) btnEl.textContent = '🙈';
      } else {
        inp.type = 'password';
        if (btnEl) btnEl.textContent = '👁️';
      }
    }

    let pinManagerMode = 'change';

    function openPinManagerModal(defaultTarget = 'admin') {
      const targetSel = document.getElementById('pm-target-role');
      if (targetSel) {
        targetSel.value = ['khajindar', 'karyakarta'].includes(defaultTarget) ? defaultTarget : 'admin';
      }
      ['pm-current-pin', 'pm-recovery-code', 'pm-new-pin', 'pm-confirm-pin'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.value = ''; el.type = 'password'; }
      });
      const errEl = document.getElementById('pm-error-msg');
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }

      switchPinManagerMode('change');
      updatePinManagerRoleHint();
      const modal = document.getElementById('pin-manager-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closePinManagerModal() {
      const modal = document.getElementById('pin-manager-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function switchPinManagerMode(mode) {
      pinManagerMode = mode;
      const tabChange = document.getElementById('pm-tab-change');
      const tabForgot = document.getElementById('pm-tab-forgot');
      const curWrap = document.getElementById('pm-current-wrap');
      const recWrap = document.getElementById('pm-recovery-wrap');
      const defBtn = document.getElementById('pm-reset-default-btn');
      const errEl = document.getElementById('pm-error-msg');
      if (errEl) errEl.classList.add('hidden');

      if (mode === 'change') {
        tabChange.className = 'py-1.5 px-2.5 rounded-md font-semibold bg-navy text-white transition';
        tabForgot.className = 'py-1.5 px-2.5 rounded-md font-medium text-gray-700 hover:text-navy transition';
        curWrap.classList.remove('hidden');
        recWrap.classList.add('hidden');
        if (defBtn) defBtn.classList.add('hidden');
      } else {
        tabForgot.className = 'py-1.5 px-2.5 rounded-md font-semibold bg-navy text-white transition';
        tabChange.className = 'py-1.5 px-2.5 rounded-md font-medium text-gray-700 hover:text-navy transition';
        curWrap.classList.add('hidden');
        recWrap.classList.remove('hidden');
        if (defBtn) defBtn.classList.remove('hidden');
      }
    }

    function updatePinManagerRoleHint() {
      const target = document.getElementById('pm-target-role').value;
      const hint = document.getElementById('pm-current-hint');
      if (!hint) return;
      if (target === 'khajindar') {
        hint.textContent = 'सध्याचा खजिनदार PIN किंवा अध्यक्ष (Admin) PIN टाकून खजिनदार व २ सहाय्यकांसाठी समान नवीन PIN सेट करा.';
      } else if (target === 'karyakarta') {
        hint.textContent = 'सध्याचा कार्यकर्ता PIN किंवा अध्यक्ष (Admin) PIN टाकून सर्व कार्यकर्त्यांसाठी समान नवीन PIN सेट करा.';
      } else {
        hint.textContent = 'सध्याचा अध्यक्ष / Admin PIN टाकून नवीन Admin PIN सेट करा.';
      }
    }

    async function saveUpdatedPin() {
      const target = document.getElementById('pm-target-role').value;
      const newPin = (document.getElementById('pm-new-pin').value || '').trim();
      const confirmPin = (document.getElementById('pm-confirm-pin').value || '').trim();
      const errEl = document.getElementById('pm-error-msg');
      errEl.classList.add('hidden');

      // Fetch latest Drive pins first so verification is against the latest PIN
      await fetchLatestFromDriveBeforeCreate();

      if (pinManagerMode === 'change') {
        const curPin = (document.getElementById('pm-current-pin').value || '').trim();
        if (!curPin) {
          errEl.textContent = 'कृपया सध्याचा (जुना) PIN टाका.';
          errEl.classList.remove('hidden');
          return;
        }
        let validCur = false;
        if (target === 'admin') validCur = (curPin === getAdminPin());
        else if (target === 'khajindar') validCur = (curPin === getKhajindarPin() || curPin === getAdminPin());
        else if (target === 'karyakarta') validCur = (curPin === getKaryakartaPin() || curPin === getAdminPin());

        if (!validCur) {
          errEl.textContent = 'चुकीचा सध्याचा PIN! जुना PIN बरोबर टाका किंवा "PIN विसरलात?" टॅब वापरा.';
          errEl.classList.remove('hidden');
          return;
        }
      } else {
        const recCode = (document.getElementById('pm-recovery-code').value || '').trim().toUpperCase();
        if (recCode !== MASTER_RECOVERY_KEY) {
          errEl.textContent = 'चुकीचा Master Recovery Code! कृपया अधिकृत रिकव्हरी कोड टाका.';
          errEl.classList.remove('hidden');
          return;
        }
      }

      if (newPin.length < 4) {
        errEl.textContent = 'नवीन PIN किमान ४ अक्षरे किंवा अंकांचा असावा.';
        errEl.classList.remove('hidden');
        return;
      }
      if (newPin !== confirmPin) {
        errEl.textContent = 'नवीन PIN आणि Confirm PIN जुळत नाहीत!';
        errEl.classList.remove('hidden');
        return;
      }

      const nowPinTs = Date.now();
      if (!state.securityPins) {
        state.securityPins = {
          adminPin: DEFAULT_ADMIN_PIN, khajindarPin: DEFAULT_KHAJINDAR_PIN, karyakartaPin: DEFAULT_KARYAKARTA_PIN,
          adminUpdatedAt: 0, khajindarUpdatedAt: 0, karyakartaUpdatedAt: 0, updatedAt: 0
        };
      }
      if (target === 'admin') {
        state.securityPins.adminPin = newPin;
        state.securityPins.adminUpdatedAt = nowPinTs;
      } else if (target === 'khajindar') {
        state.securityPins.khajindarPin = newPin;
        state.securityPins.khajindarUpdatedAt = nowPinTs;
      } else {
        state.securityPins.karyakartaPin = newPin;
        state.securityPins.karyakartaUpdatedAt = nowPinTs;
      }
      state.securityPins.updatedAt = nowPinTs;

      saveState();
      closePinManagerModal();
      const labelMsg = target === 'admin'
        ? '✔ अध्यक्ष / Admin PIN यशस्वीरित्या बदलला! Drive वर सिंक होत आहे...'
        : target === 'khajindar'
          ? '✔ खजिनदार PIN यशस्वीरित्या बदलला! Drive वर सिंक होत आहे...'
          : '✔ सर्व कार्यकर्त्यांचा समान PIN यशस्वीरित्या बदलला! Drive वर सिंक होत आहे...';
      showToast(labelMsg);
      syncWithGoogleDrive(false);
    }

    async function resetPinToFactoryDefault() {
      const target = document.getElementById('pm-target-role').value;
      const errEl = document.getElementById('pm-error-msg');
      errEl.classList.add('hidden');

      const recCode = (document.getElementById('pm-recovery-code').value || '').trim().toUpperCase();
      if (recCode !== MASTER_RECOVERY_KEY) {
        errEl.textContent = 'Default PIN वर रीसेट करण्यासाठी आधी वर Master Recovery Code टाका.';
        errEl.classList.remove('hidden');
        return;
      }

      const nowResetTs = Date.now();
      if (!state.securityPins) {
        state.securityPins = {
          adminPin: DEFAULT_ADMIN_PIN, khajindarPin: DEFAULT_KHAJINDAR_PIN, karyakartaPin: DEFAULT_KARYAKARTA_PIN,
          adminUpdatedAt: 0, khajindarUpdatedAt: 0, karyakartaUpdatedAt: 0, updatedAt: 0
        };
      }
      if (target === 'admin') {
        state.securityPins.adminPin = DEFAULT_ADMIN_PIN;
        state.securityPins.adminUpdatedAt = nowResetTs;
      } else if (target === 'khajindar') {
        state.securityPins.khajindarPin = DEFAULT_KHAJINDAR_PIN;
        state.securityPins.khajindarUpdatedAt = nowResetTs;
      } else {
        state.securityPins.karyakartaPin = DEFAULT_KARYAKARTA_PIN;
        state.securityPins.karyakartaUpdatedAt = nowResetTs;
      }
      state.securityPins.updatedAt = nowResetTs;

      saveState();
      closePinManagerModal();
      const resetMsg = target === 'admin'
        ? `✔ अध्यक्ष PIN डिफॉल्ट (${DEFAULT_ADMIN_PIN}) वर रीसेट झाला!`
        : target === 'khajindar'
          ? `✔ खजिनदार PIN डिफॉल्ट (${DEFAULT_KHAJINDAR_PIN}) वर रीसेट झाला!`
          : `✔ सर्व कार्यकर्त्यांचा PIN डिफॉल्ट (${DEFAULT_KARYAKARTA_PIN}) वर रीसेट झाला!`;
      showToast(resetMsg);
      syncWithGoogleDrive(false);
    }

    let userSession = loadUserSession();
    let selectedLoginRole = 'member';
    let loginAuthMode = 'login'; // 'login' | 'signup'

    function loadUserSession() {
      try {
        const raw = localStorage.getItem(SESSION_ROLE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.loggedIn && ['member', 'karyakarta', 'khajindar', 'admin', 'master'].includes(parsed.role)) {
            return {
              loggedIn: true,
              role: parsed.role,
              name: String(parsed.name || ''),
              mobile: String(parsed.mobile || ''),
              membershipId: String(parsed.membershipId || '')
            };
          }
        }
      } catch (e) {}
      return { loggedIn: false, role: 'member', name: '', mobile: '', membershipId: '' };
    }

    function saveUserSession() {
      try {
        localStorage.setItem(SESSION_ROLE_KEY, JSON.stringify(userSession));
      } catch (e) {}
    }

    function isMasterRole() { return userSession.role === 'master'; }
    function isAdminRole() { return userSession.role === 'admin' || userSession.role === 'master'; }
    function isKhajindarOrAdmin() { return userSession.role === 'khajindar' || userSession.role === 'admin' || userSession.role === 'master'; }
    function isKhajindarRole() { return userSession.role === 'khajindar'; }
    function isKaryakartaRole() { return userSession.role === 'karyakarta'; }
    function isMemberRole() { return userSession.role === 'member'; }
    function canVerifyMembers() { return isKaryakartaRole() || isKhajindarOrAdmin(); }
    const DEFAULT_AREA_OPTIONS = ['पालडी', 'मेघाणीनगर', 'कृष्णनगर', 'बापूनगर', 'वस्त्राल', 'नरोडा', 'मणिनगर', 'घाटलोडिया', 'नवरंगपुरा', 'अस्लाली', 'इतर'];

    function getAvailableSignupAreas() {
      const set = new Map();
      const add = (raw) => {
        const clean = String(raw || '').trim();
        if (!clean) return;
        if (!set.has(clean.toLowerCase())) set.set(clean.toLowerCase(), clean);
      };
      (Array.isArray(state.karyakartas) ? state.karyakartas : []).forEach(k => add(k && k.area));
      DEFAULT_AREA_OPTIONS.forEach(a => add(a));
      return Array.from(set.values());
    }

    function refreshSignupAreaDropdown() {
      const sel = document.getElementById('login-signup-area');
      if (!sel) return;
      const prev = sel.value;
      const areas = getAvailableSignupAreas();
      sel.innerHTML = `<option value="">-- विभाग / एरिया निवडा --</option>` +
        areas.map(a => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
      if (prev && areas.includes(prev)) sel.value = prev;
    }

    function getCurrentKaryakartaRecord() {
      if (!isKaryakartaRole()) return null;
      const myMob = normMobile10(userSession.mobile);
      const myName = String(userSession.name || '').trim().toLowerCase();
      return (Array.isArray(state.karyakartas) ? state.karyakartas : []).find(k => {
        if (!k) return false;
        const km = normMobile10(k.mobile);
        const kn = String(k.name || '').trim().toLowerCase();
        return (myMob && km && myMob === km) || (myName && kn && myName === kn);
      }) || null;
    }

    function normAreaKey(val) {
      return String(val || '')
        .toLowerCase()
        .replace(/\(.*?\)/g, '')
        .replace(/[^\p{L}\p{N}]+/gu, '')
        .trim();
    }

    function isMemberAccountInMyArea(acc) {
      if (!acc) return false;
      if (isKhajindarOrAdmin()) return true;
      const myRec = getCurrentKaryakartaRecord();
      const myArea = normAreaKey(myRec && myRec.area);
      if (!myArea) return true;
      const memArea = normAreaKey(acc.area);
      if (!memArea) return true;
      return myArea === memArea || memArea.includes(myArea) || myArea.includes(memArea);
    }

    function isFeeConfirmationForMe(acc) {
      if (!acc || acc.feeStatus !== 'pending_confirmation') return false;
      if (isKhajindarOrAdmin()) return true;
      const myMob = normMobile10(userSession.mobile);
      const myName = String(userSession.name || '').trim().toLowerCase();
      const recMob = normMobile10(acc.feeReceiverMobile);
      const recName = String(acc.feeReceiverName || '').trim().toLowerCase();
      if (myMob && recMob && myMob === recMob) return true;
      if (myName && recName && myName === recName) return true;
      return false;
    }

    function getPendingMemberAccountsCount() {
      const list = Array.isArray(state.memberAccounts) ? state.memberAccounts : [];
      const pendingSignups = list.filter(m => m && m.status === 'pending').length;
      const pendingFees = list.filter(m => m && isFeeConfirmationForMe(m)).length;
      return pendingSignups + pendingFees;
    }

    function normMobile10(val) {
      const d = String(val || '').replace(/\D/g, '');
      return d.length > 10 ? d.slice(-10) : d;
    }

    function getTreeLeadershipEntries() {
      const org = getOrgLeadership();
      return [
        { slot: 'अध्यक्ष (President)', name: org.presidentName, mobile: org.presidentMobile, group: 'admin' },
        { slot: 'उपाध्यक्ष (Vice President)', name: org.vicePresidentName, mobile: org.vicePresidentMobile, group: 'admin' },
        { slot: 'सेक्रेटरी (Secretary)', name: org.secretaryName, mobile: org.secretaryMobile, group: 'admin' },
        { slot: 'सह सेक्रेटरी (Joint Secretary)', name: org.jointSecretaryName, mobile: org.jointSecretaryMobile, group: 'admin' },
        { slot: 'खजानची / खजिनदार (Treasurer)', name: org.treasurerName, mobile: org.treasurerMobile, group: 'khajindar' },
        { slot: 'सह खजानची (Joint Treasurer)', name: org.jointTreasurerName, mobile: org.jointTreasurerMobile, group: 'khajindar' }
      ];
    }

    function findMatchingTreeLeader(rawMobile, allowedGroup) {
      const m10 = normMobile10(rawMobile);
      if (!m10 || m10.length < 10) return null;
      const matched = getTreeLeadershipEntries().find(item => {
        if (item.group !== allowedGroup) return false;
        const itemMob = normMobile10(item.mobile);
        return itemMob && itemMob.length === 10 && itemMob === m10;
      });
      if (matched) return matched;
      // Fallback to default official leadership numbers so empty Drive/localStorage fields never lock out Admin/Khajanchi
      const def = getDefaultState().orgLeadership;
      const defEntries = [
        { slot: 'अध्यक्ष (President)', name: def.presidentName, mobile: def.presidentMobile, group: 'admin' },
        { slot: 'उपाध्यक्ष (Vice President)', name: def.vicePresidentName, mobile: def.vicePresidentMobile, group: 'admin' },
        { slot: 'सेक्रेटरी (Secretary)', name: def.secretaryName, mobile: def.secretaryMobile, group: 'admin' },
        { slot: 'सह सेक्रेटरी (Joint Secretary)', name: def.jointSecretaryName, mobile: def.jointSecretaryMobile, group: 'admin' },
        { slot: 'खजानची / खजिनदार (Treasurer)', name: def.treasurerName, mobile: def.treasurerMobile, group: 'khajindar' },
        { slot: 'सह खजानची (Joint Treasurer)', name: def.jointTreasurerName, mobile: def.jointTreasurerMobile, group: 'khajindar' }
      ];
      return defEntries.find(item => item.group === allowedGroup && normMobile10(item.mobile) === m10) || null;
    }

    function approveKaryakartaAccount(accId) {
      if (!isAdminRole()) return;
      if (!Array.isArray(state.karyakartas)) state.karyakartas = [];
      const acc = state.karyakartas.find(k => k.id === accId);
      if (!acc) return;
      acc.status = 'approved';
      acc.approvedAt = new Date().toLocaleDateString('mr-IN');
      acc.updatedAt = Date.now();
      saveState();
      renderAll();
      showToast(`✔ कार्यकर्ता '${acc.name}' यांचे खाते मान्य (Approved) केले गेले!`);
    }

    function rejectOrDeleteKaryakartaAccount(accId) {
      if (!isAdminRole()) return;
      openConfirmModal('कार्यकर्ता खाते काढायचे का?', 'हे कार्यकर्ता खाते काढले/नाकारले जाईल आणि या व्यक्तीला लॉगिन करता येणार नाही.', () => {
        markDeleted(accId);
        state.karyakartas = (state.karyakartas || []).filter(k => k.id !== accId);
        saveState();
        renderAll();
        showToast('कार्यकर्ता खाते काढले गेले');
      });
    }

    function addAdminKaryakarta() {
      if (!isAdminRole()) {
        showToast('फक्त अध्यक्ष / सेक्रेटरी / उपाध्यक्ष / सह सेक्रेटरी कार्यकर्ता जोडू शकतात', true);
        return;
      }
      const name = requireInput('admin-krk-name', 'कार्यकर्त्याचे पूर्ण नाव');
      if (!name) return;
      const area = (document.getElementById('admin-krk-area')?.value || '').trim();
      const mobile = normMobile10(document.getElementById('admin-krk-mobile')?.value || '');

      if (!Array.isArray(state.karyakartas)) state.karyakartas = [];
      if (mobile) {
        const dupMob = state.karyakartas.find(k => normMobile10(k.mobile) === mobile);
        if (dupMob) {
          showToast(`'${mobile}' या मोबाईल नंबरचे खाते आधीच अस्तित्वात आहे`, true);
          return;
        }
      }

      state.karyakartas.push({
        id: uid('KRK'),
        name,
        area,
        mobile,
        password: getKaryakartaPin(),
        status: 'approved',
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      saveState();
      renderAll();
      showToast(`✔ कार्यकर्ता '${name}' जोडला गेला`);
    }

    function deleteKaryakartaEntry(id) {
      rejectOrDeleteKaryakartaAccount(id);
    }

    let editingKaryakartaId = null;

    function openEditKaryakartaModal(accId) {
      if (!isAdminRole()) {
        showToast('फक्त अध्यक्ष / सेक्रेटरी / उपाध्यक्ष / सह सेक्रेटरी कार्यकर्त्याची माहिती बदलू शकतात', true);
        return;
      }
      const acc = (Array.isArray(state.karyakartas) ? state.karyakartas : []).find(k => k.id === accId);
      if (!acc) return;
      editingKaryakartaId = accId;

      let modal = document.getElementById('edit-karyakarta-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'edit-karyakarta-modal';
        modal.className = 'no-print fixed inset-0 z-50 hidden items-center justify-center bg-black/50 p-3 sm:p-4';
        modal.innerHTML = `
          <div class="bg-white border border-gray-200 rounded-2xl max-w-md w-full p-5 shadow-xl space-y-4">
            <div class="flex items-center justify-between border-b border-gray-200 pb-2.5">
              <h3 class="text-sm sm:text-base font-bold text-navy">✏️ कार्यकर्त्याची माहिती संपादित करा (Edit Karyakarta)</h3>
              <button type="button" onclick="closeEditKaryakartaModal()" class="px-2 py-1 text-xs text-gray-500 hover:text-gray-800 border border-gray-200 rounded-lg">✕</button>
            </div>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">कार्यकर्त्याचे पूर्ण नाव *</label>
                <input id="ek-name" type="text" placeholder="पूर्ण नाव" onkeydown="if(event.key==='Enter') saveEditKaryakarta()"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-navy" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">विभाग / एरिया (Area)</label>
                <input id="ek-area" type="text" list="ek-area-options" placeholder="उदा. पालडी, मेघाणीनगर" onkeydown="if(event.key==='Enter') saveEditKaryakarta()"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-navy" />
                <datalist id="ek-area-options"></datalist>
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">१० अंकी मोबाईल क्रमांक</label>
                <input id="ek-mobile" type="tel" inputmode="numeric" maxlength="10" placeholder="उदा. 9876543210" oninput="this.value=this.value.replace(/\D/g,'').slice(0,10)" onkeydown="if(event.key==='Enter') saveEditKaryakarta()"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-navy" />
              </div>
              <p id="ek-error" class="hidden text-xs font-semibold text-red-600"></p>
            </div>
            <div class="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
              <button type="button" onclick="closeEditKaryakartaModal()" class="px-3.5 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                रद्द करा
              </button>
              <button type="button" onclick="saveEditKaryakarta()" class="px-4 py-2 text-xs font-bold text-white bg-navy rounded-lg hover:bg-navy-light">
                💾 सेव्ह करा (Save)
              </button>
            </div>
          </div>
        `;
        document.body.appendChild(modal);
      }

      const dl = document.getElementById('ek-area-options');
      if (dl && typeof getAvailableSignupAreas === 'function') {
        dl.innerHTML = getAvailableSignupAreas().map(a => `<option value="${esc(a)}"></option>`).join('');
      }
      const errEl = document.getElementById('ek-error');
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }
      document.getElementById('ek-name').value = acc.name || '';
      document.getElementById('ek-area').value = acc.area || '';
      document.getElementById('ek-mobile').value = acc.mobile || '';

      modal.classList.remove('hidden');
      modal.classList.add('flex');
      setTimeout(() => { const el = document.getElementById('ek-name'); if (el) el.focus(); }, 50);
    }

    function closeEditKaryakartaModal() {
      const modal = document.getElementById('edit-karyakarta-modal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
      editingKaryakartaId = null;
    }

    function saveEditKaryakarta() {
      if (!isAdminRole() || !editingKaryakartaId) return;
      const errEl = document.getElementById('ek-error');
      const showErr = (msg) => {
        if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); }
      };
      const name = (document.getElementById('ek-name')?.value || '').trim();
      const area = (document.getElementById('ek-area')?.value || '').trim();
      const rawMob = (document.getElementById('ek-mobile')?.value || '').trim();
      const mobile = rawMob ? normMobile10(rawMob) : '';

      if (!name) { showErr('कृपया कार्यकर्त्याचे पूर्ण नाव टाका.'); return; }
      if (rawMob && mobile.length !== 10) { showErr('कृपया वैध १० अंकी मोबाईल नंबर टाका.'); return; }

      const list = Array.isArray(state.karyakartas) ? state.karyakartas : [];
      if (mobile) {
        const dup = list.find(k => k.id !== editingKaryakartaId && normMobile10(k.mobile) === mobile);
        if (dup) { showErr(`'${mobile}' हा मोबाईल नंबर आधीच '${dup.name}' यांच्याकडे नोंदणीकृत आहे.`); return; }
      }

      const acc = list.find(k => k.id === editingKaryakartaId);
      if (!acc) return;
      acc.name = name;
      acc.area = area;
      acc.mobile = mobile;
      acc.updatedAt = Date.now();
      saveState();
      closeEditKaryakartaModal();
      renderAll();
      showToast(`✔ कार्यकर्ता '${name}' यांची माहिती अपडेट झाली!`);
    }

    function generateMembershipCredentials(memberType, mobile = '') {
      const prefix = 'SMM-MEM';
      const allIds = [
        ...(state.memberAccounts || []).map(m => String(m && m.membershipId || '').trim().toUpperCase()),
        ...(state.memberProfiles || []).map(p => String(p && p.membershipId || '').trim().toUpperCase())
      ].filter(Boolean);
      const existingIds = new Set(allIds);
      let maxNum = 0;
      const re = /^SMM-MEM-(\d+)$/;
      allIds.forEach(id => {
        const match = id.match(re);
        if (match) {
          const num = parseInt(match[1], 10);
          // Ignore legacy outlier IDs (>= 1000) so serial sequence stays 0017 -> 0018
          if (!Number.isNaN(num) && num < 1000 && num > maxNum) maxNum = num;
        }
      });
      let nextNum = maxNum + 1;
      let membershipId = `${prefix}-${String(nextNum).padStart(4, '0')}`;
      while (existingIds.has(membershipId)) {
        nextNum += 1;
        membershipId = `${prefix}-${String(nextNum).padStart(4, '0')}`;
      }
      const password = normMobile10(mobile) || String(Math.floor(100000 + Math.random() * 900000));
      return { membershipId, password };
    }

    function openMemberWhatsAppMessage(mobile, message) {
      const m10 = normMobile10(mobile);
      if (!m10 || m10.length !== 10) return false;
      const url = `https://wa.me/91${m10}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
      return true;
    }

    function ensureApprovedMemberProfileSaved(acc) {
      if (!acc) return;
      if (!Array.isArray(state.memberProfiles)) state.memberProfiles = [];
      const mob10 = normMobile10(acc.mobile);
      const draft = acc.profileDraft || {};
      const existing = state.memberProfiles.find(p => mob10 && normMobile10(p.mobile) === mob10);
      const nowTs = Date.now();
      if (existing) {
        existing.membershipId = acc.membershipId || existing.membershipId || '';
        existing.memberType = acc.memberType || existing.memberType || 'regular';
        existing.updatedAt = nowTs;
        return;
      }
      state.memberProfiles.push({
        id: uid('MP'),
        membershipId: acc.membershipId || '',
        memberType: acc.memberType || 'regular',
        fullName: String(draft.fullName || acc.name || '').trim(),
        age: String(draft.age || '').trim(),
        gender: String(draft.gender || '').trim(),
        maritalStatus: String(draft.maritalStatus || '').trim(),
        mobile: mob10 || String(acc.mobile || '').trim(),
        taluka: String(draft.taluka || '').trim(),
        gav: String(draft.gav || '').trim(),
        address: String(draft.address || '').trim(),
        area: String(draft.area || acc.area || '').trim(),
        education: String(draft.education || '').trim(),
        occupation: String(draft.occupation || '').trim(),
        familyMembers: Array.isArray(draft.familyMembers) ? draft.familyMembers : [],
        submittedAt: new Date().toLocaleString('mr-IN'),
        createdAt: nowTs,
        updatedAt: nowTs
      });
    }

    function buildMemberApprovalWhatsAppMsg(acc) {
      const typeLabel = acc.memberType === 'new' ? 'New Member (नवीन सदस्य)' : 'Regular Member (नियमित सदस्य)';
      const feeLine = acc.memberType === 'new' && Number(acc.feeAmount || 0) > 0
        ? `तुमचे ₹${Number(acc.feeAmount || 0)} सदस्यत्व शुल्क प्राप्त झाले आहे.\n`
        : '';
      const passMob = normMobile10(acc.mobile) || acc.password || '-';
      return (
        `🙏 नमस्कार ${acc.name || 'सदस्य'},\n` +
        `*सिंधुदुर्ग मित्र मंडळ ट्रस्ट (अहमदाबाद)* मध्ये तुमची *${typeLabel}* म्हणून नोंदणी मंजूर झाली आहे.\n` +
        feeLine +
        `\n🆔 *Username (Membership ID):* ${acc.membershipId || '-'}\n` +
        `🔑 *Password (Mobile Number):* ${passMob}\n\n` +
        `आता तुम्ही पोर्टलवर *Member → 🔐 Login (Member ID)* मध्ये Username म्हणून *${acc.membershipId || '-'}* आणि Password म्हणून तुमचा मोबाईल नंबर (*${passMob}*) टाकून लॉगिन करू शकता, सर्व पर्याय वापरू शकता व स्वतःची माहिती एडिट करू शकता.`
      );
    }

    function buildNewMemberFeeRequestWhatsAppMsg(acc) {
      return (
        `🙏 नमस्कार ${acc.name || 'सदस्य'},\n` +
        `*सिंधुदुर्ग मित्र मंडळ ट्रस्ट (अहमदाबाद)* मध्ये तुमचा *New Member (नवीन सदस्य)* अर्ज प्राथमिक मंजूर झाला आहे.\n\n` +
        `कृपया सदस्यत्व शुल्क (Membership Fees) भरून पोर्टलवर *Member → 📝 नवीन नोंदणी / फी स्टेटस* मध्ये तुमचा मोबाईल नंबर (${acc.mobile || ''}) टाकून Payment Details सबमिट करा.\n` +
        `कार्यकर्त्यांनी *Payment Received* मंजूर केल्यावर तुमचा Membership ID तयार होईल आणि तुम्हाला WhatsApp वर पाठवला जाईल.`
      );
    }

    function resendMemberCredentialsWhatsApp(accId) {
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      if (acc.status === 'approved') {
        openMemberWhatsAppMessage(acc.mobile, buildMemberApprovalWhatsAppMsg(acc));
      } else if (acc.status === 'payment_pending') {
        openMemberWhatsAppMessage(acc.mobile, buildNewMemberFeeRequestWhatsAppMsg(acc));
      }
    }

    function findApprovedKaryakarta(nameOrMobile) {
      const q = String(nameOrMobile || '').trim().toLowerCase();
      const m10 = normMobile10(nameOrMobile);
      if (!q && !m10) return null;
      return (Array.isArray(state.karyakartas) ? state.karyakartas : []).find(k => {
        if (!k || (k.status && k.status !== 'approved')) return false;
        const kn = String(k.name || '').trim().toLowerCase();
        const km = normMobile10(k.mobile);
        return (q && kn === q) || (m10 && m10.length === 10 && km === m10);
      }) || null;
    }

    function approveFamilyUpdateRequest(reqId) {
      if (!canVerifyMembers()) {
        showToast('फक्त कार्यकर्ता / खजिनदार / अध्यक्ष बदल मंजूर करू शकतात.', 'error');
        return;
      }
      if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];
      const req = state.memberAccounts.find(m => m && m.id === reqId && m.requestType === 'family_update');
      if (!req) return;
      if (!Array.isArray(state.memberProfiles)) state.memberProfiles = [];
      const rMid = String(req.membershipId || '').trim().toUpperCase();
      const rMob = normMobile10(req.mobile);
      const idx = state.memberProfiles.findIndex(p =>
        (rMid && String(p.membershipId || '').trim().toUpperCase() === rMid) ||
        (rMob && rMob.length === 10 && normMobile10(p.mobile) === rMob)
      );
      if (idx === -1) {
        showToast('संबंधित सदस्य प्रोफाइल निर्देशिकेत सापडले नाही.', 'error');
        return;
      }
      state.memberProfiles[idx] = {
        ...state.memberProfiles[idx],
        familyMembers: Array.isArray(req.familyMembers) ? req.familyMembers : [],
        updatedAt: Date.now()
      };
      req.status = 'approved';
      req.approvedBy = userSession.name || userSession.role || 'कार्यकर्ता';
      req.approvedAt = new Date().toLocaleDateString('mr-IN');
      req.updatedAt = Date.now();
      saveState(true, `✔ '${req.name || 'सदस्य'}' यांच्या कुटुंब तपशीलातील बदल मंजूर झाले!`);
      if (typeof publishRequestStatusToFirebase === 'function') {
        publishRequestStatusToFirebase(req.trackingId || req.id, 'approved', { area: req.area || '' }).catch(() => {});
      }
      renderAll();
    }

    function approveMemberAccount(accId, memberType = 'regular') {
      if (!canVerifyMembers()) {
        showToast('फक्त कार्यकर्ता / खजिनदार / अध्यक्ष सदस्य अर्ज Verify करू शकतात', true);
        return;
      }
      if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];
      const acc = state.memberAccounts.find(m => m.id === accId);
      if (!acc) return;
      const mType = memberType === 'new' ? 'new' : 'regular';
      acc.memberType = mType;
      acc.approvedBy = userSession.name || userSession.role || 'कार्यकर्ता';
      acc.approvedAt = new Date().toLocaleDateString('mr-IN');
      acc.updatedAt = Date.now();

      if (mType === 'regular') {
        const creds = generateMembershipCredentials('regular', acc.mobile);
        acc.status = 'approved';
        acc.feeStatus = 'exempt';
        acc.membershipId = acc.membershipId || creds.membershipId;
        acc.password = normMobile10(acc.mobile) || creds.password;
        ensureApprovedMemberProfileSaved(acc);
        saveState();
        if (typeof publishRequestStatusToFirebase === 'function') {
          publishRequestStatusToFirebase(acc.trackingId || acc.id, 'approved', { area: acc.area || '' }).catch(() => {});
        }
        renderAll();
        openMemberWhatsAppMessage(acc.mobile, buildMemberApprovalWhatsAppMsg(acc));
        showToast(`✔ '${acc.name}' Regular Member म्हणून Approved! ID: ${acc.membershipId} • WhatsApp मेसेज उघडला आहे.`);
      } else {
        acc.status = 'payment_pending';
        acc.feeStatus = 'unpaid';
        saveState();
        renderAll();
        openMemberWhatsAppMessage(acc.mobile, buildNewMemberFeeRequestWhatsAppMsg(acc));
        showToast(`🆕 '${acc.name}' यांना New Member फी भरण्याची विनंती पाठवली आहे! (WhatsApp उघडले आहे)`);
      }
    }

    function generateNextRegFeeReceiptNo() {
      const prefix = 'REGFEE-';
      const existing = (state.memberAccounts || [])
        .map(m => String(m && m.feeReceiptNo || '').trim().toUpperCase())
        .filter(Boolean);
      const existingSet = new Set(existing);
      let maxNum = 0;
      const re = /^REGFEE-(\d+)$/;
      existing.forEach(no => {
        const match = no.match(re);
        if (match) {
          const n = parseInt(match[1], 10);
          if (!Number.isNaN(n) && n > maxNum) maxNum = n;
        }
      });
      let nextNum = maxNum + 1;
      let receiptNo = `${prefix}${String(nextNum).padStart(4, '0')}`;
      while (existingSet.has(receiptNo)) {
        nextNum += 1;
        receiptNo = `${prefix}${String(nextNum).padStart(4, '0')}`;
      }
      return receiptNo;
    }

    function ensureRegFeeReceiptNo(acc) {
      if (!acc) return '';
      if (!acc.feeReceiptNo) {
        acc.feeReceiptNo = generateNextRegFeeReceiptNo();
        acc.updatedAt = Date.now();
        saveState(false);
      }
      return acc.feeReceiptNo;
    }

    function confirmMemberFeePayment(accId) {
      if (!canVerifyMembers()) return;
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      if (!isFeeConfirmationForMe(acc)) {
        showToast('हे पेमेंट दुसऱ्या कार्यकर्त्याकडे (Receiver) Confirm साठी आहे.', true);
        return;
      }
      const creds = generateMembershipCredentials('new', acc.mobile);
      acc.status = 'approved';
      acc.feeStatus = 'confirmed';
      acc.membershipId = acc.membershipId || creds.membershipId;
      acc.feeReceiptNo = acc.feeReceiptNo || generateNextRegFeeReceiptNo();
      acc.password = normMobile10(acc.mobile) || creds.password;
      acc.feeConfirmedBy = userSession.name || userSession.role || 'कार्यकर्ता';
      acc.feeConfirmedAt = new Date().toLocaleDateString('mr-IN');
      acc.updatedAt = Date.now();
      ensureApprovedMemberProfileSaved(acc);
      saveState();
      renderAll();
      openMemberWhatsAppMessage(acc.mobile, buildMemberApprovalWhatsAppMsg(acc));
      showToast(`✔ Payment Received! '${acc.name}' Approved (ID: ${acc.membershipId} • पावती: ${acc.feeReceiptNo}). WhatsApp उघडले आहे.`);
    }

    function rejectMemberFeePayment(accId) {
      if (!canVerifyMembers()) return;
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      openConfirmModal(
        'फी पेमेंट नाकारायचे का?',
        `'${acc.name}' यांनी नोंदवलेले ₹${acc.feeAmount || 0} पेमेंट नाकारल्यास त्यांना पुन्हा पेमेंट तपशील भरावा लागेल.`,
        () => {
          acc.status = 'payment_pending';
          acc.feeStatus = 'unpaid';
          acc.feeRejectedBy = userSession.name || userSession.role || 'कार्यकर्ता';
          acc.feeRejectedAt = new Date().toLocaleDateString('mr-IN');
          acc.updatedAt = Date.now();
          saveState();
          renderAll();
          showToast('फी पेमेंट नाकारले गेले. सदस्य पुन्हा तपशील भरू शकतात.');
        }
      );
    }

    function getNewMemberFeeAmount() {
      const td = state.trustDetails || {};
      const fee = Number(td.newMemberFee);
      return Number.isFinite(fee) && fee > 0 ? fee : 1000;
    }

    function syncLiveFeeFormFromTrust() {
      const feeEl = document.getElementById('mem-fee-amount');
      if (feeEl) {
        feeEl.value = String(getNewMemberFeeAmount());
      }
    }

    function submitMemberFeePayment() {
      const myMob = normMobile10(userSession.mobile);
      const acc = (state.memberAccounts || []).find(m => normMobile10(m.mobile) === myMob);
      if (!acc) return;
      const amt = getNewMemberFeeAmount();
      const mode = (document.getElementById('mem-fee-mode')?.value || 'Cash').trim();
      const recRaw = (document.getElementById('mem-fee-receiver')?.value || '').trim();
      const ref = (document.getElementById('mem-fee-ref')?.value || '').trim();

      if (!amt || amt <= 0) {
        showToast('कृपया योग्य फी रक्कम (₹) टाका.', true);
        return;
      }
      if (!recRaw) {
        showToast('कृपया फी स्वीकारणाऱ्या कार्यकर्त्याचे नाव (Receiver) निवडा.', true);
        return;
      }
      const [recName, recMob] = recRaw.split('||');
      acc.feeAmount = amt;
      acc.feeMode = mode;
      acc.feeReceiverName = (recName || '').trim();
      acc.feeReceiverMobile = normMobile10(recMob || '');
      acc.feeRef = ref;
      acc.status = 'payment_submitted';
      acc.feeStatus = 'pending_confirmation';
      acc.feeSubmittedAt = new Date().toLocaleDateString('mr-IN');
      acc.updatedAt = Date.now();
      saveState();
      renderAll();
      showToast(`✔ ₹${amt} फी तपशील '${acc.feeReceiverName}' यांच्याकडे Approval साठी पाठवला गेला!`);
      setTimeout(() => { if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true); }, 300);
    }

    function resetMemberFeeSubmissionForEdit() {
      const myMob = normMobile10(userSession.mobile);
      const acc = (state.memberAccounts || []).find(m => normMobile10(m.mobile) === myMob);
      if (!acc) return;
      acc.status = 'payment_pending';
      acc.feeStatus = 'unpaid';
      acc.updatedAt = Date.now();
      saveState();
      renderAll();
    }

    function rejectOrDeleteMemberAccount(accId) {
      if (!canVerifyMembers()) {
        showToast('फक्त कार्यकर्ता / खजिनदार / अध्यक्ष सदस्य खाते काढू शकतात', true);
        return;
      }
      openConfirmModal(
        'सदस्य अर्ज / खाते काढायचे का?',
        'हा सदस्य अर्ज नाकारला जाईल किंवा खाते काढले जाईल आणि या व्यक्तीला Login करता येणार नाही.',
        () => {
          markDeleted(accId);
          const _delAcc1 = (state.memberAccounts || []).find(m => m.id === accId);
          if (_delAcc1) archiveAndRemoveMemberLinked(_delAcc1, 'Member record deleted');
          else state.memberAccounts = (state.memberAccounts || []).filter(m => m.id !== accId);
          saveState();
          if (typeof publishRequestStatusToFirebase === 'function') {
            publishRequestStatusToFirebase(_delAcc1 ? (_delAcc1.trackingId || _delAcc1.id) : accId, 'rejected', { area: _delAcc1 ? _delAcc1.area : '' }).catch(() => {});
          }
          renderAll();
          showToast('सदस्य अर्ज / खाते काढले गेले');
        }
      );
    }

    function rejectUnpaidNewMember(accId) {
      if (!canVerifyMembers()) {
        showToast('फक्त कार्यकर्ता / खजिनदार / अध्यक्ष सदस्य अर्ज Reject करू शकतात', true);
        return;
      }
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      openConfirmModal(
        'फी न भरल्याने नाव Reject करायचे का?',
        `'${acc.name || 'सदस्य'}' (${acc.mobile || '-'}) यांनी सदस्यत्व फी न भरल्यामुळे त्यांचा New Member अर्ज कायमचा Reject करून यादीतून काढायचा का?`,
        () => {
          const mob = acc.mobile;
          const nm = acc.name || 'सदस्य';
          markDeleted(accId);
          const _delAcc1 = (state.memberAccounts || []).find(m => m.id === accId);
          if (_delAcc1) archiveAndRemoveMemberLinked(_delAcc1, 'Member record deleted');
          else state.memberAccounts = (state.memberAccounts || []).filter(m => m.id !== accId);
          saveState();
          renderAll();
          const msg =
            `🙏 नमस्कार ${nm},
` +
            `*सिंधुदुर्ग मित्र मंडळ ट्रस्ट (अहमदाबाद)* मधील तुमचा *New Member* अर्ज सदस्यत्व शुल्क (Membership Fees) न भरल्यामुळे *Reject* करण्यात आला आहे.

` +
            `पुन्हा नोंदणी करण्यासाठी कृपया पोर्टलवर नवीन अर्ज भरा किंवा तुमच्या एरियातील कार्यकर्त्यांशी संपर्क साधा.`;
          openMemberWhatsAppMessage(mob, msg);
          showToast(`✕ '${nm}' यांचा अर्ज फी न भरल्यामुळे Reject केला गेला.`);
        }
      );
    }

    async function mergeRemoteMemberRequestsIntoState() {
      if (typeof pullMemberRequestsFromFirebase !== 'function') return false;
      try {
        const remoteReqs = await pullMemberRequestsFromFirebase();
        if (!Array.isArray(remoteReqs) || remoteReqs.length === 0) return false;
        if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];
        const deletedSet = typeof getDeletedSet === 'function' ? getDeletedSet() : new Set();
        const merged = typeof mergeById === 'function'
          ? mergeById(remoteReqs, state.memberAccounts, deletedSet)
          : state.memberAccounts;
        state.memberAccounts = merged;
        return true;
      } catch (e) {
        return false;
      }
    }

    let _memberReqPullInFlight = false;
    async function refreshMemberVerificationPanelFromFirebase() {
      if (_memberReqPullInFlight) return;
      _memberReqPullInFlight = true;
      try {
        const changed = await mergeRemoteMemberRequestsIntoState();
        if (changed && typeof renderAll === 'function' && (typeof isUserActivelyEditing !== 'function' || !isUserActivelyEditing())) {
          renderAll();
        }
      } finally {
        _memberReqPullInFlight = false;
      }
    }

    function renderMemberVerificationPanel() {
      if (!canVerifyMembers()) return '';
      if (typeof pullMemberRequestsFromFirebase === 'function') {
        setTimeout(() => { refreshMemberVerificationPanelFromFirebase(); }, 100);
      }
      const mList = Array.isArray(state.memberAccounts) ? state.memberAccounts : [];
      const pendingList = mList.filter(m => m && m.status === 'pending');
      const pendingFeeList = mList.filter(m => m && isFeeConfirmationForMe(m));
      const awaitingPaymentList = mList.filter(m => m && m.status === 'payment_pending');
      const approvedList = mList.filter(m => m && m.status === 'approved');
      const myRec = getCurrentKaryakartaRecord();
      const myAreaLabel = myRec && myRec.area ? ` • एरिया: ${esc(myRec.area)}` : '';

      const pendingHtml = pendingList.length === 0
        ? `<div class="p-2.5 rounded-lg bg-white border border-emerald-200 text-xs text-emerald-800">✔ सध्या ${myRec && myRec.area ? `'${esc(myRec.area)}' एरियामध्ये ` : ''}कोणताही प्रलंबित सदस्य नोंदणी अर्ज नाही.</div>`
        : `
          <div class="p-3 rounded-lg bg-amber-50 border border-amber-300 space-y-2">
            <div class="text-xs font-bold text-amber-900">⏳ Approval साठी प्रलंबित सदस्य नोंदणी अर्ज (${pendingList.length})${myAreaLabel}</div>
            <div class="grid grid-cols-1 gap-2.5">
              ${pendingList.map(m => {
                const famCnt = (m.profileDraft && Array.isArray(m.profileDraft.familyMembers)) ? m.profileDraft.familyMembers.length : 0;
                const gavInfo = m.profileDraft && m.profileDraft.gav ? ` • 🏡 ${esc(m.profileDraft.gav)}` : '';
                return `
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-lg bg-white border border-amber-200 text-xs">
                  <div class="min-w-0">
                    <div class="font-bold text-navy text-sm truncate">${esc(m.name || 'सदस्य')}</div>
                    <div class="text-[11px] text-gray-600 mt-0.5">
                      📱 ${esc(m.mobile || '-')}
                      ${m.area ? ` • 📍 <strong class="text-navy">${esc(m.area)}</strong>` : ''}
                      ${gavInfo}
                      ${famCnt > 0 ? ` • 👨‍👩‍👧‍👦 +${famCnt} कुटुंब सदस्य` : ''}
                      ${m.createdAt ? ' • ' + new Date(m.createdAt).toLocaleDateString('mr-IN') : ''}
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                    ${m.requestType === 'family_update' ? `
                      <span class="px-2 py-0.5 rounded bg-purple-100 text-purple-900 font-bold text-[10px]">👨‍👩‍👧‍👦 कुटुंब अपडेट</span>
                      <button type="button" onclick="approveFamilyUpdateRequest('${esc(m.id)}')"
                        class="px-2.5 py-1.5 text-[11px] font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition">
                        ✔ कुटुंब बदल मंजूर करा
                      </button>
                    ` : `
                      <button type="button" onclick="approveMemberAccount('${esc(m.id)}', 'regular')"
                        class="px-2.5 py-1.5 text-[11px] font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition">
                        1. ✔ Regular Member
                      </button>
                      <button type="button" onclick="approveMemberAccount('${esc(m.id)}', 'new')"
                        class="px-2.5 py-1.5 text-[11px] font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition">
                        2. 🆕 New Member (फी)
                      </button>
                    `}
                    <button type="button" onclick="rejectOrDeleteMemberAccount('${esc(m.id)}')"
                      class="px-2 py-1.5 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition">
                      ✕ Reject
                    </button>
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>
        `;

      const pendingFeeHtml = pendingFeeList.length === 0 ? '' : `
        <div class="p-3 rounded-lg bg-blue-50 border border-blue-300 space-y-2">
          <div class="text-xs font-bold text-blue-900">💰 नवीन सदस्य फी Payment Confirmation अर्ज (${pendingFeeList.length})</div>
          <div class="grid grid-cols-1 gap-2.5">
            ${pendingFeeList.map(m => `
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-lg bg-white border border-blue-200 text-xs">
                <div class="min-w-0">
                  <div class="font-bold text-navy text-sm">${esc(m.name || 'सदस्य')} — <span class="text-emerald-700">₹${Number(m.feeAmount || 0)}</span> (${esc(m.feeMode || 'Cash')})</div>
                  <div class="text-[11px] text-gray-600 mt-0.5">
                    📱 ${esc(m.mobile || '-')}
                    ${m.area ? ` • 📍 ${esc(m.area)}` : ''}
                    • Receiver: <strong>${esc(m.feeReceiverName || '-')}</strong>
                    ${m.feeRef ? ` • Ref: ${esc(m.feeRef)}` : ''}
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button type="button" onclick="confirmMemberFeePayment('${esc(m.id)}')"
                    class="px-2.5 py-1.5 text-[11px] font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition">
                    ✔ Payment Received
                  </button>
                  <button type="button" onclick="rejectMemberFeePayment('${esc(m.id)}')" title="पेमेंट चुकीचे असल्यास पुन्हा भरण्यासाठी परत पाठवा"
                    class="px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 transition">
                    ↩ पेमेंट नाकारा
                  </button>
                  <button type="button" onclick="rejectUnpaidNewMember('${esc(m.id)}')" title="फी न भरल्यास नाव कायमचे Reject करा"
                    class="px-2.5 py-1.5 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition">
                    ✕ नाव Reject
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      const awaitingPayHtml = awaitingPaymentList.length === 0 ? '' : `
        <div class="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-2">
          <div class="text-xs font-bold text-gray-800">💳 सदस्यत्व फी प्रलंबित असलेले New Members (${awaitingPaymentList.length})</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${awaitingPaymentList.map(m => `
              <div class="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-stone-200 text-xs">
                <div class="min-w-0">
                  <div class="font-bold text-navy truncate">${esc(m.name || 'सदस्य')}</div>
                  <div class="text-[11px] text-gray-500">📱 ${esc(m.mobile || '-')}${m.area ? ' • 📍 ' + esc(m.area) : ''}</div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button type="button" onclick="resendMemberCredentialsWhatsApp('${esc(m.id)}')"
                    class="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100">
                    💬 फी रिमाइंडर
                  </button>
                  <button type="button" onclick="rejectUnpaidNewMember('${esc(m.id)}')" title="फी न भरल्यास नाव Reject करा"
                    class="px-2.5 py-1 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100">
                    ✕ Reject
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      const expanded = !!(typeof regListExpanded !== 'undefined' && regListExpanded.memberAccounts);
      const rowsHtml = !expanded
        ? ''
        : (approvedList.length === 0
            ? `<p class="text-xs text-gray-500">अद्याप कोणतेही मंजूर सदस्य खाते नाही.</p>`
            : `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                ${approvedList.map((m, idx) => {
                  const typeBadge = m.memberType === 'new'
                    ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">New • फी पूर्ण</span>'
                    : '<span class="text-[10px] px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">Regular</span>';
                  return `
                  <div class="flex items-center justify-between gap-2 p-2.5 rounded bg-white border border-gray-200 text-xs">
                    <div class="min-w-0">
                      <div class="font-bold text-navy truncate">${idx + 1}. ${esc(m.name || 'सदस्य')} ${typeBadge}</div>
                      <div class="text-[11px] text-gray-600 font-mono mt-0.5">
                        🆔 <strong>${esc(m.membershipId || '-')}</strong> • 🔑 <strong>${esc(m.password || '-')}</strong>
                      </div>
                      <div class="text-[11px] text-gray-500 truncate mt-0.5">
                        📱 ${esc(m.mobile || '-')}${m.area ? ' • 📍 ' + esc(m.area) : ''}${m.approvedBy ? ' • ✔ ' + esc(m.approvedBy) : ''}
                      </div>
                    </div>
                    <div class="flex flex-col gap-1 shrink-0">
                      <button type="button" onclick="resendMemberCredentialsWhatsApp('${esc(m.id)}')" title="WhatsApp वर ID व Password पाठवा"
                        class="px-2 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100">
                        💬 WA
                      </button>
                      <button type="button" onclick="rejectOrDeleteMemberAccount('${esc(m.id)}')" title="सदस्य खाते काढा (Remove)"
                        class="px-2 py-1 text-[11px] text-red-600 border border-red-200 rounded hover:bg-red-50">
                        🗑️
                      </button>
                    </div>
                  </div>`;
                }).join('')}
              </div>`);

      return `
        <section class="rounded-xl border border-navy/25 p-4 sm:p-5 bg-navy-subtle/40 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-navy">✅ सदस्य नोंदणी Approval व फी मंजुरी (Karyakarta Verification)</h3>
              <p class="text-[11px] text-gray-600">1. Regular Member केल्यास थेट Approved होऊन WhatsApp वर ID/Password जातो. 2. New Member केल्यास फी भरून Payment Received मंजूर केल्यावर ID/Password जातो.</p>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white border border-navy/20 text-navy">
              मंजूर: ${approvedList.length} • अर्ज: ${pendingList.length} • फी: ${pendingFeeList.length}
            </span>
          </div>
          ${pendingFeeHtml}
          ${pendingHtml}
          ${awaitingPayHtml}
          ${renderShowListButton('memberAccounts', approvedList.length, 'मंजूर सदस्य यादी पहा (Approved Members)')}
          ${renderApprovedMembersLinkedTable()}
          ${renderDeletedMembersArchivePanel()}
          ${rowsHtml}
        </section>
      `;
    }

    function refreshLoginKaryakartaSuggestions() {
      const sel = document.getElementById('login-karyakarta-select');
      if (sel) sel.remove();
    }

    let loginMemberRegState = {
      fullName: '',
      age: '',
      gender: '',
      maritalStatus: '',
      mobile: '',
      area: '',
      taluka: '',
      gav: '',
      address: '',
      education: '',
      occupation: '',
      email: ''
    };
    let loginMemberRegFamily = [];

    function resetLoginMemberRegForm() {
      loginMemberRegState = {
        fullName: '', age: '', gender: '', maritalStatus: '',
        mobile: '', area: '', taluka: '', gav: '', address: '',
        education: '', occupation: '', email: ''
      };
      loginMemberRegFamily = [];
    }

    function updateLoginMemberRegField(field, val) {
      loginMemberRegState[field] = val;
    }

    function addLoginMemberRegFamilyRow() {
      loginMemberRegFamily.push({ name: '', relation: '', age: '', gender: '', maritalStatus: '', mobile: '', education: '', occupation: '', sameAsMember: true });
      renderLoginMemberRegForm();
    }

    function removeLoginMemberRegFamilyRow(idx) {
      loginMemberRegFamily.splice(idx, 1);
      renderLoginMemberRegForm();
    }

    function updateLoginMemberRegFamilyField(idx, field, val) {
      if (loginMemberRegFamily[idx]) loginMemberRegFamily[idx][field] = val;
    }

    function renderLoginMemberRegForm() {
      const box = document.getElementById('login-member-reg-box');
      if (!box) return;
      const areas = typeof getAvailableSignupAreas === 'function' ? getAvailableSignupAreas() : [];
      const areaOptions = `<option value="">-- विभाग / एरिया निवडा * --</option>` +
        areas.map(a => `<option value="${esc(a)}" ${loginMemberRegState.area === a ? 'selected' : ''}>${esc(a)}</option>`).join('');
      const talukaOpts = typeof renderTalukaOptions === 'function' ? renderTalukaOptions(loginMemberRegState.taluka) : '<option value="">-- तालुका --</option>';

      const famHtml = loginMemberRegFamily.map((fm, idx) => `
        <div class="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-bold text-navy">👨‍👩‍👧‍👦 कुटुंब सदस्य #${idx + 1}</span>
            <button type="button" onclick="removeLoginMemberRegFamilyRow(${idx})"
              class="px-2 py-0.5 text-[11px] font-semibold text-red-600 bg-white border border-red-200 rounded hover:bg-red-50">
              🗑️ काढा
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <input type="text" value="${esc(fm.name)}" placeholder="सदस्याचे पूर्ण नाव *"
              oninput="updateLoginMemberRegFamilyField(${idx}, 'name', this.value)"
              class="px-2.5 py-2 bg-white border border-stone-300 rounded-lg" />
            <select onchange="updateLoginMemberRegFamilyField(${idx}, 'relation', this.value)"
              class="px-2.5 py-2 bg-white border border-stone-300 rounded-lg">
              ${typeof renderRelationOptions === 'function' ? renderRelationOptions(fm.relation) : '<option value="">नाते</option>'}
            </select>
            <input type="number" min="0" max="120" value="${esc(fm.age)}" placeholder="वय (Age)"
              oninput="updateLoginMemberRegFamilyField(${idx}, 'age', this.value)"
              class="px-2.5 py-2 bg-white border border-stone-300 rounded-lg" />
            <input type="tel" inputmode="numeric" maxlength="10" value="${esc(fm.mobile)}" placeholder="१० अंकी मोबाईल (Optional)"
              oninput="this.value=this.value.replace(/\D/g,'').slice(0,10); updateLoginMemberRegFamilyField(${idx}, 'mobile', this.value)"
              class="px-2.5 py-2 bg-white border border-stone-300 rounded-lg" />
            <input type="text" value="${esc(fm.education)}" placeholder="शिक्षण (Education)"
              oninput="updateLoginMemberRegFamilyField(${idx}, 'education', this.value)"
              class="px-2.5 py-2 bg-white border border-stone-300 rounded-lg" />
            <input type="text" value="${esc(fm.occupation)}" placeholder="व्यवसाय / नोकरी"
              oninput="updateLoginMemberRegFamilyField(${idx}, 'occupation', this.value)"
              class="px-2.5 py-2 bg-white border border-stone-300 rounded-lg" />
          </div>
        </div>
      `).join('');

      box.innerHTML = `
        <div class="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 space-y-3 text-xs">
          <div class="font-bold text-navy text-sm border-b border-stone-200 pb-1.5">👤 सदस्य नोंदणी फॉर्म (Member Registration Form)</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div class="sm:col-span-2">
              <label class="block font-semibold text-gray-700 mb-1">पूर्ण नाव (Full Name) *</label>
              <input id="lmr-fullname" type="text" value="${esc(loginMemberRegState.fullName)}" placeholder="सदस्याचे पूर्ण नाव"
                oninput="updateLoginMemberRegField('fullName', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-navy" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">मोबाईल नंबर (WhatsApp) *</label>
              <input id="lmr-mobile" type="tel" inputmode="numeric" maxlength="10" value="${esc(loginMemberRegState.mobile)}" placeholder="१० अंकी मोबाईल नंबर"
                oninput="this.value=this.value.replace(/\D/g,'').slice(0,10); updateLoginMemberRegField('mobile', this.value); if (this.value.length === 10) checkAndRedirectIfAlreadyRegistered(this.value);"
                onchange="checkAndRedirectIfAlreadyRegistered(this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-navy" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">विभाग / एरिया (Area) *</label>
              <select id="lmr-area" onchange="updateLoginMemberRegField('area', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-navy">
                ${areaOptions}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">वय (Age) *</label>
              <input id="lmr-age" type="number" min="1" max="120" value="${esc(loginMemberRegState.age)}" placeholder="उदा. 40"
                oninput="updateLoginMemberRegField('age', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-navy" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">लिंग (Gender)</label>
              <select onchange="updateLoginMemberRegField('gender', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                <option value="">-- निवडा --</option>
                <option value="Male" ${loginMemberRegState.gender === 'Male' ? 'selected' : ''}>पुरुष (Male)</option>
                <option value="Female" ${loginMemberRegState.gender === 'Female' ? 'selected' : ''}>महिला (Female)</option>
                <option value="Other" ${loginMemberRegState.gender === 'Other' ? 'selected' : ''}>इतर</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">तालुका (सिंधुदुर्ग)</label>
              <select onchange="updateLoginMemberRegField('taluka', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${talukaOpts}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">मूळ गाव (Gav)</label>
              <input type="text" value="${esc(loginMemberRegState.gav)}" placeholder="मूळ गावाचे नाव"
                oninput="updateLoginMemberRegField('gav', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-gray-700 mb-1">निवासी पत्ता (Resident Address)</label>
              <input type="text" value="${esc(loginMemberRegState.address)}" placeholder="अहमदाबादमधील संपूर्ण पत्ता"
                oninput="updateLoginMemberRegField('address', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">शिक्षण (Education)</label>
              <input type="text" value="${esc(loginMemberRegState.education)}" placeholder="उदा. B.Com / B.E."
                oninput="updateLoginMemberRegField('education', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">व्यवसाय / नोकरी</label>
              <input type="text" value="${esc(loginMemberRegState.occupation)}" placeholder="व्यवसाय किंवा नोकरी"
                oninput="updateLoginMemberRegField('occupation', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-gray-700 mb-1">ईमेल (Email — @ आवश्यक, पर्यायी)</label>
              <input id="lmr-email" type="email" value="${esc(loginMemberRegState.email || '')}" placeholder="उदा. member@example.com"
                oninput="updateLoginMemberRegField('email', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div class="pt-2 border-t border-stone-200 space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-navy">👨‍👩‍👧‍👦 कुटुंबातील सदस्य (${loginMemberRegFamily.length})</span>
              <button type="button" onclick="addLoginMemberRegFamilyRow()"
                class="px-2.5 py-1 text-[11px] font-semibold text-navy bg-navy-subtle border border-navy/25 rounded-lg hover:bg-navy hover:text-white transition">
                ➕ सदस्य जोडा
              </button>
            </div>
            ${famHtml}
          </div>

          <button type="button" onclick="submitFirstTimeMemberRegistration()"
            class="w-full py-3 px-4 text-sm font-bold text-white heritage-hero-bg rounded-lg shadow-md hover:opacity-95 transition">
            💾 नोंदणी सेव्ह करा व Approval साठी पाठवा →
          </button>
        </div>
      `;
    }

    function findRegisteredFamilyMember(mob10 = '', fullName = '', age = '') {
      const m10 = normMobile10(mob10);
      const normName = String(fullName || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const normAge = String(age || '').trim();

      const matchFamilyRow = (f) => {
        if (!f) return false;
        const fMob = normMobile10(f.mobile || '');
        if (m10 && m10.length === 10 && fMob && fMob.length === 10 && fMob === m10) return true;
        if (normName && normAge) {
          const fName = String(f.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
          const fAge = String(f.age || '').trim();
          if (fName === normName && fAge && fAge === normAge) return true;
        }
        return false;
      };

      const lookupMembershipId = (primaryMob, fallbackId = '') => {
        if (fallbackId) return fallbackId;
        const pm10 = normMobile10(primaryMob || '');
        if (!pm10) return '';
        const a = (state.memberAccounts || []).find(x => normMobile10(x.mobile) === pm10 && x.membershipId);
        return a ? a.membershipId : '';
      };

      // 1. Check approved/saved Member Profiles (Directory)
      for (const p of (state.memberProfiles || [])) {
        if (!p || !Array.isArray(p.familyMembers)) continue;
        const found = p.familyMembers.find(matchFamilyRow);
        if (found) {
          return {
            familyMember: found,
            primaryName: p.fullName || p.name || '-',
            primaryMobile: normMobile10(p.mobile || ''),
            membershipId: lookupMembershipId(p.mobile, p.membershipId || ''),
            area: p.area || found.area || '-'
          };
        }
      }

      // 2. Check Member Accounts (approved / pending / fee pending drafts)
      for (const acc of (state.memberAccounts || [])) {
        const famList = acc && acc.profileDraft && Array.isArray(acc.profileDraft.familyMembers)
          ? acc.profileDraft.familyMembers
          : [];
        const found = famList.find(matchFamilyRow);
        if (found) {
          return {
            familyMember: found,
            primaryName: acc.name || (acc.profileDraft && acc.profileDraft.fullName) || '-',
            primaryMobile: normMobile10(acc.mobile || ''),
            membershipId: acc.membershipId || '',
            area: acc.area || found.area || '-'
          };
        }
      }

      return null;
    }

    async function submitFirstTimeMemberRegistration() {
      const errEl = document.getElementById('login-error-msg');
      const showRegErr = (msg) => {
        if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); }
      };
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }

      const fullName = String(loginMemberRegState.fullName || '').trim();
      const mob10 = normMobile10(loginMemberRegState.mobile);
      const area = String(loginMemberRegState.area || '').trim();
      const age = String(loginMemberRegState.age || '').trim();

      if (!fullName) { showRegErr('कृपया तुमचे पूर्ण नाव टाका.'); document.getElementById('lmr-fullname')?.focus(); return; }
      if (!mob10 || mob10.length !== 10) { showRegErr('कृपया वैध १० अंकी मोबाईल नंबर (WhatsApp) टाका.'); document.getElementById('lmr-mobile')?.focus(); return; }
      if (!area) { showRegErr('कृपया तुमचा विभाग / एरिया निवडा.'); document.getElementById('lmr-area')?.focus(); return; }
      if (!age) { showRegErr('कृपया तुमचे वय (Age) टाका.'); document.getElementById('lmr-age')?.focus(); return; }
      const regEmail = String(loginMemberRegState.email || '').trim();
      if (regEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(regEmail)) {
        showRegErr('कृपया वैध ईमेल पत्ता (@ सह) टाका.');
        document.getElementById('lmr-email')?.focus();
        return;
      }

      await fetchLatestFromDriveBeforeCreate();
      if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];

      const exists = state.memberAccounts.find(m => normMobile10(m.mobile) === mob10);
        if (exists) {
          openAlreadyRegisteredCardDirect(exists, mob10);
          return;
        }

      const famExists = findRegisteredFamilyMember(mob10, fullName, age);
        if (famExists) {
          openAlreadyRegisteredCardDirect(famExists, mob10);
          return;
        }

      const cleanedFamily = loginMemberRegFamily
        .map(f => ({
          name: String(f.name || '').trim(),
          relation: String(f.relation || '').trim(),
          age: String(f.age || '').trim(),
          gender: String(f.gender || '').trim(),
          maritalStatus: String(f.maritalStatus || '').trim(),
          mobile: normMobile10(f.mobile || ''),
          education: String(f.education || '').trim(),
          occupation: String(f.occupation || '').trim(),
          sameAsMember: true,
          taluka: String(loginMemberRegState.taluka || '').trim(),
          gav: String(loginMemberRegState.gav || '').trim(),
          address: String(loginMemberRegState.address || '').trim(),
          area
        }))
        .filter(f => f.name !== '');

      for (const cf of cleanedFamily) {
        if (cf.mobile && cf.mobile.length === 10) {
          const dupPrimary = (state.memberAccounts || []).find(m => normMobile10(m.mobile) === cf.mobile);
          if (dupPrimary) {
            showRegErr(`You are already registered! कुटुंब सदस्य "${cf.name}" (${cf.mobile}) हे आधीच Membership ID ${dupPrimary.membershipId || '-'} अंतर्गत नोंदणीकृत आहेत.`);
            return;
          }
          const dupFam = findRegisteredFamilyMember(cf.mobile, cf.name, cf.age);
          if (dupFam) {
            showRegErr(`You are already registered! कुटुंब सदस्य "${cf.name}" (${cf.mobile}) हे आधीच ${dupFam.primaryName} (${dupFam.membershipId || 'Pending'}) यांच्या कुटुंबात नोंदणीकृत आहेत.`);
            return;
          }
        }
      }

      const nowTs = Date.now();
      const newAccObj = {
        id: uid('MACC'),
        name: fullName,
        mobile: mob10,
        area,
        membershipId: '',
        password: '',
        status: 'pending',
        memberType: '',
        feeStatus: '',
        feeAmount: 0,
        feeMode: '',
        feeReceiverName: '',
        feeReceiverMobile: '',
        feeRef: '',
        approvedBy: '',
        approvedAt: '',
        profileDraft: {
          fullName,
          age,
          gender: String(loginMemberRegState.gender || '').trim(),
          maritalStatus: String(loginMemberRegState.maritalStatus || '').trim(),
          mobile: mob10,
          taluka: String(loginMemberRegState.taluka || '').trim(),
          gav: String(loginMemberRegState.gav || '').trim(),
          address: String(loginMemberRegState.address || '').trim(),
          area,
          education: String(loginMemberRegState.education || '').trim(),
          occupation: String(loginMemberRegState.occupation || '').trim(),
          email: regEmail,
          familyMembers: cleanedFamily
        },
        createdAt: nowTs,
        updatedAt: nowTs
      };
      state.memberAccounts.push(newAccObj);

      saveState();
      let trackCode = newAccObj.id;
      if (typeof submitMemberRequestToFirebase === 'function') {
        try {
          const reqRes = await submitMemberRequestToFirebase(newAccObj);
          if (reqRes && reqRes.trackingId) trackCode = reqRes.trackingId;
        } catch (e) { console.error(e); }
      }
      if (typeof isMemberRole === 'function' && !isMemberRole() && typeof syncWithGoogleDrive === 'function') {
        try { await syncWithGoogleDrive(false); } catch (e) { console.error(e); }
      } else if (typeof isMemberRole === 'function' && !isMemberRole() && typeof scheduleAutoDriveSync === 'function') {
        scheduleAutoDriveSync(300);
      }
      resetLoginMemberRegForm();
      renderLoginMemberRegForm();
      showMemberLoginStatusCard('pending', { ...newAccObj, trackingId: trackCode }, true);
      showToast(`✔ नोंदणी सेव्ह झाली! '${area}' कार्यकर्त्याकडे Approval साठी पाठवली आहे.`);
    }

    let loginDetectedMember = null;

    function showMemberLoginStatusCard(kind, acc, justSubmitted = false) {
      const cardEl = document.getElementById('login-member-status-card');
      if (!cardEl) return;
      if (kind === 'pending') {
        loginDetectedMember = null;
        setLoginAuthMode('pending_status');
        const trackVal = esc((acc && (acc.trackingId || acc.id)) || '');
        cardEl.innerHTML = `
          <div class="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 space-y-2.5 text-xs">
            <div class="text-sm font-bold text-amber-900">
              ${justSubmitted ? '✔ तुमचा नोंदणी फॉर्म सेव्ह झाला आहे!' : '⏳ तुमचा अर्ज Approval साठी प्रलंबित आहे'}
            </div>
            ${trackVal ? `<div class="p-2 rounded-lg bg-white border border-amber-200 font-mono text-navy">Tracking ID: <strong>${trackVal}</strong></div>` : ''}
            <p class="text-amber-900/90 leading-relaxed">
              तुमचा नोंदणी अर्ज संबंधित विभागाच्या कार्यकर्त्याकडे Approval साठी प्रलंबित आहे.
              सुरक्षेच्या कारणास्तव वैयक्तिक माहिती येथे दाखवली जात नाही. मंजुरीनंतर तुम्हाला WhatsApp वर पुढील माहिती व Membership ID मिळेल.
            </p>
            <div class="flex flex-wrap gap-2 pt-1">
              <input id="req-status-lookup-input" type="text" value="${trackVal}" placeholder="Tracking ID (REQ-...)"
                class="px-2.5 py-1.5 text-xs bg-white border border-amber-300 rounded-lg font-mono flex-1 min-w-[160px]" />
              <button type="button" onclick="checkMemberRequestStatusById()"
                class="px-3 py-1.5 text-xs font-bold text-white bg-navy rounded-lg hover:bg-navy-light transition">
                🔍 Status तपासा
              </button>
              <button type="button" onclick="resetMemberSmartLogin()"
                class="px-3 py-1.5 text-xs font-semibold text-navy bg-white border border-navy/30 rounded-lg hover:bg-navy-subtle transition">
                ← दुसरा नंबर तपासा
              </button>
            </div>
            <div id="req-status-lookup-result" class="text-xs font-semibold text-amber-900"></div>
          </div>
        `;
        cardEl.classList.remove('hidden');
      } else if (kind === 'approved') {
        loginDetectedMember = acc;
        setLoginAuthMode('login');
        cardEl.innerHTML = `
          <div class="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-3.5 space-y-2 text-xs">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-sm font-bold text-emerald-900">✔ आधीच नोंदणीकृत (Already Registered)</div>
                <p class="text-emerald-900/90 mt-0.5 leading-relaxed">
                  सुरक्षेसाठी वैयक्तिक तपशील लपवले आहेत. लॉगिन करण्यासाठी तुमचा <strong>Membership ID</strong> आणि <strong>Password</strong> खाली टाका.
                </p>
              </div>
              <button type="button" onclick="resetMemberSmartLogin()"
                class="shrink-0 px-2.5 py-1 text-[11px] font-semibold text-navy bg-white border border-navy/25 rounded-lg hover:bg-navy-subtle">
                नंबर बदला
              </button>
            </div>
          </div>
        `;
        cardEl.classList.remove('hidden');
        const pInp = document.getElementById('login-pin-input');
        if (pInp) { pInp.value = ''; setTimeout(() => pInp.focus(), 40); }
      } else if (kind === 'family_registered') {
        loginDetectedMember = null;
        setLoginAuthMode('pending_status');
        cardEl.innerHTML = `
          <div class="rounded-xl border-2 border-red-300 bg-red-50 p-4 space-y-2.5 text-xs">
            <div class="text-sm font-bold text-red-900">
              ⚠️ You are already registered! (तुम्ही आधीच नोंदणीकृत आहात)
            </div>
            <p class="text-red-900/90 leading-relaxed">
              हा मोबाईल नंबर आधीच एका कुटुंब सदस्य यादीत नोंदणीकृत आहे. त्यामुळे तुम्ही पुन्हा नवीन सदस्य नोंदणी करू शकत नाही.
              सुरक्षेच्या कारणास्तव नोंदणी तपशील येथे दाखवले जात नाहीत.
            </p>
            <p class="text-[11px] text-red-800">
              पोर्टलमध्ये लॉगिन करण्यासाठी कृपया <strong>Already Registered</strong> मधून तुमचा <strong>Membership ID</strong> आणि <strong>Password</strong> वापरा.
            </p>
            <div class="pt-1">
              <button type="button" onclick="resetMemberSmartLogin()"
                class="px-3.5 py-2 text-xs font-semibold text-navy bg-white border border-navy/30 rounded-lg hover:bg-navy-subtle transition">
                ← दुसरा नंबर / Membership ID टाका
              </button>
            </div>
          </div>
        `;
        cardEl.classList.remove('hidden');
      }
    }


    async function checkMemberRequestStatusById() {
      const inp = document.getElementById('req-status-lookup-input');
      const resEl = document.getElementById('req-status-lookup-result');
      const tid = String(inp && inp.value || '').trim().toUpperCase();
      if (!resEl) return;
      if (!tid) {
        resEl.textContent = 'कृपया Tracking ID (उदा. REQ-...) टाका.';
        return;
      }
      resEl.textContent = '⏳ स्टेटस तपासत आहे...';
      if (typeof pullRequestStatusFromFirebase !== 'function') {
        resEl.textContent = 'स्टेटस सेवा उपलब्ध नाही.';
        return;
      }
      const info = await pullRequestStatusFromFirebase(tid);
      if (!info || !info.status) {
        resEl.textContent = 'हा Tracking ID सापडला नाही किंवा अद्याप सिंक झालेला नाही.';
        return;
      }
      const st = String(info.status).toLowerCase();
      const label = st === 'approved' ? '✔ मंजूर (Approved)' : st === 'rejected' ? '✕ नाकारला (Rejected)' : '⏳ प्रलंबित (Pending)';
      resEl.textContent = `Tracking ID ${tid}: ${label}${info.area ? ' • एरिया: ' + info.area : ''}`;
    }

    function resetMemberSmartLogin() {
      loginDetectedMember = null;
      const uInp = document.getElementById('login-karyakarta-name');
      const pInp = document.getElementById('login-pin-input');
      if (uInp) uInp.value = '';
      if (pInp) pInp.value = '';
      setLoginAuthMode('start');
      if (uInp) setTimeout(() => uInp.focus(), 30);
    }

    function setLoginAuthMode(mode) {
      loginAuthMode = mode;
      const errEl = document.getElementById('login-error-msg');
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }

      const signupNameBox = document.getElementById('login-signup-name-box');
      const memberRegBox = document.getElementById('login-member-reg-box');
      const statusCard = document.getElementById('login-member-status-card');
      const memInfo = document.getElementById('login-member-info');
      const nameBox = document.getElementById('login-name-box');
      const pinBox = document.getElementById('login-pin-box');
      const userLabel = document.getElementById('login-user-label');
      const userInp = document.getElementById('login-karyakarta-name');
      const pinLabel = document.getElementById('login-pin-label');
      const pinInp = document.getElementById('login-pin-input');
      const forgotWrap = document.getElementById('login-forgot-wrap');
      const submitBtn = document.getElementById('login-submit-btn');

      const isMember = selectedLoginRole === 'member';
      const isMemStart = isMember && mode === 'start';
      const isMemSignup = isMember && mode === 'signup';
      const isMemPending = isMember && mode === 'pending_status';
      const isMemLogin = isMember && mode === 'login';

      if (signupNameBox) signupNameBox.classList.add('hidden');
      if (memInfo) {
        memInfo.classList.toggle('hidden', !(isMemStart || isMemLogin));
        if (isMemLogin) {
          memInfo.innerHTML = '<strong>Member प्रवेश:</strong> नवीन सदस्य नोंदणी फक्त आपल्या विभागातील <strong>कार्यकर्ता / खजानची / अध्यक्ष</strong> यांच्यामार्फत केली जाते. नोंदणी झाल्यावर WhatsApp वर मिळालेला तुमचा <strong>Membership ID (उदा. SMM-MEM-0001)</strong> आणि पासवर्ड म्हणून तुमचा <strong>नोंदणीकृत १० अंकी मोबाईल नंबर</strong> टाकून Login करा.';
        } else if (isMemStart) {
          memInfo.innerHTML = '<strong>Member प्रवेश:</strong> फक्त तुमचा <strong>१० अंकी मोबाईल नंबर</strong> टाकून <strong>पुढे जा</strong> दाबा — नवीन नोंदणी, फी भरणा किंवा लॉगिन आपोआप उघडेल.';
        }
      }
      if (statusCard && !isMemPending && !isMemLogin) {
        statusCard.classList.add('hidden');
        statusCard.innerHTML = '';
      }
      if (memberRegBox) {
        memberRegBox.classList.toggle('hidden', !isMemSignup);
        if (isMemSignup) renderLoginMemberRegForm();
      }
      if (nameBox) nameBox.classList.toggle('hidden', isMemSignup || isMemPending);
      if (pinBox) pinBox.classList.toggle('hidden', isMemSignup || isMemStart || isMemPending);
      if (submitBtn) submitBtn.classList.toggle('hidden', isMemSignup || isMemPending);
      if (forgotWrap) forgotWrap.classList.remove('hidden');
      const memResetBtn = document.getElementById('member-reset-pass-btn');
      if (memResetBtn) memResetBtn.classList.toggle('hidden', !isMember);

      const memPrefixEl = document.getElementById('login-mem-prefix');
      if (memPrefixEl) {
        memPrefixEl.classList.toggle('hidden', !isMemLogin);
        memPrefixEl.classList.toggle('flex', isMemLogin);
      }
      if (userInp) {
        if (isMemLogin) {
          userInp.setAttribute('inputmode', 'numeric');
          userInp.setAttribute('maxlength', '6');
        } else if (isMemStart || selectedLoginRole === 'khajindar' || selectedLoginRole === 'admin') {
          userInp.setAttribute('inputmode', 'numeric');
          userInp.setAttribute('maxlength', '10');
        } else {
          userInp.removeAttribute('inputmode');
          userInp.removeAttribute('maxlength');
        }
      }

      if (isMember) {
        if (isMemStart) {
          if (userLabel) userLabel.textContent = 'तुमचा १० अंकी मोबाईल नंबर *';
          if (userInp) userInp.placeholder = '१० अंकी मोबाईल नंबर टाका';
          if (submitBtn) submitBtn.textContent = 'पुढे जा →';
        } else if (isMemLogin) {
          if (userLabel) userLabel.textContent = 'Membership ID (फक्त शेवटचे अंक टाका) *';
          if (userInp) userInp.placeholder = 'उदा. 0001 (SMM-MEM- आधीच आहे)';
          if (pinLabel) pinLabel.textContent = 'Password (नोंदणीकृत १० अंकी मोबाईल नंबर) *';
          if (pinInp) pinInp.placeholder = 'नोंदणीकृत १० अंकी मोबाईल नंबर टाका';
          if (submitBtn) submitBtn.textContent = 'Member Login करा →';
        }
      } else if (selectedLoginRole === 'karyakarta') {
        if (userLabel) userLabel.textContent = 'कार्यकर्त्याचे नाव किंवा मोबाईल नंबर *';
        if (userInp) userInp.placeholder = 'तुमचे पूर्ण नाव किंवा १० अंकी मोबाईल नंबर टाका';
        if (pinLabel) pinLabel.textContent = 'PIN *';
        if (pinInp) pinInp.placeholder = 'कार्यकर्ता PIN टाका';
        if (submitBtn) submitBtn.textContent = 'Karyakarta Login करा →';
      } else if (selectedLoginRole === 'khajindar') {
        if (userLabel) userLabel.textContent = 'Khajanchi / Sah Khajanchi Mobile Number *';
        if (userInp) userInp.placeholder = 'संघटना वृक्षातील खजानची/सह खजानची मोबाईल नंबर';
        if (pinLabel) pinLabel.textContent = 'Password *';
        if (pinInp) pinInp.placeholder = 'Password टाका';
        if (submitBtn) submitBtn.textContent = 'Khajanchi Login करा →';
      } else if (selectedLoginRole === 'admin') {
        if (userLabel) userLabel.textContent = 'Adhyaksha / Upadhyaksha / Secretary / Sah Secretary Mobile *';
        if (userInp) userInp.placeholder = 'संघटना वृक्षातील पदाधिकाऱ्याचा मोबाईल नंबर';
        if (pinLabel) pinLabel.textContent = 'Password *';
        if (pinInp) pinInp.placeholder = 'Password टाका';
        if (submitBtn) submitBtn.textContent = 'Admin Login करा →';
      }
    }

    function handleLoginUserInput(el) {
      if (!el) return;
      if (selectedLoginRole === 'member' && loginAuthMode === 'login') {
        el.value = el.value.replace(/\D/g, '').slice(0, 6);
      } else if (selectedLoginRole === 'member' && (loginAuthMode === 'start' || memberPortalChoice === 'new')) {
        el.value = el.value.replace(/\D/g, '').slice(0, 10);
        if (memberPortalChoice === 'new' && el.value.length === 10) {
          checkAndRedirectIfAlreadyRegistered(el.value);
        }
      } else if (selectedLoginRole === 'khajindar' || selectedLoginRole === 'admin') {
        el.value = el.value.replace(/\D/g, '').slice(0, 10);
      }
    }

    function toggleHeaderSettingsMenu(e) {
      if (e) e.stopPropagation();
      const menu = document.getElementById('header-settings-menu');
      const btn = document.getElementById('header-settings-btn');
      if (!menu) return;
      const isOpen = !menu.classList.contains('hidden');
      menu.classList.toggle('hidden', isOpen);
      if (btn) btn.setAttribute('aria-expanded', String(!isOpen));
    }

    function closeHeaderSettingsMenu() {
      const menu = document.getElementById('header-settings-menu');
      const btn = document.getElementById('header-settings-btn');
      if (menu) menu.classList.add('hidden');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest || !e.target.closest('#header-settings-wrap')) {
        closeHeaderSettingsMenu();
      }
    });

    function backToRoleGrid() {
      memberTermsAccepted = false;
      const gridStep = document.getElementById('login-step-roles');
      const tncStep = document.getElementById('login-step-tnc');
      const formStep = document.getElementById('login-step-form');
      const errEl = document.getElementById('login-error-msg');
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }
      if (tncStep) tncStep.classList.add('hidden');
      if (formStep) formStep.classList.add('hidden');
      if (gridStep) gridStep.classList.remove('hidden');
    }

    
    let memberPortalChoice = 'new';

    function showAlreadyRegisteredPopup(detailText) {
      const modal = document.getElementById('already-registered-popup-modal');
      const msgEl = document.getElementById('already-registered-popup-msg');
      if (msgEl) {
        msgEl.textContent = detailText
          ? `You are already registered, please login by clicking Already Registered. (${detailText})`
          : 'You are already registered, please login by clicking Already Registered.';
      }
      if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      }
    }

    function closeAlreadyRegisteredPopup() {
      const modal = document.getElementById('already-registered-popup-modal');
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function goToAlreadyRegisteredFromPopup() {
      closeAlreadyRegisteredPopup();
      selectMemberPortalChoice('existing');
    }

    function updateMemberPortalChoiceCards() {
      const wrap = document.getElementById('login-member-choice-cards');
      if (!wrap) return;
      const isMember = selectedLoginRole === 'member';
      wrap.classList.toggle('hidden', !isMember);
      wrap.classList.toggle('grid', isMember);

      const newCard = document.getElementById('member-choice-new-card');
      const exCard = document.getElementById('member-choice-existing-card');
      if (newCard) {
        newCard.className = memberPortalChoice === 'new'
          ? 'flex flex-col items-center justify-center text-center p-3.5 rounded-xl border-2 border-navy bg-navy-subtle/50 transition min-h-[104px]'
          : 'flex flex-col items-center justify-center text-center p-3.5 rounded-xl border-2 border-stone-200 hover:border-navy bg-white transition min-h-[104px]';
      }
      if (exCard) {
        exCard.className = memberPortalChoice === 'existing'
          ? 'flex flex-col items-center justify-center text-center p-3.5 rounded-xl border-2 border-navy bg-navy-subtle/50 transition min-h-[104px]'
          : 'flex flex-col items-center justify-center text-center p-3.5 rounded-xl border-2 border-stone-200 hover:border-navy bg-white transition min-h-[104px]';
      }
    }


    function openAlreadyRegisteredCardDirect(accOrFamily, rawMobileOrId) {
      const gridStep = document.getElementById('login-step-roles');
      const tncStep = document.getElementById('login-step-tnc');
      const formStep = document.getElementById('login-step-form');
      if (gridStep) gridStep.classList.add('hidden');
      if (tncStep) tncStep.classList.add('hidden');
      if (formStep) formStep.classList.remove('hidden');

      const memberId = (accOrFamily && (accOrFamily.membershipId || accOrFamily.primaryMembershipId)) || '';
      const mob10 = normMobile10((accOrFamily && accOrFamily.mobile) || rawMobileOrId || '');

      loginDetectedMember = (accOrFamily && accOrFamily.membershipId) ? accOrFamily : null;
      memberPortalChoice = 'existing';
      updateMemberPortalChoiceCards();
      setLoginAuthMode('login');

      const userInpEl = document.getElementById('login-karyakarta-name');
      const pinInpEl = document.getElementById('login-pin-input');
      if (userInpEl) {
        userInpEl.value = '';
      }
      if (pinInpEl) {
        pinInpEl.value = '';
      }

      if (accOrFamily && accOrFamily.status && accOrFamily.status !== 'approved') {
        showMemberLoginStatusCard(accOrFamily.status, accOrFamily, false);
      } else {
        showMemberLoginStatusCard('already_registered', { status: 'approved' }, false);
      }

      const errEl = document.getElementById('login-error-msg');
      if (errEl) {
        errEl.textContent = 'हा नंबर आधीच नोंदणीकृत आहे. कृपया तुमचा Membership ID आणि Password स्वतः टाकून Login करा.';
        errEl.classList.remove('hidden');
      }

      showToast('⚠️ Already Registered! थेट Already Registered कार्ड उघडले आहे.', true);
      setTimeout(() => document.getElementById('login-karyakarta-name')?.focus(), 40);
    }

    function checkAndRedirectIfAlreadyRegistered(rawVal) {
      if (selectedLoginRole !== 'member') return false;
      const trimmed = String(rawVal || '').trim();
      if (!trimmed) return false;
      const mob10 = normMobile10(trimmed);
      const upper = trimmed.toUpperCase();
      const list = Array.isArray(state.memberAccounts) ? state.memberAccounts : [];
      const acc = list.find(m =>
        (m.membershipId && String(m.membershipId).trim().toUpperCase() === upper) ||
        (mob10 && mob10.length === 10 && normMobile10(m.mobile) === mob10)
      );
      if (acc) {
        if (acc.status === 'payment_pending' || acc.status === 'payment_submitted' || acc.status === 'pending') {
          return false;
        }
        openAlreadyRegisteredCardDirect(acc, trimmed);
        return true;
      }
      if (mob10 && mob10.length === 10) {
        const famMatch = findRegisteredFamilyMember(mob10);
        if (famMatch) {
          openAlreadyRegisteredCardDirect(famMatch, mob10);
          return true;
        }
      }
      return false;
    }

    function selectMemberPortalChoice(choice) {
      memberPortalChoice = choice === 'existing' ? 'existing' : 'new';
      updateMemberPortalChoiceCards();
      if (memberPortalChoice === 'new') {
        const tncStep = document.getElementById('login-step-tnc');
        const formStep = document.getElementById('login-step-form');
        if (tncStep) tncStep.classList.add('hidden');
        if (formStep) formStep.classList.remove('hidden');
        loginAuthMode = 'start';
        setLoginAuthMode('start');
      } else {
        loginAuthMode = 'login';
        setLoginAuthMode('login');
      }
    }

    let memberTermsAccepted = false;
    let memberPostLoginTncAccepted = false;

    function getNewMemberFeeDisplay() {
      try {
        const fee = (typeof state !== 'undefined' && state && state.trustProfile && Number(state.trustProfile.newMemberFee) > 0)
          ? Number(state.trustProfile.newMemberFee)
          : 1000;
        return '₹' + fee.toLocaleString('en-IN');
      } catch (e) {
        return '₹1,000';
      }
    }

    function showMemberTermsPage() {
      memberTermsAccepted = false;
      const feeStr = getNewMemberFeeDisplay();
      const badgeEl = document.getElementById('tnc-new-member-fee-badge');
      const textEl = document.getElementById('tnc-new-member-fee-text');
      if (badgeEl) badgeEl.textContent = 'Fee: ' + feeStr;
      if (textEl) textEl.textContent = feeStr;
      const gridStep = document.getElementById('login-step-roles');
      const tncStep = document.getElementById('login-step-tnc');
      const formStep = document.getElementById('login-step-form');
      const chk = document.getElementById('member-tnc-accept-chk');
      const err = document.getElementById('member-tnc-error-msg');
      if (chk) chk.checked = false;
      if (err) err.classList.add('hidden');
      if (gridStep) gridStep.classList.add('hidden');
      if (formStep) formStep.classList.add('hidden');
      if (tncStep) tncStep.classList.remove('hidden');
    }

    function backToMemberChoiceFromTnc() {
      const tncStep = document.getElementById('login-step-tnc');
      const formStep = document.getElementById('login-step-form');
      if (tncStep) tncStep.classList.add('hidden');
      if (formStep) formStep.classList.remove('hidden');
      memberPortalChoice = 'new';
      updateMemberPortalChoiceCards();
      loginAuthMode = 'start';
      setLoginAuthMode('start');
    }

    function acceptMemberTermsAndOpenForm() {
      const chk = document.getElementById('member-tnc-accept-chk');
      const err = document.getElementById('member-tnc-error-msg');
      if (!chk || !chk.checked) {
        if (err) err.classList.remove('hidden');
        return;
      }
      if (err) err.classList.add('hidden');
      memberTermsAccepted = true;
      const tncStep = document.getElementById('login-step-tnc');
      const formStep = document.getElementById('login-step-form');
      if (tncStep) tncStep.classList.add('hidden');
      if (formStep) formStep.classList.remove('hidden');
    }

    function openMemberRegisteredTncModal() {
      const existing = document.getElementById('registered-member-tnc-modal');
      if (existing) existing.remove();
      const modal = document.createElement('div');
      modal.id = 'registered-member-tnc-modal';
      modal.className = 'no-print fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4';
      modal.innerHTML = `
        <div class="bg-white border border-stone-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
          <div class="border-b border-stone-200 pb-3">
            <h3 class="text-base sm:text-lg font-bold text-navy">📜 Terms &amp; Conditions (नोंदणीकृत सदस्य नियम व अटी)</h3>
            <p class="text-xs text-gray-500 mt-0.5">पोर्टल वापरण्यापूर्वी सर्व सदस्य नियम व अटी स्वीकारणे आवश्यक आहे.</p>
          </div>
          <div class="overflow-y-auto space-y-2.5 text-xs text-gray-800 leading-relaxed bg-[#FFFBF5] border border-stone-200 rounded-xl p-4 flex-1">
            <ol class="list-decimal pl-5 space-y-2">
              <li>दिलेली सर्व सदस्य व कुटुंब माहिती खरी, अचूक व अद्ययावत ठेवणे बंधनकारक राहील.</li>
              <li>मंडळाचे संविधान, वार्षिक संमेलन नियम, वर्गणी/फी धोरण व ट्रस्टच्या सर्व निर्णयांचे पालन करणे आवश्यक आहे.</li>
              <li>Membership ID, Password/PIN व लॉगिन तपशील गोपनीय ठेवण्याची जबाबदारी संबंधित सदस्याची राहील.</li>
              <li>डिजिटल पावत्या, हळदीकुंकू QR पास व प्रवेश नियम मंडळाच्या पडताळणी व ऑडिटच्या अधीन राहतील.</li>
              <li>पोर्टलचा गैरवापर, खोटी माहिती किंवा अनधिकृत कृती आढळल्यास सदस्यत्व/प्रवेश मर्यादित करण्याचा अधिकार ट्रस्टकडे राहील.</li>
              <li>भविष्यातील संमेलन, कार्यक्रम व धोरणात्मक बदलांचे सर्व नियम नोंदणीकृत सदस्यांना लागू राहतील.</li>
            </ol>
          </div>
          <label class="flex items-start gap-2.5 p-3 rounded-xl border border-stone-200 bg-stone-50 cursor-pointer text-xs text-gray-800">
            <input id="reg-member-tnc-chk" type="checkbox" class="mt-0.5 rounded border-gray-300 text-navy" />
            <span>मी सर्व <strong>Member Terms &amp; Conditions</strong> वाचले असून मला ते मान्य आहेत (I Accept).</span>
          </label>
          <p id="reg-member-tnc-err" class="text-xs text-red-600 font-semibold hidden">
            कृपया वरील सर्व नियम व अटी स्वीकारून (Accept) बॉक्स टिक करा.
          </p>
          <div class="flex justify-end gap-2 pt-2 border-t border-stone-200">
            <button type="button" onclick="declineRegisteredMemberTnc()"
              class="px-3.5 py-2 text-xs font-semibold text-gray-700 bg-stone-100 hover:bg-stone-200 rounded-lg">
              लॉगआउट (Logout)
            </button>
            <button type="button" onclick="acceptRegisteredMemberTnc()"
              class="px-4 py-2 text-xs font-bold text-white bg-navy hover:bg-navy-light rounded-lg">
              Accept &amp; Continue →
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    function acceptRegisteredMemberTnc() {
      const chk = document.getElementById('reg-member-tnc-chk');
      const err = document.getElementById('reg-member-tnc-err');
      if (!chk || !chk.checked) {
        if (err) err.classList.remove('hidden');
        return;
      }
      memberPostLoginTncAccepted = true;
      const modal = document.getElementById('registered-member-tnc-modal');
      if (modal) modal.remove();
    }

    function declineRegisteredMemberTnc() {
      const modal = document.getElementById('registered-member-tnc-modal');
      if (modal) modal.remove();
      logoutToLoginScreen();
    }

    function openRoleLoginForm(role) {
      selectLoginRole(role);
      if (role === 'member') {
        memberPortalChoice = 'new';
        updateMemberPortalChoiceCards();
        loginAuthMode = 'start';
        setLoginAuthMode('start');
      } else {
        memberPortalChoice = 'new';
        updateMemberPortalChoiceCards();
      }
      const gridStep = document.getElementById('login-step-roles');
      const tncStep = document.getElementById('login-step-tnc');
      const formStep = document.getElementById('login-step-form');
      if (gridStep) gridStep.classList.add('hidden');
      if (tncStep) tncStep.classList.add('hidden');
      if (formStep) formStep.classList.remove('hidden');
    }


    function openMemberPasswordResetModal() {
      const modal = document.getElementById('member-password-reset-modal');
      if (!modal) return;
      const curId = (document.getElementById('login-karyakarta-name')?.value || '').trim();
      const idInp = document.getElementById('mpr-member-id');
      const mobInp = document.getElementById('mpr-mobile');
      const p1 = document.getElementById('mpr-new-pass');
      const p2 = document.getElementById('mpr-confirm-pass');
      const err = document.getElementById('mpr-error-msg');
      if (idInp) idInp.value = /^SMM-/i.test(curId) ? curId.toUpperCase() : '';
      if (mobInp) mobInp.value = normMobile10(curId);
      if (p1) p1.value = '';
      if (p2) p2.value = '';
      if (err) { err.textContent = ''; err.classList.add('hidden'); }
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      setTimeout(() => (idInp && !idInp.value ? idInp : mobInp)?.focus(), 40);
    }

    function closeMemberPasswordResetModal() {
      const modal = document.getElementById('member-password-reset-modal');
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    async function submitMemberPasswordReset() {
      const errEl = document.getElementById('mpr-error-msg');
      const showErr = (m) => { if (errEl) { errEl.textContent = m; errEl.classList.remove('hidden'); } };
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }

      const _mprDigits = String(document.getElementById('mpr-member-id')?.value || '').replace(/\D/g, '');
      const rawId = _mprDigits ? `SMM-MEM-${_mprDigits.padStart(4, '0')}` : '';
      const mob10 = normMobile10(document.getElementById('mpr-mobile')?.value || '');
      const newPass = (document.getElementById('mpr-new-pass')?.value || '').trim();
      const confirmPass = (document.getElementById('mpr-confirm-pass')?.value || '').trim();

      if (!rawId && mob10.length !== 10) {
        showErr('कृपया Membership ID किंवा नोंदणीकृत १० अंकी मोबाईल नंबर टाका.');
        return;
      }
      if (newPass.length < 4) {
        showErr('नवीन Password किमान ४ अक्षरे/अंकांचा असावा.');
        return;
      }
      if (newPass !== confirmPass) {
        showErr('नवीन Password व Confirm Password जुळत नाहीत.');
        return;
      }

      if (typeof fetchLatestFromDriveBeforeCreate === 'function') {
        try { await fetchLatestFromDriveBeforeCreate(); } catch (e) {}
      }
      if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];

      const acc = state.memberAccounts.find(m =>
        (rawId && String(m.membershipId || '').trim().toUpperCase() === rawId) ||
        (mob10.length === 10 && normMobile10(m.mobile) === mob10)
      );
      if (!acc) {
        showErr('हा Registered Member सापडला नाही. कृपया योग्य Membership ID व मोबाईल नंबर तपासा.');
        return;
      }
      if (rawId && acc.membershipId && String(acc.membershipId).trim().toUpperCase() !== rawId) {
        showErr('Membership ID व मोबाईल नंबर जुळत नाहीत.');
        return;
      }
      if (mob10.length === 10 && acc.mobile && normMobile10(acc.mobile) !== mob10) {
        showErr('नोंदणीकृत मोबाईल नंबर जुळत नाही.');
        return;
      }

      acc.password = newPass;
      acc.customPassword = newPass;
      acc.passwordResetAt = new Date().toISOString();
      acc.updatedAt = Date.now();

      saveState();
      if (typeof syncToGoogleDrive === 'function') {
        try { await syncToGoogleDrive(true); } catch (e) {}
      }

      closeMemberPasswordResetModal();
      memberPortalChoice = 'existing';
      updateMemberPortalChoiceCards();
      setLoginAuthMode('login');
      const userInp = document.getElementById('login-karyakarta-name');
      const pinInp = document.getElementById('login-pin-input');
      if (userInp) userInp.value = String(acc.membershipId || rawId || '').replace(/^SMM-MEM-/i, '');
      if (pinInp) pinInp.value = newPass;
      showToast('✅ Member Password Reset झाला आहे! आता Login करा.');
    }

    function openForgotPasswordModal() {
      openPinManagerModal(selectedLoginRole === 'member' ? 'karyakarta' : selectedLoginRole);
      switchPinManagerMode('forgot');
    }

    function selectLoginRole(role) {
      selectedLoginRole = role;
      loginAuthMode = role === 'member' ? 'signup' : 'login';
      const roleTitles = {
        member: '👥 Member Portal (नोंदणी / फी / Login)',
        karyakarta: '🤝 Karyakarta Portal (कार्यकर्ता प्रवेश)',
        khajindar: '💰 Khajanchi Login (खजानची व सह खजानची)',
        admin: '👑 Admin Login (अध्यक्ष / उपाध्यक्ष / सेक्रेटरी / सह सेक्रेटरी)'
      };
      const titleEl = document.getElementById('login-selected-role-title');
      if (titleEl) titleEl.textContent = roleTitles[role] || 'Login';

      const authTabs = document.getElementById('login-auth-mode-tabs');
      const memInfo = document.getElementById('login-member-info');
      const nameBox = document.getElementById('login-name-box');
      const fullNameInp = document.getElementById('login-signup-fullname');
      const userInp = document.getElementById('login-karyakarta-name');
      const userHint = document.getElementById('login-user-hint');
      const pinBox = document.getElementById('login-pin-box');
      const pinInp = document.getElementById('login-pin-input');
      const errEl = document.getElementById('login-error-msg');

      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }
      if (fullNameInp) fullNameInp.value = '';
      if (pinInp) pinInp.value = '';
      if (userInp) userInp.value = '';

      loginDetectedMember = null;
      if (authTabs) { authTabs.classList.add('hidden'); authTabs.classList.remove('grid'); }
      if (memInfo) memInfo.classList.toggle('hidden', role !== 'member');
      if (nameBox) nameBox.classList.remove('hidden');
      if (pinBox) pinBox.classList.remove('hidden');

      if (userHint) {
        if (role === 'karyakarta') {
          userHint.textContent = 'फक्त तुमचे नाव किंवा मोबाईल नंबर आणि PIN टाकून थेट Login करा.';
          userHint.classList.remove('hidden');
        } else if (role === 'khajindar') {
          userHint.textContent = 'फक्त संघटना वृक्षातील खजानची व सह खजानची यांचा नोंदणीकृत मोबाईल नंबर व पासवर्ड ग्राह्य धरला जातो.';
          userHint.classList.remove('hidden');
        } else if (role === 'admin') {
          userHint.textContent = 'फक्त संघटना वृक्षातील अध्यक्ष, उपाध्यक्ष, सेक्रेटरी व सह सेक्रेटरी यांचा मोबाईल नंबर व पासवर्ड ग्राह्य धरला जातो.';
          userHint.classList.remove('hidden');
        } else {
          userHint.classList.add('hidden');
        }
      }

      setLoginAuthMode(role === 'member' ? 'start' : 'login');
      if (userInp) {
        setTimeout(() => userInp.focus(), 30);
      }
    }

    async function handleLoginSubmit() {
      if (selectedLoginRole === 'member' && memberPortalChoice === 'new') {
        const preVal = (document.getElementById('lmr-mobile')?.value || document.getElementById('login-karyakarta-name')?.value || '').trim();
        const preMob10 = normMobile10(preVal);
        if (preMob10 && preMob10.length === 10) {
          await fetchLatestFromDriveBeforeCreate();
        }
        const existingPreAcc = (Array.isArray(state.memberAccounts) ? state.memberAccounts : []).find(m =>
          (m.membershipId && String(m.membershipId).trim().toUpperCase() === preVal.toUpperCase()) ||
          (preMob10 && preMob10.length === 10 && normMobile10(m.mobile) === preMob10)
        );
        if (existingPreAcc) {
          if (existingPreAcc.status === 'payment_pending' || existingPreAcc.status === 'payment_submitted') {
            // Directly proceed to Fee Payment Gate without T&C or Already Registered redirect
          } else if (existingPreAcc.status === 'pending') {
            showMemberLoginStatusCard('pending', existingPreAcc, false);
            return;
          } else if (existingPreAcc.status === 'approved') {
            openAlreadyRegisteredCardDirect(existingPreAcc, preVal);
            return;
          }
        } else {
          if (checkAndRedirectIfAlreadyRegistered(preVal)) {
            return;
          }
          if (!memberTermsAccepted) {
            showMemberTermsPage();
            const err = document.getElementById('member-tnc-error-msg');
            if (err) err.classList.remove('hidden');
            return;
          }
        }
      }
      const errEl = document.getElementById('login-error-msg');
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }

      const showLoginErr = (msg) => {
        if (errEl) {
          errEl.textContent = msg;
          errEl.classList.remove('hidden');
        }
      };

      const rawMobile = (document.getElementById('login-karyakarta-name')?.value || '').trim();
      const mob10 = normMobile10(rawMobile);
      const pwd = (document.getElementById('login-pin-input')?.value || '').trim();

      if (selectedLoginRole === 'member') {
        if (loginAuthMode === 'signup') {
          await submitFirstTimeMemberRegistration();
          return;
        }

        await fetchLatestFromDriveBeforeCreate();
        if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];

        if (loginAuthMode === 'start') {
          if (!rawMobile) {
            showLoginErr('कृपया तुमचा १० अंकी मोबाईल नंबर टाका.');
            return;
          }
          const rawUpper = rawMobile.toUpperCase();
          const acc = state.memberAccounts.find(m =>
            (m.membershipId && String(m.membershipId).trim().toUpperCase() === rawUpper) ||
            (mob10 && mob10.length === 10 && normMobile10(m.mobile) === mob10)
          );
          if (!acc) {
            if (!mob10 || mob10.length !== 10) {
              showLoginErr('हा Membership ID सापडला नाही. नवीन नोंदणीसाठी कृपया तुमचा १० अंकी मोबाईल नंबर टाका.');
              return;
            }
            // Check if this mobile is already registered as a Family Member under an existing Membership ID
            const famMatch = findRegisteredFamilyMember(mob10);
            if (famMatch) {
              openAlreadyRegisteredCardDirect(famMatch, mob10);
              return;
            }
            // Case 1: First-time member -> open Registration Form directly with mobile pre-filled
            resetLoginMemberRegForm();
            loginMemberRegState.mobile = mob10;
            setLoginAuthMode('signup');
            setTimeout(() => document.getElementById('lmr-fullname')?.focus(), 40);
            showToast('📝 नवीन सदस्य नोंदणी फॉर्म उघडला आहे. कृपया तुमची माहिती भरा.');
            return;
          }
          if (acc.status === 'pending') {
            // Case 2: Approval pending -> show clean Status Card
            showMemberLoginStatusCard('pending', acc, false);
            return;
          }
          if (acc.status === 'payment_pending' || acc.status === 'payment_submitted') {
            // Case 3: New Member fee pending / submitted -> open Fee Payment Form / Fee Status directly
            memberModeTab = ''; newMemberFormOpen = false; regMemberEditMode = false;
            userSession = { loggedIn: true, role: 'member', name: acc.name || 'सदस्य', mobile: normMobile10(acc.mobile) };
          } else if (acc.status === 'approved') {
            // Case 4: Approved -> Redirect directly to Already Registered login card with Membership ID pre-filled (no T&C)
            openAlreadyRegisteredCardDirect(acc, rawMobile);
            return;
          } else {
            showMemberLoginStatusCard('pending', acc, false);
            return;
          }
        } else {
          // Password step for detected Approved Member OR direct Already Registered (Membership ID + Password) login
          let acc = loginDetectedMember
            ? (state.memberAccounts.find(m => m.id === loginDetectedMember.id || normMobile10(m.mobile) === normMobile10(loginDetectedMember.mobile)) || loginDetectedMember)
            : null;
          if (!acc && rawMobile) {
            const onlyDigits = rawMobile.replace(/\D/g, '');
            const normalizedMid = onlyDigits ? `SMM-MEM-${onlyDigits.padStart(4, '0')}` : '';
            const rawUpper = rawMobile.toUpperCase();
            acc = state.memberAccounts.find(m => {
              const mId = String(m.membershipId || '').trim().toUpperCase();
              if (mId && (mId === rawUpper || (normalizedMid && mId === normalizedMid))) return true;
              if (onlyDigits && mId === `SMM-MEM-${onlyDigits}`) return true;
              if (mob10 && mob10.length === 10 && normMobile10(m.mobile) === mob10) return true;
              return false;
            }) || null;
          }
          if (!acc) {
            showLoginErr('हा Membership ID किंवा मोबाईल नंबर सापडला नाही. कृपया योग्य Membership ID (उदा. SMM-MEM-0001) किंवा नोंदणीकृत १० अंकी मोबाईल नंबर टाका.');
            return;
          }
          if (acc.status === 'pending') {
            showMemberLoginStatusCard('pending', acc, false);
            return;
          }
          if (acc.status === 'payment_pending' || acc.status === 'payment_submitted') {
            memberModeTab = ''; newMemberFormOpen = false; regMemberEditMode = false;
            userSession = { loggedIn: true, role: 'member', name: acc.name || 'सदस्य', mobile: normMobile10(acc.mobile) };
            saveState(false);
            saveUserSession();
            applyLoginVisibility();
            renderAll();
            return;
          }
          const pwdMob10 = normMobile10(pwd);
          if (!pwd || pwd.length < 4) {
            showLoginErr('कृपया WhatsApp वर मिळालेला Password (नोंदणीकृत १० अंकी मोबाईल नंबर) टाका.');
            return;
          }
          const accMob = normMobile10(acc.mobile);
          const isPwdOk = (accMob && accMob.length === 10 && pwdMob10 === accMob) || (String(acc.password || '').trim() === pwd);
          if (!isPwdOk) {
            showLoginErr('चुकीचा Password! कृपया WhatsApp वर मिळालेला Password (तुमचा १० अंकी मोबाईल नंबर) टाका.');
            return;
          }
          ensureApprovedMemberProfileSaved(acc);
          memberModeTab = ''; newMemberFormOpen = false; regMemberEditMode = false;
          userSession = { loggedIn: true, role: 'member', name: acc.name || 'सदस्य', mobile: accMob, membershipId: acc.membershipId || '' };
        }
      } else if (selectedLoginRole === 'karyakarta') {
        if (!rawMobile) {
          showLoginErr('कृपया कार्यकर्त्याचे नाव किंवा मोबाईल नंबर टाका.');
          return;
        }
        if (!pwd) {
          showLoginErr('कृपया कार्यकर्ता PIN टाका.');
          return;
        }
        if (pwd !== getKaryakartaPin() && pwd !== getAdminPin()) {
          await fetchLatestFromDriveBeforeCreate();
        }
        if (pwd !== getKaryakartaPin() && pwd !== getAdminPin()) {
          showLoginErr('चुकीचा PIN! कृपया योग्य कार्यकर्ता PIN टाका.');
          return;
        }
        const matched = (state.karyakartas || []).find(k => {
          const kName = String(k.name || '').trim().toLowerCase();
          const kMob = normMobile10(k.mobile);
          return (kName && kName === rawMobile.toLowerCase()) || (mob10 && kMob && kMob === mob10);
        });
        const displayName = matched ? matched.name : rawMobile;
        const resolvedMob = mob10 || (matched ? normMobile10(matched.mobile) : '');
        userSession = { loggedIn: true, role: 'karyakarta', name: displayName, mobile: resolvedMob };
      } else if (selectedLoginRole === 'khajindar') {
        if (!mob10 || mob10.length !== 10) {
          showLoginErr('कृपया १० अंकी मोबाईल नंबर टाका.');
          return;
        }
        if (!pwd) {
          showLoginErr('कृपया Password टाका.');
          return;
        }
        await fetchLatestFromDriveBeforeCreate();
        const leader = findMatchingTreeLeader(mob10, 'khajindar');
        if (!leader) {
          showLoginErr('प्रवेश नाकारला! हा मोबाईल नंबर संघटना वृक्षातील खजानची किंवा सह खजानची यांच्या नावावर नोंदणीकृत नाही.');
          return;
        }
        if (pwd !== getKhajindarPin() && pwd !== getAdminPin()) {
          showLoginErr('चुकीचा Password!');
          return;
        }
        userSession = { loggedIn: true, role: 'khajindar', name: leader.name || 'खजानची', mobile: mob10 };
        state.currentPage = 4;
        state.regSubTab = 'vargani';
        karyakartaSummaryExpanded = true;
      } else if (selectedLoginRole === 'admin') {
        if (!mob10 || mob10.length !== 10) {
          showLoginErr('कृपया १० अंकी मोबाईल नंबर टाका.');
          return;
        }
        if (!pwd) {
          showLoginErr('कृपया Password टाका.');
          return;
        }
        await fetchLatestFromDriveBeforeCreate();
        const leader = findMatchingTreeLeader(mob10, 'admin');
        if (!leader) {
          showLoginErr('प्रवेश नाकारला! हा मोबाईल नंबर संघटना वृक्षातील अध्यक्ष, उपाध्यक्ष, सेक्रेटरी किंवा सह सेक्रेटरी यांच्या नावावर नाही.');
          return;
        }
        if (pwd !== getAdminPin()) {
          showLoginErr('चुकीचा Admin Password!');
          return;
        }
        userSession = { loggedIn: true, role: 'admin', name: leader.name || 'अध्यक्ष', mobile: mob10 };
      }

      try {
        const rawSaved = localStorage.getItem(STORAGE_KEY);
        if (rawSaved) {
          const parsedSaved = JSON.parse(rawSaved);
          const locV = (state.registrations && state.registrations.vargani) || [];
          const savV = (parsedSaved.registrations && parsedSaved.registrations.vargani) || [];
          const locD = (state.registrations && state.registrations.donations) || [];
          const savD = (parsedSaved.registrations && parsedSaved.registrations.donations) || [];
          if (savV.length > locV.length || savD.length > locD.length) {
            state = loadState();
          }
        }
      } catch (e) {}
      saveState(false);
      saveUserSession();
      applyLoginVisibility();
      if (typeof lastUserTypingTs !== 'undefined') lastUserTypingTs = 0;
      renderAll();
      try {
        const fbSess = typeof getFirebaseAuthSession === 'function' ? getFirebaseAuthSession() : null;
        if (userSession.role !== 'member' && fbSess && !fbSess.email) {
          showToast('⚠️ Firebase Auth साइन-इन नाही — Role-based sync साठी Firebase सिंक modal मधून Email/Password ने sign-in करा.', true);
        }
      } catch (e) {}
      setTimeout(() => syncWithGoogleDrive(true), 400);

    }

    function logoutToLoginScreen() {
      stopLaniCamera();
      try { if (typeof state !== 'undefined' && state) localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      if (typeof isMemberRole === 'function' && isMemberRole() && typeof clearMemberSensitiveCache === 'function') {
        clearMemberSensitiveCache();
      }
      userSession = { loggedIn: false, role: 'member', name: '', mobile: '', membershipId: '' };
      saveUserSession();
      applyLoginVisibility();
      backToRoleGrid();
    }

    function applyLoginVisibility() {
      const loginEl = document.getElementById('login-screen');
      const appEl = document.getElementById('app-shell');
      if (!loginEl || !appEl) return;
      if (userSession.loggedIn) {
        loginEl.classList.add('hidden');
        appEl.classList.remove('hidden');
        appEl.classList.add('flex');
      } else {
        loginEl.classList.remove('hidden');
        appEl.classList.add('hidden');
        appEl.classList.remove('flex');
      }
    }

    function matchesCurrentKaryakarta(receiverName) {
      if (!isKaryakartaRole()) return true;
      const myName = String(userSession.name || '').trim().toLowerCase();
      const myMob = normMobile10(userSession.mobile);
      const recRaw = String(receiverName || '').trim().toLowerCase();
      const recMob = normMobile10(receiverName);
      if (myMob && recMob && myMob === recMob) return true;
      if (!myName) return false;
      return recRaw === myName || recRaw.startsWith(myName + ' ') || recRaw.includes('(' + myName + ')');
    }

    function getVisibleVargani() {
      const all = state.registrations.vargani || [];
      if (isKhajindarOrAdmin()) return all;
      if (isKaryakartaRole()) return all.filter(v => matchesCurrentKaryakarta(v.receiverName));
      return [];
    }

    function getVisibleDonations() {
      const all = state.registrations.donations || [];
      if (isKhajindarOrAdmin()) return all;
      if (isKaryakartaRole()) return all.filter(d => matchesCurrentKaryakarta(d.receiverName));
      return [];
    }

    function updateRoleHeaderUI() {
      const badge = document.getElementById('role-badge-btn');
      const settingsWrap = document.getElementById('header-settings-wrap');
      const adminDiv = document.getElementById('header-admin-divider');
      const impBtn = document.getElementById('header-import-btn');
      const rstBtn = document.getElementById('header-reset-btn');
      const pinBtn = document.getElementById('header-pin-btn');
      const expBtn = document.getElementById('header-export-btn');
      const prtBtn = document.getElementById('header-print-btn');
      const drvSyncBtn = document.getElementById('header-drive-sync-btn');
      const drvCfgBtn = document.getElementById('header-drive-cfg-btn');
      const samBtn = document.getElementById('header-active-sammelan-btn');
      const isMem = isMemberRole();
      const isAdm = isAdminRole();

      if (badge) {
        if (userSession.role === 'master') {
          badge.textContent = '🛡️ Master / Developer (Control)';
          badge.className = 'px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-white bg-slate-900 border border-amber-400 rounded-lg hover:bg-slate-800 transition shadow-xs';
          badge.onclick = () => openMasterControlModal();
          badge.disabled = false;
        } else if (userSession.role === 'admin') {
          badge.textContent = 'अध्यक्ष / Admin (बदला)';
          badge.className = 'px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold text-white bg-navy rounded-lg hover:bg-navy-light transition';
          badge.onclick = () => openRoleModal();
          badge.disabled = false;
        } else if (userSession.role === 'khajindar') {
          badge.textContent = 'खजिनदार टीम (बदला)';
          badge.className = 'px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold text-emerald-900 bg-emerald-100 border border-emerald-300 rounded-lg hover:bg-emerald-200 transition';
          badge.onclick = () => openRoleModal();
          badge.disabled = false;
        } else if (userSession.role === 'karyakarta') {
          const nm = userSession.name ? `कार्यकर्ता: ${userSession.name}` : 'कार्यकर्ता';
          badge.textContent = `${nm} (बदला)`;
          badge.className = 'px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 transition max-w-[190px] truncate';
          badge.onclick = () => openRoleModal();
          badge.disabled = false;
        } else {
          badge.textContent = `👤 सदस्य${userSession.membershipId ? ' • ' + userSession.membershipId : ''}`;
          badge.className = 'px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold text-navy bg-navy-subtle border border-navy/25 rounded-lg cursor-default select-none';
          badge.onclick = null;
          badge.disabled = true;
        }
      }

      if (samBtn) {
        samBtn.classList.toggle('cursor-default', isMem);
        samBtn.onclick = isMem ? null : () => goToPage(6);
      }

      if (settingsWrap) settingsWrap.classList.toggle('hidden', isMem);
      if (isMem) closeHeaderSettingsMenu();

      if (drvSyncBtn) drvSyncBtn.classList.toggle('hidden', isMem);
      if (drvCfgBtn) drvCfgBtn.classList.toggle('hidden', isMem);
      if (expBtn) expBtn.classList.toggle('hidden', isMem);
      if (prtBtn) prtBtn.classList.toggle('hidden', isMem);

      if (adminDiv) adminDiv.classList.toggle('hidden', !isAdm);
      [pinBtn, impBtn, rstBtn].forEach(el => {
        if (!el) return;
        el.classList.toggle('hidden', !isAdm);
        el.classList.toggle('flex', isAdm);
      });
      updateDriveSyncButtonUI();
    }

    function toggleMobileHeaderTools() {
      const el = document.getElementById('mobile-header-tools');
      if (!el) return;
      el.classList.toggle('hidden');
      el.classList.toggle('flex');
    }

    function openRoleModal() {
      if (isMemberRole()) {
        showToast('सदस्यांना रोल बदलण्याची परवानगी नाही.', 'warning');
        return;
      }
      const sel = document.getElementById('role-select-input');
      const nameInp = document.getElementById('role-karyakarta-name');
      const pinInp = document.getElementById('role-pin-input');
      const errEl = document.getElementById('role-error-msg');
      sel.value = userSession.role;
      nameInp.value = userSession.role === 'karyakarta' ? (userSession.name || '') : '';
      pinInp.value = '';
      errEl.textContent = '';
      errEl.classList.add('hidden');
      onRoleSelectChange();
      const modal = document.getElementById('role-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeRoleModal() {
      const modal = document.getElementById('role-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function onRoleSelectChange() {
      const role = document.getElementById('role-select-input').value;
      const nameWrap = document.getElementById('role-name-wrap');
      const pinWrap = document.getElementById('role-pin-wrap');
      const hint = document.getElementById('role-pin-hint');
      if (role === 'member') {
        nameWrap.classList.add('hidden');
        pinWrap.classList.add('hidden');
      } else if (role === 'karyakarta') {
        nameWrap.classList.remove('hidden');
        pinWrap.classList.remove('hidden');
        hint.textContent = 'सर्व कार्यकर्त्यांसाठी समान असलेला कार्यकर्ता PIN टाका';
      } else {
        nameWrap.classList.add('hidden');
        pinWrap.classList.remove('hidden');
        hint.textContent = role === 'khajindar'
          ? 'खजिनदार व २ मदतनीसांसाठी समान PIN टाका (सर्व संकलन व हिशेब पाहण्यासाठी)'
          : 'अध्यक्ष / Admin PIN टाका (पूर्ण अधिकारांसाठी)';
      }
    }

    async function applyRoleChange() {
      const role = document.getElementById('role-select-input').value;
      const errEl = document.getElementById('role-error-msg');
      errEl.classList.add('hidden');

      if (role === 'member') {
        errEl.textContent = 'सदस्य म्हणून लॉगिन करण्यासाठी कृपया Logout करून मंजूर (Approved) मोबाईल नंबर व Password ने Login करा.';
        errEl.classList.remove('hidden');
        return;
      } else if (role === 'karyakarta') {
        const nm = document.getElementById('role-karyakarta-name').value.trim();
        if (!nm) {
          errEl.textContent = 'कृपया कार्यकर्त्याचे नाव टाका.';
          errEl.classList.remove('hidden');
          return;
        }
        const pin = document.getElementById('role-pin-input').value.trim();
        if (pin !== getKaryakartaPin() && pin !== getAdminPin()) {
          await fetchLatestFromDriveBeforeCreate();
        }
        const approved = findApprovedKaryakarta(nm);
        if (!approved) {
          errEl.textContent = `अमान्य कार्यकर्ता! '${nm}' हे नाव कार्यकर्ता यादीत (Karyakarta List) नाही. फक्त यादीतील कार्यकर्ते लॉगिन करू शकतात.`;
          errEl.classList.remove('hidden');
          return;
        }
        if (pin !== getKaryakartaPin() && pin !== getAdminPin()) {
          await fetchLatestFromDriveBeforeCreate();
        }
        if (pin !== getKaryakartaPin() && pin !== getAdminPin()) {
          errEl.textContent = 'चुकीचा कार्यकर्ता PIN!';
          errEl.classList.remove('hidden');
          return;
        }
        userSession = { loggedIn: true, role: 'karyakarta', name: nm };
      } else if (role === 'khajindar') {
        const pin = document.getElementById('role-pin-input').value.trim();
        if (pin !== getKhajindarPin() && pin !== getAdminPin()) {
          await fetchLatestFromDriveBeforeCreate();
        }
        if (pin !== getKhajindarPin() && pin !== getAdminPin()) {
          errEl.textContent = 'चुकीचा खजिनदार PIN!';
          errEl.classList.remove('hidden');
          return;
        }
        userSession = { loggedIn: true, role: 'khajindar', name: 'खजिनदार' };
      } else if (role === 'admin') {
        const pin = document.getElementById('role-pin-input').value.trim();
        if (pin !== getAdminPin()) {
          await fetchLatestFromDriveBeforeCreate();
        }
        if (pin !== getAdminPin()) {
          errEl.textContent = 'चुकीचा अध्यक्ष / Admin PIN!';
          errEl.classList.remove('hidden');
          return;
        }
        userSession = { loggedIn: true, role: 'admin', name: 'अध्यक्ष' };
      }

      saveUserSession();
      closeRoleModal();
      renderAll();
      showToast(`रोल बदलला: ${role === 'admin' ? 'अध्यक्ष / Admin' : role === 'khajindar' ? 'खजिनदार' : role === 'member' ? 'सदस्य (Member)' : 'कार्यकर्ता (' + userSession.name + ')'}`);
    }



    // ==================== HIDDEN MASTER / DEVELOPER ACCOUNT (INVISIBLE TO ALL USERS) ====================
    (function initHiddenMasterTrigger() {
      let logoClickCount = 0;
      let logoClickTimer = null;

      document.addEventListener('click', (e) => {
        const target = e.target;
        if (!target) return;
        const logoEl = target.closest('#login-official-logo');
        if (!logoEl) return;
        logoClickCount++;
        clearTimeout(logoClickTimer);
        logoClickTimer = setTimeout(() => { logoClickCount = 0; }, 2500);
        if (logoClickCount >= 5) {
          logoClickCount = 0;
          openHiddenMasterLoginModal();
        }
      });

      document.addEventListener('keydown', (e) => {
        const loginEl = document.getElementById('login-screen');
        const onLoginScreen = loginEl && !loginEl.classList.contains('hidden');
        if (onLoginScreen && e.ctrlKey && e.shiftKey && (e.key === 'M' || e.key === 'm')) {
          e.preventDefault();
          openHiddenMasterLoginModal();
        }
      });
    })();

    function openHiddenMasterLoginModal() {
      let modal = document.getElementById('master-secret-login-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'master-secret-login-modal';
        modal.className = 'no-print fixed inset-0 z-50 hidden items-center justify-center bg-black/70 p-4';
        modal.innerHTML = `
          <div class="bg-slate-900 text-white border border-amber-400/50 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div class="flex items-center justify-between border-b border-slate-700 pb-2.5">
              <div>
                <h3 class="text-sm font-bold text-amber-300">🛡️ Master / Developer Access</h3>
                <p class="text-[11px] text-slate-400">Hidden System Security &amp; Recovery Login</p>
              </div>
              <button type="button" onclick="closeHiddenMasterLoginModal()" class="px-2 py-1 text-xs text-slate-400 hover:text-white border border-slate-700 rounded">✕</button>
            </div>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block text-slate-300 font-semibold mb-1">Developer ID</label>
                <input id="master-login-id" type="text" autocomplete="off" placeholder="Developer ID"
                  onkeydown="if(event.key==='Enter') submitHiddenMasterLogin()"
                  class="w-full px-3 py-2 text-sm bg-slate-800 text-white border border-slate-600 rounded-lg font-mono focus:outline-none focus:border-amber-400" />
              </div>
              <div>
                <label class="block text-slate-300 font-semibold mb-1">Master Secret Key</label>
                <input id="master-login-pin" type="password" autocomplete="off" placeholder="Secret Key"
                  onkeydown="if(event.key==='Enter') submitHiddenMasterLogin()"
                  class="w-full px-3 py-2 text-sm bg-slate-800 text-white border border-slate-600 rounded-lg font-mono focus:outline-none focus:border-amber-400" />
              </div>
              <p id="master-login-err" class="hidden text-xs font-semibold text-red-400"></p>
            </div>
            <button type="button" onclick="submitHiddenMasterLogin()"
              class="w-full py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition">
              🔓 Unlock Master Mode
            </button>
          </div>
        `;
        document.body.appendChild(modal);
      }
      const errEl = document.getElementById('master-login-err');
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }
      const idEl = document.getElementById('master-login-id');
      const pinEl = document.getElementById('master-login-pin');
      if (idEl) idEl.value = '';
      if (pinEl) pinEl.value = '';
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      setTimeout(() => idEl?.focus(), 40);
    }

    function closeHiddenMasterLoginModal() {
      const modal = document.getElementById('master-secret-login-modal');
      if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
    }

    async function submitHiddenMasterLogin() {
      const idVal = String(document.getElementById('master-login-id')?.value || '').trim().toUpperCase();
      const pinVal = String(document.getElementById('master-login-pin')?.value || '').trim();
      const errEl = document.getElementById('master-login-err');

      if (idVal !== MASTER_DEV_USERNAME || pinVal !== MASTER_DEV_PIN) {
        if (errEl) {
          errEl.textContent = 'Invalid Developer Credentials!';
          errEl.classList.remove('hidden');
        }
        return;
      }

      if (typeof fetchLatestFromDriveBeforeCreate === 'function') {
        await fetchLatestFromDriveBeforeCreate();
      }
      userSession = { loggedIn: true, role: 'master', name: 'Master Developer', mobile: '' };
      saveUserSession();
      closeHiddenMasterLoginModal();
      applyLoginVisibility();
      if (typeof lastUserTypingTs !== 'undefined') lastUserTypingTs = 0;
      renderAll();
      showToast('🛡️ Master / Developer Mode Unlocked! सर्व Recovery व Password अधिकार सक्रिय आहेत.');
      setTimeout(() => { if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true); }, 400);
    }

    function openMasterControlModal() {
      if (!isMasterRole()) return;
      let modal = document.getElementById('master-control-modal');
      if (modal) modal.remove();

      const vaultCount = Array.isArray(state.masterVaultArchive) ? state.masterVaultArchive.length : 0;
      const archCount = (Array.isArray(state.deletedRecordsArchive) ? state.deletedRecordsArchive.length : 0) +
                        (Array.isArray(state.deletedMemberArchive) ? state.deletedMemberArchive.length : 0);

      modal = document.createElement('div');
      modal.id = 'master-control-modal';
      modal.className = 'no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 overflow-y-auto';
      modal.innerHTML = `
        <div class="bg-white border-2 border-slate-900 rounded-2xl max-w-2xl w-full p-5 shadow-2xl space-y-4 my-auto max-h-[92vh] overflow-y-auto">
          <div class="flex items-center justify-between border-b border-stone-200 pb-3">
            <div>
              <h3 class="text-base font-bold text-slate-900">🛡️ Master / Developer Security &amp; Recovery Center</h3>
              <p class="text-[11px] text-gray-500">फक्त Developer साठी — सर्व Passwords, PINs व Admin-Purged Data Recovery</p>
            </div>
            <button type="button" onclick="document.getElementById('master-control-modal')?.remove()" class="px-2.5 py-1 text-xs text-gray-500 hover:text-gray-800 border border-gray-300 rounded-lg">✕</button>
          </div>

          <!-- 1. Live System PINs Management -->
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
            <div class="font-bold text-slate-900">🔑 1. System Role PINs (View &amp; Direct Update)</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label class="block font-semibold text-gray-600 mb-1">Admin PIN</label>
                <input id="mc-admin-pin" type="text" value="${esc(getAdminPin())}" class="w-full px-2.5 py-1.5 font-mono font-bold bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-600 mb-1">Khajanchi PIN</label>
                <input id="mc-khj-pin" type="text" value="${esc(getKhajindarPin())}" class="w-full px-2.5 py-1.5 font-mono font-bold bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-600 mb-1">Karyakarta PIN</label>
                <input id="mc-krk-pin" type="text" value="${esc(getKaryakartaPin())}" class="w-full px-2.5 py-1.5 font-mono font-bold bg-white border border-stone-300 rounded-lg" />
              </div>
            </div>
            <div class="flex justify-end">
              <button type="button" onclick="masterSaveAllPins()" class="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg">
                💾 सर्व PINs अपडेट करा
              </button>
            </div>
          </div>

          <!-- 2. Member Password Reset -->
          <div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2.5 text-xs">
            <div class="font-bold text-navy">👤 2. कोणत्याही Member चा Password त्वरित Reset करा</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input id="mc-mem-query" type="text" placeholder="Membership ID किंवा Mobile" class="px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg" />
              <input id="mc-mem-newpass" type="text" placeholder="नवीन Password टाका" class="px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg font-mono" />
              <button type="button" onclick="masterResetAnyMemberPassword()" class="px-3 py-1.5 font-bold text-white bg-navy hover:bg-navy-light rounded-lg">
                🔄 Password बदला
              </button>
            </div>
          </div>

          <!-- 3. Master Deep Recovery Vault & Full Backup -->
          <div class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5 text-xs">
            <div class="font-bold text-emerald-950">🗄️ 3. Deep Data Recovery &amp; Emergency Backup</div>
            <p class="text-gray-700">Admin ने Archive मधून कायमचे (✕) डिलीट केलेले रेकॉर्ड्स सुद्धा <strong>Master Immutable Vault</strong> मध्ये सुरक्षित राहतात.</p>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="document.getElementById('master-control-modal')?.remove(); goToPage(6);"
                class="px-3.5 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg">
                🛡️ Master Vault उघडा (Vault: ${vaultCount} • Archive: ${archCount})
              </button>
              <button type="button" onclick="exportBackup()"
                class="px-3.5 py-2 text-xs font-bold text-navy bg-white border border-navy/30 hover:bg-navy-subtle rounded-lg">
                ⬇ Full JSON Backup डाउनलोड
              </button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    function masterSaveAllPins() {
      if (!isMasterRole()) return;
      const aPin = String(document.getElementById('mc-admin-pin')?.value || '').trim();
      const kPin = String(document.getElementById('mc-khj-pin')?.value || '').trim();
      const rPin = String(document.getElementById('mc-krk-pin')?.value || '').trim();
      if (aPin.length < 4 || kPin.length < 4 || rPin.length < 4) {
        showToast('प्रत्येक PIN किमान ४ अक्षरांचा असावा.', true);
        return;
      }
      const now = Date.now();
      state.securityPins = {
        adminPin: aPin, khajindarPin: kPin, karyakartaPin: rPin,
        adminUpdatedAt: now, khajindarUpdatedAt: now, karyakartaUpdatedAt: now, updatedAt: now
      };
      saveState();
      showToast('✔ सर्व System PINs अपडेट झाले व Firebase वर सिंक होत आहेत!');
      if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
    }

    function masterResetAnyMemberPassword() {
      if (!isMasterRole()) return;
      const q = String(document.getElementById('mc-mem-query')?.value || '').trim();
      const np = String(document.getElementById('mc-mem-newpass')?.value || '').trim();
      if (!q || np.length < 4) {
        showToast('कृपया Member ID/Mobile आणि किमान ४ अक्षरी नवीन Password टाका.', true);
        return;
      }
      const m10 = normMobile10(q);
      const up = q.toUpperCase();
      const acc = (state.memberAccounts || []).find(m =>
        (m.membershipId && String(m.membershipId).trim().toUpperCase() === up) ||
        (m10.length === 10 && normMobile10(m.mobile) === m10)
      );
      if (!acc) {
        showToast('हा Member सापडला नाही.', true);
        return;
      }
      acc.password = np;
      acc.customPassword = np;
      acc.updatedAt = Date.now();
      saveState();
      showToast(`✔ ${acc.name || acc.membershipId} यांचा Password '${np}' सेट झाला!`);
      if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
    }
