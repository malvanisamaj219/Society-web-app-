// Module: js/05-directory-committees.js | Member Directory, Archive Helpers, Page 1 Directory, Org Tree, Page 2 Committees (Lines 6660-8012)
    // ==================== REGISTERED MEMBER DIRECTORY ====================
    let memberDirectoryQuery = '';
    let memberDirectoryArea = 'ALL';
    let memberDirectoryVarganiFilter = 'ALL';
    let memberDirectoryPage = 1;
    const MEMBER_DIRECTORY_PAGE_SIZE = 10;

    function canViewDirectoryVarganiStatus() {
      return !isMemberRole() && (isKaryakartaRole() || isKhajindarOrAdmin());
    }

    function getDirectoryMemberVarganiInfo(profile) {
      const vList = (state && state.registrations && Array.isArray(state.registrations.vargani))
        ? state.registrations.vargani
        : [];
      const mobiles = new Set();
      const pMob = normMobile10(profile && profile.mobile);
      if (pMob && pMob.length === 10) mobiles.add(pMob);
      const fam = Array.isArray(profile && profile.familyMembers) ? profile.familyMembers : [];
      fam.forEach(f => {
        const fm = normMobile10(f && f.mobile);
        if (fm && fm.length === 10) mobiles.add(fm);
      });
      const pName = String((profile && profile.fullName) || '').trim().toLowerCase();

      const matches = vList.filter(v => {
        if (!v) return false;
        const vMob = normMobile10(v.mobile);
        if (vMob && vMob.length === 10 && mobiles.has(vMob)) return true;
        const vName = String(v.name || '').trim().toLowerCase();
        if (pName && vName && vName === pName) return true;
        return false;
      });

      const paidRec = matches.find(v => v.status === 'Paid');
      if (paidRec) return { isPaid: true, record: paidRec };
      if (matches.length > 0) return { isPaid: false, record: matches[0] };
      return { isPaid: false, record: null };
    }

    function sendDirectoryVarganiReminder(profileId) {
      if (!canViewDirectoryVarganiStatus()) return;
      const list = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const p = list.find(x => x && x.id === profileId);
      if (!p) return;

      let mob10 = normMobile10(p.mobile);
      if (!mob10 || mob10.length !== 10) {
        const fam = Array.isArray(p.familyMembers) ? p.familyMembers : [];
        const famWithMob = fam.find(f => normMobile10(f && f.mobile).length === 10);
        if (famWithMob) mob10 = normMobile10(famWithMob.mobile);
      }
      if (!mob10 || mob10.length !== 10) {
        showToast('या सदस्याचा वैध १० अंकी मोबाईल नंबर नोंदवलेला नाही!', true);
        return;
      }

      const vInfo = getDirectoryMemberVarganiInfo(p);
      const amount = (vInfo.record && typeof getVarganiParts === 'function')
        ? (getVarganiParts(vInfo.record).totalAmt || 500)
        : 500;
      const upiId = (typeof TRUST_UPI_ID !== 'undefined' && TRUST_UPI_ID)
        ? TRUST_UPI_ID
        : ((state.trustDetails && state.trustDetails.upiId) ? state.trustDetails.upiId : '9033262351@yescred');
      const samTitle = (typeof getActiveSammelan === 'function' && getActiveSammelan())
        ? getActiveSammelan().title
        : 'वार्षिक स्नेहसंमेलन';
      const note = encodeURIComponent(`Vargani - ${p.fullName || 'Member'}`);
      const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('Sindhudurg Mitra Mandal Trust')}&am=${amount}&cu=INR&tn=${note}`;

      const msg =
        `🙏 नमस्कार ${p.fullName || 'सदस्य'},\n` +
        `*सिंधुदुर्ग मित्र मंडळ ट्रस्ट (अहमदाबाद)* — ${samTitle} साठी तुमची वार्षिक वर्गणी अद्याप *बाकी (Pending)* आहे.\n\n` +
        `💰 *वार्षिक वर्गणी:* ₹${amount}\n` +
        `📱 *UPI ID:* ${upiId}\n\n` +
        `👇 *ऑनलाइन पेमेंट लिंक (GPay / PhonePe / Paytm):*\n${upiLink}\n\n` +
        `कृपया वर्गणी भरल्यानंतर पेमेंटचा *स्क्रीनशॉट किंवा UTR नंबर* येथे पाठवा, जेणेकरून तुम्हाला डिजिटल पावती व हळदीकुंकू पास पाठवता येईल. धन्यवाद! 🙏`;

      if (typeof openMemberWhatsAppMessage === 'function') {
        openMemberWhatsAppMessage(mob10, msg);
      } else {
        window.open(`https://wa.me/91${mob10}?text=${encodeURIComponent(msg)}`, '_blank');
      }
      showToast(`💬 ${p.fullName || 'सदस्य'} यांना वर्गणी रिमाइंडर WhatsApp वर उघडला आहे.`);
    }

    // ==================== DIRECTORY ADD / EDIT / DELETE (KARYAKARTA / KHAJANCHI / ADMIN) ====================
    function toggleDirectoryAddMemberForm() {
      if (!canViewDirectoryVarganiStatus()) {
        showToast('फक्त कार्यकर्ता / खजिनदार / अध्यक्ष नवीन सदस्य जोडू शकतात.', true);
        return;
      }
      regMemberEditMode = false;
      regMemberEditDraft = null;
      newMemberFormOpen = !newMemberFormOpen;
      if (newMemberFormOpen && typeof resetNewMemberFormState === 'function') {
        resetNewMemberFormState();
      }
      renderAll();
      if (newMemberFormOpen) {
        setTimeout(() => {
          const el = document.getElementById('mp-member-name');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.focus();
          }
        }, 50);
      }
    }

    function openDirectoryEditMember(profileId) {
      if (!canViewDirectoryVarganiStatus()) {
        showToast('फक्त कार्यकर्ता / खजिनदार / अध्यक्ष सदस्याची माहिती एडिट करू शकतात.', true);
        return;
      }
      newMemberFormOpen = false;
      regMemberFoundId = profileId;
      startEditRegisteredMember(profileId);
      setTimeout(() => {
        const el = document.getElementById('dir-edit-member-card');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }

    function deleteDirectoryMemberProfile(profileId) {
      if (!canViewDirectoryVarganiStatus()) {
        showToast('फक्त कार्यकर्ता / खजिनदार / अध्यक्ष सदस्य निर्देशिकेतून काढू शकतात.', true);
        return;
      }
      const list = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const target = list.find(p => p && String(p.id) === String(profileId));
      if (!target) return;

      const labelName = target.fullName || target.name || 'सदस्य';
      openConfirmModal(
        'सदस्य निर्देशिकेतून काढायचा का? (Delete Member)',
        `'${labelName}' (${target.mobile || '-'}) व त्यांच्या कुटुंबाची नोंद निर्देशिकेतून काढली जाईल. (Admin / Khajanchi Archive मधून पुन्हा Restore करता येईल.)`,
        () => {
          const mobKey = getNormMobileKey(target.mobile || '');
          const memId = String(target.membershipId || '').trim().toUpperCase();
          const linkedAcc = (Array.isArray(state.memberAccounts) ? state.memberAccounts : []).find(m =>
            (target.id && m.id === target.id) ||
            (memId && String(m.membershipId || '').trim().toUpperCase() === memId) ||
            (mobKey && getNormMobileKey(m.mobile) === mobKey)
          );

          if (linkedAcc) {
            if (typeof archiveDeletedRecord === 'function') {
              archiveDeletedRecord('memberAccounts', linkedAcc, 'memberAccounts', { reason: 'Deleted from Member Directory' });
            }
            if (typeof markDeleted === 'function') markDeleted(linkedAcc.id);
            archiveAndRemoveMemberLinked(linkedAcc, 'Deleted from Member Directory');
          } else {
            if (typeof archiveDeletedRecord === 'function') {
              archiveDeletedRecord('memberProfiles', target, 'memberProfiles', { reason: 'Deleted from Member Directory' });
            }
            if (!Array.isArray(state.deletedMemberArchive)) state.deletedMemberArchive = [];
            state.deletedMemberArchive.unshift({
              archiveId: 'DEL-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
              id: target.id,
              membershipId: target.membershipId || '',
              fullName: labelName,
              mobile: target.mobile || '',
              area: target.area || '',
              accountSnapshot: null,
              profileSnapshots: [JSON.parse(JSON.stringify(target))],
              deletedAt: new Date().toISOString(),
              deletedBy: (userSession && (userSession.name || userSession.role)) || 'Karyakarta',
              reason: 'Deleted from Member Directory'
            });
          }

          if (typeof markDeleted === 'function') markDeleted(target.id);
          state.memberProfiles = (state.memberProfiles || []).filter(p => String(p.id) !== String(target.id));

          if (regMemberEditDraft && String(regMemberEditDraft.id) === String(target.id)) {
            regMemberEditMode = false;
            regMemberEditDraft = null;
          }

          saveState();
          renderAll();
          showToast(`🗑️ '${labelName}' निर्देशिकेतून काढले गेले (Archive मध्ये सेव्ह झाले).`);
          if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
        }
      );
    }

    function renderDirectoryEditFormCard() {
      if (!canViewDirectoryVarganiStatus()) return '';
      if (typeof regMemberEditMode === 'undefined' || !regMemberEditMode || !regMemberEditDraft) return '';

      const draftFamHtml = (regMemberEditDraft.familyMembers || []).map((fm, idx) => `
        <div class="p-3.5 sm:p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-stone-200/80">
            <span class="text-xs font-bold text-navy">👨‍👩‍👧‍👦 कुटुंब सदस्य #${idx + 1}</span>
            <button type="button" onclick="removeRegEditFamilyRow(${idx})" title="कुटुंब सदस्य काढा"
              class="px-2.5 py-1 text-xs font-semibold text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50">
              🗑️ काढा
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">नाव (Name) *</label>
              <input type="text" value="${esc(fm.name)}" oninput="updateRegEditFamilyRow(${idx}, 'name', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">सदस्यासोबत नाते (Relation) *</label>
              <select onchange="updateRegEditFamilyRow(${idx}, 'relation', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderRelationOptions(fm.relation)}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">वय (Age)</label>
              <input type="number" min="0" max="120" value="${esc(fm.age)}" oninput="updateRegEditFamilyRow(${idx}, 'age', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">लिंग (Gender)</label>
              <select onchange="updateRegEditFamilyRow(${idx}, 'gender', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderGenderOptions(fm.gender)}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">वैवाहिक स्थिती (Marital Status)</label>
              <select onchange="updateRegEditFamilyRow(${idx}, 'maritalStatus', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderMaritalStatusOptions(fm.maritalStatus)}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">मोबाईल क्रमांक</label>
              <input type="tel" value="${esc(fm.mobile)}" oninput="updateRegEditFamilyRow(${idx}, 'mobile', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">शिक्षण (Education)</label>
              <input type="text" value="${esc(fm.education)}" oninput="updateRegEditFamilyRow(${idx}, 'education', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">व्यवसाय / नोकरी (Occupation)</label>
              <input type="text" value="${esc(fm.occupation)}" oninput="updateRegEditFamilyRow(${idx}, 'occupation', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
          </div>
          ${renderFamilyLocationSection(fm, idx, true)}
        </div>
      `).join('');

      return `
        <div id="dir-edit-member-card" class="p-4 sm:p-5 rounded-xl border-2 border-navy bg-[#FFFDF9] space-y-4 shadow-md">
          <div class="flex items-center justify-between gap-2 pb-3 border-b border-stone-200">
            <h4 class="text-sm sm:text-base font-bold text-navy">✏️ सदस्य व कुटुंब माहिती एडिट करा (Edit Member Details)</h4>
            <button type="button" onclick="cancelEditRegisteredMember()"
              class="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-100">
              ✕ रद्द करा
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
            <div>
              <label class="block font-semibold text-gray-700 mb-1">नाव (Name) *</label>
              <input type="text" value="${esc(regMemberEditDraft.fullName)}" oninput="updateRegEditDraftField('fullName', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">वय (Age) *</label>
              <input type="number" min="0" max="120" value="${esc(regMemberEditDraft.age)}" oninput="updateRegEditDraftField('age', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">लिंग (Gender)</label>
              <select onchange="updateRegEditDraftField('gender', this.value)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderGenderOptions(regMemberEditDraft.gender)}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">वैवाहिक स्थिती (Marital Status)</label>
              <select onchange="updateRegEditDraftField('maritalStatus', this.value)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderMaritalStatusOptions(regMemberEditDraft.maritalStatus)}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">मोबाईल क्रमांक (Mobile Number) *</label>
              <input type="tel" value="${esc(regMemberEditDraft.mobile)}" oninput="updateRegEditDraftField('mobile', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">तालुका (सिंधुदुर्ग)</label>
              <select onchange="updateRegEditDraftField('taluka', this.value)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderTalukaOptions(regMemberEditDraft.taluka)}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">गाव (Gav)</label>
              <input type="text" value="${esc(regMemberEditDraft.gav)}" oninput="updateRegEditDraftField('gav', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">परिसर / विभाग (Area)</label>
              <input type="text" value="${esc(regMemberEditDraft.area)}" oninput="updateRegEditDraftField('area', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div class="sm:col-span-2 lg:col-span-3">
              <label class="block font-semibold text-gray-700 mb-1">निवासी पत्ता (Resident Address)</label>
              <input type="text" value="${esc(regMemberEditDraft.address)}" oninput="updateRegEditDraftField('address', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">शिक्षण (Education)</label>
              <input type="text" value="${esc(regMemberEditDraft.education)}" oninput="updateRegEditDraftField('education', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-gray-700 mb-1">व्यवसाय / नोकरी (Occupation)</label>
              <input type="text" value="${esc(regMemberEditDraft.occupation)}" oninput="updateRegEditDraftField('occupation', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
          </div>
          <div class="space-y-3 pt-2 border-t border-stone-200">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-navy">कुटुंबातील सदस्य (Family Members)</span>
              <button type="button" onclick="addRegEditFamilyRow()"
                class="px-3 py-1.5 text-xs font-semibold text-navy bg-navy-subtle border border-navy/25 rounded-lg hover:bg-navy hover:text-white transition">
                ➕ कुटुंब सदस्य जोडा
              </button>
            </div>
            <div class="space-y-3">${draftFamHtml}</div>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="cancelEditRegisteredMember()"
              class="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-100">
              ✕ रद्द करा
            </button>
            <button type="button" onclick="saveEditedRegisteredMember()"
              class="px-5 py-2 text-xs font-bold text-white bg-navy rounded-lg hover:bg-navy-light shadow-xs">
              💾 बदल सेव्ह करा (Save)
            </button>
          </div>
        </div>
      `;
    }

    // Wrap submitMemberFamilyDetails so staff adding from Directory auto-closes form & creates approved login account
    (function hookDirectoryStaffAddMember() {
      if (typeof submitMemberFamilyDetails === 'function') {
        const _origSubmit = submitMemberFamilyDetails;
        submitMemberFamilyDetails = function() {
          const prevLen = Array.isArray(state.memberProfiles) ? state.memberProfiles.length : 0;
          const res = _origSubmit.apply(this, arguments);
          const nextLen = Array.isArray(state.memberProfiles) ? state.memberProfiles.length : 0;
          if (!isMemberRole() && nextLen > prevLen) {
            const added = state.memberProfiles[nextLen - 1];
            if (added) {
              const mob10 = getNormMobileKey(added.mobile || '');
              if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];
              const hasAcc = mob10 && state.memberAccounts.some(m => getNormMobileKey(m.mobile) === mob10);
              if (!hasAcc && typeof generateMembershipCredentials === 'function') {
                const creds = generateMembershipCredentials('regular', mob10);
                added.membershipId = added.membershipId || creds.membershipId;
                state.memberAccounts.push({
                  id: uid('MACC'),
                  name: added.fullName || '',
                  fullName: added.fullName || '',
                  mobile: mob10,
                  area: added.area || '',
                  membershipId: creds.membershipId,
                  password: creds.password,
                  status: 'approved',
                  memberType: 'regular',
                  feeStatus: 'exempt',
                  approvedBy: (userSession && (userSession.name || userSession.role)) || 'कार्यकर्ता',
                  approvedAt: new Date().toLocaleDateString('mr-IN'),
                  createdAt: Date.now(),
                  updatedAt: Date.now()
                });
              }
            }
            newMemberFormOpen = false;
            saveState();
            renderAll();
            if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
          }
          return res;
        };
      }
    })();

    function setMemberDirectoryQuery(value) {
      memberDirectoryQuery = value;
      memberDirectoryPage = 1;
      const box = document.getElementById('member-directory-results');
      if (box) box.innerHTML = renderMemberDirectoryResults();
    }

    function setMemberDirectoryFilter(field, value) {
      if (field === 'area') memberDirectoryArea = value;
      if (field === 'vargani') memberDirectoryVarganiFilter = value;
      memberDirectoryPage = 1;
      const box = document.getElementById('member-directory-results');
      if (box) box.innerHTML = renderMemberDirectoryResults();
    }

    function setMemberDirectoryPage(page) {
      memberDirectoryPage = Math.max(1, Number(page) || 1);
      const box = document.getElementById('member-directory-results');
      if (box) {
        box.innerHTML = renderMemberDirectoryResults();
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function computeConsecutiveSpans(people, field) {
      const spans = new Array(people.length).fill(0);
      let i = 0;
      while (i < people.length) {
        const val = String(people[i][field] || '').trim().toLowerCase();
        let j = i + 1;
        while (j < people.length && String(people[j][field] || '').trim().toLowerCase() === val) {
          j++;
        }
        spans[i] = j - i;
        i = j;
      }
      return spans;
    }


    function isAdminOrKhajindarRole() {
      const r = String((typeof userSession !== 'undefined' && userSession?.role) || (typeof state !== 'undefined' && state?.currentRole) || '').toLowerCase();
      if (r === 'admin' || r === 'khajindar' || r === 'khajanchi') return true;
      if (typeof isAdminRole === 'function' && isAdminRole()) return true;
      if (typeof isKhajindarOrAdmin === 'function' && isKhajindarOrAdmin()) return true;
      return false;
    }

    function getNormMobileKey(val) {
      if (typeof normMobile10 === 'function') return normMobile10(val || '');
      return String(val || '').replace(/\D/g, '').slice(-10);
    }

    function archiveAndRemoveMemberLinked(acc, reason = 'Deleted by Admin') {
      if (!acc || typeof acc !== 'object') return;
      if (!Array.isArray(state.deletedMemberArchive)) state.deletedMemberArchive = [];

      const mobKey = getNormMobileKey(acc.mobile || '');
      const memId = String(acc.membershipId || '').trim().toUpperCase();
      const matchedProfiles = (Array.isArray(state.memberProfiles) ? state.memberProfiles : []).filter(p => {
        const pMob = getNormMobileKey(p?.mobile || '');
        const pId = String(p?.membershipId || '').trim().toUpperCase();
        return (mobKey && pMob && mobKey === pMob) || (memId && pId && memId === pId) || (acc.id && p?.id === acc.id);
      });

      const archiveKey = acc.id || memId || mobKey || ('ARCH-' + Date.now());
      const existingIdx = state.deletedMemberArchive.findIndex(x =>
        (x.id && acc.id && x.id === acc.id) ||
        (memId && String(x.membershipId || '').trim().toUpperCase() === memId) ||
        (mobKey && getNormMobileKey(x.mobile) === mobKey)
      );

      const snapshot = {
        archiveId: existingIdx >= 0 ? state.deletedMemberArchive[existingIdx].archiveId : ('DEL-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)),
        id: acc.id || archiveKey,
        membershipId: acc.membershipId || '',
        fullName: acc.fullName || acc.name || '-',
        mobile: acc.mobile || '',
        area: acc.area || '',
        accountSnapshot: JSON.parse(JSON.stringify(acc)),
        profileSnapshots: JSON.parse(JSON.stringify(matchedProfiles)),
        deletedAt: new Date().toISOString(),
        deletedBy: userSession?.name || userSession?.role || 'Admin',
        reason
      };

      if (existingIdx >= 0) state.deletedMemberArchive[existingIdx] = snapshot;
      else state.deletedMemberArchive.unshift(snapshot);

      state.memberAccounts = (state.memberAccounts || []).filter(m => {
        if (acc.id && m.id === acc.id) return false;
        const mMob = getNormMobileKey(m?.mobile || '');
        const mId = String(m?.membershipId || '').trim().toUpperCase();
        if (memId && mId && mId === memId) return false;
        if (mobKey && mMob && mMob === mobKey) return false;
        return true;
      });

      state.memberProfiles = (state.memberProfiles || []).filter(p => {
        if (acc.id && p.id === acc.id) return false;
        const pMob = getNormMobileKey(p?.mobile || '');
        const pId = String(p?.membershipId || '').trim().toUpperCase();
        if (memId && pId && pId === memId) return false;
        if (mobKey && pMob && pMob === mobKey) return false;
        return true;
      });
    }

    function restoreDeletedMemberFromArchive(archiveId) {
      if (!isAdminOrKhajindarRole()) {
        if (typeof showToast === 'function') showToast('फक्त Admin / Khajanchi हे नाव पुन्हा Add (Restore) करू शकतात.');
        return;
      }
      if (!Array.isArray(state.deletedMemberArchive)) state.deletedMemberArchive = [];
      const idx = state.deletedMemberArchive.findIndex(x => x.archiveId === archiveId || x.id === archiveId);
      if (idx < 0) return;

      const snap = state.deletedMemberArchive[idx];
      if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];
      if (!Array.isArray(state.memberProfiles)) state.memberProfiles = [];

      const restoredAcc = snap.accountSnapshot ? JSON.parse(JSON.stringify(snap.accountSnapshot)) : {
        id: snap.id || ('MA-' + Date.now()),
        membershipId: snap.membershipId || '',
        fullName: snap.fullName || '-',
        mobile: snap.mobile || '',
        area: snap.area || '',
        status: 'approved'
      };
      restoredAcc.status = 'approved';
      restoredAcc.restoredAt = new Date().toISOString();
      restoredAcc.restoredBy = userSession?.name || userSession?.role || 'Admin';

      const rMob = getNormMobileKey(restoredAcc.mobile || '');
      const rId = String(restoredAcc.membershipId || '').trim().toUpperCase();
      const alreadyAcc = state.memberAccounts.some(m =>
        (restoredAcc.id && m.id === restoredAcc.id) ||
        (rId && String(m?.membershipId || '').trim().toUpperCase() === rId) ||
        (rMob && getNormMobileKey(m?.mobile) === rMob)
      );
      if (!alreadyAcc) state.memberAccounts.push(restoredAcc);

      const profs = Array.isArray(snap.profileSnapshots) && snap.profileSnapshots.length
        ? snap.profileSnapshots
        : [{
            id: restoredAcc.id,
            membershipId: restoredAcc.membershipId || '',
            fullName: restoredAcc.fullName || '-',
            mobile: restoredAcc.mobile || '',
            area: restoredAcc.area || '',
            familyMembers: Array.isArray(restoredAcc.familyMembers) ? restoredAcc.familyMembers : []
          }];

      profs.forEach(p => {
        const copy = JSON.parse(JSON.stringify(p));
        const pMob = getNormMobileKey(copy?.mobile || '');
        const pId = String(copy?.membershipId || '').trim().toUpperCase();
        const exists = state.memberProfiles.some(x =>
          (copy.id && x.id === copy.id) ||
          (pId && String(x?.membershipId || '').trim().toUpperCase() === pId) ||
          (pMob && getNormMobileKey(x?.mobile) === pMob)
        );
        if (!exists) state.memberProfiles.push(copy);
      });

      state.deletedMemberArchive.splice(idx, 1);
      syncMemberAccountsToDirectory();
      if (typeof saveState === 'function') saveState();
      if (typeof renderPage === 'function') renderPage();
      if (typeof showToast === 'function') showToast('✅ Delete झालेले नाव व कुटुंब माहिती पुन्हा Add (Restore) झाली आहे.');
    }

    function syncMemberAccountsToDirectory() {
      if (!state || typeof state !== 'object') return;
      const accounts = Array.isArray(state.memberAccounts) ? state.memberAccounts : [];
      if (!Array.isArray(state.memberProfiles)) state.memberProfiles = [];
      const archive = Array.isArray(state.deletedMemberArchive) ? state.deletedMemberArchive : [];

      const approvedAccounts = accounts.filter(m => String(m?.status || '').toLowerCase() === 'approved');
      const approvedMobSet = new Set(approvedAccounts.map(a => getNormMobileKey(a?.mobile || '')).filter(Boolean));
      const approvedIdSet = new Set(approvedAccounts.map(a => String(a?.membershipId || '').trim().toUpperCase()).filter(Boolean));

      if (archive.length) {
        const archivedMobSet = new Set(archive.map(a => getNormMobileKey(a?.mobile || '')).filter(Boolean));
        const archivedIdSet = new Set(archive.map(a => String(a?.membershipId || '').trim().toUpperCase()).filter(Boolean));
        state.memberProfiles = state.memberProfiles.filter(p => {
          const pMob = getNormMobileKey(p?.mobile || '');
          const pId = String(p?.membershipId || '').trim().toUpperCase();
          if (approvedMobSet.has(pMob) || (pId && approvedIdSet.has(pId))) return true;
          if ((pMob && archivedMobSet.has(pMob)) || (pId && archivedIdSet.has(pId))) return false;
          return true;
        });
      }

      let changed = false;
      approvedAccounts.forEach(acc => {
        const accMob = getNormMobileKey(acc.mobile || '');
        const accId = String(acc.membershipId || '').trim().toUpperCase();
        const accName = String(acc.fullName || acc.name || '').trim();

        let prof = state.memberProfiles.find(p => {
          const pMob = getNormMobileKey(p?.mobile || '');
          const pId = String(p?.membershipId || '').trim().toUpperCase();
          return (accMob && pMob && accMob === pMob) || (accId && pId && accId === pId);
        });

        if (!prof) {
          prof = {
            id: acc.id || ('MP-' + (accMob || accId || Date.now())),
            membershipId: acc.membershipId || '',
            fullName: accName || '-',
            mobile: acc.mobile || '',
            area: acc.area || '',
            taluka: acc.taluka || '',
            gav: acc.gav || '',
            address: acc.address || '',
            education: acc.education || '',
            occupation: acc.occupation || '',
            gender: acc.gender || '',
            maritalStatus: acc.maritalStatus || '',
            age: acc.age || '',
            familyMembers: Array.isArray(acc.familyMembers) ? acc.familyMembers : [],
            approvedFromAccount: true,
            updatedAt: acc.updatedAt || Date.now()
          };
          state.memberProfiles.push(prof);
          changed = true;
        } else {
          if (acc.membershipId && !prof.membershipId) { prof.membershipId = acc.membershipId; changed = true; }
          if (accName && (!prof.fullName || prof.fullName === '-')) { prof.fullName = accName; changed = true; }
          if (acc.mobile && !prof.mobile) { prof.mobile = acc.mobile; changed = true; }
          if (acc.area && !prof.area) { prof.area = acc.area; changed = true; }
        }
      });

      return changed;
    }


    function deleteApprovedMemberLinkedById(accId) {
      if (!isAdminOrKhajindarRole()) {
        if (typeof showToast === 'function') showToast('फक्त Admin / Khajanchi हे नाव Delete करू शकतात.');
        return;
      }
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      archiveAndRemoveMemberLinked(acc, 'Deleted from Approved Members list');
      if (typeof saveState === 'function') saveState();
      if (typeof renderPage === 'function') renderPage();
      if (typeof showToast === 'function') showToast('🗑️ Member व कुटुंब माहिती (Directory) मधून Delete झाली. Archive मधून Restore करता येईल.');
    }

    function renderApprovedMembersLinkedTable() {
      if (!isAdminOrKhajindarRole()) return '';
      const approved = (Array.isArray(state.memberAccounts) ? state.memberAccounts : [])
        .filter(m => String(m?.status || '').toLowerCase() === 'approved');
      if (!approved.length) return '';

      const rows = approved.map(m => `
        <tr class="border-b border-stone-200">
          <td class="px-3 py-2 font-mono text-xs">${esc(m.membershipId || '-')}</td>
          <td class="px-3 py-2 font-semibold text-navy">${esc(m.fullName || m.name || m.memberName || '-')}</td>
          <td class="px-3 py-2 text-xs">${esc(m.mobile || '-')}</td>
          <td class="px-3 py-2 text-xs">${esc(m.area || '-')}</td>
          <td class="px-3 py-2 text-right">
            <button type="button" onclick="deleteApprovedMemberLinkedById('${esc(m.id)}')"
              class="px-2.5 py-1 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg">
              🗑️ Delete (Linked)
            </button>
          </td>
        </tr>
      `).join('');

      return `
        <section class="rounded-xl border border-navy/20 bg-white p-3.5 mt-2 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs sm:text-sm font-bold text-navy">
              👥 मंजूर सदस्य यादी (Approved Members — Linked Delete: ${approved.length})
            </div>
            <div class="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full font-semibold">
              Archived: ${(Array.isArray(state.deletedMemberArchive) ? state.deletedMemberArchive.length : 0)}
            </div>
          </div>
          <div class="overflow-x-auto mt-2.5 rounded-lg border border-stone-200">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-stone-100 text-gray-700">
                  <th class="px-2 py-2">ID</th>
                  <th class="px-2 py-2">नाव</th>
                  <th class="px-2 py-2">मोबाईल</th>
                  <th class="px-2 py-2">विभाग</th>
                  <th class="px-2 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>
      `;
    }


    function openManualRecoverMemberModal() {
      if (!isAdminOrKhajindarRole()) {
        if (typeof showToast === 'function') showToast('फक्त Admin / Khajanchi हे करू शकतात.');
        return;
      }
      openEditModal('Delete झालेले Member पुन्हा Add / Recover करा', `
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold text-gray-700 mb-1">पूर्ण नाव (Full Name) *</label>
            <input id="rec-fullname" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="उदा. श्री. प्रणय हिंडलेकर" />
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-semibold text-gray-700 mb-1">मोबाईल (१० अंक)</label>
              <input id="rec-mobile" type="tel" class="w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="9825000000" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">विभाग / Area</label>
              <input id="rec-area" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="उदा. पालडी" />
            </div>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">Membership ID (पर्यायी)</label>
            <input id="rec-mid" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono" placeholder="SMM-MEM-XXXX" />
          </div>
        </div>
      `, () => {
        const fullName = String(document.getElementById('rec-fullname')?.value || '').trim();
        if (!fullName) {
          if (typeof showToast === 'function') showToast('कृपया पूर्ण नाव टाका.');
          return;
        }
        const mobile = normMobile10(document.getElementById('rec-mobile')?.value || '');
        const area = String(document.getElementById('rec-area')?.value || '').trim();
        const mid = String(document.getElementById('rec-mid')?.value || '').trim() || ('SMM-MEM-' + String(Date.now()).slice(-4));
        if (!Array.isArray(state.memberAccounts)) state.memberAccounts = [];
        if (!Array.isArray(state.memberProfiles)) state.memberProfiles = [];
        const newId = 'MA-' + Date.now();
        state.memberAccounts.unshift({
          id: newId,
          membershipId: mid,
          fullName,
          mobile,
          area,
          status: 'approved',
          restoredAt: new Date().toISOString(),
          restoredBy: userSession?.name || userSession?.role || 'Admin'
        });
        if (!state.memberProfiles.some(p => (mobile && normMobile10(p.mobile) === mobile) || (p.fullName || p.name) === fullName)) {
          state.memberProfiles.unshift({
            id: 'MP-' + Date.now(),
            membershipId: mid,
            fullName,
            name: fullName,
            mobile,
            area
          });
        }
        closeEditModal();
        if (typeof saveState === 'function') saveState();
        if (typeof renderPage === 'function') renderPage();
        if (typeof showToast === 'function') showToast('✅ Member पुन्हा Add झाला.');
      });
    }

    function restoreAllDeletedMembersFromArchive() {
      if (!isAdminOrKhajindarRole()) {
        if (typeof showToast === 'function') showToast('फक्त Admin / Khajanchi हे करू शकतात.');
        return;
      }
      const archive = Array.isArray(state.deletedMemberArchive) ? [...state.deletedMemberArchive] : [];
      if (!archive.length) return;
      archive.forEach(item => {
        const key = item.archiveId || item.id;
        if (key) restoreDeletedMemberFromArchive(key);
      });
      if (typeof showToast === 'function') showToast(`✅ ${archive.length} Deleted Members पुन्हा Add / Recover झाले.`);
    }

    function removeDeletedMemberArchiveEntry(archiveId) {
      if (!isAdminOrKhajindarRole()) return;
      state.deletedMemberArchive = (state.deletedMemberArchive || []).filter(x => x.archiveId !== archiveId && x.id !== archiveId);
      if (typeof saveState === 'function') saveState();
      if (typeof renderPage === 'function') renderPage();
      if (typeof showToast === 'function') showToast('Archive मधून नोंद काढून टाकली.');
    }

    function filterDeletedArchiveRows(inputEl) {
      const q = String(inputEl?.value || '').trim().toLowerCase();
      document.querySelectorAll('#deleted-archive-tbody tr[data-search]').forEach(tr => {
        const hay = tr.getAttribute('data-search') || '';
        tr.style.display = (!q || hay.includes(q)) ? '' : 'none';
      });
    }

    function renderDeletedMembersArchivePanel() {
      if (!isAdminOrKhajindarRole()) return '';
      const archive = Array.isArray(state.deletedMemberArchive) ? state.deletedMemberArchive : [];
      if (!archive.length) {
        return `
          <section class="rounded-xl border border-amber-300 bg-amber-50/70 p-3.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <span>🗄️ <strong>Deleted Members Archive (Recover / Re-Add):</strong> सध्या कोणतेही Delete झालेले Member नाहीत.</span>
            <button type="button" onclick="openManualRecoverMemberModal()"
              class="px-3 py-1.5 text-xs font-bold text-white bg-navy hover:bg-navy-light rounded-lg">
              + नाव / ID टाकून Add करा
            </button>
          </section>
        `;
      }

      const rows = archive.map(item => {
        const searchHay = `${item.membershipId || ''} ${item.fullName || ''} ${item.mobile || ''} ${item.area || ''}`.toLowerCase();
        const key = esc(item.archiveId || item.id || '');
        return `
          <tr data-search="${esc(searchHay)}" class="border-b border-stone-200">
            <td class="px-3 py-2 font-mono text-xs">${esc(item.membershipId || '-')}</td>
            <td class="px-3 py-2 font-semibold text-navy">${esc(item.fullName || '-')}</td>
            <td class="px-3 py-2 text-xs">${esc(item.mobile || '-')}</td>
            <td class="px-3 py-2 text-xs">${esc(item.area || '-')}</td>
            <td class="px-3 py-2 text-[11px] text-gray-500">${esc(item.deletedBy || 'Admin')}</td>
            <td class="px-3 py-2 text-right whitespace-nowrap space-x-1.5">
              <button type="button" onclick="restoreDeletedMemberFromArchive('${key}')"
                class="px-3 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg">
                ↩ Recover / Add
              </button>
              <button type="button" onclick="removeDeletedMemberArchiveEntry('${key}')"
                class="px-2 py-1 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg">
                ✕
              </button>
            </td>
          </tr>
        `;
      }).join('');

      return `
        <section class="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-bold text-navy">🗄️ Deleted Members Archive (Recover / Re-Add: ${archive.length})</h4>
              <p class="text-[11px] text-gray-600">इथून Admin / Khajanchi Delete झालेले Member पुन्हा Member Account व Directory मध्ये Add करू शकतात.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input type="text" placeholder="नाव / ID / मोबाईल शोधा..." oninput="filterDeletedArchiveRows(this)"
                class="px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg" />
              <button type="button" onclick="restoreAllDeletedMembersFromArchive()"
                class="px-3 py-1.5 text-xs font-bold text-white bg-navy hover:bg-navy-light rounded-lg">
                ↩ सर्व Recover करा
              </button>
            </div>
          </div>
          <div class="overflow-x-auto rounded-lg border border-stone-200 bg-white">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-stone-100 text-gray-700">
                  <th class="px-3 py-2">ID</th>
                  <th class="px-3 py-2">नाव</th>
                  <th class="px-3 py-2">मोबाईल</th>
                  <th class="px-3 py-2">विभाग</th>
                  <th class="px-3 py-2">Deleted By</th>
                  <th class="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody id="deleted-archive-tbody">${rows}</tbody>
            </table>
          </div>
        </section>
      `;
    }

    function renderApprovedMembersLinkedTable() {
      if (!isAdminOrKhajindarRole()) return '';
      const approved = (Array.isArray(state.memberAccounts) ? state.memberAccounts : [])
        .filter(m => String(m?.status || '').toLowerCase() === 'approved');
      if (!approved.length) return '';

      const rows = approved.map(m => `
        <tr class="border-b border-stone-200">
          <td class="px-3 py-2 font-mono text-xs">${esc(m.membershipId || '-')}</td>
          <td class="px-3 py-2 font-semibold text-navy">${esc(m.fullName || m.name || m.memberName || '-')}</td>
          <td class="px-3 py-2 text-xs">${esc(m.mobile || '-')}</td>
          <td class="px-3 py-2 text-xs">${esc(m.area || '-')}</td>
          <td class="px-3 py-2 text-right">
            <button type="button" onclick="deleteApprovedMemberLinkedById('${esc(m.id)}')"
              class="px-2.5 py-1 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg">
              🗑️ Delete (Linked)
            </button>
          </td>
        </tr>
      `).join('');

      return `
        <details class="rounded-xl border border-navy/20 bg-white p-3.5 mt-2">
          <summary class="cursor-pointer text-xs sm:text-sm font-bold text-navy">
            👥 मंजूर सदस्य यादी (Approved Members — Linked Delete: ${approved.length})
          </summary>
          <div class="overflow-x-auto mt-2.5 rounded-lg border border-stone-200">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-stone-100 text-gray-700">
                  <th class="px-2 py-2">ID</th>
                  <th class="px-2 py-2">नाव</th>
                  <th class="px-2 py-2">मोबाईल</th>
                  <th class="px-2 py-2">विभाग</th>
                  <th class="px-2 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </details>
      `;
    }

    function renderDeletedMembersArchivePanel() {
      if (!isAdminOrKhajindarRole()) return '';
      const archive = Array.isArray(state.deletedMemberArchive) ? state.deletedMemberArchive : [];
      if (!archive.length) return '';

      const rows = archive.map(item => `
        <tr class="border-b border-stone-200">
          <td class="px-3 py-2 font-mono text-xs">${esc(item.membershipId || '-')}</td>
          <td class="px-3 py-2 font-semibold text-navy">${esc(item.fullName || '-')}</td>
          <td class="px-3 py-2 text-xs">${esc(item.mobile || '-')}</td>
          <td class="px-3 py-2 text-xs">${esc(item.area || '-')}</td>
          <td class="px-3 py-2 text-[11px] text-gray-500">${esc(item.deletedBy || 'Admin')}</td>
          <td class="px-3 py-2 text-right">
            <button type="button" onclick="restoreDeletedMemberFromArchive('${esc(item.archiveId)}')"
              class="px-3 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg">
              ↩ पुन्हा Add करा (Restore)
            </button>
          </td>
        </tr>
      `).join('');

      return `
        <section class="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-2.5 mt-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-xs sm:text-sm font-bold text-amber-950">🗂️ Delete झालेले Members (Admin Restore / Re-Add Archive)</h4>
              <p class="text-[11px] text-amber-900/80">चुकून delete झालेले नाव व कुटुंब तपशील इथून पुन्हा Approved List व निर्देशिकेत Add करता येतील.</p>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white border border-amber-300 text-amber-950">${archive.length}</span>
          </div>
          <div class="overflow-x-auto bg-white rounded-lg border border-amber-200">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-amber-100/70 text-amber-950">
                  <th class="px-3 py-2">ID</th>
                  <th class="px-3 py-2">नाव</th>
                  <th class="px-3 py-2">मोबाईल</th>
                  <th class="px-3 py-2">विभाग</th>
                  <th class="px-3 py-2">Deleted By</th>
                  <th class="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>
      `;
    }

    function renderMemberDirectoryResults() {
      if (typeof syncMemberAccountsToDirectory === 'function') syncMemberAccountsToDirectory();
      const all = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const q = String(memberDirectoryQuery || '').trim().toLowerCase();
      const myMob = isMemberRole() ? normMobile10(userSession.mobile) : '';
      const showVarganiCol = canViewDirectoryVarganiStatus();

      const filtered = all.filter(p => {
        const fam = Array.isArray(p.familyMembers) ? p.familyMembers : [];
        const searchable = [
          p.fullName, p.mobile, p.taluka, p.gav, p.area, p.address, p.education, p.occupation, p.gender, p.maritalStatus,
          ...fam.flatMap(f => [f.name, f.mobile, f.relation, f.gender, f.maritalStatus, f.education, f.occupation, f.area, f.taluka, f.gav, f.address])
        ].join(' ').toLowerCase();
        const areaMatch = memberDirectoryArea === 'ALL'
          || String(p.area || '').trim() === memberDirectoryArea
          || fam.some(f => String(f.area || '').trim() === memberDirectoryArea);
        if (!((!q || searchable.includes(q)) && areaMatch)) return false;
        if (showVarganiCol && memberDirectoryVarganiFilter !== 'ALL') {
          const vInfo = getDirectoryMemberVarganiInfo(p);
          if (memberDirectoryVarganiFilter === 'Paid' && !vInfo.isPaid) return false;
          if (memberDirectoryVarganiFilter === 'Pending' && vInfo.isPaid) return false;
        }
        return true;
      }).sort((a, b) => {
        if (myMob) {
          const aOwn = isOwnMemberProfile(a) ? 0 : 1;
          const bOwn = isOwnMemberProfile(b) ? 0 : 1;
          if (aOwn !== bOwn) return aOwn - bOwn;
        }
        return String(a.fullName || '').localeCompare(String(b.fullName || ''), 'mr');
      });

      if (!filtered.length) {
        return `<div class="p-5 text-center text-sm text-gray-500 bg-white rounded-xl border border-stone-200">${all.length ? 'या शोधासाठी कोणतेही सदस्य सापडले नाहीत.' : 'अद्याप कोणत्याही सदस्याची नोंदणी झालेली नाही.'}</div>`;
      }

      const totalPersons = filtered.reduce((sum, p) => {
        const famLen = Array.isArray(p.familyMembers) ? p.familyMembers.length : 0;
        return sum + 1 + famLen;
      }, 0);

      const totalPages = Math.max(1, Math.ceil(filtered.length / MEMBER_DIRECTORY_PAGE_SIZE));
      if (memberDirectoryPage > totalPages) memberDirectoryPage = totalPages;
      if (memberDirectoryPage < 1) memberDirectoryPage = 1;
      const startIdx = (memberDirectoryPage - 1) * MEMBER_DIRECTORY_PAGE_SIZE;
      const endIdx = Math.min(startIdx + MEMBER_DIRECTORY_PAGE_SIZE, filtered.length);
      const pageItems = filtered.slice(startIdx, endIdx);

      const rowsHtml = pageItems.map((p, localIdx) => {
        const famIdx = startIdx + localIdx;
        const isOwn = isMemberRole() && isOwnMemberProfile(p);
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


        const varganiInfo = showVarganiCol ? getDirectoryMemberVarganiInfo(p) : null;
        const rowBg = isOwn ? 'bg-amber-50/90' : (famIdx % 2 === 1 ? 'bg-stone-50/50' : 'bg-white');

        return people.map((person, pIdx) => {
          const isLastInFamily = pIdx === people.length - 1;
          const borderCls = isLastInFamily ? 'border-b-2 border-stone-300' : 'border-b border-stone-100';
          const mergedBorder = (span) => (pIdx + span === people.length)
            ? 'border-b-2 border-stone-300'
            : 'border-b border-stone-100';

          const areaCell = areaSpans[pIdx] > 0
            ? `<td rowspan="${areaSpans[pIdx]}" class="py-2 px-3 whitespace-nowrap font-semibold text-navy align-middle border-l border-stone-100 ${mergedBorder(areaSpans[pIdx])}">${esc(person.area)}</td>`
            : '';
          const addressCell = addressSpans[pIdx] > 0
            ? `<td rowspan="${addressSpans[pIdx]}" class="py-2 px-3 min-w-[180px] text-gray-700 align-middle border-l border-stone-100 ${mergedBorder(addressSpans[pIdx])}">${esc(person.address)}</td>`
            : '';
          const talukaCell = talukaSpans[pIdx] > 0
            ? `<td rowspan="${talukaSpans[pIdx]}" class="py-2 px-3 whitespace-nowrap text-gray-700 align-middle border-l border-stone-100 ${mergedBorder(talukaSpans[pIdx])}">${esc(person.taluka)}</td>`
            : '';
          const gavCell = gavSpans[pIdx] > 0
            ? `<td rowspan="${gavSpans[pIdx]}" class="py-2 px-3 whitespace-nowrap text-gray-700 align-middle border-l border-stone-100 ${mergedBorder(gavSpans[pIdx])}">${esc(person.gav)}</td>`
            : '';

          const actionCell = isMemberRole()
            ? (pIdx === 0
                ? `<td rowspan="${people.length}" class="py-2 px-3 text-center whitespace-nowrap border-l border-b-2 border-stone-300 align-middle">
                    ${isOwn
                      ? `<button type="button" onclick="startEditRegisteredMember('${p.id}')" class="px-2.5 py-1 text-[11px] font-bold text-white bg-bhagwa rounded hover:bg-bhagwa-dark shadow-xs">✏️ Edit</button>`
                      : `<span class="text-[11px] text-gray-400">फक्त पहा</span>`
                    }
                  </td>`
                : '')
            : (showVarganiCol
                ? (pIdx === 0
                    ? `<td rowspan="${people.length}" class="py-2 px-3 text-center whitespace-nowrap border-l border-b-2 border-stone-300 align-middle">
                        <div class="flex items-center justify-center gap-1.5">
                          <button type="button" onclick="openDirectoryEditMember('${esc(p.id)}')" title="सदस्याची माहिती एडिट करा (Edit)"
                            class="px-2.5 py-1 text-[11px] font-bold text-white bg-navy rounded hover:bg-navy-light shadow-xs">
                            ✏️ Edit
                          </button>
                          <button type="button" onclick="deleteDirectoryMemberProfile('${esc(p.id)}')" title="सदस्य निर्देशिकेतून काढा (Delete)"
                            class="px-2.5 py-1 text-[11px] font-bold text-white bg-red-600 rounded hover:bg-red-700 shadow-xs">
                            🗑️ Delete
                          </button>
                        </div>
                      </td>`
                    : '')
                : '');

          return `<tr class="${rowBg} ${borderCls} text-xs align-middle">
            ${pIdx === 0 ? `<td rowspan="${people.length}" class="py-2.5 px-3 text-center font-bold text-navy border-r border-b-2 border-stone-300 align-middle ${isOwn ? 'bg-amber-100/80' : 'bg-stone-50/80'}">${famIdx + 1}${isOwn ? '<div class="text-[10px] font-bold text-bhagwa-dark">तुमचे कुटुंब</div>' : ''}</td>` : ''}
            <td class="py-2 px-3 whitespace-nowrap ${person.isPrimary ? 'font-bold text-navy' : 'font-medium text-gray-800'}">${esc(person.name)}</td>
            ${showVarganiCol && pIdx === 0 ? `<td rowspan="${people.length}" class="py-2 px-3 text-center whitespace-nowrap border-l border-r border-b-2 border-stone-300 align-middle">
              ${varganiInfo && varganiInfo.isPaid
                ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">✔ Paid</span>
                   ${varganiInfo.record && varganiInfo.record.receiptNo ? `<div class="text-[10px] font-mono text-gray-500 mt-0.5">${esc(varganiInfo.record.receiptNo)}</div>` : ''}`
                : `<div class="flex flex-col items-center gap-1">
                     <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">⏳ Pending</span>
                     <button type="button" onclick="sendDirectoryVarganiReminder('${esc(p.id)}')" title="WhatsApp वर वर्गणी रिमाइंडर पाठवा"
                       class="px-2 py-0.5 text-[10px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md shadow-xs transition">
                       💬 Reminder
                     </button>
                   </div>`
              }
            </td>` : ''}
            <td class="py-2 px-3 whitespace-nowrap text-gray-700">${esc(person.relation)}</td>
            <td class="py-2 px-3 whitespace-nowrap text-gray-700">${esc(person.gender)}</td>
            <td class="py-2 px-3 whitespace-nowrap text-gray-700">${esc(person.maritalStatus)}</td>
            <td class="py-2 px-3 whitespace-nowrap text-center text-gray-700">${esc(person.age)}</td>
            <td class="py-2 px-3 whitespace-nowrap text-gray-700">${esc(person.education)}</td>
            <td class="py-2 px-3 whitespace-nowrap font-medium text-gray-800">${esc(person.mobile)}</td>
            ${areaCell}
            ${addressCell}
            ${talukaCell}
            ${gavCell}
            <td class="py-2 px-3 whitespace-nowrap text-gray-700 border-l border-stone-100">${esc(person.occupation)}</td>
            ${actionCell}
          </tr>`;
        }).join('');
      }).join('');

      const buildPageButtons = () => {
        if (totalPages <= 1) return '';
        const pages = [];
        for (let p = 1; p <= totalPages; p++) {
          if (p === 1 || p === totalPages || (p >= memberDirectoryPage - 1 && p <= memberDirectoryPage + 1)) {
            pages.push(p);
          } else if (pages[pages.length - 1] !== '...') {
            pages.push('...');
          }
        }
        return pages.map(p => {
          if (p === '...') return `<span class="px-1.5 text-xs text-gray-400">...</span>`;
          const isCur = p === memberDirectoryPage;
          return `<button type="button" onclick="setMemberDirectoryPage(${p})" class="min-w-[32px] h-8 px-2 text-xs font-bold rounded-lg border transition ${isCur ? 'bg-navy text-white border-navy shadow-xs' : 'bg-white text-gray-700 border-stone-300 hover:bg-navy-subtle hover:text-navy'}">${p}</button>`;
        }).join('');
      };

      const paginationHtml = totalPages > 1 ? `
        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[#FAF7F3] border border-[#EAE4DC] rounded-xl text-xs">
          <div class="text-gray-600 font-medium">
            दाखवत आहे: <strong class="text-navy">${startIdx + 1} ते ${endIdx}</strong> / एकूण <strong>${filtered.length}</strong> नावे (पान <strong>${memberDirectoryPage} / ${totalPages}</strong>)
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="setMemberDirectoryPage(${memberDirectoryPage - 1})" ${memberDirectoryPage <= 1 ? 'disabled' : ''}
              class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-300 bg-white text-gray-700 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition">
              ← मागील
            </button>
            ${buildPageButtons()}
            <button type="button" onclick="setMemberDirectoryPage(${memberDirectoryPage + 1})" ${memberDirectoryPage >= totalPages ? 'disabled' : ''}
              class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-navy bg-navy text-white hover:bg-navy-light disabled:opacity-40 disabled:cursor-not-allowed transition">
              पुढील →
            </button>
          </div>
        </div>
      ` : '';

      const varganiSummaryCounts = showVarganiCol
        ? (() => {
            let paidC = 0, pendC = 0;
            filtered.forEach(p => { if (getDirectoryMemberVarganiInfo(p).isPaid) paidC++; else pendC++; });
            return ` • <span class="text-emerald-700 font-bold">✔ Paid: ${paidC}</span> • <span class="text-amber-800 font-bold">⏳ Pending: ${pendC}</span>`;
          })()
        : '';

      return `
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 mb-2">
          <span>एकूण समाजातील नोंदणीकृत कुटुंबे: <strong>${all.length}</strong> ${filtered.length > MEMBER_DIRECTORY_PAGE_SIZE ? `• दाखवत आहे: <strong class="text-navy">${startIdx + 1}–${endIdx}</strong>` : ''}${varganiSummaryCounts}</span>
          <strong class="text-navy">${filtered.length} कुटुंबे • एकूण ${totalPersons} व्यक्ती</strong>
        </div>
        <div class="table-scroll-hint text-[11px] text-gray-400 text-right mb-1">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
        <div class="overflow-x-auto bg-white border border-stone-200 rounded-xl">
          <table class="w-full text-left border-collapse">
            <thead class="bg-stone-100 border-b border-stone-300 text-xs font-bold text-gray-700">
              <tr>
                <th class="py-2.5 px-3 text-center border-r border-stone-200 whitespace-nowrap">Sr. No.</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Name</th>
                ${showVarganiCol ? '<th class="py-2.5 px-3 text-center whitespace-nowrap border-l border-r border-stone-200">वर्गणी स्थिती</th>' : ''}
                <th class="py-2.5 px-3 whitespace-nowrap">Relation</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Gender</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Marital Status</th>
                <th class="py-2.5 px-3 text-center whitespace-nowrap">Age</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Education</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Contact No.</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Area</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Address</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Taluka</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Gav</th>
                <th class="py-2.5 px-3 whitespace-nowrap">Occupation</th>
                ${(isMemberRole() || showVarganiCol) ? '<th class="py-2.5 px-3 text-center whitespace-nowrap border-l border-stone-200">Action</th>' : ''}
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        ${paginationHtml}
      `;
    }

    function renderMemberDirectory() {
      const all = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const areas = [...new Set(all.map(p => String(p.area || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'mr'));
      return `<section class="rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-bold text-navy">👥 नोंदणीकृत सदस्य निर्देशिका (Member Directory)</h3>
            <p class="text-xs text-gray-600 mt-1">सर्व सदस्यांची व कुटुंबाची संपूर्ण माहिती टेबल फॉरमॅटमध्ये पहा व परिसरानुसार (Area) फिल्टर करा.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${canViewDirectoryVarganiStatus() ? `
            <button type="button" onclick="toggleDirectoryAddMemberForm()"
              class="px-3.5 py-1.5 text-xs font-bold rounded-full shadow-xs transition ${
                typeof newMemberFormOpen !== 'undefined' && newMemberFormOpen
                  ? 'bg-stone-200 text-gray-800 border border-stone-300'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }">
              ${typeof newMemberFormOpen !== 'undefined' && newMemberFormOpen ? '✕ फॉर्म बंद करा' : '➕ नवीन सदस्य जोडा (Add Member)'}
            </button>
            ` : ''}
            <button type="button" onclick="openPrintOptionsModal('memberDirectory')" class="px-3 py-1 text-xs font-semibold text-navy bg-white border border-navy/30 rounded-full hover:bg-navy hover:text-white transition">🖨️ निर्देशिका प्रिंट</button>
            <span class="px-3 py-1 rounded-full bg-navy text-white text-xs font-bold">${all.length} सदस्य</span>
          </div>
        </div>
        ${canViewDirectoryVarganiStatus() && typeof newMemberFormOpen !== 'undefined' && newMemberFormOpen && typeof renderNewMemberRegistrationForm === 'function' ? renderNewMemberRegistrationForm() : ''}
        ${renderDirectoryEditFormCard()}
        <div class="grid grid-cols-1 ${canViewDirectoryVarganiStatus() ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} gap-2.5">
          <input type="search" value="${esc(memberDirectoryQuery)}" oninput="setMemberDirectoryQuery(this.value)" placeholder="नाव, मोबाईल, गाव किंवा कुटुंब सदस्य शोधा..." class="sm:col-span-2 w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white" />
          <select onchange="setMemberDirectoryFilter('area', this.value)" class="w-full px-3 py-2 text-xs font-semibold border border-stone-300 rounded-lg bg-white">
            <option value="ALL">सर्व परिसर (All Areas)</option>
            ${areas.map(a => `<option value="${esc(a)}" ${memberDirectoryArea === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}
          </select>
          ${canViewDirectoryVarganiStatus() ? `
          <select onchange="setMemberDirectoryFilter('vargani', this.value)" class="w-full px-3 py-2 text-xs font-semibold border border-stone-300 rounded-lg bg-white">
            <option value="ALL" ${memberDirectoryVarganiFilter === 'ALL' ? 'selected' : ''}>सर्व वर्गणी (All Status)</option>
            <option value="Pending" ${memberDirectoryVarganiFilter === 'Pending' ? 'selected' : ''}>⏳ वर्गणी बाकी (Pending)</option>
            <option value="Paid" ${memberDirectoryVarganiFilter === 'Paid' ? 'selected' : ''}>✔ वर्गणी भरले (Paid)</option>
          </select>
          ` : ''}
        </div>
        <div id="member-directory-results">${renderMemberDirectoryResults()}</div>
      </section>`;
    }

    // ==================== PAGE 1: MEMBER DIRECTORY (सदस्य निर्देशिका) ====================
    function renderPage1MemberDirectory() {
      const all = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const totalFamilyMembers = all.reduce((sum, p) => sum + 1 + (Array.isArray(p.familyMembers) ? p.familyMembers.length : 0), 0);

      return `
        <div class="space-y-6">
          <div class="heritage-hero-bg rounded-xl p-4 sm:p-5 text-white relative overflow-hidden shadow-md border border-gold/40">
            <svg class="absolute bottom-0 right-0 w-72 h-20 opacity-15 pointer-events-none" viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,100 L0,65 L35,65 L35,78 L65,78 L65,50 L110,50 L110,72 L150,72 L150,42 L205,42 L205,70 L255,70 L255,55 L310,55 L310,78 L360,78 L360,100 Z" fill="#FDE68A"/>
            </svg>
            <div class="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div class="flex items-center gap-3.5">
                <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/95 p-0.5 border-2 border-gold-light shadow-md shrink-0">
                  <img src="${OFFICIAL_LOGO_URL}" alt="अधिकृत लोगो" class="w-full h-full object-contain rounded-full" />
                </div>
                <div>
                  <h2 class="text-lg sm:text-xl font-bold text-white">Sindhudurg Mitra Mandal Trust — सदस्य निर्देशिका</h2>
                  <p class="text-[11px] text-amber-200 font-semibold mt-0.5">Trust Reg. No.: GUJ/23664/AHMEDABAD • Society Reg. No.: F/23245/Ahmedabad (Dt. 30/10/2026)</p>
                  <p class="text-xs text-white/90 mt-0.5">नोंदणीकृत कुटुंबे: <strong>${all.length}</strong> • एकूण सदस्य संख्या: <strong>${totalFamilyMembers}</strong> • सर्व सदस्यांची माहिती येथे पहा</p>
                </div>
              </div>
              <div class="flex flex-wrap gap-2 self-start sm:self-auto">
                <button type="button" onclick="exportSingleModuleExcel('memberDirectory')" class="px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 border border-emerald-400 rounded-md hover:bg-emerald-700 shadow-xs transition">
                  📊 Excel डाउनलोड
                </button>
                <button type="button" onclick="openPrintOptionsModal('memberDirectory')" class="px-3.5 py-2 text-xs font-bold text-navy bg-amber-100 border border-gold-light rounded-md hover:bg-white shadow-xs transition">
                  🖨️ प्रिंट / सर्व Excel
                </button>
              </div>
            </div>
          </div>

          ${renderMemberVerificationPanel()}

          ${renderAdminNoticeAndFeedbackPanel()}

          ${renderMemberDirectory()}

          <!-- QUICK JUMP APP-TILE GRID -->
          <section class="space-y-3">
            <h3 class="text-sm font-bold text-navy">इतर विभागांवर थेट जा (Quick Navigation)</h3>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              ${isAdminRole() ? `
              <button type="button" onclick="goToPage(2)" class="ufx-card group flex flex-col items-center justify-center text-center p-4 rounded-2xl border-2 border-stone-200/80 bg-white hover:border-navy/40 hover:shadow-md shadow-xs transition min-h-[145px]">
                <div class="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 20L24 10l16 10H8z" fill="#C4B5FD"/><path d="M12 20v14M20 20v14M28 20v14M36 20v14M8 34h32v4H8z" fill="#E2E8F0"/></svg>
                </div>
                <span class="text-xs sm:text-sm font-bold text-navy">कमिटी रचना</span>
              </button>` : ''}

              <button type="button" onclick="goToPage(3)" class="ufx-card group flex flex-col items-center justify-center text-center p-4 rounded-2xl border-2 border-stone-200/80 bg-white hover:border-navy/40 hover:shadow-md shadow-xs transition min-h-[145px]">
                <div class="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="7" width="22" height="30" rx="2.5" fill="#FFFFFF"/><path d="M15 15h12M15 21h10M15 27h6" stroke="#6B7280"/><path d="M27 31l10-10a2.5 2.5 0 0 1 3.5 3.5L30.5 34.5 25 36l2-5z" fill="#F59E0B"/></svg>
                </div>
                <span class="text-xs sm:text-sm font-bold text-navy">नोंदणी व यादी</span>
              </button>

              ${isKaryakartaRole() ? `
              <button type="button" onclick="goToPage(8)" class="ufx-card group flex flex-col items-center justify-center text-center p-4 rounded-2xl border-2 border-stone-200/80 bg-white hover:border-navy/40 hover:shadow-md shadow-xs transition min-h-[145px]">
                <div class="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="13" width="34" height="22" rx="3" fill="#86EFAC"/><path d="M7 20h34" stroke="#1F2937"/><circle cx="33" cy="29" r="5" fill="#10B981"/><path d="M31 29l1.5 1.5L35.5 27.5" stroke="#FFFFFF" stroke-width="2"/></svg>
                </div>
                <span class="text-xs sm:text-sm font-bold text-navy">पेमेंट कन्फर्मेशन</span>
              </button>` : ''}

              ${isKhajindarOrAdmin() ? `
              <button type="button" onclick="goToPage(4)" class="ufx-card group flex flex-col items-center justify-center text-center p-4 rounded-2xl border-2 border-stone-200/80 bg-white hover:border-navy/40 hover:shadow-md shadow-xs transition min-h-[145px]">
                <div class="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 17l7-7 13 7" fill="#86EFAC"/><rect x="9" y="17" width="28" height="21" rx="3.5" fill="#D97706"/><rect x="29" y="24" width="10" height="7" rx="2" fill="#F59E0B"/></svg>
                </div>
                <span class="text-xs sm:text-sm font-bold text-navy">अंदाजपत्रक व हिशेब</span>
              </button>` : ''}

              ${!isKhajindarRole() ? `
              <button type="button" onclick="goToPage(5)" class="ufx-card group flex flex-col items-center justify-center text-center p-4 rounded-2xl border-2 border-stone-200/80 bg-white hover:border-navy/40 hover:shadow-md shadow-xs transition min-h-[145px]">
                <div class="w-16 h-16 rounded-full bg-cyan-100 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="10" width="11" height="11" rx="2" fill="#FFFFFF"/><rect x="27" y="10" width="11" height="11" rx="2" fill="#FFFFFF"/><rect x="10" y="27" width="11" height="11" rx="2" fill="#FFFFFF"/><path d="M27 27h5v5h-5zM34 27h4v4h-4zM27 34h4v4h-4zM33 34h5v4h-5z" fill="#1E6F72" stroke="none"/></svg>
                </div>
                <span class="text-xs sm:text-sm font-bold text-navy">लाणी QR स्कॅनर</span>
              </button>` : ''}

              <button type="button" onclick="goToPage(6)" class="ufx-card group flex flex-col items-center justify-center text-center p-4 rounded-2xl border-2 border-stone-200/80 bg-white hover:border-navy/40 hover:shadow-md shadow-xs transition min-h-[145px]">
                <div class="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="8" width="28" height="32" rx="3" fill="#FFFFFF"/><path d="M16 28v-6M24 28V16M32 28v-9" stroke="#1E6F72" stroke-width="3"/><path d="M14 33h20" stroke="#94A3B8"/></svg>
                </div>
                <span class="text-xs sm:text-sm font-bold text-navy">${isKaryakartaRole() ? 'सभा व ठराव (MOM)' : 'ट्रस्ट ऑडिट व प्रशासन'}</span>
              </button>
            </div>
          </section>
        </div>
      `;
    }

    // ==================== ORGANISATION TREE (संघटनात्मक वृक्ष) ====================
    function getOrgLeadership() {
      const def = getDefaultState().orgLeadership;
      const cur = (state && state.orgLeadership) || {};
      const out = { ...def };
      Object.keys(def).forEach(k => {
        const v = cur[k];
        if (v !== undefined && v !== null && String(v).trim() !== '') {
          out[k] = v;
        }
      });
      return out;
    }

    function updateOrgLeadership(field, val) {
      if (!state.orgLeadership) state.orgLeadership = getDefaultState().orgLeadership;
      state.orgLeadership[field] = val;
      saveState();
      // Live refresh only the org tree container so input focus is preserved
      const treeBox = document.getElementById('live-org-tree-container');
      if (treeBox) {
        treeBox.innerHTML = buildOrgTreeHTML();
      }
    }

    function buildOrgTreeHTML() {
      const org = getOrgLeadership();

      const execNodes = [
        { role: 'उपाध्यक्ष (Vice President)', name: org.vicePresidentName, mobile: org.vicePresidentMobile },
        { role: 'सेक्रेटरी (Secretary)', name: org.secretaryName, mobile: org.secretaryMobile },
        { role: 'सह सेक्रेटरी (Joint Secretary)', name: org.jointSecretaryName, mobile: org.jointSecretaryMobile },
        { role: 'खजानची / खजिनदार (Treasurer)', name: org.treasurerName, mobile: org.treasurerMobile },
        { role: 'सह खजानची (Joint Treasurer)', name: org.jointTreasurerName, mobile: org.jointTreasurerMobile }
      ];

      const commNodesHtml = '';


      return `
        <div class="rounded-lg border border-gray-200 bg-gray-50/60 p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-2.5 border-b border-gray-200">
            <div>
              <h3 class="text-sm sm:text-base font-bold text-navy">संघटनात्मक रचना वृक्ष (Organisation Tree)</h3>
              <p class="text-[11px] text-gray-500">Sindhudurg Mitra Mandal Trust — २० वे वार्षिक स्नेह संमेलन • रविवार, २४ जानेवारी २०२७ • नरोत्तम झवेरी हॉल, पालडी, अहमदाबाद</p>
            </div>
            <div class="flex items-center gap-3 text-[11px] text-gray-600">
              <span class="inline-flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> पूर्ण</span>
              <span class="inline-flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-amber-400"></span> अपूर्ण</span>
            </div>
          </div>

          <div class="flex flex-col items-center">
            <!-- LEVEL 1: PRESIDENT / SAMAJ TOP NODE -->
            <div class="w-full max-w-xs rounded-lg border-2 border-gold-light heritage-hero-bg text-white p-3.5 text-center shadow-md">
              <div class="text-[10px] uppercase tracking-wider text-blue-100 font-semibold">Sindhudurg Mitra Mandal Trust</div>
              <div class="text-xs font-semibold text-amber-200 mt-0.5">अध्यक्ष (President)</div>
              <div class="text-sm sm:text-base font-bold mt-1">${esc(org.presidentName || 'नाव प्रविष्ट करा')}</div>
              ${org.presidentMobile ? `<div class="text-[11px] text-blue-100 mt-0.5">${esc(org.presidentMobile)}</div>` : ''}
            </div>

            <!-- Vertical Connector L1 -> L2 -->
            <div class="w-0.5 h-5 sm:h-6 bg-navy/40"></div>

            <!-- LEVEL 2: EXECUTIVE TEAM (VP, SECRETARY, JOINT SEC, TREASURER, JOINT TREASURER) -->
            <div class="w-full max-w-5xl relative">
              <!-- Horizontal Connector Bar (Desktop/Tablet) -->
              <div class="hidden sm:block absolute top-0 left-[10%] right-[10%] h-0.5 bg-navy/35"></div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                ${execNodes.map(n => `
                  <div class="flex flex-col items-center">
                    <div class="hidden sm:block w-0.5 h-4 bg-navy/35"></div>
                    <div class="w-full rounded-md border border-navy/30 bg-white p-3 text-center shadow-xs">
                      <div class="text-[11px] font-bold text-navy">${n.role}</div>
                      <div class="text-sm font-bold text-gray-900 mt-0.5">${esc(n.name || '—')}</div>
                      ${n.mobile ? `<div class="text-[11px] text-gray-500 mt-0.5">${esc(n.mobile)}</div>` : ''}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>


          </div>
        </div>
      `;
    }

    // ==================== PAGE 2: COMMITTEES ====================
        let coreLeadershipEditOpen = false;
    function toggleCoreLeadershipEdit() {
      coreLeadershipEditOpen = !coreLeadershipEditOpen;
      renderAll();
    }

    function renderPage2Committees() {
      const org = getOrgLeadership();
      const execSummary = [
        org.vicePresidentName,
        org.secretaryName,
        org.jointSecretaryName,
        org.treasurerName,
        org.jointTreasurerName
      ].filter(Boolean).join(' • ');

      return `
        <div class="space-y-6">
          <div class="mod-page-header">
            <div class="flex items-center gap-3">
              <span class="mod-icon-badge">🏛️</span>
              <div>
                <h2 class="text-lg sm:text-xl font-bold text-navy">२. कमिटी रचना व संघटनात्मक वृक्ष</h2>
                <p class="text-xs text-gray-500 mt-0.5">मुख्य कार्यकारिणी तपशील पाहण्यासाठी किंवा एडिट करण्यासाठी <strong>Edit</strong> बटणावर क्लिक करा.</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="openPrintOptionsModal('committees')" class="px-3.5 py-2 text-xs font-semibold text-navy bg-white border border-navy/30 rounded-full hover:bg-navy hover:text-white transition">🖨️ कमिटी प्रिंट</button>
              <button type="button" onclick="toggleCoreLeadershipEdit()"
              class="px-4 py-2 text-xs font-semibold rounded-full border transition ${
                coreLeadershipEditOpen
                  ? 'bg-white text-gray-700 border-stone-300 hover:bg-stone-100'
                  : 'bg-navy text-white border-navy hover:bg-navy-light shadow-xs'
              }">
              ${coreLeadershipEditOpen ? '✕ बंद करा (Done)' : '✏️ Edit मुख्य कार्यकारिणी'}
            </button>
            </div>
          </div>

          <!-- LIVE VISUAL ORGANISATION TREE -->
          <div id="live-org-tree-container">
            ${buildOrgTreeHTML()}
          </div>

          <!-- CORE LEADERSHIP (HIDDEN BY DEFAULT UNTIL EDIT BUTTON CLICKED) -->
          ${coreLeadershipEditOpen ? `
          <div class="rounded border border-gray-200 p-4 sm:p-5 bg-gray-50 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-navy">मुख्य कार्यकारिणी तपशील (Core Leadership — Edit)</h3>
              <span class="text-[11px] text-gray-500">${esc(execSummary)}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div class="p-2.5 rounded bg-white border border-gray-200 space-y-1.5">
                <div class="font-bold text-navy">अध्यक्ष (President)</div>
                <input type="text" placeholder="अध्यक्षांचे नाव" value="${esc(org.presidentName)}"
                  oninput="updateOrgLeadership('presidentName', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
                <input type="tel" placeholder="मोबाईल क्र." value="${esc(org.presidentMobile)}"
                  oninput="updateOrgLeadership('presidentMobile', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
              </div>

              <div class="p-2.5 rounded bg-white border border-gray-200 space-y-1.5">
                <div class="font-bold text-navy">उपाध्यक्ष (Vice President)</div>
                <input type="text" placeholder="उपाध्यक्षांचे नाव" value="${esc(org.vicePresidentName)}"
                  oninput="updateOrgLeadership('vicePresidentName', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
                <input type="tel" placeholder="मोबाईल क्र." value="${esc(org.vicePresidentMobile)}"
                  oninput="updateOrgLeadership('vicePresidentMobile', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
              </div>

              <div class="p-2.5 rounded bg-white border border-gray-200 space-y-1.5">
                <div class="font-bold text-navy">सेक्रेटरी (Secretary)</div>
                <input type="text" placeholder="सेक्रेटरींचे नाव" value="${esc(org.secretaryName)}"
                  oninput="updateOrgLeadership('secretaryName', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
                <input type="tel" placeholder="मोबाईल क्र." value="${esc(org.secretaryMobile)}"
                  oninput="updateOrgLeadership('secretaryMobile', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
              </div>

              <div class="p-2.5 rounded bg-white border border-gray-200 space-y-1.5">
                <div class="font-bold text-navy">सह सेक्रेटरी (Joint Secretary)</div>
                <input type="text" placeholder="सह सेक्रेटरींचे नाव" value="${esc(org.jointSecretaryName || '')}"
                  oninput="updateOrgLeadership('jointSecretaryName', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
                <input type="tel" placeholder="मोबाईल क्र." value="${esc(org.jointSecretaryMobile || '')}"
                  oninput="updateOrgLeadership('jointSecretaryMobile', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
              </div>

              <div class="p-2.5 rounded bg-white border border-gray-200 space-y-1.5">
                <div class="font-bold text-navy">खजानची / खजिनदार (Treasurer)</div>
                <input type="text" placeholder="खजिनदारांचे नाव" value="${esc(org.treasurerName)}"
                  oninput="updateOrgLeadership('treasurerName', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
                <input type="tel" placeholder="मोबाईल क्र." value="${esc(org.treasurerMobile)}"
                  oninput="updateOrgLeadership('treasurerMobile', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
              </div>

              <div class="p-2.5 rounded bg-white border border-gray-200 space-y-1.5">
                <div class="font-bold text-navy">सह खजानची (Joint Treasurer)</div>
                <input type="text" placeholder="सह खजिनदारांचे नाव" value="${esc(org.jointTreasurerName || '')}"
                  oninput="updateOrgLeadership('jointTreasurerName', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
                <input type="tel" placeholder="मोबाईल क्र." value="${esc(org.jointTreasurerMobile || '')}"
                  oninput="updateOrgLeadership('jointTreasurerMobile', this.value)"
                  class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-navy" />
              </div>
            </div>
          </div>
          ` : ''}

          <!-- ADMIN KARYAKARTA APPROVAL & DIRECTORY -->
          ${isAdminRole() ? (() => {
            const kList = Array.isArray(state.karyakartas) ? state.karyakartas : [];
            const pendingList = kList.filter(k => k.status !== 'approved');
            const approvedList = kList.filter(k => k.status === 'approved');

            const pendingHtml = pendingList.length === 0 ? '' : `
              <div class="p-3 rounded-lg bg-amber-50 border border-amber-300 space-y-2">
                <div class="text-xs font-bold text-amber-900">⏳ प्रलंबित कार्यकर्ता Sign Up अर्ज (Pending Approval — ${pendingList.length})</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${pendingList.map(k => `
                    <div class="flex items-center justify-between gap-2 p-2.5 rounded bg-white border border-amber-200 text-xs">
                      <div class="min-w-0">
                        <div class="font-bold text-navy truncate">${esc(k.name)}</div>
                        <div class="text-[11px] text-gray-600">📱 ${esc(k.mobile || '-')}</div>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="openEditKaryakartaModal('${esc(k.id)}')"
                          class="px-2 py-1 text-[11px] font-semibold text-navy bg-navy-subtle border border-navy/25 rounded hover:bg-navy hover:text-white">
                          ✏️
                        </button>
                        <button type="button" onclick="approveKaryakartaAccount('${esc(k.id)}')"
                          class="px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 rounded hover:bg-emerald-700">
                          ✔ Approve
                        </button>
                        <button type="button" onclick="rejectOrDeleteKaryakartaAccount('${k.id}')"
                          class="px-2 py-1 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded hover:bg-red-100">
                          ✕
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            `;

            const rowsHtml = !regListExpanded.karyakartas
              ? ''
              : (approvedList.length === 0
                  ? `<p class="text-xs text-gray-500">अद्याप कोणतेही मंजूर कार्यकर्ता खाते नाही.</p>`
                  : `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      ${approvedList.map((k, idx) => `
                        <div class="flex items-center justify-between gap-2 p-2.5 rounded bg-white border border-gray-200 text-xs">
                          <div class="min-w-0">
                            <div class="font-bold text-navy truncate">${idx + 1}. ${esc(k.name)} <span class="text-[10px] text-emerald-700 font-semibold">(✔ Active)</span></div>
                            <div class="text-[11px] text-gray-500 truncate">
                              ${k.area ? esc(k.area) + ' • ' : ''}📱 ${esc(k.mobile || '-')}
                            </div>
                          </div>
                          <div class="flex items-center gap-1 shrink-0">
                            <button type="button" onclick="openEditKaryakartaModal('${esc(k.id)}')" title="नाव, एरिया, मोबाईल संपादित करा (Edit)" class="px-2 py-1 text-[11px] font-semibold text-navy bg-navy-subtle border border-navy/25 rounded hover:bg-navy hover:text-white transition">
                              ✏️ Edit
                            </button>
                            <button type="button" onclick="deleteKaryakartaEntry('${esc(k.id)}')" title="कार्यकर्ता खाते काढा (Delete)" class="px-2 py-1 text-[11px] text-red-600 border border-red-200 rounded hover:bg-red-50">
                              🗑️
                            </button>
                          </div>
                        </div>
                      `).join('')}
                    </div>`);

            return `
              <div class="rounded border border-navy/25 p-4 sm:p-5 bg-navy-subtle/40 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 class="text-sm font-bold text-navy">👤 कार्यकर्ता खाते मंजुरी व यादी (Admin Approval)</h3>
                    <p class="text-[11px] text-gray-600">Sign Up केलेले कार्यकर्ते Approve केल्यावरच Active राहतील आणि लॉगिन करू शकतील.</p>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white border border-navy/20 text-navy">
                    मंजूर: ${approvedList.length} • प्रलंबित: ${pendingList.length}
                  </span>
                </div>

                ${pendingHtml}

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                  <input id="admin-krk-name" type="text" placeholder="कार्यकर्त्याचे पूर्ण नाव *"
                    onkeydown="if(event.key==='Enter') addAdminKaryakarta()"
                    class="px-3 py-2 text-xs bg-white border border-gray-300 rounded focus:outline-none focus:border-navy" />
                  <input id="admin-krk-area" type="text" placeholder="विभाग / क्षेत्र (उदा. पालडी)"
                    onkeydown="if(event.key==='Enter') addAdminKaryakarta()"
                    class="px-3 py-2 text-xs bg-white border border-gray-300 rounded focus:outline-none focus:border-navy" />
                  <input id="admin-krk-mobile" type="tel" placeholder="१० अंकी मोबाईल क्रमांक *"
                    onkeydown="if(event.key==='Enter') addAdminKaryakarta()"
                    class="px-3 py-2 text-xs bg-white border border-gray-300 rounded focus:outline-none focus:border-navy" />
                  <button type="button" onclick="addAdminKaryakarta()" title="नवीन कार्यकर्ता जोडा (Add Karyakarta)"
                    class="px-4 py-2 text-xs font-semibold text-white bg-navy rounded hover:bg-navy-light">
                    ➕ थेट कार्यकर्ता जोडा
                  </button>
                </div>

                ${renderShowListButton('karyakartas', approvedList.length, 'मंजूर कार्यकर्ता यादी पहा (Show List)')}
                ${rowsHtml}
              </div>
            `;
          })() : ''}

          <!-- TRUST & SOCIETY REGISTRATION CERTIFICATE DETAILS -->
          ${(() => {
            const td = (state && state.trustDetails) || {};
            return `
              <div class="rounded-xl border border-stone-200 bg-[#FAF7F3] p-4 sm:p-5 space-y-2.5 text-xs">
                <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-200">
                  <div>
                    <h3 class="text-sm font-bold text-navy">सार्वजनिक ट्रस्ट व सोसायटी नोंदणी तपशील (Trust & Society Registration Details)</h3>
                    <p class="text-[11px] text-gray-500">${esc(td.authority || 'નાયબ ચેરિટી કમિશનર, અમદાવાદ પ્રદેશ, અમદાવાદ')}</p>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-stone-300 text-navy">
                    दाखला क्र.: ${esc(td.certificateNo || '70526')} • दिनांक: ${esc(td.issueDate || '30/10/2026')}
                  </span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div class="p-2.5 rounded-lg bg-white border border-stone-200">
                    <span class="text-[10px] text-gray-500 block">ट्रस्ट / संस्थेचे नाव (English)</span>
                    <span class="font-bold text-navy">${esc('Sindhudurg Mitra Mandal Trust')}</span>
                  </div>
                  <div class="p-2.5 rounded-lg bg-white border border-stone-200">
                    <span class="text-[10px] text-gray-500 block">ट्रस्ट नोंदणी क्रमांक (Trust Reg. No.)</span>
                    <span class="font-bold text-gray-900">${esc('GUJ/23664/AHMEDABAD')}</span>
                  </div>
                  <div class="p-2.5 rounded-lg bg-white border border-stone-200">
                    <span class="text-[10px] text-gray-500 block">सोसायटी नोंदणी क्रमांक (Society Reg. No.)</span>
                    <span class="font-bold text-gray-900">${esc('F/23245/Ahmedabad')}</span>
                  </div>
                  <div class="p-2.5 rounded-lg bg-white border border-stone-200">
                    <span class="text-[10px] text-gray-500 block">नोंदणी तारीख (Registration Date)</span>
                    <span class="font-bold text-gray-900">${esc('30/10/2026')}</span>
                  </div>
                  <div class="sm:col-span-2 lg:col-span-4 p-2.5 rounded-lg bg-white border border-stone-200">
                    <span class="text-[10px] text-gray-500 block">ज्यांना दाखला दिला त्यांचे नाव व खाते</span>
                    <span class="font-semibold text-gray-900">${esc(td.applicantName || 'સંતોષ વિશ્વાસ ગાવડે')} • खाते: ${esc(td.regionAccount || 'અમદાવાદ')} • दाखला क्र.: ${esc(td.certificateNo || '70526')}</span>
                  </div>
                </div>
              </div>
            `;
          })()}

          ${renderAdminCommitteeContactsSection()}
        </div>
      `;
    }

    function renderAdminCommitteeContactsSection() {
      if (!Array.isArray(state.committeeContacts)) state.committeeContacts = [];
      const list = state.committeeContacts;
      const typeLabels = {
        cultural: '🎭 सांस्कृतिक कार्यक्रम समिती',
        students: '🎓 विद्यार्थी गुणगौरव समिती',
        seniors: '🙏 वरिष्ठ नागरिक सत्कार समिती',
        general: '🏛️ इतर समिती'
      };
      const canManage = isAdminRole();

      return `
        <div class="rounded-xl border border-navy/25 p-4 sm:p-5 bg-navy-subtle/35 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-navy">📋 समिती जबाबदार कार्यकर्ता व मोबाईल नंबर (Committee Contacts)</h3>
              <p class="text-[11px] text-gray-600">अध्यक्ष (Admin) येथे कमिटीनुसार कार्यकर्त्याचे नाव व मोबाईल नंबर नोंदवू शकतात. सांस्कृतिक फॉर्म भरल्यावर या नंबरवर थेट WhatsApp मेसेज जाईल.</p>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white border border-navy/20 text-navy">एकूण: ${list.length}</span>
          </div>

          ${canManage ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <select id="cc-type" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded">
              <option value="cultural">🎭 सांस्कृतिक कार्यक्रम समिती</option>
              <option value="students">🎓 विद्यार्थी गुणगौरव समिती</option>
              <option value="seniors">🙏 वरिष्ठ नागरिक सत्कार समिती</option>
              <option value="general">🏛️ इतर समिती</option>
            </select>
            <input id="cc-member-name" type="text" placeholder="कार्यकर्त्याचे पूर्ण नाव *"
              onkeydown="if(event.key==='Enter') addCommitteeContact()"
              class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
            <input id="cc-mobile" type="tel" placeholder="१० अंकी मोबाईल नंबर *"
              onkeydown="if(event.key==='Enter') addCommitteeContact()"
              class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
            <button type="button" onclick="addCommitteeContact()"
              class="px-4 py-2 text-xs font-semibold text-white bg-navy rounded hover:bg-navy-light">
              + कमिटीत जोडा
            </button>
          </div>
          ` : `<div class="text-[11px] text-amber-800 font-medium">🔒 कमिटी जबाबदार कार्यकर्ता जोडणे / काढणे हे अधिकार फक्त अध्यक्षांकडे (Admin) आहेत.</div>`}

          ${list.length === 0
            ? `<div class="text-xs text-gray-500 py-2">अद्याप कोणतेही कमिटी जबाबदार कार्यकर्ता नोंदवलेले नाहीत.</div>`
            : `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${list.map((c, idx) => `
                  <div class="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-gray-200 text-xs">
                    <div class="min-w-0">
                      <div class="text-[11px] font-semibold text-bhagwa-dark">${esc(typeLabels[c.committeeType] || c.committeeName || 'समिती')}</div>
                      <div class="font-bold text-navy truncate">${idx + 1}. ${esc(c.memberName)}</div>
                      <div class="text-[11px] text-gray-600">📱 ${esc(c.mobile)}</div>
                    </div>
                    ${canManage
                      ? `<button type="button" onclick="deleteCommitteeContact('${c.id}')" class="px-2 py-1 text-[11px] text-red-600 border border-red-200 rounded hover:bg-red-50 shrink-0">🗑️ काढा</button>`
                      : ''
                    }
                  </div>
                `).join('')}
              </div>`
          }
        </div>
      `;
    }

    function addCommitteeContact() {
      if (!isAdminRole()) {
        showToast('फक्त अध्यक्ष (Admin) कमिटी सदस्य नोंदवू शकतात.', true);
        return;
      }
      const committeeType = document.getElementById('cc-type')?.value || 'cultural';
      const memberName = requireInput('cc-member-name', 'कार्यकर्त्याचे नाव');
      if (!memberName) return;
      const rawMob = (document.getElementById('cc-mobile')?.value || '').trim();
      const mob10 = normMobile10(rawMob);
      if (mob10.length !== 10) {
        showToast('कृपया वैध १० अंकी मोबाईल नंबर टाका.', true);
        document.getElementById('cc-mobile')?.focus();
        return;
      }
      if (!Array.isArray(state.committeeContacts)) state.committeeContacts = [];
      const nowTs = Date.now();
      state.committeeContacts.push({
        id: uid('CC'),
        committeeType,
        memberName,
        mobile: mob10,
        createdAt: nowTs,
        updatedAt: nowTs
      });
      saveState();
      renderAll();
      showToast(`✔ ${memberName} यांची कमिटीत नोंद झाली!`);
    }

    function deleteCommitteeContact(id) {
      if (!isAdminRole()) {
        showToast('फक्त अध्यक्ष (Admin) कमिटी सदस्य काढू शकतात.', true);
        return;
      }
      openConfirmModal('कमिटी सदस्य काढायचा का?', 'ही नोंद कमिटी यादीतून काढली जाईल.', () => {
        markDeleted(id);
        state.committeeContacts = (state.committeeContacts || []).filter(x => x.id !== id);
        saveState();
        renderAll();
        showToast('कमिटी सदस्य काढला गेला');
      });
    }

    function updateCommittee(id, field, value) {
      const c = state.committees.find(x => x.id === id);
      if (!c) return;
      c[field] = value;
      saveState();
      if (field === 'seniorName' || field === 'youngName') {
        renderAll();
      } else {
        const treeBox = document.getElementById('live-org-tree-container');
        if (treeBox) treeBox.innerHTML = buildOrgTreeHTML();
      }
    }

    function addCustomCommittee() {
      const name = requireInput('new-comm-name', 'कमिटीचे नाव');
      if (!name) return;
      const scope = requireInput('new-comm-scope', 'जबाबदारीची कामे');
      if (!scope) return;

      state.committees.push({
        id: uid('C'),
        name,
        scope,
        seniorName: '',
        seniorMobile: '',
        youngName: '',
        youngMobile: '',
        volunteers: '',
        notes: ''
      });
      saveState();
      renderAll();
      showToast('नवीन कमिटी जोडली गेली');
    }

    function deleteCommittee(id) {
      openConfirmModal('कमिटी काढायची का?', 'ही कमिटी यादीतून कायमची काढली जाईल.', () => {
        markDeleted(id);
        state.committees = state.committees.filter(c => c.id !== id);
        saveState();
        renderAll();
        showToast('कमिटी कायमची काढली गेली');
      });
    }



    // ==================== ADMIN / KHAJANCHI: NOTICE BOARD & FEEDBACK MANAGEMENT ====================
    let adminNoticePanelOpen = false;
    let adminFeedbackPanelOpen = false;

    function toggleAdminNoticePanel() {
      adminNoticePanelOpen = !adminNoticePanelOpen;
      renderAll();
    }

    function toggleAdminFeedbackPanel() {
      adminFeedbackPanelOpen = !adminFeedbackPanelOpen;
      renderAll();
    }

    async function addTrustNotice() {
      if (!isKhajindarOrAdmin()) {
        showToast('फक्त अध्यक्ष (Admin) किंवा खजिनदार (Khajanchi) सूचना प्रसिद्ध करू शकतात.', true);
        return;
      }
      const title = (document.getElementById('tn-title')?.value || '').trim();
      const category = document.getElementById('tn-category')?.value || 'सामान्य सूचना';
      const message = (document.getElementById('tn-message')?.value || '').trim();
      if (!title) { showToast('कृपया सूचनेचे शीर्षक (Title) टाका.', true); document.getElementById('tn-title')?.focus(); return; }
      if (!message) { showToast('कृपया सूचनेचा तपशील (Message) टाका.', true); document.getElementById('tn-message')?.focus(); return; }

      if (typeof fetchLatestFromDriveBeforeCreate === 'function') {
        await fetchLatestFromDriveBeforeCreate();
      }
      if (!Array.isArray(state.trustNotices)) state.trustNotices = [];
      const nowTs = Date.now();
      state.trustNotices.unshift({
        id: uid('NTC'),
        title,
        category,
        message,
        postedBy: (userSession && (userSession.name || userSession.role)) || 'Admin',
        date: new Date().toLocaleDateString('mr-IN'),
        createdAt: nowTs,
        updatedAt: nowTs
      });
      saveState();
      renderAll();
      showToast('📢 नवीन सूचना ट्रस्ट सूचना फलकावर प्रसिद्ध झाली!');
      if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
    }

    function deleteTrustNotice(noticeId) {
      if (!isKhajindarOrAdmin()) return;
      openConfirmModal('सूचना काढायची का?', 'ही सूचना फलकावरून काढली जाईल.', () => {
        if (typeof markDeleted === 'function') markDeleted(noticeId);
        state.trustNotices = (state.trustNotices || []).filter(n => n.id !== noticeId);
        saveState();
        renderAll();
        showToast('सूचना काढली गेली.');
        if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
      });
    }

    function saveFeedbackAdminReply(fbId) {
      if (!isKhajindarOrAdmin()) return;
      const item = (state.memberFeedback || []).find(f => f.id === fbId);
      if (!item) return;
      const replyVal = (document.getElementById(`fb-reply-${fbId}`)?.value || '').trim();
      item.adminReply = replyVal;
      item.status = 'Reviewed';
      item.repliedBy = (userSession && (userSession.name || userSession.role)) || 'Admin';
      item.updatedAt = Date.now();
      saveState();
      renderAll();
      showToast('✔ अभिप्रायावर उत्तर सेव्ह झाले व स्थिती Reviewed झाली!');
      if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
    }

    function deleteMemberFeedbackItem(fbId) {
      if (!isKhajindarOrAdmin()) return;
      openConfirmModal('अभिप्राय काढायचा का?', 'हा सदस्य अभिप्राय यादीतून काढला जाईल.', () => {
        if (typeof markDeleted === 'function') markDeleted(fbId);
        state.memberFeedback = (state.memberFeedback || []).filter(f => f.id !== fbId);
        saveState();
        renderAll();
        showToast('अभिप्राय काढला गेला.');
        if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
      });
    }

    function renderAdminNoticeAndFeedbackPanel() {
      if (!isKhajindarOrAdmin()) return '';
      const notices = (Array.isArray(state.trustNotices) ? state.trustNotices : [])
        .slice().sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
      const feedbacks = (Array.isArray(state.memberFeedback) ? state.memberFeedback : [])
        .slice().sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
      const newFbCount = feedbacks.filter(f => f.status !== 'Reviewed').length;

      return `
        <section class="rounded-xl border border-amber-200 bg-white p-4 sm:p-5 space-y-3 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm sm:text-base font-bold text-navy">📢 ट्रस्ट सूचना फलक व 💡 सदस्य अभिप्राय (Admin / Khajanchi)</h3>
              <p class="text-[11px] text-gray-500">येथून सदस्यांसाठी सूचना प्रसिद्ध करा व सदस्यांनी पाठवलेल्या सूचना/अभिप्रायांना उत्तर द्या.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="toggleAdminNoticePanel()"
                class="px-3.5 py-1.5 text-xs font-bold rounded-full border transition ${adminNoticePanelOpen ? 'bg-amber-600 text-white border-amber-600' : 'bg-amber-50 text-amber-950 border-amber-300 hover:bg-amber-100'}">
                📢 सूचना फलक (${notices.length}) ${adminNoticePanelOpen ? '▲' : '▼'}
              </button>
              <button type="button" onclick="toggleAdminFeedbackPanel()"
                class="px-3.5 py-1.5 text-xs font-bold rounded-full border transition ${adminFeedbackPanelOpen ? 'bg-sky-700 text-white border-sky-700' : 'bg-sky-50 text-sky-900 border-sky-300 hover:bg-sky-100'}">
                💡 सदस्य अभिप्राय (${feedbacks.length}${newFbCount > 0 ? ' • ' + newFbCount + ' नवीन' : ''}) ${adminFeedbackPanelOpen ? '▲' : '▼'}
              </button>
            </div>
          </div>

          ${adminNoticePanelOpen ? `
          <div class="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-3 text-xs">
            <div class="font-bold text-navy">➕ नवीन सूचना प्रसिद्ध करा (Post New Notice)</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input id="tn-title" type="text" placeholder="सूचनेचे शीर्षक *" class="sm:col-span-2 px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              <select id="tn-category" class="px-3 py-2 text-xs font-semibold bg-white border border-stone-300 rounded-lg">
                <option value="सामान्य सूचना">📢 सामान्य सूचना</option>
                <option value="संमेलन अपडेट">🎉 संमेलन अपडेट</option>
                <option value="महत्त्वाचे">⚠️ महत्त्वाचे</option>
                <option value="सभा / मीटिंग">🏛️ सभा / मीटिंग</option>
              </select>
              <textarea id="tn-message" rows="2" placeholder="सूचनेचा संपूर्ण तपशील लिहा..." class="sm:col-span-3 px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"></textarea>
            </div>
            <div class="flex justify-end">
              <button type="button" onclick="addTrustNotice()" class="px-4 py-2 text-xs font-bold text-white bg-navy rounded-lg hover:bg-navy-light">
                📢 सूचना प्रसिद्ध करा
              </button>
            </div>

            ${notices.length > 0 ? `
            <div class="space-y-2 pt-2 border-t border-amber-200">
              ${notices.map(n => `
                <div class="p-3 rounded-lg bg-white border border-stone-200 flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="font-bold text-navy">${esc(n.title)} <span class="text-[10px] font-normal text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">${esc(n.category || 'सूचना')}</span></div>
                    <p class="text-gray-700 mt-0.5 whitespace-pre-line">${esc(n.message)}</p>
                    <div class="text-[10px] text-gray-400 mt-1">${esc(n.date || '-')} • ${esc(n.postedBy || '')}</div>
                  </div>
                  <button type="button" onclick="deleteTrustNotice('${esc(n.id)}')" class="px-2 py-1 text-[11px] font-semibold text-red-600 bg-red-50 border border-red-200 rounded hover:bg-red-100 shrink-0">🗑️</button>
                </div>
              `).join('')}
            </div>` : ''}
          </div>
          ` : ''}

          ${adminFeedbackPanelOpen ? `
          <div class="p-4 rounded-xl bg-sky-50/50 border border-sky-200 space-y-3 text-xs">
            <div class="font-bold text-navy">💡 सदस्यांनी पाठवलेल्या सूचना व अभिप्राय (${feedbacks.length})</div>
            ${feedbacks.length === 0
              ? `<p class="text-gray-500 bg-white p-3 rounded-lg border border-stone-200">अद्याप कोणत्याही सदस्याने अभिप्राय पाठवलेला नाही.</p>`
              : `<div class="space-y-2.5">
                  ${feedbacks.map(f => {
                    const isDone = f.status === 'Reviewed';
                    return `
                      <div class="p-3 rounded-xl bg-white border ${isDone ? 'border-emerald-200' : 'border-sky-200'} space-y-2">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span class="font-bold text-navy">${esc(f.name || 'सदस्य')}</span>
                            <span class="text-gray-500"> (📱 ${esc(f.mobile || '-')})</span>
                            <span class="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-900">${esc(f.category || 'अभिप्राय')}</span>
                          </div>
                          <div class="flex items-center gap-1.5">
                            <span class="text-[11px] text-gray-400">${esc(f.date || '-')}</span>
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">${isDone ? '✔ Reviewed' : '🆕 नवीन'}</span>
                            <button type="button" onclick="deleteMemberFeedbackItem('${esc(f.id)}')" class="px-1.5 py-0.5 text-[11px] text-red-600 hover:bg-red-50 rounded">🗑️</button>
                          </div>
                        </div>
                        <p class="text-gray-800 whitespace-pre-line">${esc(f.message || '')}</p>
                        <div class="flex flex-col sm:flex-row gap-2 pt-1 border-t border-stone-100">
                          <input id="fb-reply-${esc(f.id)}" type="text" value="${esc(f.adminReply || '')}" placeholder="सदस्यासाठी ट्रस्टचे उत्तर लिहा (Optional)..."
                            class="flex-1 px-2.5 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg" />
                          <button type="button" onclick="saveFeedbackAdminReply('${esc(f.id)}')"
                            class="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shrink-0">
                            ✔ उत्तर सेव्ह / Reviewed
                          </button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>`
            }
          </div>
          ` : ''}
        </section>
      `;
    }
