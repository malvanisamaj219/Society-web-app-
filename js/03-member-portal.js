// Module: js/03-member-portal.js | Member Registration Form, Family Details, Nirdeshika, Cultural/Student Forms, Fee Gate (Lines 3465-5594)
        const SINDHUDURG_TALUKAS = [
      'कुडाळ (Kudal)',
      'मालवण (Malvan)',
      'सावंतवाडी (Sawantwadi)',
      'वेंगुर्ले (Vengurla)',
      'कणकवली (Kankavli)',
      'देवगड (Devgad)',
      'वैभववाडी (Vaibhavwadi)',
      'दोडामार्ग (Dodamarg)'
    ];

    function sanitizeMobile10(val) {
      return String(val || '').replace(/\D/g, '').slice(0, 10);
    }

    function isValidMobile10(val) {
      return /^\d{10}$/.test(String(val || '').trim());
    }

    function isValidEmailAddress(val) {
      const s = String(val || '').trim();
      return !s || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
    }

    function makeEmptyFamilyMember() {
      return {
        name: '',
        relation: '',
        age: '',
        gender: '',
        maritalStatus: '',
        mobile: '',
        email: '',
        education: '',
        occupation: '',
        sameAsMember: true,
        taluka: '',
        gav: '',
        address: '',
        area: ''
      };
    }

    function renderGenderOptions(selectedVal) {
      return `<option value="">-- लिंग निवडा --</option>
        <option value="Male" ${selectedVal === 'Male' ? 'selected' : ''}>पुरुष (Male)</option>
        <option value="Female" ${selectedVal === 'Female' ? 'selected' : ''}>महिला (Female)</option>
        <option value="Other" ${selectedVal === 'Other' ? 'selected' : ''}>इतर (Other)</option>`;
    }

    function renderMaritalStatusOptions(selectedVal) {
      return `<option value="">-- स्थिती निवडा --</option>
        <option value="Married" ${selectedVal === 'Married' ? 'selected' : ''}>विवाहित (Married)</option>
        <option value="Unmarried" ${selectedVal === 'Unmarried' ? 'selected' : ''}>अविवाहित (Unmarried)</option>
        <option value="Widowed" ${selectedVal === 'Widowed' ? 'selected' : ''}>विधवा / विधुर (Widowed)</option>
        <option value="Divorced" ${selectedVal === 'Divorced' ? 'selected' : ''}>घटस्फोटित (Divorced)</option>`;
    }

    function renderRelationOptions(currentValue) {
      const options = [
        ['स्वतः (Self)', 'स्वतः'],
        ['पती (Husband)', 'पती'],
        ['पत्नी (Wife)', 'पत्नी'],
        ['मुलगा (Son)', 'मुलगा'],
        ['मुलगी (Daughter)', 'मुलगी'],
        ['वडील (Father)', 'वडील'],
        ['आई (Mother)', 'आई'],
        ['भाऊ (Brother)', 'भाऊ'],
        ['बहीण (Sister)', 'बहीण'],
        ['आजोबा (Grandfather)', 'आजोबा'],
        ['आजी (Grandmother)', 'आजी'],
        ['सून (Daughter-in-law)', 'सून'],
        ['जावई (Son-in-law)', 'जावई'],
        ['इतर (Other)', 'इतर']
      ];
      const current = String(currentValue || '').trim();
      const known = options.some(([, value]) => value === current);
      const legacyOption = current && !known
        ? `<option value="${esc(current)}" selected>${esc(current)} (पूर्वी नोंदवलेले)</option>`
        : '';
      return `<option value="">नाते निवडा (Select relation)</option>${legacyOption}${options.map(([label, value]) =>
        `<option value="${esc(value)}" ${current === value ? 'selected' : ''}>${label}</option>`
      ).join('')}`;
    }

    let memberModeTab = ''; // '' | 'new' | 'registered'
    let newMemberFormOpen = false;
    let memberFormState = {
      fullName: '',
      age: '',
      gender: '',
      maritalStatus: '',
      mobile: '',
      taluka: '',
      gav: '',
      address: '',
      area: '',
      education: '',
      occupation: '',
      email: ''
    };
    let memberFormFamilyRows = [makeEmptyFamilyMember()];
    let regMemberSearchPhone = '';
    let regMemberFoundId = null;
    let regMemberEditMode = false;
    let regMemberEditDraft = null;
    let regMemberLookupError = '';

    function resetNewMemberFormState() {
      memberFormState = {
        fullName: '',
        age: '',
        gender: '',
        maritalStatus: '',
        mobile: '',
        taluka: '',
        gav: '',
        address: '',
        area: '',
        education: '',
        occupation: '',
        email: ''
      };
      memberFormFamilyRows = [makeEmptyFamilyMember()];
    }

    function setMemberModeTab(mode) {
      regMemberLookupError = '';
      if (mode === 'new') {
        memberModeTab = 'new';
        newMemberFormOpen = true;
        regMemberFoundId = null;
        regMemberEditMode = false;
        regMemberEditDraft = null;
        if (isMemberRole() && userSession.mobile && !memberFormState.mobile) {
          memberFormState.mobile = normMobile10(userSession.mobile);
        }
        if (isMemberRole() && userSession.name && !memberFormState.fullName) {
          memberFormState.fullName = userSession.name;
        }
      } else if (mode === 'registered') {
        memberModeTab = 'registered';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
      } else if (mode === 'cultural') {
        memberModeTab = 'cultural';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
      } else if (mode === 'student') {
        memberModeTab = 'student';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
      } else if (mode === 'sammelan') {
        memberModeTab = 'sammelan';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
        if (isMemberRole()) {
          const myMob = normMobile10(userSession.mobile);
          regMemberSearchPhone = myMob;
          const list = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
          const mine = list.find(p => isOwnMemberProfile(p));
          regMemberFoundId = mine ? mine.id : null;
        }
      } else if (mode === 'payment') {
        memberModeTab = 'payment';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
      } else if (mode === 'notices') {
        memberModeTab = 'notices';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
      } else if (mode === 'feedback') {
        memberModeTab = 'feedback';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
      } else if (mode === 'idcard') {
        memberModeTab = 'idcard';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
      } else if (mode === 'tnc') {
        memberModeTab = 'tnc';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
      } else {
        memberModeTab = '';
        newMemberFormOpen = false;
        regMemberEditMode = false;
        regMemberEditDraft = null;
      }
      renderAll();
      if (mode === 'new') {
        setTimeout(() => document.getElementById('mp-member-name')?.focus(), 40);
      } else {
        setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 30);
      }
    }

    function clearRegisteredSearch() {
      regMemberSearchPhone = '';
      regMemberFoundId = null;
      regMemberEditMode = false;
      regMemberEditDraft = null;
      regMemberLookupError = '';
      renderAll();
      setTimeout(() => document.getElementById('reg-member-phone-input')?.focus(), 40);
    }

    function updateMemberFormField(field, val) {
      memberFormState[field] = val;
    }

    function addMemberFormFamilyRow() {
      memberFormFamilyRows.push(makeEmptyFamilyMember());
      renderAll();
    }

    function removeMemberFormFamilyRow(idx) {
      if (memberFormFamilyRows.length <= 1) {
        memberFormFamilyRows = [makeEmptyFamilyMember()];
      } else {
        memberFormFamilyRows.splice(idx, 1);
      }
      renderAll();
    }

    function updateMemberFormFamilyRow(idx, field, val) {
      if (!memberFormFamilyRows[idx]) return;
      memberFormFamilyRows[idx][field] = (field === 'mobile') ? sanitizeMobile10(val) : val;
    }

    function toggleMemberFormFamilySame(idx, checked) {
      if (!memberFormFamilyRows[idx]) return;
      memberFormFamilyRows[idx].sameAsMember = !!checked;
      renderAll();
    }

    function resolveFamilyMemberLocation(fm, memberSource) {
      const useSame = fm.sameAsMember !== false;
      if (useSame) {
        return {
          taluka: String(memberSource.taluka || '').trim(),
          gav: String(memberSource.gav || '').trim(),
          address: String(memberSource.address || '').trim(),
          area: String(memberSource.area || '').trim()
        };
      }
      return {
        taluka: String(fm.taluka || '').trim(),
        gav: String(fm.gav || '').trim(),
        address: String(fm.address || '').trim(),
        area: String(fm.area || '').trim()
      };
    }

    function submitMemberFamilyDetails() {
      const fullName = String(memberFormState.fullName || '').trim();
      const age = String(memberFormState.age || '').trim();
      const mobile = String(memberFormState.mobile || '').trim();

      if (!fullName) {
        showToast("कृपया 'नाव (Name)' भरा", true);
        document.getElementById('mp-member-name')?.focus();
        return;
      }
      if (!age) {
        showToast("कृपया 'वय (Age)' भरा", true);
        document.getElementById('mp-member-age')?.focus();
        return;
      }
      const cleanMobile = sanitizeMobile10(mobile);
      if (!isValidMobile10(cleanMobile)) {
        showToast("कृपया अचूक १० अंकी मोबाईल क्रमांक भरा (फक्त अंक).", 'error');
        document.getElementById('mp-member-mobile')?.focus();
        return;
      }
      const primaryEmail = String(memberFormState.email || '').trim();
      if (!isValidEmailAddress(primaryEmail)) {
        showToast("कृपया वैध ईमेल पत्ता (@ सह) टाका.", 'error');
        document.getElementById('mp-member-email')?.focus();
        return;
      }

      const taluka = String(memberFormState.taluka || '').trim();
      const gav = String(memberFormState.gav || '').trim();
      const address = String(memberFormState.address || '').trim();
      const area = String(memberFormState.area || '').trim();
      const education = String(memberFormState.education || '').trim();
      const occupation = String(memberFormState.occupation || '').trim();

      const memberObj = { taluka, gav, address, area };

      for (let fi = 0; fi < memberFormFamilyRows.length; fi++) {
        const fm = memberFormFamilyRows[fi];
        if (!fm || !String(fm.name || '').trim()) continue;
        const fmMob = sanitizeMobile10(fm.mobile);
        if (String(fm.mobile || '').trim() && !isValidMobile10(fmMob)) {
          showToast(`कुटुंब सदस्य #${fi + 1}: कृपया वैध १० अंकी मोबाईल नंबर टाका.`, 'error');
          return;
        }
        if (!isValidEmailAddress(fm.email)) {
          showToast(`कुटुंब सदस्य #${fi + 1}: कृपया वैध ईमेल (@ सह) टाका.`, 'error');
          return;
        }
      }
      const cleanedFamily = memberFormFamilyRows
        .map(m => {
          const loc = resolveFamilyMemberLocation(m, memberObj);
          return {
            name: String(m.name || '').trim(),
            relation: String(m.relation || '').trim(),
            age: String(m.age || '').trim(),
            gender: String(m.gender || '').trim(),
            maritalStatus: String(m.maritalStatus || '').trim(),
            mobile: sanitizeMobile10(m.mobile),
            email: String(m.email || '').trim(),
            education: String(m.education || '').trim(),
            occupation: String(m.occupation || '').trim(),
            sameAsMember: m.sameAsMember !== false,
            taluka: loc.taluka,
            gav: loc.gav,
            address: loc.address,
            area: loc.area
          };
        })
        .filter(m => m.name !== '');

      if (!Array.isArray(state.memberProfiles)) state.memberProfiles = [];
      const normMemMob = normMobile10(mobile);
      const existingFam = findRegisteredFamilyMember(normMemMob, fullName, age);
      if (existingFam) {
        showToast(`⚠️ You are already registered! "${existingFam.familyMember.name || fullName}" हे आधीच ${existingFam.primaryName} (${existingFam.membershipId || 'Member'}) यांच्या कुटुंबात नोंदणीकृत आहेत.`, true);
        return;
      }
      const dupMem = state.memberProfiles.find(p =>
        (normMemMob && normMemMob.length === 10 && normMobile10(p.mobile) === normMemMob) ||
        String(p.fullName || '').trim().toLowerCase() === fullName.toLowerCase()
      );
      if (dupMem && !window._confirmDupMemberBypass) {
        window._confirmDupMemberBypass = true;
        openConfirmModal(
          '⚠️ डुप्लिकेट सदस्य नोंदणी तपासणी',
          `"${dupMem.fullName}" (मोबाईल: ${dupMem.mobile || '-'}) हे आधीच सदस्य निर्देशिकेत नोंदवलेले आहेत. तरीही नवीन नोंदणी करायची का?`,
          () => {
            submitMemberFamilyDetails();
          }
        );
        return;
      }
      window._confirmDupMemberBypass = false;
      const nowTs = Date.now();
      state.memberProfiles.push({
        id: uid('MP'),
        fullName,
        age,
        gender: String(memberFormState.gender || '').trim(),
        maritalStatus: String(memberFormState.maritalStatus || '').trim(),
        mobile: cleanMobile,
        email: primaryEmail,
        taluka,
        gav,
        address,
        area,
        education,
        occupation,
        familyMembers: cleanedFamily,
        submittedAt: new Date().toLocaleString('mr-IN'),
        createdAt: nowTs,
        updatedAt: nowTs
      });

      saveState();
      if (typeof scheduleAutoDriveSync === 'function') scheduleAutoDriveSync(300);
      resetNewMemberFormState();
      renderAll();
      showToast('✔ नवीन सदस्य नोंदणी यशस्वी झाली!');
    }

    function normalizePhoneDigits(val) {
      const d = String(val || '').replace(/\D/g, '');
      return d.length > 10 ? d.slice(-10) : d;
    }

    function setRegMemberSearchPhone(val) {
      regMemberSearchPhone = val;
    }

    function searchRegisteredMemberByPhone() {
      const raw = String(regMemberSearchPhone || '').trim();
      const targetDigits = normalizePhoneDigits(raw);
      regMemberEditMode = false;
      regMemberEditDraft = null;
      regMemberLookupError = '';

      if (!targetDigits || targetDigits.length < 6) {
        regMemberFoundId = null;
        regMemberLookupError = 'कृपया वैध १० अंकी मोबाईल / संपर्क क्रमांक टाका.';
        renderAll();
        return;
      }

      const list = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const found = list.find(p => {
        const pDigits = normalizePhoneDigits(p.mobile);
        if (pDigits && pDigits === targetDigits) return true;
        return Array.isArray(p.familyMembers) && p.familyMembers.some(f => {
          const fDigits = normalizePhoneDigits(f.mobile);
          return fDigits && fDigits === targetDigits;
        });
      });

      if (!found) {
        regMemberFoundId = null;
        regMemberLookupError = `'${raw}' या संपर्क क्रमांकाची नोंद सापडली नाही.`;
        renderAll();
        return;
      }

      regMemberFoundId = found.id;
      renderAll();
    }

    function isOwnMemberProfile(profile) {
      if (!profile) return false;
      if (!isMemberRole()) return true;
      const myId = String((userSession && userSession.membershipId) || '').trim().toUpperCase();
      const profId = String(profile.membershipId || '').trim().toUpperCase();
      if (myId && profId && myId === profId) return true;
      const myMob = normMobile10(userSession && userSession.mobile);
      if (!myMob || myMob.length < 10) return false;
      if (normMobile10(profile.mobile) === myMob) return true;
      return Array.isArray(profile.familyMembers) && profile.familyMembers.some(f => normMobile10(f.mobile) === myMob);
    }

    function startEditRegisteredMember(id) {
      const list = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const target = list.find(p => p.id === id);
      if (!target) return;
      if (isMemberRole() && !isOwnMemberProfile(target)) {
        showToast('तुम्ही फक्त तुमच्या स्वतःच्या मोबाईल नंबरवरील कुटुंबाची माहिती एडिट करू शकता.', true);
        return;
      }

      regMemberEditDraft = {
        id: target.id,
        membershipId: target.membershipId || '',
        email: target.email || '',
        fullName: target.fullName || '',
        age: target.age || '',
        gender: target.gender || '',
        maritalStatus: target.maritalStatus || '',
        mobile: target.mobile || '',
        taluka: target.taluka || '',
        gav: target.gav || '',
        address: target.address || '',
        area: target.area || '',
        education: target.education || '',
        occupation: target.occupation || '',
        familyMembers: Array.isArray(target.familyMembers) && target.familyMembers.length > 0
          ? target.familyMembers.map(f => ({
              ...makeEmptyFamilyMember(),
              ...f,
              sameAsMember: f.sameAsMember !== undefined ? !!f.sameAsMember : true
            }))
          : [makeEmptyFamilyMember()]
      };
      regMemberEditMode = true;
      renderAll();
    }

    function cancelEditRegisteredMember() {
      regMemberEditMode = false;
      regMemberEditDraft = null;
      if (isMemberRole() && memberModeTab === 'edit') {
        memberModeTab = '';
      }
      renderAll();
    }

    function updateRegEditDraftField(field, val) {
      if (!regMemberEditDraft) return;
      regMemberEditDraft[field] = val;
    }

    function addRegEditFamilyRow() {
      if (!regMemberEditDraft) return;
      regMemberEditDraft.familyMembers.push(makeEmptyFamilyMember());
      renderAll();
    }

    function removeRegEditFamilyRow(idx) {
      if (!regMemberEditDraft) return;
      if (regMemberEditDraft.familyMembers.length <= 1) {
        regMemberEditDraft.familyMembers = [makeEmptyFamilyMember()];
      } else {
        regMemberEditDraft.familyMembers.splice(idx, 1);
      }
      renderAll();
    }

    function updateRegEditFamilyRow(idx, field, val) {
      if (!regMemberEditDraft || !regMemberEditDraft.familyMembers[idx]) return;
      regMemberEditDraft.familyMembers[idx][field] = (field === 'mobile') ? sanitizeMobile10(val) : val;
    }

    function toggleRegEditFamilySame(idx, checked) {
      if (!regMemberEditDraft || !regMemberEditDraft.familyMembers[idx]) return;
      regMemberEditDraft.familyMembers[idx].sameAsMember = !!checked;
      renderAll();
    }

    function saveEditedRegisteredMember() {
      if (!regMemberEditDraft) return;
      if (!Array.isArray(state.memberProfiles)) state.memberProfiles = [];
      const list = state.memberProfiles;
      const idx = list.findIndex(p => String(p.id) === String(regMemberEditDraft.id));
      if (idx === -1) {
        showToast('सदस्य नोंद सापडली नाही — कृपया पुन्हा शोधा', 'error');
        return;
      }
      const existing = list[idx];
      const memberOnly = isMemberRole();
      if (memberOnly && !isOwnMemberProfile(existing)) {
        showToast('तुम्ही फक्त तुमच्या स्वतःच्या कुटुंबाची माहिती एडिट करू शकता.', 'error');
        return;
      }

      const fullName = memberOnly ? String(existing.fullName || '').trim() : String(regMemberEditDraft.fullName || '').trim();
      const age = memberOnly ? String(existing.age || '').trim() : String(regMemberEditDraft.age || '').trim();
      const mobile = memberOnly ? sanitizeMobile10(existing.mobile || userSession.mobile) : sanitizeMobile10(regMemberEditDraft.mobile);
      const primaryEmail = memberOnly ? String(existing.email || '').trim() : String(regMemberEditDraft.email || '').trim();

      if (!fullName || !isValidMobile10(mobile)) {
        showToast('कृपया अचूक नाव व १० अंकी मोबाईल क्रमांक भरा.', 'error');
        return;
      }
      if (!memberOnly && !isValidEmailAddress(primaryEmail)) {
        showToast('कृपया वैध ईमेल पत्ता (@ सह) टाका.', 'error');
        return;
      }

      const draftFam = Array.isArray(regMemberEditDraft.familyMembers) ? regMemberEditDraft.familyMembers : [];
      for (let fi = 0; fi < draftFam.length; fi++) {
        const fm = draftFam[fi];
        if (!fm || !String(fm.name || '').trim()) continue;
        const fmMobRaw = String(fm.mobile || '').trim();
        if (fmMobRaw && !isValidMobile10(sanitizeMobile10(fmMobRaw))) {
          showToast(`कुटुंब सदस्य #${fi + 1}: कृपया वैध १० अंकी मोबाईल नंबर टाका.`, 'error');
          return;
        }
        if (!isValidEmailAddress(fm.email)) {
          showToast(`कुटुंब सदस्य #${fi + 1}: कृपया वैध ईमेल (@ सह) टाका.`, 'error');
          return;
        }
      }

      const taluka = memberOnly ? String(existing.taluka || '').trim() : String(regMemberEditDraft.taluka || '').trim();
      const gav = memberOnly ? String(existing.gav || '').trim() : String(regMemberEditDraft.gav || '').trim();
      const address = memberOnly ? String(existing.address || '').trim() : String(regMemberEditDraft.address || '').trim();
      const area = memberOnly ? String(existing.area || '').trim() : String(regMemberEditDraft.area || '').trim();
      const memberObj = { taluka, gav, address, area };

      const cleanedFamily = draftFam
        .map(m => {
          const loc = resolveFamilyMemberLocation(m, memberObj);
          return {
            name: String(m.name || '').trim(),
            relation: String(m.relation || '').trim(),
            age: String(m.age || '').trim(),
            gender: String(m.gender || '').trim(),
            maritalStatus: String(m.maritalStatus || '').trim(),
            mobile: sanitizeMobile10(m.mobile),
            email: String(m.email || '').trim(),
            education: String(m.education || '').trim(),
            occupation: String(m.occupation || '').trim(),
            sameAsMember: m.sameAsMember !== false,
            taluka: loc.taluka,
            gav: loc.gav,
            address: loc.address,
            area: loc.area
          };
        })
        .filter(m => m.name !== '');

      const updatedProfile = {
        ...existing,
        fullName,
        age,
        gender: memberOnly ? String(existing.gender || '').trim() : String(regMemberEditDraft.gender || '').trim(),
        maritalStatus: memberOnly ? String(existing.maritalStatus || '').trim() : String(regMemberEditDraft.maritalStatus || '').trim(),
        mobile,
        email: primaryEmail,
        taluka,
        gav,
        address,
        area,
        education: memberOnly ? String(existing.education || '').trim() : String(regMemberEditDraft.education || '').trim(),
        occupation: memberOnly ? String(existing.occupation || '').trim() : String(regMemberEditDraft.occupation || '').trim(),
        familyMembers: cleanedFamily,
        updatedAt: Date.now()
      };

      list[idx] = updatedProfile;
      state.memberProfiles = list;

      if (Array.isArray(state.memberAccounts)) {
        const matchAcc = state.memberAccounts.find(a =>
          a && ((updatedProfile.membershipId && String(a.membershipId || '').trim().toUpperCase() === String(updatedProfile.membershipId).trim().toUpperCase()) ||
          (mobile && normMobile10(a.mobile) === mobile))
        );
        if (matchAcc) {
          matchAcc.profileDraft = { ...(matchAcc.profileDraft || {}), familyMembers: cleanedFamily };
          matchAcc.updatedAt = Date.now();
        }
      }

      regMemberFoundId = updatedProfile.id;
      regMemberEditMode = false;
      regMemberEditDraft = null;
      if (memberOnly && memberModeTab === 'edit') memberModeTab = '';

      saveState(true, memberOnly ? '✔ कुटुंब तपशील सेव्ह झाले (Approval साठी पाठवले)!' : '✔ सदस्याची माहिती सेव्ह झाली (Changes saved)!');
      renderAll();

      if (memberOnly && typeof submitMemberFamilyUpdateRequest === 'function') {
        submitMemberFamilyUpdateRequest(updatedProfile).catch(() => {});
      } else {
        setTimeout(() => syncWithGoogleDrive(true), 200);
      }
    }

    function renderTalukaOptions(selectedVal) {
      return `<option value="">-- तालुका निवडा --</option>` +
        SINDHUDURG_TALUKAS.map(t => `<option value="${esc(t)}" ${selectedVal === t ? 'selected' : ''}>${esc(t)}</option>`).join('');
    }

    function renderFamilyLocationSection(fm, idx, isEditMode) {
      const sameChecked = fm.sameAsMember !== false;
      const toggleFn = isEditMode ? `toggleRegEditFamilySame(${idx}, this.checked)` : `toggleMemberFormFamilySame(${idx}, this.checked)`;
      const updFn = (field, expr) => isEditMode
        ? `updateRegEditFamilyRow(${idx}, '${field}', ${expr})`
        : `updateMemberFormFamilyRow(${idx}, '${field}', ${expr})`;

      return `
        <div class="pt-2.5 border-t border-stone-200/80 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label class="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
              <input type="checkbox" ${sameChecked ? 'checked' : ''} onchange="${toggleFn}" class="rounded border-stone-300 text-navy" />
              <span>सदस्याप्रमाणेच तालुका, गाव, निवासी पत्ता व Area (Same as Member)</span>
            </label>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              sameChecked
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-900 border border-amber-200'
            }">
              ${sameChecked ? '✔ सदस्याप्रमाणेच' : '✎ वेगळी माहिती'}
            </span>
          </div>
          ${sameChecked
            ? `<p class="text-[11px] text-gray-500">मुख्य सदस्याची गाव, पत्ता, तालुका व Area माहिती आपोआप लागू होईल (पुन्हा भरण्याची गरज नाही).</p>`
            : `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                <div>
                  <label class="block text-[11px] font-medium text-gray-700 mb-1">तालुका (सिंधुदुर्ग)</label>
                  <select onchange="${updFn('taluka', 'this.value')}" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                    ${renderTalukaOptions(fm.taluka)}
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-medium text-gray-700 mb-1">गाव (Gav)</label>
                  <input type="text" value="${esc(fm.gav)}" placeholder="मूळ गाव" oninput="${updFn('gav', 'this.value')}"
                    class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
                </div>
                <div>
                  <label class="block text-[11px] font-medium text-gray-700 mb-1">परिसर / विभाग (Area)</label>
                  <input type="text" value="${esc(fm.area)}" placeholder="उदा. पालडी / नवरंगपुरा" oninput="${updFn('area', 'this.value')}"
                    class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
                </div>
                <div class="sm:col-span-2 lg:col-span-3">
                  <label class="block text-[11px] font-medium text-gray-700 mb-1">निवासी पत्ता (Resident Address)</label>
                  <input type="text" value="${esc(fm.address)}" placeholder="निवासी पत्ता" oninput="${updFn('address', 'this.value')}"
                    class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
                </div>
              </div>`
          }
        </div>
      `;
    }

    function renderNewMemberRegistrationForm() {
      if (!newMemberFormOpen) return '';

      const famRowsHtml = memberFormFamilyRows.map((fm, idx) => `
        <div class="p-3.5 sm:p-4 rounded-xl bg-stone-50/90 border border-stone-200 space-y-3">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-stone-200/80">
            <span class="text-xs font-bold text-navy">👨‍👩‍👧‍👦 कुटुंब सदस्य #${idx + 1}</span>
            <button type="button" onclick="removeMemberFormFamilyRow(${idx})" title="कुटुंब सदस्य काढा (Remove Family Member)"
              class="px-2.5 py-1 text-xs font-semibold text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50">
              🗑️ काढा
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">नाव (Name) *</label>
              <input type="text" value="${esc(fm.name)}" placeholder="सदस्याचे पूर्ण नाव"
                oninput="updateMemberFormFamilyRow(${idx}, 'name', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">सदस्यासोबत नाते (Relation with Member) *</label>
              <select onchange="updateMemberFormFamilyRow(${idx}, 'relation', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderRelationOptions(fm.relation)}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">वय (Age — फक्त वर्षे)</label>
              <input type="number" min="0" max="120" value="${esc(fm.age)}" placeholder="उदा. 34"
                oninput="updateMemberFormFamilyRow(${idx}, 'age', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">लिंग (Gender)</label>
              <select onchange="updateMemberFormFamilyRow(${idx}, 'gender', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderGenderOptions(fm.gender)}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">वैवाहिक स्थिती (Marital Status)</label>
              <select onchange="updateMemberFormFamilyRow(${idx}, 'maritalStatus', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderMaritalStatusOptions(fm.maritalStatus)}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">मोबाईल क्रमांक (Mobile Number)</label>
              <input type="tel" inputmode="numeric" maxlength="10" value="${esc(fm.mobile)}" placeholder="१० अंकी मोबाईल नंबर"
                oninput="this.value=sanitizeMobile10(this.value); updateMemberFormFamilyRow(${idx}, 'mobile', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">शिक्षण (Education)</label>
              <input type="text" value="${esc(fm.education)}" placeholder="उदा. B.Com / B.E. / HSC"
                oninput="updateMemberFormFamilyRow(${idx}, 'education', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">व्यवसाय / नोकरी (Occupation)</label>
              <input type="text" value="${esc(fm.occupation)}" placeholder="व्यवसाय किंवा नोकरी"
                oninput="updateMemberFormFamilyRow(${idx}, 'occupation', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-gray-700 mb-1">ईमेल (Email — @ सह, पर्यायी)</label>
              <input type="email" value="${esc(fm.email || '')}" placeholder="उदा. name@example.com"
                oninput="updateMemberFormFamilyRow(${idx}, 'email', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
          </div>

          ${renderFamilyLocationSection(fm, idx, false)}
        </div>
      `).join('');

      return `
        <div class="p-4 sm:p-5 rounded-xl border border-stone-200 bg-white space-y-5">
          <div class="pb-2.5 border-b border-stone-200">
            <h3 class="text-sm sm:text-base font-bold text-navy">👤 मुख्य सदस्याची माहिती (Primary Member Details)</h3>
            <p class="text-[11px] text-gray-500 mt-0.5">* चिन्हांकित माहिती भरणे आवश्यक आहे. गाव व पत्ता कुटुंबासाठी आपोआप लागू होईल.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">नाव (Name) *</label>
              <input id="mp-member-name" type="text" value="${esc(memberFormState.fullName)}" placeholder="सदस्याचे पूर्ण नाव"
                oninput="updateMemberFormField('fullName', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">वय (Age — फक्त वर्षे) *</label>
              <input id="mp-member-age" type="number" min="0" max="120" value="${esc(memberFormState.age)}" placeholder="उदा. 42"
                oninput="updateMemberFormField('age', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">लिंग (Gender)</label>
              <select onchange="updateMemberFormField('gender', this.value)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                <option value="">-- लिंग निवडा --</option>
                <option value="Male" ${memberFormState.gender === 'Male' ? 'selected' : ''}>पुरुष (Male)</option>
                <option value="Female" ${memberFormState.gender === 'Female' ? 'selected' : ''}>महिला (Female)</option>
                <option value="Other" ${memberFormState.gender === 'Other' ? 'selected' : ''}>इतर (Other)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">वैवाहिक स्थिती (Marital Status)</label>
              <select onchange="updateMemberFormField('maritalStatus', this.value)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                <option value="">-- स्थिती निवडा --</option>
                <option value="Married" ${memberFormState.maritalStatus === 'Married' ? 'selected' : ''}>विवाहित (Married)</option>
                <option value="Unmarried" ${memberFormState.maritalStatus === 'Unmarried' ? 'selected' : ''}>अविवाहित (Unmarried)</option>
                <option value="Widowed" ${memberFormState.maritalStatus === 'Widowed' ? 'selected' : ''}>विधवा / विधुर (Widowed)</option>
                <option value="Divorced" ${memberFormState.maritalStatus === 'Divorced' ? 'selected' : ''}>घटस्फोटित (Divorced)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">मोबाईल क्रमांक (Mobile Number) *</label>
              <input id="mp-member-mobile" type="tel" inputmode="numeric" maxlength="10" value="${esc(memberFormState.mobile)}" placeholder="१० अंकी मोबाईल नंबर"
                oninput="this.value=sanitizeMobile10(this.value); updateMemberFormField('mobile', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">तालुका (सिंधुदुर्ग)</label>
              <select id="mp-member-taluka" onchange="updateMemberFormField('taluka', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                ${renderTalukaOptions(memberFormState.taluka)}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">गाव (Gav)</label>
              <input id="mp-member-gav" type="text" value="${esc(memberFormState.gav)}" placeholder="मूळ गाव"
                oninput="updateMemberFormField('gav', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">परिसर / विभाग (Area)</label>
              <input id="mp-member-area" type="text" value="${esc(memberFormState.area)}" placeholder="उदा. पालडी / नवरंगपुरा"
                oninput="updateMemberFormField('area', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div class="sm:col-span-2 lg:col-span-3">
              <label class="block text-xs font-semibold text-gray-700 mb-1">निवासी पत्ता (Resident Address)</label>
              <input id="mp-member-address" type="text" value="${esc(memberFormState.address)}" placeholder="संपूर्ण निवासी पत्ता"
                oninput="updateMemberFormField('address', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">शिक्षण (Education)</label>
              <input id="mp-member-education" type="text" value="${esc(memberFormState.education)}" placeholder="उदा. B.Com / B.E. / Diploma"
                oninput="updateMemberFormField('education', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">व्यवसाय / नोकरी (Occupation)</label>
              <input id="mp-member-occupation" type="text" value="${esc(memberFormState.occupation)}" placeholder="व्यवसाय किंवा नोकरीचा तपशील"
                oninput="updateMemberFormField('occupation', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 mb-1">ईमेल (Email — @ सह, पर्यायी)</label>
              <input id="mp-member-email" type="email" value="${esc(memberFormState.email || '')}" placeholder="उदा. member@example.com"
                oninput="updateMemberFormField('email', this.value)"
                class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div class="space-y-3 pt-3 border-t border-stone-200">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="text-xs sm:text-sm font-bold text-navy">कुटुंबातील सदस्य (Family Members)</span>
                <span class="text-[11px] text-gray-500 ml-1.5">(${memberFormFamilyRows.length})</span>
              </div>
              <button type="button" onclick="addMemberFormFamilyRow()" title="नवीन कुटुंब सदस्य जोडा (Add Family Member)"
                class="px-3.5 py-1.5 text-xs font-semibold text-navy bg-navy-subtle border border-navy/25 rounded-lg hover:bg-navy hover:text-white transition">
                ➕ कुटुंब सदस्य जोडा
              </button>
            </div>
            <div class="space-y-3">
              ${famRowsHtml}
            </div>
          </div>

          <div class="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100">
            <span class="text-[11px] text-gray-500">नोंदणी झाल्यावर नोंदणीकृत मोबाईल नंबरने कधीही पाहता व एडिट करता येईल.</span>
            <button type="button" onclick="submitMemberFamilyDetails()" title="माहिती सेव्ह करा (Save Registration)"
              class="w-full sm:w-auto px-6 py-2.5 text-sm font-bold text-white bg-navy rounded-lg hover:bg-navy-light shadow-xs">
              💾 माहिती सेव्ह करा (Submit)
            </button>
          </div>
        </div>
      `;
    }

    function renderRegisteredMemberLookupView() {
      const list = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const myMob = normMobile10(userSession.mobile);
      const found = isMemberRole()
        ? (list.find(p => isOwnMemberProfile(p)) || null)
        : (regMemberFoundId ? list.find(p => p.id === regMemberFoundId) : null);

      const ownHeaderCardHtml = '';

      let detailsCardHtml = '';
      if (!isMemberRole() && found && !regMemberEditMode) {
        const famList = Array.isArray(found.familyMembers) ? found.familyMembers : [];
        detailsCardHtml = `
          <div class="p-4 sm:p-5 rounded-xl border border-stone-200 bg-white space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200">
              <div>
                <h3 class="text-base font-bold text-navy">${esc(found.fullName)}</h3>
                <p class="text-xs text-gray-500">मोबाईल: <strong>${esc(found.mobile)}</strong> • वय: <strong>${esc(found.age || '-')}</strong> वर्षे</p>
              </div>
              <button type="button" onclick="startEditRegisteredMember('${found.id}')" title="माहिती एडिट करा (Edit Details)"
                class="px-4 py-2 text-xs font-semibold text-white bg-navy rounded-lg hover:bg-navy-light shadow-xs">
                ✏️ Edit
              </button>
            </div>
          </div>
        `;
      } else if (found && regMemberEditMode && regMemberEditDraft) {
        const draftFamHtml = (regMemberEditDraft.familyMembers || []).map((fm, idx) => `
          <div class="p-3.5 sm:p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
            <div class="flex items-center justify-between gap-2 pb-2 border-b border-stone-200/80">
              <span class="text-xs font-bold text-navy">👨‍👩‍👧‍👦 कुटुंब सदस्य #${idx + 1}</span>
              <button type="button" onclick="removeRegEditFamilyRow(${idx})" title="कुटुंब सदस्य काढा (Remove Family Member)"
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
                <label class="block text-[11px] font-medium text-gray-700 mb-1">सदस्यासोबत नाते (Relation with Member) *</label>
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
                <label class="block text-[11px] font-medium text-gray-700 mb-1">मोबाईल क्रमांक (१० अंक)</label>
                <input type="tel" inputmode="numeric" maxlength="10" value="${esc(fm.mobile)}" oninput="this.value=sanitizeMobile10(this.value); updateRegEditFamilyRow(${idx}, 'mobile', this.value)"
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
              <div>
                <label class="block text-[11px] font-medium text-gray-700 mb-1">ईमेल (Email — @ सह, पर्यायी)</label>
                <input type="email" value="${esc(fm.email || '')}" placeholder="name@example.com" oninput="updateRegEditFamilyRow(${idx}, 'email', this.value)"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
            </div>
            ${renderFamilyLocationSection(fm, idx, true)}
          </div>
        `).join('');

        detailsCardHtml = `
          <div class="p-4 sm:p-5 rounded-xl border-2 border-navy bg-[#FFFDF9] space-y-4 shadow-md">
            <div class="flex items-center justify-between gap-2 pb-3 border-b border-stone-200">
              <h3 class="text-base font-bold text-navy">✏️ स्वतःच्या कुटुंबाची माहिती एडिट करा (Edit Own Family Details)</h3>
              <button type="button" onclick="cancelEditRegisteredMember()" title="बदल रद्द करा (Cancel)"
                class="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-100">
                ✕ रद्द करा
              </button>
            </div>

            ${isMemberRole() ? `
            <div class="smm-readonly-card p-3.5 sm:p-4 space-y-2 text-xs">
              <div class="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-stone-200">
                <span class="font-bold text-navy">🔒 मुख्य सदस्य तपशील (Read-Only)</span>
                <span class="text-[10.5px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">फक्त कुटुंबातील सदस्य बदलता येतील</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-gray-800">
                <div><span class="text-gray-500 block text-[10px]">नाव</span><strong>${esc(found.fullName || '-')}</strong></div>
                <div><span class="text-gray-500 block text-[10px]">Membership ID</span><strong class="font-mono text-navy">${esc(found.membershipId || userSession.membershipId || '-')}</strong></div>
                <div><span class="text-gray-500 block text-[10px]">मोबाईल</span><strong>${esc(found.mobile || '-')}</strong></div>
                <div><span class="text-gray-500 block text-[10px]">एरिया</span><strong>${esc(found.area || '-')}</strong></div>
                <div><span class="text-gray-500 block text-[10px]">गाव / तालुका</span><strong>${esc([found.gav, found.taluka].filter(Boolean).join(', ') || '-')}</strong></div>
                <div><span class="text-gray-500 block text-[10px]">व्यवसाय</span><strong>${esc(found.occupation || '-')}</strong></div>
              </div>
              <p class="text-[11px] text-gray-500">मुख्य सदस्य माहिती बदलायची असल्यास कृपया तुमच्या विभागातील कार्यकर्त्यांशी संपर्क साधा.</p>
            </div>
            ` : `            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1">नाव (Name) *</label>
                <input type="text" value="${esc(regMemberEditDraft.fullName)}" oninput="updateRegEditDraftField('fullName', this.value)"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1">वय (Age) *</label>
                <input type="number" min="0" max="120" value="${esc(regMemberEditDraft.age)}" oninput="updateRegEditDraftField('age', this.value)"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1">लिंग (Gender)</label>
                <select onchange="updateRegEditDraftField('gender', this.value)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                  <option value="">-- लिंग निवडा --</option>
                  <option value="Male" ${regMemberEditDraft.gender === 'Male' ? 'selected' : ''}>पुरुष (Male)</option>
                  <option value="Female" ${regMemberEditDraft.gender === 'Female' ? 'selected' : ''}>महिला (Female)</option>
                  <option value="Other" ${regMemberEditDraft.gender === 'Other' ? 'selected' : ''}>इतर (Other)</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1">वैवाहिक स्थिती (Marital Status)</label>
                <select onchange="updateRegEditDraftField('maritalStatus', this.value)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                  <option value="">-- स्थिती निवडा --</option>
                  <option value="Married" ${regMemberEditDraft.maritalStatus === 'Married' ? 'selected' : ''}>विवाहित (Married)</option>
                  <option value="Unmarried" ${regMemberEditDraft.maritalStatus === 'Unmarried' ? 'selected' : ''}>अविवाहित (Unmarried)</option>
                  <option value="Widowed" ${regMemberEditDraft.maritalStatus === 'Widowed' ? 'selected' : ''}>विधवा / विधुर (Widowed)</option>
                  <option value="Divorced" ${regMemberEditDraft.maritalStatus === 'Divorced' ? 'selected' : ''}>घटस्फोटित (Divorced)</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1">मोबाईल क्रमांक (Mobile Number) *</label>
                <input type="tel" value="${esc(regMemberEditDraft.mobile)}" ${isMemberRole() ? 'readonly' : ''} oninput="updateRegEditDraftField('mobile', this.value)"
                  class="w-full px-3 py-2 text-sm ${isMemberRole() ? 'bg-stone-100 text-gray-600 cursor-not-allowed' : 'bg-white'} border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1">तालुका (सिंधुदुर्ग)</label>
                <select onchange="updateRegEditDraftField('taluka', this.value)"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                  ${renderTalukaOptions(regMemberEditDraft.taluka)}
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1">गाव (Gav)</label>
                <input type="text" value="${esc(regMemberEditDraft.gav)}" oninput="updateRegEditDraftField('gav', this.value)"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-gray-700 mb-1">परिसर / विभाग (Area)</label>
                <input type="text" value="${esc(regMemberEditDraft.area)}" oninput="updateRegEditDraftField('area', this.value)"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div class="sm:col-span-2 lg:col-span-3">
                <label class="block text-xs font-semibold text-gray-700 mb-1">निवासी पत्ता (Resident Address)</label>
                <input type="text" value="${esc(regMemberEditDraft.address)}" oninput="updateRegEditDraftField('address', this.value)"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1">शिक्षण (Education)</label>
                <input type="text" value="${esc(regMemberEditDraft.education)}" oninput="updateRegEditDraftField('education', this.value)"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div class="sm:col-span-2">
                <label class="block text-xs font-semibold text-gray-700 mb-1">व्यवसाय / नोकरी (Occupation)</label>
                <input type="text" value="${esc(regMemberEditDraft.occupation)}" oninput="updateRegEditDraftField('occupation', this.value)"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
            </div>
            `}

            <div class="space-y-3 pt-2 border-t border-stone-200">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-navy">कुटुंबातील सदस्य (Family Members)</span>
                <button type="button" onclick="addRegEditFamilyRow()" title="कुटुंब सदस्य जोडा (Add Family Member)"
                  class="px-3 py-1.5 text-xs font-semibold text-navy bg-navy-subtle border border-navy/25 rounded-lg hover:bg-navy hover:text-white transition">
                  ➕ कुटुंब सदस्य जोडा
                </button>
              </div>
              <div class="space-y-3">
                ${draftFamHtml}
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" onclick="cancelEditRegisteredMember()" title="बदल रद्द करा (Cancel)"
                class="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-100">
                ✕ रद्द करा
              </button>
              <button type="button" onclick="saveEditedRegisteredMember()" title="बदल सेव्ह करा (Save Changes)"
                class="px-5 py-2 text-xs font-bold text-white bg-navy rounded-lg hover:bg-navy-light shadow-xs">
                💾 बदल सेव्ह करा (Save)
              </button>
            </div>
          </div>
        `;
      }

      if (isMemberRole()) {
        if (regMemberEditMode && detailsCardHtml) {
          return `
            <div class="space-y-4">
              ${detailsCardHtml}
            </div>
          `;
        }
        return typeof renderMemberDirectory === 'function'
          ? `<div class="space-y-4">${renderMemberDirectory()}</div>`
          : `<div class="space-y-4">${detailsCardHtml}</div>`;
      }

      return `
        <div class="space-y-4">
          <div class="p-4 sm:p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
            <label class="block text-xs font-bold text-navy">नोंदणीकृत संपर्क क्रमांक टाका (Registered Contact Number) *</label>
            <div class="flex flex-col sm:flex-row gap-2.5">
              <input id="reg-member-phone-input" type="tel" inputmode="numeric" maxlength="10" value="${esc(regMemberSearchPhone)}"
                placeholder="१० अंकी मोबाईल / संपर्क क्रमांक टाका"
                oninput="setRegMemberSearchPhone(this.value)"
                onkeydown="if(event.key==='Enter') searchRegisteredMemberByPhone()"
                class="flex-1 px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              <div class="flex gap-2">
                <button type="button" onclick="searchRegisteredMemberByPhone()" title="संपर्क क्रमांकावरून माहिती शोधा (Search)"
                  class="flex-1 sm:flex-initial px-5 py-2 text-sm font-bold text-white bg-navy rounded-lg hover:bg-navy-light shadow-xs whitespace-nowrap">
                  🔍 माहिती पहा (Search)
                </button>
                ${regMemberSearchPhone || regMemberFoundId || regMemberLookupError ? `
                <button type="button" onclick="clearRegisteredSearch()" title="शोध साफ करा (Clear)"
                  class="px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-100 whitespace-nowrap">
                  ✕ साफ करा
                </button>` : ''}
              </div>
            </div>
            ${regMemberLookupError ? `<p class="text-xs text-red-600 font-semibold">${esc(regMemberLookupError)}</p>` : ''}
          </div>
          ${detailsCardHtml}
        </div>
      `;
    }


    function buildSammelanNirdeshikaHTML() {
      let qrImgHtml = '';
      try {
        if (typeof qrcode === 'function') {
          const qr = qrcode(0, 'M');
          qr.addData('Sindhudurg Mitra Mandal Trust, Ahmedabad - 20ve Varshik Sneh Sammelan 2027 (24 Jan 2027, Narottam Zaveri Hall, Paldi)');
          qr.make();
          qrImgHtml = qr.createImgTag(3, 4).replace('<img ', '<img alt="QR Code" class="w-20 h-20 sm:w-24 sm:h-24 object-contain" ');
        }
      } catch (e) {}

      return `
        <div id="sammelan-nirdeshika-card" class="bg-white border-2 border-gray-800 rounded-xl p-3 sm:p-5 shadow-sm text-gray-900 space-y-3">
          <div class="border border-gray-700 rounded-lg p-3 sm:p-5 space-y-3.5">
            <!-- Header Row -->
            <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-gray-300">
              <div class="flex flex-col items-center shrink-0">
                <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-gray-800 p-1 bg-white">
                  <img src="${OFFICIAL_LOGO_URL}" alt="सिंधुदुर्ग मित्र मंडळ लोगो" class="w-full h-full object-contain rounded-full" />
                </div>
                <span class="mt-1 px-2 py-0.5 text-[10px] font-bold border border-gray-700 rounded">अहमदाबाद.</span>
              </div>

              <div class="text-center flex-1 space-y-1">
                <h2 class="text-xl sm:text-3xl font-extrabold tracking-tight text-gray-900">सिंधुदुर्ग मित्र मंडळ ट्रस्ट</h2>
                <div class="inline-block px-5 py-0.5 text-xs sm:text-sm font-bold border-2 border-gray-800 rounded-full">अहमदाबाद.</div>
                <div>
                  <span class="inline-block px-3 py-0.5 text-[11px] sm:text-xs font-semibold border border-gray-700 bg-gray-50">
                    Reg. No. F/23245/Ahmedabad. Dt. 30-10-2026
                  </span>
                </div>
                <div class="pt-1">
                  <span class="inline-block px-4 py-1 text-sm sm:text-lg font-extrabold border-y-2 border-gray-900 bg-gray-100">
                    २० वे वार्षिक स्नेह संमेलन
                  </span>
                </div>
              </div>

              <div class="shrink-0 flex flex-col items-center">
                <div class="p-1 border border-gray-700 rounded bg-white">
                  ${qrImgHtml || '<div class="w-20 h-20 flex items-center justify-center text-[10px] text-gray-500 border border-dashed border-gray-400">QR Code</div>'}
                </div>
              </div>
            </div>

            <!-- Date & Venue Box -->
            <div class="border-2 border-gray-800 rounded-md p-2.5 sm:p-3 bg-gray-50/70 text-xs sm:text-sm space-y-1">
              <div><strong>दिनांक व वेळ :</strong> २४ जानेवारी २०२७, रविवार, दुपारी १-०० वाजता</div>
              <div><strong>स्थळ :</strong> “नरोत्तम झवेरी हॉल”, पालडी पोलीस चौकीजवळ, म्युझियम रोड, भक्ताचार्य रोड, कोचरब, पालडी, अहमदाबाद - ३८०००६.</div>
            </div>

            <!-- Greeting Paragraph -->
            <div class="text-xs sm:text-sm leading-relaxed space-y-1.5">
              <div class="font-bold">श्री रा. रा.,</div>
              <p>
                सिंधुदुर्ग मित्र मंडळ ट्रस्ट चा वार्षिक स्नेहसंमेलनाचा कार्यक्रम दि. <strong>२४ जानेवारी २०२७, रविवारी दुपारी २-०० वाजता</strong> “नरोत्तम झवेरी हॉल”, पालडी, अहमदाबाद येथे आयोजित करण्यात येणार आहे. सर्व समाज बांधवांनी आपल्या कुटुंबासह उपस्थित राहून कार्यक्रम आनंद, उत्साहाने व शांतीने पार पाडण्यास सहकार्य द्यावे ही नम्र विनंती.
              </p>
            </div>

            <!-- Program Outline -->
            <div class="space-y-1.5">
              <h4 class="text-xs sm:text-sm font-extrabold border-b border-gray-400 pb-0.5 inline-block">कार्यक्रमाची रूपरेषा</h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs sm:text-sm">
                <div>(१) कार्यक्रमाचा प्रारंभ - दीप प्रागट्य व स्मरणांजली</div>
                <div>(४) सांस्कृतिक कार्यक्रम व बक्षीस समारंभ</div>
                <div>(२) प्रमुख पाहुणे व वरिष्ठ नागरिकांचे स्वागत व संभाषण</div>
                <div>(५) हळदीकुंकूचा कार्यक्रम</div>
                <div>(३) शालेय विद्यार्थ्यांचा सत्कार व बक्षीस समारंभ</div>
                <div>(६) अल्पाहार</div>
              </div>
            </div>

            <!-- Instructions -->
            <div class="space-y-1.5">
              <h4 class="text-xs sm:text-sm font-extrabold border-b border-gray-400 pb-0.5 inline-block">सूचना</h4>
              <ol class="space-y-1.5 text-xs sm:text-sm leading-relaxed">
                <li><strong>(१)</strong> कार्यक्रमास वेळेवर हजर राहावे.</li>
                <li><strong>(२)</strong> कोणत्याही कार्यक्रमात फेरबदल करण्याचा हक्क समाजाचा राहील.</li>
                <li><strong>(३)</strong> वार्षिक वर्गणी <strong>५००/- रुपये</strong> आहे, त्यामध्ये फक्त एक हळदीकुंकू ल्हाणीचा पास देण्यात येईल. अतिरिक्त ल्हाणीच्या पासाकरिता प्रत्येकी <strong>५०/- रुपये</strong> आकारले जातील याची नोंद घ्यावी. तसेच वर्गणी हॉलवर घेण्यात येणार नाही. स्वतःचे पास एरिया कार्यकर्त्यांकडून मिळवून घ्यावेत; वर्गणी भरल्याची पावती आणि पास न चुकता संमेलनाला येताना घेऊन यावेत.</li>
                <li><strong>(४)</strong> हळदीकुंकूची ल्हाणी हॉलवरच देण्यात येतील.</li>
                <li><strong>(५)</strong> <strong>मार्च २०२६</strong> ची १० वी (६५% च्या वर) व १२ वी (६०% च्या वर) प्रथम प्रयत्नात पास झालेल्या व ग्रॅज्युएशन प्रथम श्रेणीत (फर्स्ट क्लास) कम्प्लीट झालेल्या विद्यार्थ्यांचा सत्कार करण्यात येईल. मार्कशीटची झेरॉक्स कॉपी स्वतःची सही करून व मोबाईल नंबर लिहून दि. <strong>१५ जानेवारी</strong> पूर्वी कार्यकर्त्याकडे जमा करावी.</li>
                <li><strong>(६)</strong> सांस्कृतिक कार्यक्रमात भाग घेण्यासाठी आपली नावे <strong>श्री रुपेश राऊळ - M. 84603 00774</strong> यांच्याकडे आणि शालेय विद्यार्थ्यांनी आपली नावे <strong>श्री मनिष खानोलकर - M. 9724478030</strong> यांच्याकडे दि. <strong>१५ जानेवारी</strong> पर्यंत नोंदवावीत. त्यानंतर नावे घेण्यात येणार नाहीत. सांस्कृतिक कार्यक्रमाकरिता फक्त २० मुले-मुली भाग घेऊ शकतील. जास्त नावे घेण्यात येणार नाहीत.</li>
                <li><strong>(७)</strong> लक्की ड्रॉ ठेवण्यात आलेला आहे. त्याची कूपन नरोत्तम झवेरी हॉलवर दुपारी <strong>२-०० ते ३-००</strong> पर्यंत देण्यात येतील. कूपन घेण्यासाठी आपली पैसे भरलेली पावती दाखवावी.</li>
              </ol>
            </div>

            <!-- Office Bearers Footer -->
            <div class="pt-3 border-t-2 border-gray-800">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs sm:text-sm">
                <div>
                  <div class="font-bold">श्री संतोष गावडे - अध्यक्ष</div>
                  <div class="text-gray-700">(मो. 99740 14229)</div>
                </div>
                <div>
                  <div class="font-bold">श्री रविकांत गावडे - उपाध्यक्ष</div>
                  <div class="text-gray-700">(मो. 99138 10081)</div>
                </div>
                <div>
                  <div class="font-bold">श्री हेमंत राणे - सेक्रेटरी</div>
                  <div class="text-gray-700">(मो. 99250 64071)</div>
                </div>
                <div>
                  <div class="font-bold">श्री सुधीर पेडणेकर - खजानची</div>
                  <div class="text-gray-700">(मो. 99980 02187)</div>
                </div>
                <div>
                  <div class="font-bold">श्री कृणाल परब - सह खजानची</div>
                  <div class="text-gray-700">(मो. 90338 28837)</div>
                </div>
                <div>
                  <div class="font-bold">श्री रुपेश राऊळ - सह सेक्रेटरी</div>
                  <div class="text-gray-700">(मो. 84603 00774)</div>
                </div>
              </div>
              <div class="mt-3 text-center">
                <span class="inline-block px-5 py-1 text-sm sm:text-base font-extrabold border-2 border-gray-900 rounded-full">
                  सिंधुदुर्ग मित्र मंडळ ट्रस्ट
                </span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function renderMemberSammelanInfoAndPassView() {
      const sam = getActiveSammelan();
      const td = state.trustDetails || {};
      const isCompleted = sam.status === 'completed';
      const loginMob10 = normMobile10(userSession.mobile);

      const vList = (sam.registrations && sam.registrations.vargani) || [];
      const myVarganiRecords = loginMob10
        ? vList.filter(v => normMobile10(v.mobile) === loginMob10)
        : [];

      let memberVarganiHtml = '';
      if (!myVarganiRecords.length) {
        memberVarganiHtml = `
          <div class="p-4 rounded-xl border border-amber-200 bg-amber-50/70 text-xs text-amber-950 space-y-1">
            <div class="font-bold">या संमेलनासाठी तुमची वर्गणी नोंद अद्याप आढळली नाही.</div>
            <div>लॉगिन मोबाईल: <strong>${esc(loginMob10 || '-')}</strong> • तुम्ही वर्गणी भरली असल्यास आपल्या विभागातील कार्यकर्त्याशी संपर्क साधा.</div>
          </div>
        `;
      } else {
        memberVarganiHtml = myVarganiRecords.map(rec => {
          const parts = getVarganiParts(rec);
          const isPaid = rec.status === 'Paid';
          const disableDocs = isCompleted;

          return `
            <div class="p-4 sm:p-5 rounded-2xl border ${isPaid ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/50'} space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2.5">
                <div>
                  <div class="text-xs text-gray-500">सदस्याचे नाव:</div>
                  <div class="text-base font-bold text-navy">${esc(rec.name)}</div>
                  <div class="text-[11px] text-gray-600">पावती क्र.: <strong class="font-mono">${esc(rec.receiptNo || '-')}</strong> • कुटुंब व्यक्ती: <strong>${rec.familyCount}</strong></div>
                </div>
                <div class="text-right">
                  <div class="text-sm font-bold text-navy">${formatINR(parts.totalAmt)}</div>
                  <span class="inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-full ${isPaid ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300'}">
                    ${isPaid ? '✔ वर्गणी जमा (Paid)' : '⏳ पेमेंट बाकी (Pending)'}
                  </span>
                </div>
              </div>

              ${disableDocs ? `
                <div class="p-3 rounded-xl bg-gray-100 border border-gray-300 text-xs text-gray-700 font-semibold">
                  🔒 हे संमेलन पूर्ण झाले आहे (Completed). त्यामुळे या संमेलनाची पावती आणि हळदीकुंकू पास सुविधा बंद (Disabled) करण्यात आली आहे.
                </div>
                <div class="flex flex-wrap gap-2">
                  <button type="button" disabled class="px-4 py-2 text-xs font-bold text-gray-400 bg-gray-200 border border-gray-300 rounded-full cursor-not-allowed">
                    🧾 वर्गणी पावती (Disabled)
                  </button>
                  <button type="button" disabled class="px-4 py-2 text-xs font-bold text-gray-400 bg-gray-200 border border-gray-300 rounded-full cursor-not-allowed">
                    🎟️ हळदीकुंकू पास (Disabled)
                  </button>
                </div>
              ` : `
                <div class="flex flex-wrap items-center gap-2.5">
                  <button type="button" onclick="openReceiptModal('${rec.id}')"
                    class="px-4 py-2 text-xs font-bold text-white bg-navy rounded-full hover:bg-navy-light shadow-xs">
                    🧾 वर्गणी पावती पहा / डाउनलोड करा
                  </button>
                  ${isPaid ? `
                    <button type="button" onclick="openHaldiPassModal('${rec.id}')"
                      class="px-4 py-2 text-xs font-bold text-amber-950 bg-amber-100 border border-amber-300 rounded-full hover:bg-amber-200">
                      🎟️ हळदीकुंकू पास पहा (${parts.totalPasses} पास)
                    </button>
                  ` : `
                    <span class="text-[11px] text-amber-800 font-semibold">वर्गणी जमा (Paid) झाल्यावर हळदीकुंकू पास येथे दिसेल.</span>
                  `}
                </div>
              `}
            </div>
          `;
        }).join('');
      }

      return `
        <div class="space-y-4 ufx-animate-page">
          <div class="p-4 sm:p-6 rounded-2xl border border-gold/40 bg-white shadow-xs space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-3">
              <div>
                <span class="text-[11px] font-bold uppercase tracking-wider text-bhagwa-dark">वार्षिक स्नेहसंमेलन माहिती</span>
                <h3 class="text-lg sm:text-xl font-bold text-navy mt-0.5">${esc(sam.title)}</h3>
              </div>
              <span class="px-3 py-1 text-xs font-bold rounded-full ${isCompleted ? 'bg-gray-200 text-gray-700 border border-gray-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'}">
                ${isCompleted ? '🔒 संमेलन पूर्ण झाले' : '● संमेलन नियोजित / चालू'}
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div class="p-3 rounded-xl bg-[#FAF7F3] border border-[#EAE4DC]">
                <div class="text-gray-500 font-semibold">📅 संमेलन दिनांक व वेळ:</div>
                <div class="text-sm font-bold text-gray-900 mt-0.5">${esc(sam.eventDate || '-')}</div>
              </div>
              <div class="p-3 rounded-xl bg-[#FAF7F3] border border-[#EAE4DC]">
                <div class="text-gray-500 font-semibold">📍 संमेलन स्थळ (Address):</div>
                <div class="text-sm font-bold text-gray-900 mt-0.5">${esc(sam.venue || '-')}</div>
              </div>
              <div class="p-3 rounded-xl bg-[#FAF7F3] border border-[#EAE4DC]">
                <div class="text-gray-500 font-semibold">🏛️ आयोजक संस्था:</div>
                <div class="text-xs font-bold text-navy mt-0.5">${esc(td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust')}</div>
                <div class="text-[11px] text-gray-600">Reg. No.: ${esc(td.regNo || 'GUJ/23664/AHMEDABAD')}</div>
              </div>
              <div class="p-3 rounded-xl bg-[#FAF7F3] border border-[#EAE4DC]">
                <div class="text-gray-500 font-semibold">📞 संपर्क व कार्यालय:</div>
                <div class="text-xs font-semibold text-gray-800 mt-0.5">${esc(td.officeAddress || 'अहमदाबाद, गुजरात • malvanisamaj219@gmail.com')}</div>
              </div>
            </div>
          </div>

          <div class="space-y-2.5">
            <h4 class="text-sm font-bold text-navy">📜 अधिकृत संमेलन निर्देशिका / निमंत्रण पत्रिका:</h4>
            ${buildSammelanNirdeshikaHTML()}
          </div>

          <div class="space-y-2.5">
            <h4 class="text-sm font-bold text-navy">🧾 तुमची वर्गणी पावती व हळदीकुंकू पास:</h4>
            ${memberVarganiHtml}
          </div>
        </div>
      `;
    }

    let memberMarksheetUploadData = '';
    let memberMarksheetUploadName = '';
    let staffMarksheetUploadData = '';
    let staffMarksheetUploadName = '';

    function compressMarksheetImageFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('File read failed'));
        reader.onload = function (ev) {
          const img = new Image();
          img.onerror = () => resolve(ev.target.result || '');
          img.onload = function () {
            try {
              const maxDim = 900;
              let w = img.width;
              let h = img.height;
              if (w > maxDim || h > maxDim) {
                if (w >= h) {
                  h = Math.round((h * maxDim) / w);
                  w = maxDim;
                } else {
                  w = Math.round((w * maxDim) / h);
                  h = maxDim;
                }
              }
              const canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d');
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, w, h);
              ctx.drawImage(img, 0, 0, w, h);
              resolve(canvas.toDataURL('image/jpeg', 0.72));
            } catch (e) {
              resolve(ev.target.result || '');
            }
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    async function handleStudentMarksheetFileChange(source, inputEl) {
      const file = inputEl && inputEl.files && inputEl.files[0];
      const previewId = source === 'member' ? 'ms-marksheet-preview' : 's-marksheet-preview';
      const previewEl = document.getElementById(previewId);
      if (!file) {
        if (source === 'member') { memberMarksheetUploadData = ''; memberMarksheetUploadName = ''; }
        else { staffMarksheetUploadData = ''; staffMarksheetUploadName = ''; }
        if (previewEl) previewEl.innerHTML = '';
        return;
      }
      const minCertBytes = 20 * 1024;
      const maxCertBytes = 100 * 1024;
      const fileSizeKb = (file.size / 1024).toFixed(1);
      if (file.size < minCertBytes || file.size > maxCertBytes) {
        if (source === 'member') { memberMarksheetUploadData = ''; memberMarksheetUploadName = ''; }
        else { staffMarksheetUploadData = ''; staffMarksheetUploadName = ''; }
        if (previewEl) {
          previewEl.innerHTML = `<div class="mt-1.5 p-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">⚠️ प्रमाणपत्र / गुणपत्रिका फाईलची साईझ २० KB ते १०० KB दरम्यान असावी! (सध्याची साईझ: ${fileSizeKb} KB)</div>`;
        }
        showToast(`फाईल साईझ २० KB ते १०० KB दरम्यान असावी! (निवडलेली फाईल: ${fileSizeKb} KB)`, true);
        inputEl.value = '';
        return;
      }
      try {
        const compressed = await compressMarksheetImageFile(file);
        if (source === 'member') {
          memberMarksheetUploadData = compressed;
          memberMarksheetUploadName = file.name;
        } else {
          staffMarksheetUploadData = compressed;
          staffMarksheetUploadName = file.name;
          const msSel = document.getElementById('s-marksheet');
          if (msSel) msSel.value = 'होय';
        }
        if (previewEl) {
          previewEl.innerHTML = `
            <div class="mt-2 flex items-center gap-2.5 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
              <img src="${compressed}" alt="Marksheet Preview" class="w-12 h-12 object-cover rounded border border-emerald-300 shrink-0" />
              <span class="truncate">✔ गुणपत्रिका फोटो तयार आहे (${esc(file.name)})</span>
            </div>`;
        }
        showToast('✔ गुणपत्रिका फोटो अपलोड व कॉम्प्रेस झाला!');
      } catch (err) {
        console.error(err);
        showToast('फोटो वाचताना अडचण आली — कृपया पुन्हा प्रयत्न करा.', true);
      }
    }

    function viewStudentMarksheetModal(studentId) {
      const r = (state.registrations.students || []).find(x => x.id === studentId);
      if (!r || !r.marksheetPhoto) {
        showToast('या विद्यार्थ्याच्या नोंदीत गुणपत्रिका फोटो उपलब्ध नाही.', true);
        return;
      }
      const titleEl = document.getElementById('pro-doc-modal-title');
      const bodyEl = document.getElementById('pro-doc-modal-body');
      const modal = document.getElementById('pro-doc-modal');
      if (!modal || !bodyEl) return;
      if (titleEl) titleEl.textContent = `🎓 गुणपत्रिका फोटो — ${r.name}`;
      bodyEl.innerHTML = `
        <div id="student-marksheet-doc" class="space-y-3 text-xs bg-white p-3 rounded-xl border border-stone-200">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-lg bg-stone-50 border border-stone-200">
            <div><span class="text-gray-500 block text-[10px]">विद्यार्थी</span><strong class="text-navy">${esc(r.name)}</strong></div>
            <div><span class="text-gray-500 block text-[10px]">पालक</span><strong>${esc(r.parent || '-')}</strong></div>
            <div><span class="text-gray-500 block text-[10px]">परीक्षा / निकाल</span><strong>${esc(r.exam)} • ${esc(r.result || '-')}</strong></div>
            <div><span class="text-gray-500 block text-[10px]">संपर्क</span><strong>${esc(r.mobile || '-')}</strong></div>
          </div>
          <div class="rounded-xl overflow-hidden border border-stone-200 bg-stone-50 text-center p-2">
            <img src="${r.marksheetPhoto}" alt="Marksheet" class="max-h-[60vh] mx-auto rounded-lg object-contain shadow-xs" />
          </div>
        </div>
      `;
      const pngBtn = document.getElementById('pro-doc-png-btn');
      if (pngBtn) {
        pngBtn.onclick = () => {
          const a = document.createElement('a');
          a.href = r.marksheetPhoto;
          a.download = `Marksheet_${String(r.name || 'Student').replace(/\s+/g, '_')}.jpg`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        };
      }
      const printBtn = document.getElementById('pro-doc-print-btn');
      if (printBtn) {
        printBtn.onclick = () => {
          const pr = document.getElementById('print-report-container');
          if (pr) pr.innerHTML = bodyEl.innerHTML;
          window.print();
        };
      }
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function renderMemberCulturalView() {
      const myMob = normMobile10(userSession.mobile);
      const allCultural = Array.isArray(state.registrations.cultural) ? state.registrations.cultural : [];
      const myEntries = allCultural.filter(r =>
        (myMob && (normMobile10(r.contact) === myMob || normMobile10(r.submittedByMobile) === myMob))
      );

      return `
        <div class="space-y-4">
          <div class="p-4 sm:p-5 rounded-2xl border border-gold/35 bg-white shadow-xs space-y-4">
            <div class="pb-2.5 border-b border-stone-200">
              <h3 class="text-sm sm:text-base font-bold text-navy">🎭 सांस्कृतिक कार्यक्रम सहभाग नोंदणी (Cultural Participation)</h3>
              <p class="text-xs text-gray-500 mt-0.5">नृत्य, गाणे, नाटिका किंवा इतर सादरीकरणासाठी सहभागी सदस्यांची माहिती येथे नोंदवा.</p>
            </div>
            ${(() => {
              const heads = getCommitteeContactsByType('cultural');
              const maxCulturalLimit = getCulturalMaxLimit();
              const isFull = allCultural.length >= maxCulturalLimit;
              const contactInfo = getCommitteeHeadDisplayText('cultural', 'श्री रुपेश राऊळ (मो. 84603 00774)');
              let html = '';
              if (heads.length) {
                html += `<div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  📲 <strong>सांस्कृतिक समिती जबाबदार कार्यकर्ता:</strong> ${heads.map(h => `<strong>${esc(h.memberName)}</strong> (📱 ${esc(h.mobile)})`).join(' • ')} — फॉर्म सबमिट केल्यावर थेट त्यांच्या WhatsApp वर मेसेज जाईल.
                </div>`;
              }
              if (isFull) {
                html += `<div class="p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-800 font-semibold leading-relaxed">
                  ⚠️ <strong>नोंदणी मर्यादा पूर्ण (${allCultural.length}/${maxCulturalLimit}):</strong> सांस्कृतिक कार्यक्रमासाठी ${maxCulturalLimit} नावे पूर्ण झाली आहेत. नवीन नाव नोंदवण्यासाठी कृपया दिलेल्या कार्यकर्त्याशी संपर्क साधा: <strong>${esc(contactInfo)}</strong>
                </div>`;
              } else {
                html += `<div class="text-[11px] font-semibold text-navy bg-navy-subtle/60 border border-navy/20 px-3 py-1.5 rounded-lg inline-block">
                  सध्याच्या सांस्कृतिक नोंदी: <strong>${allCultural.length} / ${maxCulturalLimit}</strong> (बाकी जागा: ${Math.max(0, maxCulturalLimit - allCultural.length)})
                </div>`;
              }
              return html;
            })()}

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div class="sm:col-span-2 lg:col-span-2">
                <label class="block font-semibold text-gray-700 mb-1">कलाकार / ग्रुपचे नाव *</label>
                <input id="mcu-name" type="text" placeholder="उदा. स्वरा सावंत किंवा कोकण ग्रुप" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">सादरीकरण प्रकार *</label>
                <select id="mcu-type" onchange="toggleCulturalDanceFields(this.value, 'mcu-dance-fields')" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                  <option value="नृत्य">नृत्य (Dance)</option>
                  <option value="गाणे">गाणे (Song)</option>
                  <option value="नाटिका">नाटिका (Skit)</option>
                  <option value="इतर">इतर (Other)</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">अंदाजित वेळ (मिनिटे)</label>
                <input id="mcu-dur" type="number" min="1" max="30" value="5" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">संपर्क मोबाईल नंबर *</label>
                <input id="mcu-contact" type="tel" inputmode="numeric" maxlength="10" value="${esc(myMob)}" placeholder="१० अंकी मोबाईल नंबर" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div id="mcu-dance-fields">
                <label class="block font-semibold text-gray-700 mb-1">गाण्याचे नाव (नृत्यासाठी)</label>
                <input id="mcu-song-name" type="text" placeholder="उदा. कोळीगीत / लावणी..." class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div class="sm:col-span-2 lg:col-span-3">
                <label class="block font-semibold text-gray-700 mb-1">सहभागी कलाकारांची नावे / अतिरिक्त तपशील (पर्यायी)</label>
                <input id="mcu-participants" type="text" placeholder="उदा. आरोही, सान्वी, तन्वी (एकूण ३ सहभागी)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
            </div>

            <div class="flex justify-end pt-1">
              <button type="button" onclick="submitMemberCulturalEntry()" class="w-full sm:w-auto px-6 py-2.5 text-sm font-bold text-white bg-navy rounded-lg hover:bg-navy-light shadow-xs">
                🎭 सांस्कृतिक नोंदणी सबमिट करा
              </button>
            </div>
          </div>

          <div class="p-4 sm:p-5 rounded-2xl border border-stone-200 bg-white space-y-3">
            <h4 class="text-sm font-bold text-navy">तुमच्या नोंदवलेल्या सांस्कृतिक सादरीकरणांची यादी (${myEntries.length})</h4>
            ${myEntries.length === 0
              ? `<p class="text-xs text-gray-500">तुम्ही अद्याप कोणतीही सांस्कृतिक नोंदणी केलेली नाही.</p>`
              : `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  ${myEntries.map((r, idx) => `
                    <div class="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-bold text-navy">${idx + 1}. ${esc(r.name)}</span>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-navy-subtle text-navy">${esc(r.type)} • ${r.duration} मि.</span>
                      </div>
                      ${r.songName ? `<div class="text-gray-700">🎵 गाणे: <strong>${esc(r.songName)}</strong></div>` : ''}
                      ${r.participants ? `<div class="text-gray-600">👥 सहभागी: ${esc(r.participants)}</div>` : ''}
                      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span class="text-[11px] text-gray-500">📱 संपर्क: ${esc(r.contact || '-')} • ट्रॅक स्थिती: <strong>${esc(r.ready || 'नाही')}</strong></span>
                        ${getCommitteeContactsByType('cultural').length > 0
                          ? `<button type="button" onclick="sendCulturalEntryToCommitteeWhatsApp('${r.id}')" class="px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700">📲 कार्यकर्त्याला WhatsApp</button>`
                          : ''
                        }
                      </div>
                    </div>
                  `).join('')}
                </div>`
            }
          </div>
        </div>
      `;
    }

    const DEFAULT_CULTURAL_MAX_ENTRIES = 15;

    function getCulturalMaxLimit() {
      const val = Number(state.culturalMaxEntries);
      return Number.isFinite(val) && val >= 1 ? Math.floor(val) : DEFAULT_CULTURAL_MAX_ENTRIES;
    }

    function saveCulturalMaxLimit() {
      if (!canManageCommitteeSection('cultural')) {
        showToast('फक्त सांस्कृतिक समिती जबाबदार कार्यकर्ता (किंवा अध्यक्ष) ही मर्यादा बदलू शकतात.', true);
        return;
      }
      const inp = document.getElementById('cu-max-limit-input');
      const val = parseInt(inp ? inp.value : '', 10);
      if (!Number.isFinite(val) || val < 1 || val > 200) {
        showToast('कृपया १ ते २०० दरम्यान वैध संख्या टाका.', true);
        if (inp) inp.focus();
        return;
      }
      state.culturalMaxEntries = val;
      state.culturalMaxEntriesUpdatedAt = Date.now();
      saveState();
      renderAll();
      showToast(`✔ सांस्कृतिक कार्यक्रम मर्यादा ${val} नावांवर सेट केली गेली`);
    }

    function getCommitteeContactsByType(typeKey) {
      if (!Array.isArray(state.committeeContacts)) state.committeeContacts = [];
      return state.committeeContacts.filter(c => c && c.committeeType === typeKey && normMobile10(c.mobile).length === 10);
    }

    function getCommitteeHeadDisplayText(typeKey, fallbackText = '') {
      const heads = getCommitteeContactsByType(typeKey);
      if (heads.length) {
        return heads.map(h => `${h.memberName} (मो. ${h.mobile})`).join(', ');
      }
      return fallbackText || 'अध्यक्षांनी अद्याप जबाबदार कार्यकर्ता नियुक्त केलेला नाही';
    }

    function canManageCommitteeSection(typeKey) {
      if (isAdminRole()) return true;
      if (isMemberRole()) return false;
      const heads = getCommitteeContactsByType(typeKey);
      if (!heads.length) return false;
      const sessMob = normMobile10(userSession.mobile);
      const sessName = String(userSession.name || '').trim().toLowerCase();
      return heads.some(h => {
        const hMob = normMobile10(h.mobile);
        const hName = String(h.memberName || '').trim().toLowerCase();
        return (sessMob && hMob && sessMob === hMob) || (sessName && hName && sessName === hName);
      });
    }

    function buildCulturalWhatsAppMessage(entry) {
      const sam = typeof getActiveSammelan === 'function' ? getActiveSammelan() : { title: 'वार्षिक स्नेहसंमेलन' };
      const lines = [
        `🎭 *सांस्कृतिक कार्यक्रम सहभाग नोंदणी*`,
        `🏛️ Sindhudurg Mitra Mandal Trust (${sam.title || 'वार्षिक संमेलन'})`,
        `━━━━━━━━━━━━━━━━`,
        `👤 कलाकार / ग्रुप: *${entry.name || '-'}*`,
        `🎶 प्रकार: *${entry.type || '-'}* (${entry.duration || 5} मिनिटे)`,
        entry.songName ? `🎵 गाण्याचे नाव: ${entry.songName}` : '',
        entry.participants ? `👥 सहभागी नावे: ${entry.participants}` : '',
        `📱 संपर्क मोबाईल: ${entry.contact || '-'}`,
        `━━━━━━━━━━━━━━━━`,
        `कृपया ही नोंद सांस्कृतिक यादीत समाविष्ट करून घ्यावी.`
      ].filter(Boolean);
      return lines.join('\n');
    }

    function sendCulturalEntryToCommitteeWhatsApp(entryId) {
      const entry = (state.registrations.cultural || []).find(x => x.id === entryId);
      if (!entry) return;
      const culturalHeads = getCommitteeContactsByType('cultural');
      if (!culturalHeads.length) {
        showToast('अध्यक्षांनी (Admin) अद्याप सांस्कृतिक समिती कार्यकर्त्याचा नंबर नोंदवलेला नाही.', true);
        return;
      }
      const target = culturalHeads[0];
      const targetMob = normMobile10(target.mobile);
      const msg = buildCulturalWhatsAppMessage(entry);
      const waUrl = `https://wa.me/91${targetMob}?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank');
    }

    function submitMemberCulturalEntry() {
      const existingCultural = Array.isArray(state.registrations.cultural) ? state.registrations.cultural : [];
      const maxCulturalLimit = getCulturalMaxLimit();
      if (existingCultural.length >= maxCulturalLimit) {
        const contactInfo = getCommitteeHeadDisplayText('cultural', 'श्री रुपेश राऊळ (मो. 84603 00774)');
        showToast(`⚠️ सांस्कृतिक कार्यक्रमासाठी ${maxCulturalLimit} नावांची मर्यादा पूर्ण झाली आहे! नवीन नाव नोंदवण्यासाठी कृपया दिलेल्या कार्यकर्त्याशी संपर्क साधा: ${contactInfo}`, true);
        return;
      }
      const name = requireInput('mcu-name', 'कलाकार / ग्रुपचे नाव');
      if (!name) return;
      const type = document.getElementById('mcu-type')?.value || 'नृत्य';
      const duration = Math.max(1, Number(document.getElementById('mcu-dur')?.value) || 5);
      const contact = (document.getElementById('mcu-contact')?.value || '').trim() || normMobile10(userSession.mobile);
      const songName = type === 'नृत्य' ? (document.getElementById('mcu-song-name')?.value || '').trim() : '';
      const participants = (document.getElementById('mcu-participants')?.value || '').trim();
      const nowTs = Date.now();
      const newId = uid('CU');

      const newEntry = {
        id: newId,
        name,
        type,
        songName,
        participants,
        hasSongFile: false,
        songFileName: '',
        duration,
        contact,
        ready: 'नाही',
        submittedByRole: 'member',
        submittedByMobile: normMobile10(userSession.mobile),
        createdAt: nowTs,
        updatedAt: nowTs
      };

      if (!Array.isArray(state.registrations.cultural)) state.registrations.cultural = [];
      state.registrations.cultural.push(newEntry);
      saveState();
      renderAll();

      const culturalHeads = getCommitteeContactsByType('cultural');
      if (culturalHeads.length > 0) {
        const target = culturalHeads[0];
        const targetMob = normMobile10(target.mobile);
        const waUrl = `https://wa.me/91${targetMob}?text=${encodeURIComponent(buildCulturalWhatsAppMessage(newEntry))}`;
        showToast(`✔ नोंदणी झाली! ${target.memberName} (${targetMob}) यांना WhatsApp मेसेज उघडत आहे...`);
        window.open(waUrl, '_blank');
      } else {
        showToast('✔ तुमची सांस्कृतिक कार्यक्रमाची नोंदणी यशस्वी झाली!');
      }
    }

    function toAsciiDigits(str) {
      const dev = '०१२३४५६७८९';
      return String(str || '').replace(/[०-९]/g, ch => String(dev.indexOf(ch)));
    }

    function validateStudentEligibility(exam, resultRaw) {
      const raw = String(resultRaw || '').trim();
      if (!raw) {
        return { ok: false, msg: 'कृपया टक्केवारी / निकाल प्रविष्ट करा.' };
      }
      const ascii = toAsciiDigits(raw);
      const lower = ascii.toLowerCase();

      if (exam === '१०वी' || exam === '१२वी') {
        const match = ascii.match(/(\d+(?:\.\d+)?)/);
        if (!match) {
          return { ok: false, msg: `नियम: ${exam} साठी किमान ७०% (Minimum 70%) टक्केवारी अंकात प्रविष्ट करा (उदा. 78.5%).` };
        }
        const pct = parseFloat(match[1]);
        if (isNaN(pct) || pct < 70 || pct > 100) {
          return { ok: false, msg: `अपात्र नोंद: ${exam} उत्तीर्ण विद्यार्थ्यांसाठी किमान ७०% (Minimum 70%) आवश्यक आहेत.` };
        }
        const formatted = /%/.test(raw) ? raw : `${raw}%`;
        return { ok: true, formatted };
      }

      if (exam === 'डिग्री') {
        if (/\b(second|2nd|third|3rd|pass\s*class|fail|atkt)\b|द्वितीय|तृतीय|पास\s*क्लास/.test(lower)) {
          return { ok: false, msg: 'अपात्र नोंद: पदवी (Graduation) साठी First Class आवश्यक आहे.' };
        }
        const hasFirstClassKeyword = /\b(first\s*class|1st\s*class|distinction|first\s*div|1st\s*div|honours|honors|merit)\b|प्रथम\s*श्रेणी|फर्स्ट\s*क्लास|डिस्टिंक्शन/.test(lower);
        const numMatch = ascii.match(/(\d+(?:\.\d+)?)/);
        if (hasFirstClassKeyword) {
          return { ok: true, formatted: raw };
        }
        if (numMatch) {
          const val = parseFloat(numMatch[1]);
          if (val >= 60 && val <= 100) {
            return { ok: true, formatted: /%/.test(raw) ? `${raw} (First Class)` : `${raw}% (First Class)` };
          }
          return { ok: false, msg: 'अपात्र नोंद: पदवी (Graduation) साठी First Class (किमान ६०% किंवा First Class / Distinction) आवश्यक आहे.' };
        }
        return { ok: false, msg: 'नियम: पदवी (Graduation) साठी "First Class" किंवा "Distinction" किंवा किमान ६०% प्रविष्ट करा.' };
      }

      return { ok: true, formatted: raw };
    }

    function updateStudentResultHint(prefix) {
      const examEl = document.getElementById(prefix + '-exam');
      const resEl = document.getElementById(prefix + '-result');
      const hintEl = document.getElementById(prefix + '-rule-hint');
      if (!examEl || !resEl) return;
      const ex = examEl.value;
      if (ex === '१०वी' || ex === '१२वी') {
        resEl.placeholder = 'किमान 70% आवश्यक (उदा. 78.5%)';
        if (hintEl) hintEl.textContent = `📌 ${ex} साठी किमान ७०% (Minimum 70%) आवश्यक आहेत.`;
      } else if (ex === 'डिग्री') {
        resEl.placeholder = 'First Class / Distinction (किंवा 60%+)';
        if (hintEl) hintEl.textContent = '📌 पदवी (Graduation) साठी First Class आवश्यक आहे.';
      } else {
        resEl.placeholder = 'विशेष यश / निकाल तपशील';
        if (hintEl) hintEl.textContent = '📌 विशेष शैक्षणिक यशाचा तपशील प्रविष्ट करा.';
      }
    }

    function renderMemberStudentView() {
      const myMob = normMobile10(userSession.mobile);
      const allStudents = Array.isArray(state.registrations.students) ? state.registrations.students : [];
      const myEntries = allStudents.filter(r =>
        (myMob && (normMobile10(r.mobile) === myMob || normMobile10(r.submittedByMobile) === myMob))
      );

      return `
        <div class="space-y-4">
          <div class="p-4 sm:p-5 rounded-2xl border border-gold/35 bg-white shadow-xs space-y-4">
            <div class="pb-2.5 border-b border-stone-200">
              <h3 class="text-sm sm:text-base font-bold text-navy">🎓 विद्यार्थी गुणगौरव व गुणपत्रिका नोंदणी (Student Marksheet Upload)</h3>
              <p class="text-xs text-gray-500 mt-0.5">विद्यार्थ्याची माहिती भरा आणि गुणपत्रिकेचा (Marksheet) स्पष्ट फोटो अपलोड करा.</p>
            </div>

            <div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-1">
              <div class="font-bold text-amber-900">📌 विद्यार्थी गुणगौरव पात्रता नियम (Eligibility Rules):</div>
              <div class="flex flex-wrap gap-x-4 gap-y-1">
                <span>• <strong>१०वी व १२वी उत्तीर्ण:</strong> किमान <strong>७०% (Minimum 70%)</strong> आवश्यक</span>
                <span>• <strong>पदवी (Graduation / Degree):</strong> <strong>First Class</strong> आवश्यक</span>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">विद्यार्थ्याचे पूर्ण नाव *</label>
                <input id="ms-name" type="text" placeholder="विद्यार्थ्याचे पूर्ण नाव" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">पालकांचे नाव *</label>
                <input id="ms-parent" type="text" value="${esc(userSession.name || '')}" placeholder="वडिलांचे / आईचे नाव" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">परीक्षा / इयत्ता *</label>
                <select id="ms-exam" onchange="updateStudentResultHint('ms')" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                  <option value="१०वी">१०वी (10th — किमान 70%)</option>
                  <option value="१२वी">१२वी (12th — किमान 70%)</option>
                  <option value="डिग्री">पदवी / Graduation (First Class)</option>
                  <option value="इतर">इतर विशेष यश (Other)</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">टक्केवारी / निकाल (Result) *</label>
                <input id="ms-result" type="text" placeholder="किमान 70% आवश्यक (उदा. 78.5%)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
                <p id="ms-rule-hint" class="text-[11px] text-amber-800 font-medium mt-1">📌 १०वी साठी किमान ७०% (Minimum 70%) आवश्यक आहेत.</p>
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">संपर्क मोबाईल नंबर *</label>
                <input id="ms-mobile" type="tel" inputmode="numeric" maxlength="10" value="${esc(myMob)}" placeholder="१० अंकी मोबाईल नंबर" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">📷 गुणपत्रिका / प्रमाणपत्र फोटो अपलोड (20 KB ते 100 KB) *</label>
                <input id="ms-marksheet-file" type="file" accept="image/*" onchange="handleStudentMarksheetFileChange('member', this)"
                  class="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-lg" />
              </div>
            </div>

            <div id="ms-marksheet-preview">
              ${memberMarksheetUploadData
                ? `<div class="mt-1 flex items-center gap-2.5 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                     <img src="${memberMarksheetUploadData}" alt="Marksheet Preview" class="w-12 h-12 object-cover rounded border border-emerald-300 shrink-0" />
                     <span class="truncate">✔ गुणपत्रिका फोटो तयार आहे (${esc(memberMarksheetUploadName)})</span>
                   </div>`
                : `<div class="text-[11px] text-amber-800 font-medium">* कृपया गुणपत्रिकेचा स्पष्ट फोटो अपलोड करा (आपोआप लहान साईजमध्ये सेव्ह होईल).</div>`
              }
            </div>

            <div class="flex justify-end pt-1">
              <button type="button" onclick="submitMemberStudentEntry()" class="w-full sm:w-auto px-6 py-2.5 text-sm font-bold text-white bg-navy rounded-lg hover:bg-navy-light shadow-xs">
                🎓 विद्यार्थी व गुणपत्रिका सबमिट करा
              </button>
            </div>
          </div>

          <div class="p-4 sm:p-5 rounded-2xl border border-stone-200 bg-white space-y-3">
            <h4 class="text-sm font-bold text-navy">तुमच्या नोंदवलेल्या विद्यार्थ्यांची यादी (${myEntries.length})</h4>
            ${myEntries.length === 0
              ? `<p class="text-xs text-gray-500">तुम्ही अद्याप कोणत्याही विद्यार्थ्याची नोंदणी केलेली नाही.</p>`
              : `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  ${myEntries.map((r, idx) => `
                    <div class="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs flex items-center justify-between gap-2">
                      <div class="space-y-0.5 min-w-0">
                        <div class="font-bold text-navy">${idx + 1}. ${esc(r.name)}</div>
                        <div class="text-gray-700">${esc(r.exam)} • निकाल: <strong>${esc(r.result || '-')}</strong></div>
                        <div class="text-[11px] text-gray-500">पालक: ${esc(r.parent || '-')} • भेटवस्तू: ${esc(r.gift || 'नाही')}</div>
                      </div>
                      ${r.marksheetPhoto
                        ? `<button type="button" onclick="viewStudentMarksheetModal('${r.id}')" class="px-2.5 py-1.5 text-[11px] font-bold text-white bg-navy rounded-lg shrink-0">🖼️ गुणपत्रिका पहा</button>`
                        : `<span class="text-[11px] text-amber-700 font-semibold shrink-0">फोटो नाही</span>`
                      }
                    </div>
                  `).join('')}
                </div>`
            }
          </div>
        </div>
      `;
    }

    function submitMemberStudentEntry() {
      const name = requireInput('ms-name', 'विद्यार्थ्याचे नाव');
      if (!name) return;
      const parent = requireInput('ms-parent', 'पालकांचे नाव');
      if (!parent) return;
      const result = requireInput('ms-result', 'टक्केवारी / निकाल');
      if (!result) return;
      if (!memberMarksheetUploadData) {
        showToast('कृपया गुणपत्रिकेचा फोटो (Marksheet Photo) अपलोड करा!', true);
        document.getElementById('ms-marksheet-file')?.focus();
        return;
      }

      const exam = document.getElementById('ms-exam')?.value || '१०वी';
      const elig = validateStudentEligibility(exam, result);
      if (!elig.ok) {
        showToast(elig.msg, true);
        document.getElementById('ms-result')?.focus();
        return;
      }
      const mobile = (document.getElementById('ms-mobile')?.value || '').trim() || normMobile10(userSession.mobile);
      const nowTs = Date.now();

      if (!Array.isArray(state.registrations.students)) state.registrations.students = [];
      state.registrations.students.push({
        id: uid('S'),
        name,
        parent,
        exam,
        result: elig.formatted,
        mobile,
        marksheet: 'होय',
        marksheetPhoto: memberMarksheetUploadData,
        marksheetPhotoName: memberMarksheetUploadName,
        gift: 'नाही',
        submittedByRole: 'member',
        submittedByMobile: normMobile10(userSession.mobile),
        createdAt: nowTs,
        updatedAt: nowTs
      });
      memberMarksheetUploadData = '';
      memberMarksheetUploadName = '';
      saveState();
      renderAll();
      showToast('✔ विद्यार्थ्याची माहिती व गुणपत्रिका फोटो यशस्वीरित्या सेव्ह झाली!');
    }

    function renderNewMemberFeeGate(acc) {
      const isPending = acc.feeStatus === 'pending_confirmation';
      const kList = (Array.isArray(state.karyakartas) ? state.karyakartas : []).filter(k => k && k.name);
      const memArea = String(acc.area || '').trim().toLowerCase();
      const sortedK = [...kList].sort((a, b) => {
        const aMatch = memArea && String(a.area || '').trim().toLowerCase() === memArea ? 0 : 1;
        const bMatch = memArea && String(b.area || '').trim().toLowerCase() === memArea ? 0 : 1;
        return aMatch - bMatch || String(a.name || '').localeCompare(String(b.name || ''));
      });
      const receiverOptions = sortedK.map(k => {
        const val = `${k.name}||${normMobile10(k.mobile)}`;
        const label = `${k.name}${k.area ? ' (' + k.area + ')' : ''}${k.mobile ? ' — ' + normMobile10(k.mobile) : ''}`;
        return `<option value="${esc(val)}">${esc(label)}</option>`;
      }).join('');

      return `
        <div class="max-w-2xl mx-auto space-y-4">
          <div class="heritage-hero-bg rounded-2xl p-4 sm:p-5 text-white shadow-md border border-gold/40">
            <h2 class="text-lg sm:text-xl font-bold">Sindhudurg Mitra Mandal Trust — नवीन सदस्य फी</h2>
            <p class="text-xs text-white/90 mt-1">नमस्कार <strong>${esc(acc.name || 'सदस्य')}</strong> (${esc(acc.area || '-')}) • मोबाईल: <strong>${esc(acc.mobile || '-')}</strong></p>
          </div>
          ${isPending ? `
            <div class="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 sm:p-6 space-y-3 text-sm">
              <div class="text-base font-bold text-amber-900">⏳ सदस्यत्व फी पेमेंट Confirm होण्याची प्रतीक्षा आहे</div>
              <p class="text-xs text-amber-900/90 leading-relaxed">
                तुमचे <strong>₹${Number(acc.feeAmount || 0)}</strong> (${esc(acc.feeMode || 'Cash')}) पेमेंट
                <strong>${esc(acc.feeReceiverName || 'कार्यकर्ता')}</strong> यांच्याकडे पडताळणीसाठी पाठवले आहे.
                त्यांनी <strong>Payment Received</strong> मंजूर केल्यावर तुमचे नाव Approved Member लिस्टमध्ये सेव्ह होईल आणि तुमचा <strong>Membership ID व Password</strong> WhatsApp वर पाठवला जाईल. त्यानंतर तुम्ही सर्व पर्याय वापरू शकाल व स्वतःची माहिती एडिट करू शकाल.
              </p>
              ${acc.feeRef ? `<div class="text-xs text-gray-700">Ref / UTR: <strong>${esc(acc.feeRef)}</strong></div>` : ''}
              <div class="flex flex-wrap gap-2 pt-2">
                <button type="button" onclick="resetMemberFeeSubmissionForEdit()" class="px-3.5 py-2 text-xs font-semibold text-navy bg-white border border-navy/30 rounded-lg hover:bg-navy-subtle">
                  ✏️ तपशील बदला / पुन्हा सबमिट करा
                </button>
                <button type="button" onclick="window.location.reload()" class="px-3.5 py-2 text-xs font-semibold text-white bg-navy rounded-lg hover:bg-navy-light">
                  🔄 स्टेटस तपासा (Refresh)
                </button>
              </div>
            </div>
          ` : `
            <div class="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 class="text-base font-bold text-navy">💳 नवीन सदस्यत्व फी भरा (Membership Fee Required)</h3>
                  <p class="text-xs text-gray-600 mt-1">तुम्ही <strong>नवीन सदस्य (New Member)</strong> म्हणून मंजूर झाला आहात. Family Details add/edit करण्यासाठी कृपया सदस्यत्व फी भरून Receiver कार्यकर्त्याकडे Confirm करा.</p>
                </div>
                ${isKhajindarOrAdmin() ? `<button type="button" onclick="openTrustProfileModal()" class="px-3 py-1.5 text-xs font-semibold text-navy bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 shrink-0">⚙️ फी बदला</button>` : ''}
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label class="block font-semibold text-gray-700 mb-1">फी रक्कम (Amount ₹ — Admin/Khajanchi Fixed) *</label>
                  <input id="mem-fee-amount" type="number" readonly value="${getNewMemberFeeAmount()}"
                    class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-stone-100 text-gray-700 font-bold cursor-not-allowed" />
                  <p class="text-[11px] text-gray-500 mt-1">ही फी फक्त अध्यक्ष (Admin) किंवा खजिनदार (Khajanchi) ठरवतात.</p>
                </div>
                <div>
                  <label class="block font-semibold text-gray-700 mb-1">पेमेंट पद्धत (Mode) *</label>
                  <select id="mem-fee-mode" class="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-navy">
                    <option value="Cash">Cash (रोख)</option>
                    <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                    <option value="Bank">Bank Transfer</option>
                  </select>
                </div>
                <div class="sm:col-span-2">
                  <label class="block font-semibold text-gray-700 mb-1">Receiver कार्यकर्ता (ज्यांच्याकडे फी दिली) *</label>
                  <select id="mem-fee-receiver" class="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-navy">
                    <option value="">-- Receiver कार्यकर्ता निवडा --</option>
                    ${receiverOptions}
                  </select>
                </div>
                <div class="sm:col-span-2">
                  <label class="block font-semibold text-gray-700 mb-1">Transaction / UTR / पावती नंबर (Optional)</label>
                  <input id="mem-fee-ref" type="text" value="${esc(acc.feeRef || '')}" placeholder="UPI असल्यास UTR नंबर टाका"
                    class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-navy" />
                </div>
              </div>
              <button type="button" onclick="submitMemberFeePayment()"
                class="w-full py-2.5 text-sm font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition shadow-sm">
                📤 फी पेमेंट Confirm साठी पाठवा
              </button>
            </div>
          `}
        </div>
      `;
    }

    function renderMemberTermsCardView() {
      const td = state.trustDetails || {};
      return `
        <div class="p-4 sm:p-6 rounded-2xl border border-amber-300 bg-[#FFFBF5] shadow-xs space-y-4 text-xs text-gray-800 leading-relaxed ufx-animate-page">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
            <div>
              <h3 class="text-base sm:text-lg font-bold text-navy">📜 Terms &amp; Conditions — ${esc(td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust')}</h3>
              <p class="text-[11px] text-gray-600 mt-0.5">Reg. No.: ${esc(td.regNo || 'GUJ/23664/AHMEDABAD')} • Society Reg. No.: ${esc(td.societyRegNo || 'F/23245/Ahmedabad')}</p>
            </div>
            <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-950 font-bold text-[11px]">अधिकृत नियम</span>
          </div>

          <div class="space-y-2">
            <div class="font-bold text-navy">१. सदस्यत्व व माहितीची अचूकता</div>
            <ul class="list-disc pl-5 space-y-1">
              <li>सदस्यांनी दिलेली वैयक्तिक, पत्ता, मोबाईल व कुटुंबाची माहिती खरी, अचूक व अद्ययावत ठेवणे बंधनकारक राहील.</li>
              <li>Membership ID, Password/PIN व खात्याची गोपनीयता राखण्याची संपूर्ण जबाबदारी सदस्याची राहील.</li>
            </ul>
          </div>

          <div class="space-y-2">
            <div class="font-bold text-navy">२. वर्गणी, देणगी, पावत्या व हळदीकुंकू पास</div>
            <ul class="list-disc pl-5 space-y-1">
              <li>वर्गणी, देणगी व नोंदणी शुल्क केवळ मंडळाच्या अधिकृत माध्यमातून (UPI, बँक किंवा अधिकृत कार्यकर्ता पावती) जमा करावे.</li>
              <li>डिजिटल पावत्या, हळदीकुंकू पास व प्रवेश नियम मंडळाच्या पडताळणी व ऑडिटच्या अधीन राहतील.</li>
              <li>व्यवस्थापन समितीने जाहीर केलेल्या अपवादाशिवाय जमा वर्गणी/देणगी सामान्यतः परतावायोग्य (Non-refundable) राहणार नाही.</li>
            </ul>
          </div>

          <div class="space-y-2">
            <div class="font-bold text-navy">३. डेटा सुरक्षा, Archive व शिस्त</div>
            <ul class="list-disc pl-5 space-y-1">
              <li>सदस्य व कुटुंबाची माहिती केवळ ट्रस्ट प्रशासन, संमेलन व कल्याणकारी उपक्रमांसाठी वापरली जाईल.</li>
              <li>चुकून हटवलेल्या नोंदींचे Archive/Audit रेकॉर्ड ठेवले जाते व नियमभंग झाल्यास योग्य ती कारवाई करण्याचा अधिकार ट्रस्टकडे राहील.</li>
              <li>सर्व बाबींसाठी भारतीय कायदे व <strong>अहमदाबाद (गुजरात)</strong> न्यायालयीन कार्यक्षेत्र लागू राहील.</li>
            </ul>
          </div>
        </div>
      `;
    }

    function renderMemberPortalView() {
      const profiles = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      if (isMemberRole()) {
        const myMob = normMobile10(userSession.mobile);
        const myAcc = myMob ? (state.memberAccounts || []).find(m => normMobile10(m.mobile) === myMob) : null;
        if (myAcc && (myAcc.status === 'payment_pending' || myAcc.status === 'payment_submitted' || (myAcc.memberType === 'new' && myAcc.feeStatus !== 'confirmed'))) {
          return renderNewMemberFeeGate(myAcc);
        }
      }
      const myProfile = isMemberRole() ? (profiles.find(p => isOwnMemberProfile(p)) || null) : null;
      const hasRegisteredFamily = !!myProfile;

      const isEditTab = memberModeTab === 'edit' || (isMemberRole() && hasRegisteredFamily && regMemberEditMode);
      const isNew = memberModeTab === 'new' && !(isMemberRole() && hasRegisteredFamily);
      const isReg = memberModeTab === 'registered';
      const isCulturalTab = memberModeTab === 'cultural';
      const isStudentTab = memberModeTab === 'student';
      const isSammelanTab = memberModeTab === 'sammelan';
      const isPaymentTab = memberModeTab === 'payment';
      const isNoticesTab = memberModeTab === 'notices';
      const isFeedbackTab = memberModeTab === 'feedback';
      const isIdCardTab = memberModeTab === 'idcard';
      const isTncTab = memberModeTab === 'tnc';
      const activeNotices = (Array.isArray(state.trustNotices) ? state.trustNotices : [])
        .slice().sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
      const latestNotice = activeNotices[0] || null;
      const totalRegCount = profiles.length;

      const renderAppTile = ({ onclick, title, label, active, circleBg, svg }) => `
        <button type="button" onclick="${onclick}" title="${title}"
          class="ufx-card group flex flex-col items-center justify-center text-center p-4 sm:p-5 rounded-2xl border transition-all duration-200 min-h-[146px] sm:min-h-[164px] ${
            active
              ? 'border-navy bg-navy-subtle/60 shadow-md ring-2 ring-navy/20 scale-[1.01]'
              : 'border-stone-200/80 bg-white hover:border-navy/40 hover:shadow-md shadow-xs'
          }">
          <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full ${circleBg} flex items-center justify-center mb-3 shrink-0 transition-transform duration-200 group-hover:scale-105">
            ${svg}
          </div>
          <span class="text-xs sm:text-sm font-bold text-navy leading-snug">${label}</span>
        </button>`;

      const svgEditDoc = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="7" width="22" height="30" rx="2.5" fill="#FFFFFF"/><path d="M15 15h12M15 21h10M15 27h6" stroke="#6B7280"/><path d="M15 32c2-2 4 2 6 0" stroke="#1E6F72"/><path d="M27 31l10-10a2.5 2.5 0 0 1 3.5 3.5L30.5 34.5 25 36l2-5z" fill="#F59E0B"/></svg>`;
      const svgDirectory = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="11" y="8" width="24" height="32" rx="3" fill="#CBD5E1"/><path d="M15 8v32" stroke="#1F2937"/><rect x="35" y="13" width="4" height="5" rx="1" fill="#F43F5E"/><rect x="35" y="20" width="4" height="5" rx="1" fill="#10B981"/><rect x="35" y="27" width="4" height="5" rx="1" fill="#3B82F6"/><circle cx="25" cy="19" r="3.5" fill="#FDE68A"/><path d="M19.5 30c0-3 2.5-5 5.5-5s5.5 2 5.5 5" fill="#60A5FA"/></svg>`;
      const svgIdCard = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="13" width="36" height="24" rx="3" fill="#FFFFFF"/><rect x="6" y="13" width="36" height="6" rx="2" fill="#38BDF8"/><rect x="20" y="9" width="8" height="6" rx="2" fill="#94A3B8"/><rect x="11" y="23" width="10" height="10" rx="1.5" fill="#FEF08A"/><circle cx="16" cy="26.5" r="2" fill="#F59E0B"/><path d="M13 32c.5-1.8 1.5-2.5 3-2.5s2.5.7 3 2.5" stroke="#1F2937"/><path d="M26 23h4v4h-4zM33 23h4v4h-4zM26 30h4v4h-4zM33 30h2v2h-2zM36 32h1v2h-1z" fill="#1E6F72" stroke="none"/></svg>`;
      const svgTicket = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-18 24 24)"><path d="M8 17h32v5a3 3 0 0 0 0 6v5H8v-5a3 3 0 0 0 0-6v-5z" fill="#FB7185"/><path d="M17 17v16" stroke-dasharray="3 3"/><path d="M22 22h11M22 27h8" stroke="#FFFFFF" stroke-width="2.2"/></g><circle cx="13" cy="11" r="1.5" fill="#F59E0B" stroke="none"/><circle cx="37" cy="13" r="1.5" fill="#3B82F6" stroke="none"/><circle cx="35" cy="36" r="1.5" fill="#10B981" stroke="none"/></svg>`;
      const svgWallet = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 17l7-7 13 7" fill="#86EFAC"/><path d="M18 17l9-5 7 5" fill="#4ADE80"/><rect x="9" y="17" width="28" height="21" rx="3.5" fill="#D97706"/><path d="M9 22h28" stroke="#FEF3C7" stroke-dasharray="3 3" stroke-width="1.5"/><rect x="29" y="24" width="10" height="7" rx="2" fill="#F59E0B"/><circle cx="33.5" cy="27.5" r="1.5" fill="#1F2937" stroke="none"/></svg>`;
      const svgMasks = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13c5-2 11-2 16 0v10c0 6-4 10-8 11-4-1-8-5-8-11V13z" fill="#C4B5FD"/><path d="M14 19h3M20 19h3M15 26c2-2 5-2 7 0" stroke="#1F2937"/><path d="M22 17c5-2 11-2 16 0v10c0 6-4 10-8 11-4-1-8-5-8-11V17z" fill="#FDE047"/><path d="M26 23h3M32 23h3M27 29c2 2.5 5 2.5 7 0" stroke="#1F2937"/></svg>`;
      const svgGradCap = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 12L6 20l18 8 18-8-18-8z" fill="#475569"/><path d="M13 23.5v8c0 3 5 5.5 11 5.5s11-2.5 11-5.5v-8" fill="#64748B"/><path d="M38 22v10" stroke="#1F2937"/><circle cx="38" cy="34" r="2.5" fill="#F59E0B"/></svg>`;
      const svgMegaphone = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 21h7l14-8v22l-14-8h-7a3 3 0 0 1-3-3v0a3 3 0 0 1 3-3z" fill="#E2E8F0"/><path d="M11 21h7v6h-7a3 3 0 0 1-3-3v0a3 3 0 0 1 3-3z" fill="#EF4444"/><path d="M15 27l3 9a2 2 0 0 0 3.8-1L19 27" fill="#64748B"/><path d="M36 18l4-2M37 24h4M36 30l4 2" stroke="#1F2937"/></svg>`;
      const svgFeedback = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 9a11 11 0 0 0-6 20.2V33h12v-3.8A11 11 0 0 0 24 9z" fill="#FDE047"/><path d="M19 36h10M21 39h6" stroke="#475569" stroke-width="2.2"/><path d="M24 15v5M21 18l3-3 3 3" stroke="#D97706"/></svg>`;
      const svgTerms = `<svg class="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 10h19a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="#FEF3C7"/><path d="M16 18h14M16 24h14M16 30h9" stroke="#92400E"/><circle cx="32" cy="31" r="5" fill="#10B981"/><path d="M30 31l1.5 1.5L34.5 29.5" stroke="#FFFFFF" stroke-width="2"/></svg>`;

      const firstCardHtml = isMemberRole() && hasRegisteredFamily
        ? renderAppTile({
            onclick: `memberModeTab='edit'; startEditRegisteredMember('${esc(myProfile.id)}');`,
            title: 'माझे कुटुंब तपशील एडिट करा (Family Details Only)',
            label: 'Edit Family Details',
            active: isEditTab,
            circleBg: 'bg-amber-100',
            svg: svgEditDoc
          })
        : renderAppTile({
            onclick: `setMemberModeTab('new')`,
            title: isMemberRole() ? 'Register Your Family Details' : 'New Registration',
            label: isMemberRole() ? 'Register Family Details' : 'New Registration',
            active: isNew,
            circleBg: 'bg-amber-100',
            svg: svgEditDoc
          });

      const regCardSubtext = isMemberRole()
        ? 'नोंदणीकृत सदस्यांची दर्शिका पहा'
        : 'एकूण समाजाची दर्शिका पहा व स्वतःच्या कुटुंबाची माहिती Edit करा';

      let activeSectionHtml = '';
      if (isEditTab && isMemberRole() && hasRegisteredFamily) {
        regMemberFoundId = myProfile.id;
        activeSectionHtml = renderRegisteredMemberLookupView();
      } else if (isNew) {
        activeSectionHtml = renderNewMemberRegistrationForm();
      } else if (isReg) {
        activeSectionHtml = renderRegisteredMemberLookupView();
      } else if (isCulturalTab) {
        activeSectionHtml = renderMemberCulturalView();
      } else if (isStudentTab) {
        activeSectionHtml = renderMemberStudentView();
      } else if (isSammelanTab) {
        activeSectionHtml = renderMemberSammelanInfoAndPassView();
      } else if (isPaymentTab) {
        activeSectionHtml = renderMemberPaymentView();
      } else if (isNoticesTab) {
        activeSectionHtml = renderMemberNoticeBoardView();
      } else if (isFeedbackTab) {
        activeSectionHtml = renderMemberFeedbackView();
      } else if (isIdCardTab) {
        activeSectionHtml = renderMemberIdCardView();
      } else if (isTncTab) {
        activeSectionHtml = renderMemberTermsCardView();
      }

      const hasActiveView = !!activeSectionHtml;
      const activeViewMeta = {
        edit: { title: '✏️ Edit Member Details', hint: 'तुमच्या कुटुंबाची माहिती अपडेट करा' },
        new: { title: '📝 नवीन सदस्य नोंदणी', hint: 'मुख्य सदस्य व कुटुंबाची माहिती भरा' },
        registered: { title: `📖 Registered Member (${totalRegCount})`, hint: 'नोंदणीकृत सदस्यांची माहिती पहा' },
        idcard: { title: '🪪 डिजिटल सदस्यत्व कार्ड', hint: 'ID कार्ड पहा, अपडेट करा व डाउनलोड करा' },
        sammelan: { title: '🎟️ संमेलन माहिती, पावती व पास', hint: 'संमेलन तपशील, पावती व पास' },
        payment: { title: '💳 वर्गणी / देणगी भरा', hint: 'ऑनलाइन किंवा रोख पेमेंट सबमिट करा' },
        cultural: { title: '🎭 सांस्कृतिक कार्यक्रम सहभाग', hint: 'सांस्कृतिक सहभाग नोंदणी' },
        student: { title: '🎓 विद्यार्थी गुणगौरव व गुणपत्रिका', hint: 'गुणपत्रिका अपलोड व यादी' },
        notices: { title: `📢 ट्रस्ट सूचना फलक (${activeNotices.length})`, hint: 'अधिकृत सूचना' },
        feedback: { title: '💡 सूचना व अभिप्राय पेटी', hint: 'तुमचा अभिप्राय पाठवा' },
        tnc: { title: '📜 Terms & Conditions', hint: 'अधिकृत नियम व अटी' }
      };
      const currentKey = isEditTab ? 'edit'
        : isNew ? 'new'
        : isReg ? 'registered'
        : isIdCardTab ? 'idcard'
        : isSammelanTab ? 'sammelan'
        : isPaymentTab ? 'payment'
        : isCulturalTab ? 'cultural'
        : isStudentTab ? 'student'
        : isNoticesTab ? 'notices'
        : isFeedbackTab ? 'feedback'
        : isTncTab ? 'tnc' : '';
      const currentMeta = activeViewMeta[currentKey] || { title: 'सदस्य पोर्टल', hint: '' };

      return `
        <div class="max-w-5xl mx-auto space-y-5">
          <div class="heritage-hero-bg rounded-2xl p-4 sm:p-5 text-white relative overflow-hidden shadow-md border border-gold/40">
            <svg class="absolute bottom-0 right-0 w-64 h-16 opacity-15 pointer-events-none" viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,100 L0,65 L40,65 L40,78 L80,78 L80,48 L135,48 L135,74 L190,74 L190,42 L250,42 L250,72 L305,72 L305,56 L360,56 L360,100 Z" fill="#FDE68A"/>
            </svg>
            <div class="relative z-10 flex items-center gap-3.5">
              <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white p-1 border-2 border-gold-light shadow-md shrink-0">
                <img src="${OFFICIAL_LOGO_URL}" alt="लोगो" class="w-full h-full object-contain rounded-full" />
              </div>
              <div>
                <h2 class="text-lg sm:text-xl font-bold text-white">Sindhudurg Mitra Mandal Trust</h2>
                <p class="text-[11px] text-amber-200 font-semibold mt-0.5">Trust Reg. No.: GUJ/23664/AHMEDABAD • Society Reg. No.: F/23245/Ahmedabad (Dt. 30/10/2026)</p>
                <p class="text-xs text-white/90 mt-0.5">सदस्य पोर्टल • लॉगिन मोबाईल: <strong>${esc(normMobile10(userSession.mobile) || '-')}</strong></p>
              </div>
            </div>
          </div>

          ${!hasActiveView && latestNotice ? `
          <div onclick="setMemberModeTab('notices')" class="cursor-pointer p-3.5 rounded-2xl border border-amber-300 bg-amber-50/90 hover:bg-amber-50 transition flex items-start justify-between gap-3 shadow-xs">
            <div class="flex items-start gap-2.5 min-w-0">
              <span class="text-lg shrink-0">📢</span>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-950">${esc(latestNotice.category || 'सूचना')}</span>
                  <span class="text-xs sm:text-sm font-bold text-navy truncate">${esc(latestNotice.title || 'नवीन सूचना')}</span>
                </div>
                <p class="text-xs text-gray-700 mt-0.5 line-clamp-2">${esc(latestNotice.message || '')}</p>
              </div>
            </div>
            <span class="text-[11px] font-bold text-navy whitespace-nowrap shrink-0 self-center">सर्व पहा (${activeNotices.length}) →</span>
          </div>
          ` : ''}

          ${hasActiveView ? `
            <div class="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:px-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
              <div>
                <div class="text-sm sm:text-base font-bold text-navy">${currentMeta.title}</div>
                ${currentMeta.hint ? `<div class="text-[11px] text-gray-500">${currentMeta.hint}</div>` : ''}
              </div>
              <button type="button" onclick="setMemberModeTab('')"
                class="px-4 py-2 text-xs font-bold text-navy bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl transition">
                ← सर्व कार्ड्सवर परत जा
              </button>
            </div>
            <div class="space-y-4">
              ${activeSectionHtml}
            </div>
          ` : `
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
              ${firstCardHtml}

              ${renderAppTile({
                onclick: "setMemberModeTab('registered')",
                title: isMemberRole() ? 'Registered Member Directory' : 'नोंदणीकृत सदस्यांची दर्शिका पहा',
                label: `Registered Member (${totalRegCount})`,
                active: isReg,
                circleBg: 'bg-sky-100',
                svg: svgDirectory
              })}

              ${renderAppTile({
                onclick: "setMemberModeTab('idcard')",
                title: 'तुमचे अधिकृत डिजिटल सदस्यत्व ओळखपत्र पहा व डाउनलोड करा',
                label: 'डिजिटल सदस्यत्व कार्ड',
                active: isIdCardTab,
                circleBg: 'bg-cyan-100',
                svg: svgIdCard
              })}

              ${renderAppTile({
                onclick: "setMemberModeTab('sammelan')",
                title: 'संमेलनाची माहिती, वर्गणी पावती व हळदीकुंकू पास पहा',
                label: 'संमेलन माहिती, पावती व पास',
                active: isSammelanTab,
                circleBg: 'bg-rose-100',
                svg: svgTicket
              })}

              ${renderAppTile({
                onclick: "setMemberModeTab('payment')",
                title: 'वार्षिक वर्गणी किंवा देणगी भरा',
                label: 'वर्गणी / देणगी भरा',
                active: isPaymentTab,
                circleBg: 'bg-orange-100',
                svg: svgWallet
              })}

              ${renderAppTile({
                onclick: "setMemberModeTab('cultural')",
                title: 'सांस्कृतिक कार्यक्रमात सहभाग नोंदवा',
                label: 'सांस्कृतिक कार्यक्रम सहभाग',
                active: isCulturalTab,
                circleBg: 'bg-purple-100',
                svg: svgMasks
              })}

              ${renderAppTile({
                onclick: "setMemberModeTab('student')",
                title: 'विद्यार्थी गुणगौरव व गुणपत्रिका फोटो अपलोड करा',
                label: 'विद्यार्थी गुणगौरव व गुणपत्रिका',
                active: isStudentTab,
                circleBg: 'bg-emerald-100',
                svg: svgGradCap
              })}

              ${renderAppTile({
                onclick: "setMemberModeTab('notices')",
                title: 'ट्रस्टच्या अधिकृत सूचना व जाहिराती पहा',
                label: `ट्रस्ट सूचना फलक (${activeNotices.length})`,
                active: isNoticesTab,
                circleBg: 'bg-red-100',
                svg: svgMegaphone
              })}

              ${renderAppTile({
                onclick: "setMemberModeTab('feedback')",
                title: 'ट्रस्टला तुमची सूचना किंवा अभिप्राय पाठवा',
                label: 'सूचना व अभिप्राय पेटी',
                active: isFeedbackTab,
                circleBg: 'bg-indigo-100',
                svg: svgFeedback
              })}

              ${renderAppTile({
                onclick: "setMemberModeTab('tnc')",
                title: 'ट्रस्टच्या नियम व अटी पहा',
                label: 'Terms & Conditions',
                active: isTncTab,
                circleBg: 'bg-yellow-100',
                svg: svgTerms
              })}
            </div>
          `}
        </div>
      `;
    }



    // ==================== MEMBER SELF-PAYMENT (VARGANI / DONATION) ====================
    let memberPayType = 'vargani'; // 'vargani' | 'donation'

    function setMemberPayType(t) {
      memberPayType = (t === 'donation') ? 'donation' : 'vargani';
      renderAll();
    }

    function updateMemberPayLiveTotal() {
      const type = memberPayType;
      const amtEl = document.getElementById('mpay-amount');
      const epEl = document.getElementById('mpay-extra-passes');
      const modeEl = document.getElementById('mpay-mode');
      const upiBox = document.getElementById('mpay-upi-box');
      const totalEl = document.getElementById('mpay-live-total');
      const qrImg = document.getElementById('mpay-upi-qr-img');
      const upiBtn = document.getElementById('mpay-upi-deeplink');

      const baseAmt = Math.max(0, Number(amtEl ? amtEl.value : 0) || 0);
      const extraPasses = (type === 'vargani' && epEl) ? Math.max(0, Math.floor(Number(epEl.value) || 0)) : 0;
      const totalAmt = baseAmt + (extraPasses * (typeof EXTRA_HALDI_PASS_RATE !== 'undefined' ? EXTRA_HALDI_PASS_RATE : 50));

      if (totalEl) totalEl.textContent = formatINR(totalAmt);
      const mode = modeEl ? modeEl.value : 'UPI';
      if (upiBox) upiBox.classList.toggle('hidden', mode !== 'UPI');

      const upiId = (typeof TRUST_UPI_ID !== 'undefined' && TRUST_UPI_ID) ? TRUST_UPI_ID : '9033262351@yescred';
      const note = type === 'vargani' ? 'Sammelan Vargani' : 'Trust Donation';
      if (qrImg && typeof buildUpiPaymentQrDataURL === 'function') {
        qrImg.src = buildUpiPaymentQrDataURL(totalAmt, note);
      }
      if (upiBtn) {
        upiBtn.href = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('Sindhudurg Mitra Mandal Trust')}&am=${totalAmt}&cu=INR&tn=${encodeURIComponent(note)}`;
      }
    }

    function renderMemberPaymentView() {
      const myMob = normMobile10(userSession.mobile);
      const profiles = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const myProfile = profiles.find(p => isOwnMemberProfile(p)) || null;
      const myName = (myProfile && myProfile.fullName) || userSession.name || 'सदस्य';
      const myArea = String((myProfile && myProfile.area) || '').trim().toLowerCase();
      const myFamCount = myProfile ? (1 + (Array.isArray(myProfile.familyMembers) ? myProfile.familyMembers.length : 0)) : 1;

      const kList = (Array.isArray(state.karyakartas) ? state.karyakartas : []).filter(k => k && k.name);
      const sortedK = [...kList].sort((a, b) => {
        const aMatch = myArea && String(a.area || '').trim().toLowerCase() === myArea ? 0 : 1;
        const bMatch = myArea && String(b.area || '').trim().toLowerCase() === myArea ? 0 : 1;
        return aMatch - bMatch || String(a.name || '').localeCompare(String(b.name || ''));
      });
      const receiverOptions = sortedK.map(k => {
        const label = `${k.name}${k.area ? ' (' + k.area + ')' : ''}${k.mobile ? ' — ' + normMobile10(k.mobile) : ''}`;
        return `<option value="${esc(k.name)}">${esc(label)}</option>`;
      }).join('');

      const donPurposes = (typeof DONATION_PURPOSES !== 'undefined' && Array.isArray(DONATION_PURPOSES) && DONATION_PURPOSES.length)
        ? DONATION_PURPOSES
        : ['शालेय विद्यार्थी मदत (School Students)', 'सहभागी भेटवस्तू / बक्षिसे (Participants Gifts)', 'हळदीकुंकू लाणी (Haldi Kunku Lani)', 'अल्पाहार / भोजन (Food / Snacks)', 'सामान्य देणगी (General Donation)'];

      const upiId = (typeof TRUST_UPI_ID !== 'undefined' && TRUST_UPI_ID) ? TRUST_UPI_ID : '9033262351@yescred';
      const initAmt = memberPayType === 'vargani' ? 500 : 501;
      const qrSrc = typeof buildUpiPaymentQrDataURL === 'function'
        ? buildUpiPaymentQrDataURL(initAmt, memberPayType === 'vargani' ? 'Sammelan Vargani' : 'Trust Donation')
        : '';
      const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('Sindhudurg Mitra Mandal Trust')}&am=${initAmt}&cu=INR&tn=${encodeURIComponent(memberPayType === 'vargani' ? 'Sammelan Vargani' : 'Trust Donation')}`;

      const myVargani = (state.registrations.vargani || []).filter(v => myMob && normMobile10(v.mobile) === myMob);
      const myDonations = (state.registrations.donations || []).filter(d => myMob && normMobile10(d.mobile) === myMob);

      return `
        <div class="space-y-4 ufx-animate-page">
          <div class="p-4 sm:p-5 rounded-2xl border border-gold/40 bg-white shadow-xs space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-200">
              <div>
                <h3 class="text-sm sm:text-base font-bold text-navy">💳 वर्गणी / देणगी पेमेंट (Pay Vargani or Donation)</h3>
                <p class="text-xs text-gray-500 mt-0.5">पेमेंट सबमिट केल्यावर निवडलेल्या कार्यकर्त्याला <strong>पेमेंट कन्फर्मेशन</strong> टॅबवर नोटिफिकेशन दिसेल व ते Confirm झाल्यावर तुम्हाला पावती मिळेल.</p>
              </div>
              <span class="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                एकूण रक्कम: <span id="mpay-live-total">${formatINR(initAmt)}</span>
              </span>
            </div>

            <!-- Type Switch -->
            <div class="grid grid-cols-2 gap-2 text-xs">
              <button type="button" onclick="setMemberPayType('vargani')"
                class="py-2.5 px-3 rounded-xl font-bold border-2 transition ${memberPayType === 'vargani' ? 'bg-navy text-white border-navy shadow-xs' : 'bg-stone-50 text-gray-700 border-stone-200 hover:bg-white'}">
                🧾 वार्षिक वर्गणी (Vargani)
              </button>
              <button type="button" onclick="setMemberPayType('donation')"
                class="py-2.5 px-3 rounded-xl font-bold border-2 transition ${memberPayType === 'donation' ? 'bg-bhagwa text-white border-bhagwa shadow-xs' : 'bg-stone-50 text-gray-700 border-stone-200 hover:bg-white'}">
                🙏 देणगी (Donation)
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">सदस्याचे नाव</label>
                <input id="mpay-name" type="text" value="${esc(myName)}" class="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">मोबाईल नंबर</label>
                <input id="mpay-mobile" type="tel" value="${esc(myMob)}" readonly class="w-full px-3 py-2 text-sm bg-stone-100 text-gray-600 border border-stone-300 rounded-lg cursor-not-allowed" />
              </div>

              ${memberPayType === 'vargani' ? `
                <div>
                  <label class="block font-semibold text-gray-700 mb-1">वर्गणी रक्कम (₹) *</label>
                  <input id="mpay-amount" type="number" min="1" value="500" oninput="updateMemberPayLiveTotal()" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
                </div>
                <div>
                  <label class="block font-semibold text-gray-700 mb-1">अतिरिक्त हळदीकुंकू पास (₹50/पास)</label>
                  <input id="mpay-extra-passes" type="number" min="0" value="0" oninput="updateMemberPayLiveTotal()" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
                </div>
                <div>
                  <label class="block font-semibold text-gray-700 mb-1">कुटुंबातील व्यक्ती (Headcount)</label>
                  <input id="mpay-family" type="number" min="1" value="${myFamCount}" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
                </div>
              ` : `
                <div>
                  <label class="block font-semibold text-gray-700 mb-1">देणगी रक्कम (₹) *</label>
                  <input id="mpay-amount" type="number" min="1" value="501" oninput="updateMemberPayLiveTotal()" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
                </div>
                <div class="sm:col-span-2">
                  <label class="block font-semibold text-gray-700 mb-1">देणगीचा उद्देश (Purpose) *</label>
                  <select id="mpay-purpose" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                    ${donPurposes.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('')}
                  </select>
                </div>
              `}

              <div>
                <label class="block font-semibold text-gray-700 mb-1">पेमेंट पद्धत (Mode) *</label>
                <select id="mpay-mode" onchange="updateMemberPayLiveTotal()" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                  <option value="UPI">📱 UPI (GPay / PhonePe / Paytm)</option>
                  <option value="Cash">💵 रोख (Cash)</option>
                </select>
              </div>

              <div class="sm:col-span-2">
                <label class="block font-semibold text-gray-700 mb-1">कार्यकर्ता निवडा (ज्यांच्याकडे Confirm होईल) *</label>
                <select id="mpay-receiver" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                  <option value="">-- तुमच्या विभागातील कार्यकर्ता निवडा --</option>
                  ${receiverOptions}
                </select>
              </div>

              <div class="sm:col-span-2 lg:col-span-3">
                <label class="block font-semibold text-gray-700 mb-1">१२ अंकी UTR / Transaction ID (UPI असल्यास आवश्यक)</label>
                <input id="mpay-utr" type="text" maxlength="30" placeholder="उदा. 402198765432 (रोख असल्यास रिकामे सोडा)" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg font-mono" />
              </div>
            </div>

            <!-- UPI QR & Direct Pay Box -->
            <div id="mpay-upi-box" class="p-3.5 rounded-xl border border-navy/25 bg-navy-subtle/40 flex flex-col sm:flex-row items-center gap-4 text-xs">
              ${qrSrc ? `
                <div class="bg-white p-2 rounded-xl border border-stone-300 text-center shrink-0">
                  <img id="mpay-upi-qr-img" src="${qrSrc}" alt="UPI QR" class="w-32 h-32 object-contain mx-auto" />
                  <div class="text-[11px] font-mono font-bold text-navy mt-1">${esc(upiId)}</div>
                </div>
              ` : ''}
              <div class="space-y-2 flex-1">
                <div class="font-bold text-navy text-sm">📱 ट्रस्टच्या UPI वर ऑनलाइन पेमेंट करा</div>
                <p class="text-gray-600">UPI ID: <strong class="font-mono text-navy">${esc(upiId)}</strong> वर पेमेंट करून वरती १२ अंकी <strong>UTR / Transaction ID</strong> टाका व खालील बटण दाबा.</p>
                <a id="mpay-upi-deeplink" href="${upiLink}" class="inline-block px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs">
                  ⚡ UPI App ने डायरेक्ट पेमेंट करा →
                </a>
              </div>
            </div>

            ${memberPayType === 'vargani' && myVargani.length > 0 ? `
              <div class="p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-800 font-bold">
                ⚠️ You have already paid! तुमची या संमेलनाची वर्गणी नोंद आधीच झाली आहे (${esc(myVargani[0].receiptNo || '-')} • ${myVargani[0].status === 'Paid' ? 'Paid' : 'Pending'}). पुन्हा वर्गणी भरता येणार नाही.
              </div>
            ` : ''}

            <div class="flex justify-end pt-1">
              <button type="button" onclick="submitMemberPaymentRequest()"
                class="w-full sm:w-auto px-6 py-2.5 text-sm font-bold text-white bg-navy rounded-xl hover:bg-navy-light shadow-sm transition">
                📤 पेमेंट Confirm साठी पाठवा
              </button>
            </div>
          </div>

          <!-- Member's Own Vargani & Donation History -->
          <div class="p-4 sm:p-5 rounded-2xl border border-stone-200 bg-white space-y-3">
            <h4 class="text-sm font-bold text-navy">📋 तुमच्या वर्गणी व देणगी नोंदी (${myVargani.length + myDonations.length})</h4>
            ${myVargani.length === 0 && myDonations.length === 0
              ? `<p class="text-xs text-gray-500">अद्याप कोणतीही वर्गणी किंवा देणगी नोंद नाही.</p>`
              : `<div class="space-y-2 text-xs">
                  ${myVargani.map(v => {
                    const pts = getVarganiParts(v);
                    const paid = v.status === 'Paid';
                    return `
                      <div class="p-3 rounded-xl border ${paid ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/50'} flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div class="font-bold text-navy">🧾 वर्गणी — ${formatINR(pts.totalAmt)} <span class="font-mono text-[11px] text-gray-500">(${esc(v.receiptNo || '-')})</span></div>
                          <div class="text-[11px] text-gray-600">${esc(v.mode || 'UPI')} • कार्यकर्ता: <strong>${esc(v.receiverName || '-')}</strong>${v.utrNo ? ' • UTR: ' + esc(v.utrNo) : ''}</div>
                        </div>
                        <div class="flex items-center gap-1.5">
                          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${paid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">
                            ${paid ? '✔ Confirmed (Paid)' : '⏳ कार्यकर्त्याकडे Pending'}
                          </span>
                          ${paid ? `
                            <button type="button" onclick="openReceiptModal('${esc(v.id)}')" class="px-2.5 py-1 text-[11px] font-bold text-white bg-navy rounded-lg">🧾 पावती</button>
                            <button type="button" onclick="openHaldiPassModal('${esc(v.id)}')" class="px-2.5 py-1 text-[11px] font-bold text-amber-950 bg-amber-100 border border-amber-300 rounded-lg">🎟️ पास</button>
                          ` : ''}
                        </div>
                      </div>
                    `;
                  }).join('')}
                  ${myDonations.map(d => {
                    const paid = d.status === 'Paid';
                    return `
                      <div class="p-3 rounded-xl border ${paid ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/50'} flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div class="font-bold text-navy">🙏 देणगी — ${formatINR(d.amount)} <span class="font-mono text-[11px] text-gray-500">(${esc(d.receiptNo || '-')})</span></div>
                          <div class="text-[11px] text-gray-600">${esc(d.purpose || 'देणगी')} • ${esc(d.mode || 'UPI')} • कार्यकर्ता: <strong>${esc(d.receiverName || '-')}</strong>${d.utrNo ? ' • UTR: ' + esc(d.utrNo) : ''}</div>
                        </div>
                        <div class="flex items-center gap-1.5">
                          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${paid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">
                            ${paid ? '✔ Confirmed (Paid)' : '⏳ कार्यकर्त्याकडे Pending'}
                          </span>
                          ${paid && typeof openDonationReceiptModal === 'function' ? `
                            <button type="button" onclick="openDonationReceiptModal('${esc(d.id)}')" class="px-2.5 py-1 text-[11px] font-bold text-white bg-navy rounded-lg">🧾 पावती</button>
                          ` : ''}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>`
            }
          </div>
        </div>
      `;
    }

    async function submitMemberPaymentRequest() {
      const name = (document.getElementById('mpay-name')?.value || userSession.name || '').trim();
      const mobile = normMobile10(document.getElementById('mpay-mobile')?.value || userSession.mobile || '');
      const baseAmt = Math.max(0, Number(document.getElementById('mpay-amount')?.value) || 0);
      const mode = document.getElementById('mpay-mode')?.value || 'UPI';
      const receiverName = (document.getElementById('mpay-receiver')?.value || '').trim();
      const utrNo = (document.getElementById('mpay-utr')?.value || '').trim();

      if (!name) { showToast('कृपया तुमचे नाव टाका.', true); return; }
      if (!mobile || mobile.length !== 10) { showToast('वैध १० अंकी मोबाईल नंबर आवश्यक आहे.', true); return; }
      if (baseAmt <= 0) { showToast('कृपया योग्य रक्कम (₹) टाका.', true); return; }
      if (!receiverName) {
        showToast('कृपया तुमच्या विभागातील कार्यकर्ता निवडा.', true);
        document.getElementById('mpay-receiver')?.focus();
        return;
      }
      if (mode === 'UPI' && !utrNo) {
        showToast('UPI पेमेंटसाठी कृपया UTR / Transaction ID टाका.', true);
        document.getElementById('mpay-utr')?.focus();
        return;
      }

      if (typeof fetchLatestFromDriveBeforeCreate === 'function') {
        await fetchLatestFromDriveBeforeCreate(true);
      }
      const nowTs = Date.now();
      const todayStr = new Date().toLocaleDateString('mr-IN');

      if (memberPayType === 'vargani') {
        if (!Array.isArray(state.registrations.vargani)) state.registrations.vargani = [];
        const existingV = state.registrations.vargani.find(v =>
          v && (
            (mobile && normMobile10(v.mobile) === mobile) ||
            (name && String(v.name || '').trim().toLowerCase() === name.toLowerCase())
          )
        );
        if (existingV) {
          showToast('You have already paid! (तुमची या संमेलनाची वर्गणी आधीच नोंदवलेली आहे.)', true);
          return;
        }
        const extraPasses = Math.max(0, Math.floor(Number(document.getElementById('mpay-extra-passes')?.value) || 0));
        const familyCount = Math.max(1, Math.floor(Number(document.getElementById('mpay-family')?.value) || 1));
        const haldiAmount = extraPasses * (typeof EXTRA_HALDI_PASS_RATE !== 'undefined' ? EXTRA_HALDI_PASS_RATE : 50);

        const receiptNo = getNextVarganiReceiptNo();
        state.registrations.vargani.push({
          id: uid('V'),
          receiptNo,
          name,
          mobile,
          familyCount,
          varganiAmount: baseAmt,
          extraHaldiPasses: extraPasses,
          haldiAmount,
          amount: baseAmt + haldiAmount,
          mode,
          status: 'Pending',
          receiverName,
          utrNo,
          submittedByMember: true,
          passCodes: [],
          laniClaims: {},
          date: todayStr,
          createdAt: nowTs,
          updatedAt: nowTs
        });
        recordUsedNumbersFromState();
        saveState();
        renderAll();
        showToast(`✔ वर्गणी (${formatINR(baseAmt + haldiAmount)}) '${receiverName}' यांच्याकडे Confirm साठी पाठवली आहे!`);
        if (typeof scheduleAutoDriveSync === 'function') scheduleAutoDriveSync(300);
        if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
      } else {
        const purpose = (document.getElementById('mpay-purpose')?.value || 'सामान्य देणगी').trim();
        if (!Array.isArray(state.registrations.donations)) state.registrations.donations = [];
        const receiptNo = getNextDonationReceiptNo();
        state.registrations.donations.push({
          id: uid('D'),
          receiptNo,
          name,
          mobile,
          amount: baseAmt,
          purpose,
          mode,
          status: 'Pending',
          receiverName,
          utrNo,
          submittedByMember: true,
          date: todayStr,
          createdAt: nowTs,
          updatedAt: nowTs
        });
        recordUsedNumbersFromState();
        saveState();
        renderAll();
        showToast(`✔ देणगी (${formatINR(baseAmt)}) '${receiverName}' यांच्याकडे Confirm साठी पाठवली आहे!`);
        if (typeof scheduleAutoDriveSync === 'function') scheduleAutoDriveSync(300);
        if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
      }
    }


    // ==================== MEMBER NOTICE BOARD & FEEDBACK BOX ====================
    function renderMemberNoticeBoardView() {
      const notices = (Array.isArray(state.trustNotices) ? state.trustNotices : [])
        .slice()
        .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));

      return `
        <div class="space-y-4 ufx-animate-page">
          <div class="p-4 sm:p-5 rounded-2xl border border-amber-300 bg-[#FFFBF5] shadow-xs space-y-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
              <div>
                <h3 class="text-base sm:text-lg font-bold text-navy">📢 ट्रस्ट सूचना फलक (Trust Notice Board)</h3>
                <p class="text-xs text-gray-600 mt-0.5">सिंधुदुर्ग मित्र मंडळ ट्रस्टतर्फे प्रसिद्ध केलेल्या सर्व अधिकृत सूचना, वेळापत्रक व जाहिराती.</p>
              </div>
              <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-950 font-bold text-xs">${notices.length} सूचना</span>
            </div>

            ${notices.length === 0
              ? `<div class="p-6 text-center text-xs text-gray-500 bg-white rounded-xl border border-stone-200">सध्या सूचना फलकावर कोणतीही नवीन सूचना नाही.</div>`
              : `<div class="space-y-3">
                  ${notices.map(n => `
                    <div class="p-4 rounded-xl bg-white border border-amber-200 shadow-xs space-y-1.5">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-950 border border-amber-200">${esc(n.category || 'सामान्य सूचना')}</span>
                          <h4 class="text-sm font-bold text-navy">${esc(n.title || 'सूचना')}</h4>
                        </div>
                        <span class="text-[11px] text-gray-500">📅 ${esc(n.date || '-')}</span>
                      </div>
                      <p class="text-xs sm:text-sm text-gray-800 whitespace-pre-line leading-relaxed pt-1">${esc(n.message || '')}</p>
                      <div class="text-[11px] text-gray-500 pt-1 border-t border-stone-100">
                        — प्रसारित: <strong>${esc(n.postedBy || 'ट्रस्ट कार्यकारिणी')}</strong>
                      </div>
                    </div>
                  `).join('')}
                </div>`
            }
          </div>
        </div>
      `;
    }

    function renderMemberFeedbackView() {
      const myMob = normMobile10(userSession.mobile);
      const profiles = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const myProfile = profiles.find(p => isOwnMemberProfile(p)) || null;
      const myName = (myProfile && myProfile.fullName) || userSession.name || 'सदस्य';

      const myList = (Array.isArray(state.memberFeedback) ? state.memberFeedback : [])
        .filter(f => f && myMob && normMobile10(f.mobile) === myMob)
        .slice()
        .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));

      return `
        <div class="space-y-4 ufx-animate-page">
          <div class="p-4 sm:p-5 rounded-2xl border border-sky-200 bg-white shadow-xs space-y-4">
            <div class="pb-2.5 border-b border-stone-200">
              <h3 class="text-sm sm:text-base font-bold text-navy">💡 सूचना व अभिप्राय पेटी (Suggestion &amp; Feedback Box)</h3>
              <p class="text-xs text-gray-500 mt-0.5">संमेलन नियोजन, पोर्टल सुधारणा किंवा कोणत्याही अडचणीबद्दल तुमचे मत थेट ट्रस्टच्या अध्यक्ष / खजिनदारांपर्यंत पोहोचवा.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">तुमचे नाव</label>
                <input id="mfb-name" type="text" value="${esc(myName)}" class="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">विषय प्रकार (Category) *</label>
                <select id="mfb-category" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                  <option value="सूचना (Suggestion)">💡 नवीन कल्पना / सूचना (Suggestion)</option>
                  <option value="संमेलन नियोजन">🎉 संमेलन नियोजन (Sammelan)</option>
                  <option value="पोर्टल / तांत्रिक">📱 पोर्टल / तांत्रिक मदत</option>
                  <option value="अडचण / तक्रार">⚠️ अडचण / तक्रार (Issue)</option>
                  <option value="अभिप्राय (Feedback)">⭐ सामान्य अभिप्राय (Feedback)</option>
                </select>
              </div>
              <div class="sm:col-span-2">
                <label class="block font-semibold text-gray-700 mb-1">तुमचा संदेश / अभिप्राय *</label>
                <textarea id="mfb-message" rows="3" placeholder="तुमची सूचना किंवा अभिप्राय येथे सविस्तर लिहा..."
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"></textarea>
              </div>
            </div>

            <div class="flex justify-end">
              <button type="button" onclick="submitMemberFeedback()"
                class="w-full sm:w-auto px-6 py-2.5 text-sm font-bold text-white bg-navy rounded-xl hover:bg-navy-light shadow-xs transition">
                📤 ट्रस्टला पाठवा (Submit)
              </button>
            </div>
          </div>

          <div class="p-4 sm:p-5 rounded-2xl border border-stone-200 bg-white space-y-3">
            <h4 class="text-sm font-bold text-navy">📋 तुम्ही पाठवलेल्या सूचना व अभिप्राय (${myList.length})</h4>
            ${myList.length === 0
              ? `<p class="text-xs text-gray-500">तुम्ही अद्याप कोणतीही सूचना किंवा अभिप्राय पाठवलेला नाही.</p>`
              : `<div class="space-y-2.5 text-xs">
                  ${myList.map(f => {
                    const isDone = f.status === 'Reviewed';
                    return `
                      <div class="p-3.5 rounded-xl border ${isDone ? 'border-emerald-200 bg-emerald-50/40' : 'border-stone-200 bg-stone-50/60'} space-y-1.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-900">${esc(f.category || 'अभिप्राय')}</span>
                          <div class="flex items-center gap-2">
                            <span class="text-[11px] text-gray-500">${esc(f.date || '-')}</span>
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">
                              ${isDone ? '✔ ट्रस्टने पाहिले' : '⏳ प्रलंबित'}
                            </span>
                          </div>
                        </div>
                        <p class="text-gray-800 whitespace-pre-line">${esc(f.message || '')}</p>
                        ${f.adminReply ? `
                          <div class="mt-2 p-2.5 rounded-lg bg-white border border-emerald-200 text-emerald-950">
                            <span class="font-bold text-emerald-800">💬 ट्रस्टचे उत्तर (${esc(f.repliedBy || 'Admin')}):</span> ${esc(f.adminReply)}
                          </div>
                        ` : ''}
                      </div>
                    `;
                  }).join('')}
                </div>`
            }
          </div>
        </div>
      `;
    }

    async function submitMemberFeedback() {
      const name = (document.getElementById('mfb-name')?.value || userSession.name || 'सदस्य').trim();
      const category = document.getElementById('mfb-category')?.value || 'सूचना (Suggestion)';
      const message = (document.getElementById('mfb-message')?.value || '').trim();
      const mobile = normMobile10(userSession.mobile);

      if (!message || message.length < 3) {
        showToast('कृपया तुमची सूचना किंवा अभिप्राय लिहा.', true);
        document.getElementById('mfb-message')?.focus();
        return;
      }

      if (typeof fetchLatestFromDriveBeforeCreate === 'function') {
        await fetchLatestFromDriveBeforeCreate();
      }
      if (!Array.isArray(state.memberFeedback)) state.memberFeedback = [];
      const nowTs = Date.now();
      state.memberFeedback.unshift({
        id: uid('FB'),
        name,
        mobile,
        category,
        message,
        status: 'New',
        adminReply: '',
        repliedBy: '',
        date: new Date().toLocaleDateString('mr-IN'),
        createdAt: nowTs,
        updatedAt: nowTs
      });
      saveState();
      renderAll();
      showToast('✔ तुमची सूचना / अभिप्राय ट्रस्टकडे यशस्वीरित्या पाठवला गेला!');
      if (typeof scheduleAutoDriveSync === 'function') scheduleAutoDriveSync(300);
        if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
    }


    // ==================== DIGITAL MEMBERSHIP ID CARD (NO PHOTO) ====================
    function getMemberIdCardContext() {
      const myMob = normMobile10(userSession.mobile);
      const profiles = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
      const myProfile = profiles.find(p => isOwnMemberProfile(p)) || null;
      const myAcc = (Array.isArray(state.memberAccounts) ? state.memberAccounts : [])
        .find(m => myMob && normMobile10(m.mobile) === myMob) || null;

      const fullName = (myProfile && myProfile.fullName) || (myAcc && (myAcc.fullName || myAcc.name)) || userSession.name || 'सदस्य';
      const membershipId = (myAcc && myAcc.membershipId) || (myProfile && myProfile.membershipId) || userSession.membershipId || 'SMM-MEM-PENDING';
      const memberType = ((myAcc && myAcc.memberType) || (myProfile && myProfile.memberType) || 'regular') === 'new'
        ? 'New Member'
        : 'Regular Member';
      const area = (myProfile && myProfile.area) || (myAcc && myAcc.area) || '-';
      const nativeLoc = [myProfile && myProfile.gav, myProfile && myProfile.taluka].filter(Boolean).join(', ') || 'सिंधुदुर्ग';
      const famCount = myProfile ? (1 + (Array.isArray(myProfile.familyMembers) ? myProfile.familyMembers.length : 0)) : 1;
      const bloodGroup = (myProfile && myProfile.bloodGroup) || '';
      const emergencyContact = (myProfile && myProfile.emergencyContact) || '';

      const sam = typeof getActiveSammelan === 'function' ? getActiveSammelan() : { year: 2027, title: 'वार्षिक स्नेहसंमेलन २०२७' };
      const vList = (state.registrations && Array.isArray(state.registrations.vargani)) ? state.registrations.vargani : [];
      const paidV = vList.find(v =>
        v && v.status === 'Paid' && (
          (myMob && normMobile10(v.mobile) === myMob) ||
          (fullName && String(v.name || '').trim().toLowerCase() === fullName.trim().toLowerCase())
        )
      );

      return {
        myProfile, myAcc, myMob, fullName, membershipId, memberType,
        area, nativeLoc, famCount, bloodGroup, emergencyContact,
        samYear: sam.year || 2027,
        isVarganiPaid: !!paidV,
        varganiReceiptNo: paidV ? (paidV.receiptNo || '') : ''
      };
    }

    function buildMemberIdCardHTML(ctx) {
      const td = state.trustDetails || {};
      const qrPayload = `SMMT|ID:${ctx.membershipId}|Name:${ctx.fullName}|Mob:${ctx.myMob}|Vargani${ctx.samYear}:${ctx.isVarganiPaid ? 'PAID' : 'PENDING'}`;
      const qrDataUrl = typeof generateQRDataURL === 'function' ? generateQRDataURL(qrPayload) : '';

      return `
        <div class="bg-white rounded-2xl border-2 border-navy overflow-hidden shadow-md text-gray-900 max-w-2xl mx-auto">
          <div class="h-2 royal-bar w-full"></div>

          <!-- Header -->
          <div class="heritage-hero-bg text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white p-1 border-2 border-amber-200 shrink-0">
                <img src="${OFFICIAL_LOGO_URL}" alt="अधिकृत लोगो" class="w-full h-full object-contain rounded-full" />
              </div>
              <div class="min-w-0">
                <div class="text-sm sm:text-lg font-extrabold tracking-tight leading-snug">${esc(td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust')}</div>
                <div class="text-[10px] sm:text-[11px] text-amber-200 font-semibold">Trust Reg. No.: ${esc(td.regNo || 'GUJ/23664/AHMEDABAD')} • Society: ${esc(td.societyRegNo || 'F/23245/Ahmedabad')}</div>
              </div>
            </div>
            <span class="px-3 py-1 rounded-full bg-white/15 border border-amber-200/60 text-[10px] sm:text-xs font-bold text-amber-100 uppercase tracking-wider shrink-0">
              Member ID Card
            </span>
          </div>

          <!-- Body -->
          <div class="p-4 sm:p-6 bg-[#FFFDFB] flex flex-col sm:flex-row justify-between gap-5">
            <div class="flex-1 space-y-3.5">
              <div>
                <div class="text-lg sm:text-xl font-extrabold text-navy leading-tight">${esc(ctx.fullName)}</div>
                <div class="flex flex-wrap items-center gap-2 mt-1.5">
                  <span class="inline-block px-2.5 py-0.5 rounded-md bg-navy-subtle border border-navy/30 font-mono text-xs font-bold text-navy">
                    ID: ${esc(ctx.membershipId)}
                  </span>
                  <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-900 border border-sky-200">
                    ${esc(ctx.memberType)}
                  </span>
                  <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${ctx.isVarganiPaid ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300'}">
                    ${ctx.isVarganiPaid ? `✔ ${ctx.samYear} Vargani Paid` : `⏳ ${ctx.samYear} Vargani Pending`}
                  </span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs pt-1">
                <div>
                  <div class="text-[10px] font-semibold uppercase tracking-wide text-gray-500">मोबाईल नंबर (Mobile)</div>
                  <div class="font-bold text-gray-900 mt-0.5">${esc(ctx.myMob ? '+91 ' + ctx.myMob : '-')}</div>
                </div>
                <div>
                  <div class="text-[10px] font-semibold uppercase tracking-wide text-gray-500">विभाग / एरिया (Area)</div>
                  <div class="font-bold text-gray-900 mt-0.5">${esc(ctx.area)}</div>
                </div>
                <div>
                  <div class="text-[10px] font-semibold uppercase tracking-wide text-gray-500">मूळ गाव व तालुका</div>
                  <div class="font-bold text-gray-900 mt-0.5">${esc(ctx.nativeLoc)}</div>
                </div>
                <div>
                  <div class="text-[10px] font-semibold uppercase tracking-wide text-gray-500">कुटुंब सदस्य (Family)</div>
                  <div class="font-bold text-gray-900 mt-0.5">${ctx.famCount} व्यक्ती</div>
                </div>
                <div>
                  <div class="text-[10px] font-semibold uppercase tracking-wide text-gray-500">🩸 रक्तगट (Blood Group)</div>
                  <div class="font-bold ${ctx.bloodGroup ? 'text-red-700' : 'text-gray-400'} mt-0.5">${esc(ctx.bloodGroup || 'नोंदवलेले नाही')}</div>
                </div>
                <div>
                  <div class="text-[10px] font-semibold uppercase tracking-wide text-gray-500">📞 आपत्कालीन संपर्क</div>
                  <div class="font-bold text-gray-900 mt-0.5">${esc(ctx.emergencyContact || '-')}</div>
                </div>
              </div>
            </div>

            <!-- QR & Verified Column -->
            <div class="sm:w-40 flex flex-col items-center justify-center sm:border-l sm:border-dashed sm:border-stone-300 sm:pl-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-dashed border-stone-300 shrink-0">
              <div class="p-2 bg-white border-2 border-navy/30 rounded-xl shadow-xs">
                ${qrDataUrl
                  ? `<img src="${qrDataUrl}" alt="Member QR" class="w-28 h-28 object-contain block" />`
                  : `<div class="w-28 h-28 flex items-center justify-center text-[11px] text-gray-400 border border-dashed">QR Code</div>`
                }
              </div>
              <div class="text-[10px] font-bold text-navy tracking-wider mt-1.5">SCAN TO VERIFY</div>
              <span class="mt-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 text-[10px] font-bold">
                ✔ APPROVED MEMBER
              </span>
            </div>
          </div>

          <!-- Footer with Authorized Signature Strip -->
          <div class="px-4 sm:px-6 py-2.5 bg-[#FAF7F3] border-t border-[#EAE4DC] flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-600">
            <div>
              <strong class="text-navy">अहमदाबाद, गुजरात</strong> • संमेलन प्रवेश व ट्रस्ट सेवांसाठी वैध
            </div>
            <div class="text-right">
              <div class="font-bold text-navy text-[11px]">अध्यक्ष / सेक्रेटरी स्वाक्षरी</div>
              <div class="text-[9.5px] text-gray-400">Authorized Digital Membership Card</div>
            </div>
          </div>
        </div>
      `;
    }

    function renderMemberIdCardView() {
      const ctx = getMemberIdCardContext();
      const bgOptions = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

      return `
        <div class="space-y-4 ufx-animate-page">
          <!-- Quick Blood Group & Emergency Contact Update Bar -->
          <div class="p-4 rounded-2xl border border-stone-200 bg-white shadow-xs space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-sm sm:text-base font-bold text-navy">🪪 तुमचे डिजिटल सदस्यत्व ओळखपत्र (Digital Membership ID Card)</h3>
                <p class="text-xs text-gray-500 mt-0.5">रक्तगट (Blood Group) व आपत्कालीन संपर्क अपडेट केल्यास कार्डवर लगेच दिसेल.</p>
              </div>
              <div class="flex flex-wrap gap-2">
                <button type="button" onclick="downloadMemberIdCardPng()"
                  class="px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition">
                  ⬇️ PNG डाउनलोड करा
                </button>
                ${isMemberRole() ? '' : `
                <button type="button" onclick="printMemberIdCard()"
                  class="px-3.5 py-2 text-xs font-bold text-white bg-navy hover:bg-navy-light rounded-xl shadow-xs transition">
                  🖨️ प्रिंट / PDF
                </button>`}
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-stone-100 text-xs">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">🩸 रक्तगट (Blood Group)</label>
                <select id="mid-blood-group" class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg">
                  ${bgOptions.map(bg => `<option value="${bg}" ${ctx.bloodGroup === bg ? 'selected' : ''}>${bg || '-- रक्तगट निवडा --'}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">📞 आपत्कालीन संपर्क (Emergency Contact)</label>
                <input id="mid-emergency-contact" type="tel" inputmode="numeric" maxlength="10" value="${esc(ctx.emergencyContact)}" placeholder="कुटुंबातील व्यक्तीचा १० अंकी नंबर"
                  class="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg" />
              </div>
              <div class="flex items-end">
                <button type="button" onclick="saveMemberIdCardExtras()"
                  class="w-full py-2 px-4 text-xs sm:text-sm font-bold text-navy bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition">
                  💾 कार्डवर अपडेट करा
                </button>
              </div>
            </div>
          </div>

          <!-- Live Rendered Digital ID Card -->
          <div id="member-digital-id-card-wrap">
            ${buildMemberIdCardHTML(ctx)}
          </div>
        </div>
      `;
    }

    function saveMemberIdCardExtras() {
      const bg = String(document.getElementById('mid-blood-group')?.value || '').trim();
      const ec = String(document.getElementById('mid-emergency-contact')?.value || '').trim();
      const ctx = getMemberIdCardContext();

      if (ctx.myProfile) {
        ctx.myProfile.bloodGroup = bg;
        ctx.myProfile.emergencyContact = ec;
        ctx.myProfile.updatedAt = Date.now();
        saveState();
        renderAll();
        showToast('✔ रक्तगट व आपत्कालीन संपर्क ID कार्डवर अपडेट झाले!');
        if (typeof scheduleAutoDriveSync === 'function') scheduleAutoDriveSync(300);
        if (typeof syncWithGoogleDrive === 'function') syncWithGoogleDrive(true);
      } else {
        showToast('कृपया आधी तुमची सदस्य नोंदणी (Register Your Family Details) पूर्ण करा.', true);
      }
    }

    async function downloadMemberIdCardPng() {
      const ctx = getMemberIdCardContext();
      try {
        showToast('डिजिटल ID कार्ड इमेज तयार होत आहे...');
        const blob = await renderHtmlToBlob(buildMemberIdCardHTML(ctx), 680);
        const safeId = String(ctx.membershipId || 'Member').replace(/[^a-zA-Z0-9_-]/g, '_');
        triggerBlobDownload(blob, `SMMT_ID_Card_${safeId}.png`);
        showToast('✔ डिजिटल ID कार्ड (PNG) डाउनलोड झाले!');
      } catch (err) {
        console.error(err);
        showToast('इमेज तयार करताना अडचण आली — कृपया पुन्हा प्रयत्न करा.', 'error');
      }
    }

    function printMemberIdCard() {
      if (isMemberRole()) { showToast('सदस्यांसाठी प्रिंट पर्याय उपलब्ध नाही.', 'warning'); return; }
      const ctx = getMemberIdCardContext();
      const printEl = document.getElementById('print-report-container');
      if (printEl) {
        printEl.innerHTML = `<div class="max-w-2xl mx-auto mt-6">${buildMemberIdCardHTML(ctx)}</div>`;
      }
      window.print();
    }
