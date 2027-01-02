// Module: js/01-firebase-sync.js | Logos, Splash, Firebase Realtime DB & Drive Sync, IndexedDB Audio (Lines 1-1089)
const OFFICIAL_LOGO_URL = 'assets/logo.png';
    function applyOfficialLogos() {
      ['splash-official-logo', 'login-official-logo', 'header-official-logo'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.src = OFFICIAL_LOGO_URL;
      });
      const fav = document.getElementById('app-favicon');
      if (fav) fav.href = OFFICIAL_LOGO_URL;
      const appIcon = document.getElementById('app-apple-icon');
      if (appIcon) appIcon.href = OFFICIAL_LOGO_URL;
    }
    applyOfficialLogos();

    function dismissAppSplash() {
      const sp = document.getElementById('app-splash-screen');
      if (!sp || sp.classList.contains('splash-hide')) return;
      sp.classList.add('splash-hide');
      setTimeout(() => { if (sp && sp.parentNode) sp.style.display = 'none'; }, 700);
    }
    setTimeout(dismissAppSplash, 3100);

    const STORAGE_KEY = 'smm_sammelan_2027_monitor_v1';
    const DRIVE_SYNC_CONFIG_KEY = 'smm_sammelan_2027_drive_cfg_v1';
    const FB_AUTH_SESSION_KEY = 'smm_sammelan_2027_fb_auth_v1';
    // Firebase Realtime Database URL (Singapore - asia-southeast1)
    const DEFAULT_FIREBASE_DB_URL = 'https://sindhudurg-mitra-mandal-trust-default-rtdb.asia-southeast1.firebasedatabase.app';
    const DEFAULT_DRIVE_SYNC_URL = DEFAULT_FIREBASE_DB_URL;
    // Optional: Project Web API Key from Firebase Console > Project settings > General (if using Firebase Auth)
    const DEFAULT_FIREBASE_API_KEY = 'AIzaSyDlbCqPS4WwkAI5Q5ZNbNL4Xdf8MzVgxGE';

    function getFirebaseAuthSession() {
      try {
        const raw = localStorage.getItem(FB_AUTH_SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            apiKey: (parsed.apiKey || DEFAULT_FIREBASE_API_KEY || '').trim(),
            email: (parsed.email || '').trim(),
            idToken: (parsed.idToken || '').trim(),
            refreshToken: (parsed.refreshToken || '').trim(),
            expiresAt: Number(parsed.expiresAt || 0)
          };
        }
      } catch (e) {}
      return { apiKey: DEFAULT_FIREBASE_API_KEY, email: '', idToken: '', refreshToken: '', expiresAt: 0 };
    }

    function setFirebaseAuthSession(sess) {
      try {
        localStorage.setItem(FB_AUTH_SESSION_KEY, JSON.stringify(sess || {}));
      } catch (e) {}
    }

    async function signInFirebaseEmailPassword(apiKey, email, password) {
      const cleanKey = String(apiKey || '').trim();
      const cleanEmail = String(email || '').trim();
      const cleanPass = String(password || '');
      if (!cleanKey) throw new Error('Web API Key टाका (Firebase Console > Project settings मधून मिळेल)');
      if (!cleanEmail || !cleanPass) throw new Error('Email आणि Password टाका');

      const resp = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(cleanKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: cleanPass, returnSecureToken: true })
      });
      const data = await resp.json();
      if (!resp.ok || !data || !data.idToken) {
        throw new Error((data && data.error && data.error.message) || 'Firebase Auth साइन-इन अयशस्वी');
      }
      const expiresInSec = Number(data.expiresIn || 3600);
      const nextSess = {
        apiKey: cleanKey,
        email: data.email || cleanEmail,
        idToken: data.idToken,
        refreshToken: data.refreshToken || '',
        expiresAt: Date.now() + Math.max(60, expiresInSec - 120) * 1000
      };
      setFirebaseAuthSession(nextSess);
      return nextSess;
    }

    async function signInFirebaseAnonymously(apiKey) {
      const cleanKey = String(apiKey || DEFAULT_FIREBASE_API_KEY || '').trim();
      if (!cleanKey) return '';
      const resp = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(cleanKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true })
      });
      const data = await resp.json();
      if (!resp.ok || !data || !data.idToken) {
        throw new Error((data && data.error && data.error.message) || 'Anonymous sign-in failed');
      }
      const expiresInSec = Number(data.expiresIn || 3600);
      const nextSess = {
        apiKey: cleanKey,
        email: '',
        idToken: data.idToken,
        refreshToken: data.refreshToken || '',
        expiresAt: Date.now() + Math.max(60, expiresInSec - 120) * 1000
      };
      setFirebaseAuthSession(nextSess);
      return nextSess.idToken;
    }

    async function getValidFirebaseIdToken() {
      let sess = getFirebaseAuthSession();
      if (sess.idToken && sess.expiresAt && Date.now() > sess.expiresAt && sess.refreshToken && sess.apiKey) {
        try {
          const resp = await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(sess.apiKey)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(sess.refreshToken)}`
          });
          const data = await resp.json();
          if (resp.ok && data && data.id_token) {
            const expSec = Number(data.expires_in || 3600);
            sess = {
              ...sess,
              idToken: data.id_token,
              refreshToken: data.refresh_token || sess.refreshToken,
              expiresAt: Date.now() + Math.max(60, expSec - 120) * 1000
            };
            setFirebaseAuthSession(sess);
          }
        } catch (e) {}
      }
      if (sess.idToken) return sess.idToken;
      const keyToUse = (sess.apiKey || DEFAULT_FIREBASE_API_KEY || '').trim();
      if (keyToUse) {
        try {
          return await signInFirebaseAnonymously(keyToUse);
        } catch (e) {
          console.warn('Anonymous sign-in fallback failed:', e);
        }
      }
      return '';
    }

    function buildFirebaseStateUrl(baseUrl, idToken) {
      const cleanBase = normalizeFirebaseBaseUrl(baseUrl);
      const sep = '?';
      const tokenPart = idToken ? `&auth=${encodeURIComponent(idToken)}` : '';
      return `${cleanBase}/smm_sammelan_2027/state.json${sep}t=${Date.now()}${tokenPart}`;
    }
    let driveSyncInProgress = false;
    let driveAutoSyncTimer = null;

    function normalizeFirebaseBaseUrl(rawUrl) {
      return String(rawUrl || '').trim().replace(/\/+$/, '');
    }


    async function submitMemberRequestToFirebase(requestObj) {
      const cfg = getDriveSyncConfig();
      const baseUrl = normalizeFirebaseBaseUrl(cfg.url || DEFAULT_FIREBASE_DB_URL);
      if (!baseUrl || !isFirebaseRealtimeUrl(baseUrl)) {
        return { ok: false, error: 'Invalid Firebase URL' };
      }
      const reqId = (requestObj && requestObj.id) ? String(requestObj.id) : uid('REQ');
      const trackingId = reqId.startsWith('REQ-') ? reqId : `REQ-${reqId}`;
      const payload = {
        ...(requestObj || {}),
        id: reqId,
        trackingId,
        status: 'pending',
        submittedAtIso: new Date().toISOString()
      };
      try {
        const idToken = await getValidFirebaseIdToken();
        const tokenParam = idToken ? `?auth=${encodeURIComponent(idToken)}` : '';
        const endpoint = `${baseUrl}/smm_sammelan_2027/memberRequests/${encodeURIComponent(reqId)}.json${tokenParam}`;
        const res = await fetch(endpoint, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          return { ok: false, error: `HTTP ${res.status}` };
        }
        try { await publishRequestStatusToFirebase(trackingId, 'pending', { area: payload.area || '' }); } catch (e) {}
        return { ok: true, id: reqId, trackingId };
      } catch (err) {
        return { ok: false, error: (err && err.message) || 'Network error' };
      }
    }

    async function pullMemberRequestsFromFirebase() {
      const cfg = getDriveSyncConfig();
      const baseUrl = normalizeFirebaseBaseUrl(cfg.url || DEFAULT_FIREBASE_DB_URL);
      if (!baseUrl || !isFirebaseRealtimeUrl(baseUrl)) return [];
      try {
        const idToken = await getValidFirebaseIdToken();
        const tokenParam = idToken ? `?auth=${encodeURIComponent(idToken)}` : '';
        const endpoint = `${baseUrl}/smm_sammelan_2027/memberRequests.json${tokenParam}`;
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (!res.ok) return [];
        const data = await res.json();
        if (!data || typeof data !== 'object') return [];
        return Object.values(data).filter(x => x && typeof x === 'object');
      } catch (e) {
        return [];
      }
    }



    async function forceRefreshFirebaseIdToken() {
      let sess = getFirebaseAuthSession();
      if (sess.refreshToken && sess.apiKey) {
        try {
          const resp = await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(sess.apiKey)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(sess.refreshToken)}`
          });
          const data = await resp.json();
          if (resp.ok && data && data.id_token) {
            const expSec = Number(data.expires_in || 3600);
            sess = {
              ...sess,
              idToken: data.id_token,
              refreshToken: data.refresh_token || sess.refreshToken,
              expiresAt: Date.now() + Math.max(60, expSec - 120) * 1000
            };
            setFirebaseAuthSession(sess);
            return sess.idToken;
          }
        } catch (e) {}
      }
      return '';
    }

    async function publishRequestStatusToFirebase(trackingId, status, extra = {}) {
      const cfg = getDriveSyncConfig();
      const baseUrl = normalizeFirebaseBaseUrl(cfg.url || DEFAULT_FIREBASE_DB_URL);
      const cleanId = String(trackingId || '').trim().toUpperCase();
      if (!baseUrl || !isFirebaseRealtimeUrl(baseUrl) || !cleanId) return { ok: false };
      const payload = {
        trackingId: cleanId,
        status: String(status || 'pending'),
        area: String(extra.area || ''),
        updatedAtIso: new Date().toISOString()
      };
      try {
        const idToken = await getValidFirebaseIdToken();
        const tokenParam = idToken ? `?auth=${encodeURIComponent(idToken)}` : '';
        const endpoint = `${baseUrl}/smm_sammelan_2027/requestStatus/${encodeURIComponent(cleanId)}.json${tokenParam}`;
        const res = await fetch(endpoint, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        return { ok: res.ok };
      } catch (e) {
        return { ok: false };
      }
    }

    async function pullRequestStatusFromFirebase(trackingId) {
      const cfg = getDriveSyncConfig();
      const baseUrl = normalizeFirebaseBaseUrl(cfg.url || DEFAULT_FIREBASE_DB_URL);
      const cleanId = String(trackingId || '').trim().toUpperCase();
      if (!baseUrl || !isFirebaseRealtimeUrl(baseUrl) || !cleanId) return null;
      try {
        const idToken = await getValidFirebaseIdToken();
        const tokenParam = idToken ? `?auth=${encodeURIComponent(idToken)}` : '';
        const endpoint = `${baseUrl}/smm_sammelan_2027/requestStatus/${encodeURIComponent(cleanId)}.json${tokenParam}`;
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (!res.ok) return null;
        const data = await res.json();
        return (data && typeof data === 'object') ? data : null;
      } catch (e) {
        return null;
      }
    }

    async function pullMyMemberRequestFromFirebase(reqId) {
      const cfg = getDriveSyncConfig();
      const baseUrl = normalizeFirebaseBaseUrl(cfg.url || DEFAULT_FIREBASE_DB_URL);
      if (!baseUrl || !isFirebaseRealtimeUrl(baseUrl) || !reqId) return null;
      try {
        const idToken = await getValidFirebaseIdToken();
        const tokenParam = idToken ? `?auth=${encodeURIComponent(idToken)}` : '';
        const endpoint = `${baseUrl}/smm_sammelan_2027/memberRequests/${encodeURIComponent(String(reqId))}.json${tokenParam}`;
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (!res.ok) return null;
        const data = await res.json();
        return (data && typeof data === 'object') ? data : null;
      } catch (e) {
        return null;
      }
    }


    async function pullPublicMemberDirectoryFromFirebase() {
      const cfg = getDriveSyncConfig();
      const baseUrl = normalizeFirebaseBaseUrl(cfg.url || DEFAULT_FIREBASE_DB_URL);
      if (!baseUrl || !isFirebaseRealtimeUrl(baseUrl)) return null;
      try {
        const idToken = await getValidFirebaseIdToken();
        const tokenParam = idToken ? `?auth=${encodeURIComponent(idToken)}` : '';
        const endpoint = `${baseUrl}/smm_sammelan_2027/publicMemberData.json${tokenParam}`;
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (!res.ok) return null;
        const data = await res.json();
        return (data && typeof data === 'object') ? data : null;
      } catch (e) {
        return null;
      }
    }

    async function publishPublicMemberDirectoryToFirebase() {
      const cfg = getDriveSyncConfig();
      const baseUrl = normalizeFirebaseBaseUrl(cfg.url || DEFAULT_FIREBASE_DB_URL);
      if (!baseUrl || !isFirebaseRealtimeUrl(baseUrl)) return { ok: false, error: 'Invalid Firebase URL' };
      const fbSess = getFirebaseAuthSession();
      const isMemberOnly = (typeof isMemberRole === 'function' && isMemberRole()) || (!fbSess.email && typeof userSession !== 'undefined' && userSession && userSession.role === 'member');
      if (isMemberOnly) return { ok: false, error: 'Member cannot publish publicMemberData' };

      const safeProfiles = (Array.isArray(state.memberProfiles) ? state.memberProfiles : []).map(p => ({
        id: p.id || '',
        membershipId: p.membershipId || '',
        memberType: p.memberType || '',
        fullName: p.fullName || '',
        area: p.area || '',
        taluka: p.taluka || '',
        gav: p.gav || '',
        district: p.district || '',
        occupation: p.occupation || ''
      }));

      const safeDirectory = {
        trustDetails: state.trustDetails || {},
        orgLeadership: state.orgLeadership || {},
        memberProfiles: safeProfiles,
        updatedAt: new Date().toISOString()
      };

      try {
        const idToken = await getValidFirebaseIdToken();
        const tokenParam = idToken ? `?auth=${encodeURIComponent(idToken)}` : '';
        const endpoint = `${baseUrl}/smm_sammelan_2027/publicMemberData.json${tokenParam}`;
        const res = await fetch(endpoint, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json;charset=utf-8' },
          body: JSON.stringify(safeDirectory)
        });
        if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
        return { ok: true };
      } catch (err) {
        return { ok: false, error: (err && err.message) || 'Network error' };
      }
    }

    function applyPublicMemberDataToState(pubData) {
      if (!pubData || typeof pubData !== 'object') return;
      if (pubData.trustDetails && typeof pubData.trustDetails === 'object') {
        state.trustDetails = { ...(state.trustDetails || {}), ...pubData.trustDetails };
      }
      if (pubData.orgLeadership && typeof pubData.orgLeadership === 'object') {
        state.orgLeadership = { ...(state.orgLeadership || {}), ...pubData.orgLeadership };
      }
      if (Array.isArray(pubData.memberProfiles)) {
        const localProfiles = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];
        const localByKey = new Map();
        localProfiles.forEach(lp => {
          if (!lp) return;
          if (lp.id) localByKey.set('id:' + String(lp.id), lp);
          if (lp.membershipId) localByKey.set('mid:' + String(lp.membershipId).trim().toUpperCase(), lp);
        });
        const merged = pubData.memberProfiles.map(pp => {
          if (!pp || typeof pp !== 'object') return pp;
          const byId = pp.id ? localByKey.get('id:' + String(pp.id)) : null;
          const byMid = pp.membershipId ? localByKey.get('mid:' + String(pp.membershipId).trim().toUpperCase()) : null;
          const existing = byId || byMid;
          if (existing) {
            return {
              ...pp,
              ...existing,
              membershipId: existing.membershipId || pp.membershipId || '',
              fullName: existing.fullName || pp.fullName || '',
              area: existing.area || pp.area || '',
              taluka: existing.taluka || pp.taluka || '',
              gav: existing.gav || pp.gav || '',
              occupation: existing.occupation || pp.occupation || '',
              familyMembers: Array.isArray(existing.familyMembers) ? existing.familyMembers : []
            };
          }
          return pp;
        });
        const seenIds = new Set(merged.map(x => x && x.id).filter(Boolean));
        const seenMids = new Set(merged.map(x => x && x.membershipId && String(x.membershipId).trim().toUpperCase()).filter(Boolean));
        localProfiles.forEach(lp => {
          if (!lp) return;
          const mid = lp.membershipId ? String(lp.membershipId).trim().toUpperCase() : '';
          if ((lp.id && seenIds.has(lp.id)) || (mid && seenMids.has(mid))) return;
          merged.push(lp);
        });
        state.memberProfiles = merged;
      }
    }

    async function submitMemberFamilyUpdateRequest(profileObj) {
      if (!profileObj || typeof profileObj !== 'object') return { ok: false };
      const reqId = `FAMUPD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const payload = {
        id: reqId,
        requestType: 'family_update',
        membershipId: String(profileObj.membershipId || '').trim().toUpperCase(),
        name: String(profileObj.fullName || 'Member').trim(),
        mobile: String(profileObj.mobile || (userSession && userSession.mobile) || '').replace(/\D/g, '').slice(-10),
        area: String(profileObj.area || '').trim(),
        familyMembers: Array.isArray(profileObj.familyMembers) ? profileObj.familyMembers : [],
        status: 'pending',
        submittedAtIso: new Date().toISOString()
      };
      return await submitMemberRequestToFirebase(payload);
    }


    async function hashMemberPin(rawPin) {
      const txt = String(rawPin || '').trim();
      if (!txt) return '';
      if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
      return 'plain:' + txt;
    }

    function getStaffWriteScope(role) {
      const r = String(role || '').toLowerCase();
      if (r === 'admin' || r === 'master') return ['state', 'publicMemberData', 'securityPins', 'users'];
      if (r === 'khajindar') return ['state', 'publicMemberData', 'memberRequests'];
      if (r === 'karyakarta') return ['publicMemberData', 'memberRequests'];
      return ['memberRequests'];
    }

    function clearMemberSensitiveCache() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          delete parsed.securityPins;
          delete parsed.karyakartaDeposits;
          delete parsed.budget;
          if (Array.isArray(parsed.memberAccounts)) {
            parsed.memberAccounts = parsed.memberAccounts.map(m => ({
              id: m.id, name: m.name, membershipId: m.membershipId, status: m.status, area: m.area
            }));
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
      } catch (e) {}
    }

    function isFirebaseRealtimeUrl(rawUrl) {
      const u = String(rawUrl || '').trim();
      return u.includes('firebasedatabase.app') || u.includes('firebaseio.com');
    }

    function getDriveSyncConfig() {
      const fbDefault = normalizeFirebaseBaseUrl(DEFAULT_FIREBASE_DB_URL);
      try {
        const raw = localStorage.getItem(DRIVE_SYNC_CONFIG_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          let chosen = normalizeFirebaseBaseUrl(parsed.url || fbDefault);
          // Automatically migrate any old Apps Script URL cached in browser localStorage to Firebase
          if (!chosen || chosen.includes('script.google.com')) {
            chosen = fbDefault;
            try {
              localStorage.setItem(DRIVE_SYNC_CONFIG_KEY, JSON.stringify({
                url: chosen,
                autoSync: parsed.autoSync !== false,
                lastSyncedAt: ''
              }));
            } catch (writeErr) {}
          }
          return {
            url: chosen,
            autoSync: parsed.autoSync !== false,
            lastSyncedAt: parsed.lastSyncedAt || ''
          };
        }
      } catch (e) {}
      return { url: fbDefault, autoSync: true, lastSyncedAt: '' };
    }

    function setDriveSyncConfig(cfg) {
      try {
        localStorage.setItem(DRIVE_SYNC_CONFIG_KEY, JSON.stringify(cfg));
      } catch (e) {}
      updateDriveSyncButtonUI();
      refreshBackupStatusBadge();
    }

    function updateDriveSyncButtonUI() {
      const btn = document.getElementById('header-drive-sync-btn');
      if (!btn) return;
      const cfg = getDriveSyncConfig();
      if (driveSyncInProgress) {
        btn.textContent = '☁️ सिंक सुरू...';
        btn.disabled = true;
      } else if (!cfg.url) {
        btn.textContent = '☁️ Drive जोडा';
        btn.disabled = false;
      } else {
        btn.textContent = '🔥 Firebase सिंक';
        btn.disabled = false;
      }
    }

    function refreshFirebaseAuthStatusUI() {
      const sess = getFirebaseAuthSession();
      const keyEl = document.getElementById('fb-auth-apikey');
      const emailEl = document.getElementById('fb-auth-email');
      const stEl = document.getElementById('fb-auth-status');
      if (keyEl && !keyEl.value && sess.apiKey) keyEl.value = sess.apiKey;
      if (emailEl && !emailEl.value && sess.email) emailEl.value = sess.email;
      if (stEl) {
        if (sess.idToken && sess.email) {
          stEl.textContent = `Auth स्थिती: ✔ ${sess.email} म्हणून साइन-इन आहे`;
          stEl.className = 'text-[11px] text-emerald-700 font-semibold';
        } else {
          stEl.textContent = 'Auth स्थिती: साइन-इन नाही (सध्या टोकनशिवाय सिंक)';
          stEl.className = 'text-[11px] text-gray-600';
        }
      }
    }

    async function handleFirebaseModalSignIn() {
      const apiKey = (document.getElementById('fb-auth-apikey').value || '').trim();
      const email = (document.getElementById('fb-auth-email').value || '').trim();
      const pass = document.getElementById('fb-auth-pass').value || '';
      const errEl = document.getElementById('drive-sync-error');
      errEl.classList.add('hidden');
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        errEl.textContent = 'कृपया वैध ईमेल पत्ता (@ सह) टाका.';
        errEl.classList.remove('hidden');
        showToast('कृपया वैध ईमेल पत्ता (@ सह) टाका.', 'error');
        return;
      }
      try {
        showToast('🔐 Firebase Auth साइन-इन सुरू आहे...');
        await signInFirebaseEmailPassword(apiKey, email, pass);
        refreshFirebaseAuthStatusUI();
        showToast('✔ Firebase Auth साइन-इन यशस्वी!');
      } catch (e) {
        errEl.textContent = e && e.message ? e.message : 'Auth साइन-इन अयशस्वी';
        errEl.classList.remove('hidden');
      }
    }

    function handleFirebaseModalSignOut() {
      const prev = getFirebaseAuthSession();
      setFirebaseAuthSession({ apiKey: prev.apiKey || '', email: '', idToken: '', refreshToken: '', expiresAt: 0 });
      refreshFirebaseAuthStatusUI();
      showToast('Firebase Auth मधून Sign Out केले.');
    }

    function openDriveSyncModal() {
      const cfg = getDriveSyncConfig();
      document.getElementById('drive-url-input').value = cfg.url || '';
      document.getElementById('drive-autosync-chk').checked = cfg.autoSync !== false;
      refreshFirebaseAuthStatusUI();
      const metaEl = document.getElementById('drive-sync-meta');
      metaEl.textContent = cfg.lastSyncedAt
        ? `शेवटचे यशस्वी सिंक: ${cfg.lastSyncedAt}`
        : 'शेवटचे सिंक: अद्याप झालेले नाही';
      const errEl = document.getElementById('drive-sync-error');
      errEl.textContent = '';
      errEl.classList.add('hidden');
      const modal = document.getElementById('drive-sync-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeDriveSyncModal() {
      const modal = document.getElementById('drive-sync-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function saveDriveSyncConfig() {
      const url = (document.getElementById('drive-url-input').value || '').trim();
      const autoSync = !!document.getElementById('drive-autosync-chk').checked;
      const errEl = document.getElementById('drive-sync-error');
      errEl.classList.add('hidden');

      const cleanUrl = normalizeFirebaseBaseUrl(url);
      if (!cleanUrl || (!cleanUrl.startsWith('https://script.google.com/') && !isFirebaseRealtimeUrl(cleanUrl))) {
        errEl.textContent = 'कृपया वैध Firebase Realtime Database URL किंवा Apps Script Web App URL टाका.';
        errEl.classList.remove('hidden');
        return;
      }
      const prev = getDriveSyncConfig();
      setDriveSyncConfig({ url: cleanUrl, autoSync, lastSyncedAt: prev.lastSyncedAt });
      closeDriveSyncModal();
      syncWithGoogleDrive(false);
    }

    function handleHeaderDriveSyncClick() {
      const cfg = getDriveSyncConfig();
      if (!cfg.url) {
        openDriveSyncModal();
        return;
      }
      syncWithGoogleDrive(false);
    }

    function markDeleted(id) {
      if (!id) return;
      if (!Array.isArray(state.deletedIds)) state.deletedIds = [];
      if (!state.deletedIds.includes(id)) {
        state.deletedIds.push(id);
      }
    }

    function getDeletedSet(extraIds) {
      const set = new Set(Array.isArray(state.deletedIds) ? state.deletedIds : []);
      if (Array.isArray(extraIds)) {
        extraIds.forEach(id => { if (id) set.add(id); });
      }
      return set;
    }

    function recordUsedNumbersFromState() {
      if (!Array.isArray(state.usedReceiptNos)) state.usedReceiptNos = [];
      if (!Array.isArray(state.usedPassCodes)) state.usedPassCodes = [];
      const recSet = new Set(state.usedReceiptNos.map(x => String(x || '').trim().toUpperCase()).filter(Boolean));
      const passSet = new Set(state.usedPassCodes.map(x => String(x || '').trim().toUpperCase()).filter(Boolean));

      (state.registrations.vargani || []).forEach(v => {
        if (v && v.receiptNo) recSet.add(String(v.receiptNo).trim().toUpperCase());
        if (v && Array.isArray(v.passCodes)) {
          v.passCodes.forEach(c => { if (c) passSet.add(String(c).trim().toUpperCase()); });
        }
      });
      (state.registrations.donations || []).forEach(d => {
        if (d && d.receiptNo) recSet.add(String(d.receiptNo).trim().toUpperCase());
      });

      state.usedReceiptNos = Array.from(recSet);
      state.usedPassCodes = Array.from(passSet);
    }

    function getAllUsedReceiptSet(excludeRecordId = null) {
      const set = new Set();
      // For new records (excludeRecordId === null), also respect historical usedReceiptNos so deleted numbers are never reused
      if (!excludeRecordId && Array.isArray(state.usedReceiptNos)) {
        state.usedReceiptNos.forEach(r => { if (r) set.add(String(r).trim().toUpperCase()); });
      }
      (state.registrations.vargani || []).forEach(v => {
        if (v && v.id !== excludeRecordId && v.receiptNo) {
          set.add(String(v.receiptNo).trim().toUpperCase());
        }
      });
      (state.registrations.donations || []).forEach(d => {
        if (d && d.id !== excludeRecordId && d.receiptNo) {
          set.add(String(d.receiptNo).trim().toUpperCase());
        }
      });
      return set;
    }

    function getAllUsedPassSet() {
      const set = new Set();
      if (Array.isArray(state.usedPassCodes)) {
        state.usedPassCodes.forEach(c => { if (c) set.add(String(c).trim().toUpperCase()); });
      }
      (state.registrations.vargani || []).forEach(v => {
        if (v && Array.isArray(v.passCodes)) {
          v.passCodes.forEach(c => { if (c) set.add(String(c).trim().toUpperCase()); });
        }
      });
      return set;
    }

    function isReceiptNoTaken(receiptNo, excludeRecordId = null) {
      const norm = String(receiptNo || '').trim().toUpperCase();
      if (!norm) return false;
      return getAllUsedReceiptSet(excludeRecordId).has(norm);
    }

    function getNextVarganiReceiptNo(extraTakenSet = null) {
      const sam = typeof getActiveSammelan === 'function' ? getActiveSammelan() : null;
      const prefix = (sam && sam.varganiPrefix) ? sam.varganiPrefix : 'SMM-2027-';
      const prefixUpper = prefix.toUpperCase();
      const used = getAllUsedReceiptSet(null);
      if (extraTakenSet) extraTakenSet.forEach(x => used.add(x));
      let maxNum = 0;
      used.forEach(code => {
        if (code.startsWith(prefixUpper)) {
          const m = code.match(/(\d+)$/);
          if (m) {
            const n = parseInt(m[1], 10);
            if (n > maxNum) maxNum = n;
          }
        }
      });
      (state.registrations.vargani || []).forEach(v => {
        const raw = String(v && v.receiptNo || '').trim().toUpperCase();
        if (raw.startsWith(prefixUpper)) {
          const m = raw.match(/(\d+)$/);
          if (m) {
            const n = parseInt(m[1], 10);
            if (n > maxNum) maxNum = n;
          }
        }
      });
      let candidateNum = maxNum + 1;
      let candidate = `${prefix}${String(candidateNum).padStart(3, '0')}`;
      while (used.has(candidate.toUpperCase())) {
        candidateNum++;
        candidate = `${prefix}${String(candidateNum).padStart(3, '0')}`;
      }
      return candidate;
    }

    function getNextDonationReceiptNo(extraTakenSet = null) {
      const sam = typeof getActiveSammelan === 'function' ? getActiveSammelan() : null;
      const prefix = (sam && sam.donationPrefix) ? sam.donationPrefix : 'DON-2027-';
      const prefixUpper = prefix.toUpperCase();
      const used = getAllUsedReceiptSet(null);
      if (extraTakenSet) extraTakenSet.forEach(x => used.add(x));
      let maxNum = 0;
      used.forEach(code => {
        if (code.startsWith(prefixUpper)) {
          const m = code.match(/(\d+)$/);
          if (m) {
            const n = parseInt(m[1], 10);
            if (n > maxNum) maxNum = n;
          }
        }
      });
      (state.registrations.donations || []).forEach(d => {
        const raw = String(d && d.receiptNo || '').trim().toUpperCase();
        if (raw.startsWith(prefixUpper)) {
          const m = raw.match(/(\d+)$/);
          if (m) {
            const n = parseInt(m[1], 10);
            if (n > maxNum) maxNum = n;
          }
        }
      });
      let candidateNum = maxNum + 1;
      let candidate = `${prefix}${String(candidateNum).padStart(3, '0')}`;
      while (used.has(candidate.toUpperCase())) {
        candidateNum++;
        candidate = `${prefix}${String(candidateNum).padStart(3, '0')}`;
      }
      return candidate;
    }

    function getNextPassCode(extraTakenSet = null) {
      const sam = typeof getActiveSammelan === 'function' ? getActiveSammelan() : null;
      const prefix = (sam && sam.passPrefix) ? sam.passPrefix : 'HK-SMM-2027-';
      const prefixUpper = prefix.toUpperCase();
      const used = getAllUsedPassSet();
      if (extraTakenSet) extraTakenSet.forEach(x => used.add(x));
      let maxNum = 0;
      used.forEach(code => {
        if (String(code || '').toUpperCase().startsWith(prefixUpper)) {
          const m = String(code || '').match(/(\d+)$/);
          if (m) {
            const n = parseInt(m[1], 10);
            if (n > maxNum) maxNum = n;
          }
        }
      });
      let candidateNum = maxNum + 1;
      let candidate = `${prefix}${String(candidateNum).padStart(4, '0')}`;
      while (used.has(candidate.toUpperCase())) {
        candidateNum++;
        candidate = `${prefix}${String(candidateNum).padStart(4, '0')}`;
      }
      return candidate;
    }

    // Automatically resolves any duplicate receipt numbers or pass codes if 2 karyakartas added offline simultaneously
    function resolveDuplicateNumbersInState() {
      let changed = false;

      // 1. Deduplicate Vargani receipt numbers (oldest createdAt keeps its number, newer gets next unique number)
      const vList = state.registrations.vargani || [];
      const vOrder = vList.map((item, idx) => ({ item, idx })).sort((a, b) => {
        const ta = Number(a.item.createdAt) || 0;
        const tb = Number(b.item.createdAt) || 0;
        if (ta !== tb) return ta - tb;
        return String(a.item.id || '').localeCompare(String(b.item.id || ''));
      });
      const activeReceipts = new Set();
      vOrder.forEach(({ item }) => {
        if (!item) return;
        const raw = String(item.receiptNo || '').trim();
        const norm = raw.toUpperCase();
        if (!raw || activeReceipts.has(norm)) {
          const fresh = getNextVarganiReceiptNo(activeReceipts);
          item.receiptNo = fresh;
          item.updatedAt = Date.now();
          activeReceipts.add(fresh.toUpperCase());
          changed = true;
        } else {
          activeReceipts.add(norm);
        }
      });

      // 2. Deduplicate Donation receipt numbers
      const dList = state.registrations.donations || [];
      const dOrder = dList.map((item, idx) => ({ item, idx })).sort((a, b) => {
        const ta = Number(a.item.createdAt) || 0;
        const tb = Number(b.item.createdAt) || 0;
        if (ta !== tb) return ta - tb;
        return String(a.item.id || '').localeCompare(String(b.item.id || ''));
      });
      dOrder.forEach(({ item }) => {
        if (!item) return;
        const raw = String(item.receiptNo || '').trim();
        const norm = raw.toUpperCase();
        if (!raw || activeReceipts.has(norm)) {
          const fresh = getNextDonationReceiptNo(activeReceipts);
          item.receiptNo = fresh;
          item.updatedAt = Date.now();
          activeReceipts.add(fresh.toUpperCase());
          changed = true;
        } else {
          activeReceipts.add(norm);
        }
      });

      // 3. Deduplicate & backfill Haldi Kunku pass codes across all Vargani records
      const activePasses = new Set();
      vOrder.forEach(({ item }) => {
        if (!item) return;
        const parts = getVarganiParts(item);
        if (!Array.isArray(item.passCodes)) item.passCodes = [];
        for (let i = 0; i < parts.totalPasses; i++) {
          const rawCode = String(item.passCodes[i] || '').trim();
          const normCode = rawCode.toUpperCase();
          if (!rawCode || activePasses.has(normCode)) {
            const freshPass = getNextPassCode(activePasses);
            item.passCodes[i] = freshPass;
            if (item.laniClaims && item.laniClaims[String(i + 1)]) {
              item.laniClaims[String(i + 1)].passCode = freshPass;
            }
            item.updatedAt = Date.now();
            activePasses.add(freshPass.toUpperCase());
            changed = true;
          } else {
            activePasses.add(normCode);
          }
        }
      });

      recordUsedNumbersFromState();
      return changed;
    }

    let pendingSyncQueue = false;
    let lastSyncErrorMsg = '';

    async function fetchLatestFromDriveBeforeCreate(force = false) {
      const cfg = getDriveSyncConfig();
      if (!cfg.url) return;
      if (driveSyncInProgress && !force) return;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        if (isFirebaseRealtimeUrl(cfg.url)) {
          const idToken = await getValidFirebaseIdToken();
          const fbRes = await fetch(buildFirebaseStateUrl(cfg.url, idToken), {
            cache: 'no-store',
            signal: controller.signal
          });
          clearTimeout(timer);
          if (!fbRes.ok) {
            lastSyncErrorMsg = `Firebase Read HTTP ${fbRes.status}`;
            return;
          }
          const fbData = await fbRes.json();
          if (fbData && typeof fbData === 'object') {
            applyMergedDriveState(fbData);
            try { await publishPublicMemberDirectoryToFirebase(); } catch (e) {}
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
          }
        } else {
          const res = await fetch(cfg.url + '?action=get&t=' + Date.now(), { signal: controller.signal });
          clearTimeout(timer);
          const json = await res.json();
          if (json && json.ok && json.data) {
            applyMergedDriveState(json.data);
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
          }
        }
      } catch (e) {
        // Offline / timeout: keep local state and retry on sync
      }
    }

    function mergeById(remoteArr, localArr, deletedSet) {
      const del = deletedSet || new Set();
      const map = new Map();
      (Array.isArray(remoteArr) ? remoteArr : []).forEach(item => {
        if (item && item.id && !del.has(item.id)) map.set(item.id, item);
      });
      (Array.isArray(localArr) ? localArr : []).forEach(item => {
        if (item && item.id && !del.has(item.id)) {
          const existing = map.get(item.id);
          if (!existing) {
            map.set(item.id, item);
          } else {
            const remTs = Number(existing.updatedAt) || 0;
            const locTs = Number(item.updatedAt) || 0;
            map.set(item.id, remTs > locTs ? existing : item);
          }
        }
      });
      return Array.from(map.values());
    }

    function filterOutDeleted(arr, deletedSet) {
      if (!Array.isArray(arr)) return [];
      return arr.filter(item => item && (!item.id || !deletedSet.has(item.id)));
    }

    function applyMergedDriveState(remoteData) {
      if (!remoteData || typeof remoteData !== 'object') return;
      const def = getDefaultState();
      const curPage = state.currentPage;
      const curTab = state.regSubTab;
      const deletedSet = getDeletedSet(remoteData.deletedIds);
      const mergedDeletedIds = Array.from(deletedSet);

      const mergedTasks = filterOutDeleted(
        Array.isArray(remoteData.tasks) && remoteData.tasks.length ? mergeById(remoteData.tasks, state.tasks, deletedSet) : state.tasks,
        deletedSet
      );
      const mergedCommittees = filterOutDeleted(
        Array.isArray(remoteData.committees) && remoteData.committees.length ? mergeById(remoteData.committees, state.committees, deletedSet) : state.committees,
        deletedSet
      );
      const mergedRunSheet = filterOutDeleted(
        Array.isArray(remoteData.runSheet) && remoteData.runSheet.length ? mergeById(remoteData.runSheet, state.runSheet, deletedSet) : state.runSheet,
        deletedSet
      );
      const remoteBudget = remoteData.budget || {};
      const localBudget = state.budget || def.budget;
      const mergedExpenses = filterOutDeleted(
        Array.isArray(remoteBudget.expenses) && remoteBudget.expenses.length
          ? mergeById(remoteBudget.expenses, localBudget.expenses, deletedSet)
          : localBudget.expenses,
        deletedSet
      );

      const remCuTs = Number(remoteData.culturalMaxEntriesUpdatedAt) || 0;
      const locCuTs = Number(state.culturalMaxEntriesUpdatedAt) || 0;
      const mergedCulturalMax = remCuTs > locCuTs && Number(remoteData.culturalMaxEntries) >= 1
        ? Math.floor(Number(remoteData.culturalMaxEntries))
        : (Number(state.culturalMaxEntries) >= 1 ? Math.floor(Number(state.culturalMaxEntries)) : (Number(remoteData.culturalMaxEntries) >= 1 ? Math.floor(Number(remoteData.culturalMaxEntries)) : DEFAULT_CULTURAL_MAX_ENTRIES));
      const mergedCulturalMaxTs = Math.max(remCuTs, locCuTs);

      state = {
        culturalMaxEntries: mergedCulturalMax,
        culturalMaxEntriesUpdatedAt: mergedCulturalMaxTs,
        ...def,
        ...remoteData,
        currentPage: curPage,
        regSubTab: curTab,
        filters: state.filters || def.filters,
        deletedIds: mergedDeletedIds,
        usedReceiptNos: Array.from(new Set([...(state.usedReceiptNos || []), ...(remoteData.usedReceiptNos || [])])),
        usedPassCodes: Array.from(new Set([...(state.usedPassCodes || []), ...(remoteData.usedPassCodes || [])])),
        securityPins: (() => {
          const locP = state.securityPins || def.securityPins;
          const remP = remoteData.securityPins || def.securityPins;
          const pickRole = (pinKey, tsKey) => {
            const locTs = Number(locP[tsKey] ?? locP.updatedAt) || 0;
            const remTs = Number(remP[tsKey] ?? remP.updatedAt) || 0;
            if (remTs > locTs && remP[pinKey]) return { pin: String(remP[pinKey]).trim(), ts: remTs };
            if (locP[pinKey]) return { pin: String(locP[pinKey]).trim(), ts: locTs };
            return { pin: String(remP[pinKey] || def.securityPins[pinKey]).trim(), ts: Math.max(locTs, remTs) };
          };
          const a = pickRole('adminPin', 'adminUpdatedAt');
          const kh = pickRole('khajindarPin', 'khajindarUpdatedAt');
          const kr = pickRole('karyakartaPin', 'karyakartaUpdatedAt');
          return {
            adminPin: a.pin,
            khajindarPin: kh.pin,
            karyakartaPin: kr.pin,
            adminUpdatedAt: a.ts,
            khajindarUpdatedAt: kh.ts,
            karyakartaUpdatedAt: kr.ts,
            updatedAt: Math.max(a.ts, kh.ts, kr.ts, Number(locP.updatedAt) || 0, Number(remP.updatedAt) || 0)
          };
        })(),
        orgLeadership: (() => {
          const out = { ...def.orgLeadership };
          const rem = remoteData.orgLeadership || {};
          const loc = state.orgLeadership || {};
          Object.keys(def.orgLeadership).forEach(k => {
            if (rem[k] && String(rem[k]).trim() !== '') out[k] = rem[k];
            if (loc[k] && String(loc[k]).trim() !== '') out[k] = loc[k];
          });
          return out;
        })(),
        committees: mergedCommittees,
        tasks: mergedTasks,
        runSheet: mergedRunSheet,
        registrations: {
          vargani: mergeById(remoteData.registrations && remoteData.registrations.vargani, state.registrations.vargani, deletedSet),
          donations: mergeById(remoteData.registrations && remoteData.registrations.donations, state.registrations.donations, deletedSet),
          students: mergeById(remoteData.registrations && remoteData.registrations.students, state.registrations.students, deletedSet),
          cultural: mergeById(remoteData.registrations && remoteData.registrations.cultural, state.registrations.cultural, deletedSet),
          sweetDonors: mergeById(remoteData.registrations && remoteData.registrations.sweetDonors, state.registrations.sweetDonors, deletedSet),
          seniorCitizens: mergeById(remoteData.registrations && remoteData.registrations.seniorCitizens, state.registrations.seniorCitizens, deletedSet)
        },
        karyakartas: mergeById(remoteData.karyakartas, state.karyakartas, deletedSet),
        memberAccounts: mergeById(remoteData.memberAccounts, state.memberAccounts, deletedSet),
        memberProfiles: mergeById(remoteData.memberProfiles, state.memberProfiles, deletedSet),
        committeeContacts: mergeById(remoteData.committeeContacts, state.committeeContacts, deletedSet),
        honouredSeniorKeys: { ...(remoteData.honouredSeniorKeys || {}), ...(state.honouredSeniorKeys || {}) },
        karyakartaDeposits: mergeById(remoteData.karyakartaDeposits, state.karyakartaDeposits, deletedSet),
        escalations: mergeById(remoteData.escalations, state.escalations, deletedSet),
        trustNotices: mergeById(remoteData.trustNotices, state.trustNotices, deletedSet),
        memberFeedback: mergeById(remoteData.memberFeedback, state.memberFeedback, deletedSet),
        deletedRecordsArchive: (() => {
          const map = new Map();
          const addArr = (arr) => (Array.isArray(arr) ? arr : []).forEach(item => {
            if (!item) return;
            const k = item.archiveId || item.id;
            if (k && !map.has(k)) map.set(k, item);
          });
          addArr(state.deletedRecordsArchive);
          addArr(remoteData.deletedRecordsArchive);
          return Array.from(map.values()).slice(0, 500);
        })(),
        deletedMemberArchive: (() => {
          const map = new Map();
          const addArr = (arr) => (Array.isArray(arr) ? arr : []).forEach(item => {
            if (!item) return;
            const k = item.archiveId || item.id;
            if (k && !map.has(k)) map.set(k, item);
          });
          addArr(state.deletedMemberArchive);
          addArr(remoteData.deletedMemberArchive);
          return Array.from(map.values()).slice(0, 500);
        })(),
        masterVaultArchive: (() => {
          const map = new Map();
          const addArr = (arr) => (Array.isArray(arr) ? arr : []).forEach(item => {
            if (!item) return;
            const k = item.vaultId || item.archiveId || item.id;
            if (k && !map.has(k)) map.set(k, item);
          });
          addArr(state.masterVaultArchive);
          addArr(remoteData.masterVaultArchive);
          return Array.from(map.values()).slice(0, 1000);
        })(),
        budget: {
          ...def.budget,
          ...remoteBudget,
          ...localBudget,
          expenses: mergedExpenses
        },
        postEventReview: { ...def.postEventReview, ...(remoteData.postEventReview || {}), ...(state.postEventReview || {}) }
      };
      // CRITICAL FIX: Sync merged top-level arrays BACK into active sammelan so ensureMultiSammelanState never overwrites them with stale remote sammelans[]
      if (Array.isArray(state.sammelans) && state.sammelans.length > 0) {
        const activeSam = state.sammelans.find(s => s && s.id === state.activeSammelanId) || state.sammelans[0];
        if (activeSam) {
          activeSam.registrations = state.registrations;
          activeSam.budget = state.budget;
          activeSam.karyakartaDeposits = state.karyakartaDeposits;
          activeSam.tasks = state.tasks;
          activeSam.runSheet = state.runSheet;
          activeSam.postEventReview = state.postEventReview;
        }
      }
      resolveDuplicateNumbersInState();
      ensureAllPassCodes();
    }

    let lastUserTypingTs = 0;
    document.addEventListener('input', () => { lastUserTypingTs = Date.now(); }, true);
    document.addEventListener('change', () => { lastUserTypingTs = Date.now(); }, true);

    function isUserActivelyEditing() {
      // User typed within last 10 seconds
      if (Date.now() - lastUserTypingTs < 10000) return true;

      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return true;

      // Login screen visible -> never re-render app shell mid-login
      const loginEl = document.getElementById('login-screen');
      if (loginEl && !loginEl.classList.contains('hidden')) return true;

      const modalIds = [
        'edit-record-modal', 'role-modal', 'reset-auth-modal',
        'drive-sync-modal', 'pin-manager-modal', 'receipt-modal',
        'haldi-pass-modal', 'print-options-modal', 'custom-modal',
        'new-sammelan-modal', 'trust-profile-modal', 'pro-doc-modal'
      ];
      for (const id of modalIds) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) return true;
      }

      if (typeof varganiFormOpen !== 'undefined' && varganiFormOpen) return true;
      if (typeof newMemberFormOpen !== 'undefined' && newMemberFormOpen) return true;
      if (typeof regMemberEditMode !== 'undefined' && regMemberEditMode) return true;
      if (typeof coreLeadershipEditOpen !== 'undefined' && coreLeadershipEditOpen) return true;
      if (typeof laniCameraActive !== 'undefined' && laniCameraActive) return true;
      if (typeof momFormOpen !== 'undefined' && momFormOpen) return true;
      if (typeof generalTxFormOpen !== 'undefined' && generalTxFormOpen) return true;
      if (typeof bankLedgerFormOpen !== 'undefined' && bankLedgerFormOpen) return true;
      if (typeof assetFormOpen !== 'undefined' && assetFormOpen) return true;

      // Check ANY visible input/textarea inside #page-container that has unsaved typed text (excluding search/filter boxes)
      const pageInputs = document.querySelectorAll('#page-container input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), #page-container textarea');
      for (const el of pageInputs) {
        if (el.offsetParent === null) continue;
        const id = el.id || '';
        if (id.includes('search') || id.includes('filter')) continue;
        if (String(el.value || '').trim() !== '') return true;
      }

      return false;
    }

    function getStateFingerprint() {
      return JSON.stringify({
        tasks: state.tasks,
        committees: state.committees,
        runSheet: state.runSheet,
        registrations: state.registrations,
        karyakartas: state.karyakartas,
        memberAccounts: state.memberAccounts,
        memberProfiles: state.memberProfiles,
        karyakartaDeposits: state.karyakartaDeposits,
        escalations: state.escalations,
        budget: state.budget,
        orgLeadership: state.orgLeadership,
        sammelans: state.sammelans,
        activeSammelanId: state.activeSammelanId,
        deletedIds: state.deletedIds,
        deletedRecordsArchive: state.deletedRecordsArchive,
        deletedMemberArchive: state.deletedMemberArchive,
        trustNotices: state.trustNotices,
        memberFeedback: state.memberFeedback,
        masterVaultArchive: state.masterVaultArchive
      });
    }


    async function fetchFirebaseUserRole(baseUrl, idToken) {
      const sess = getFirebaseAuthSession();
      if (!idToken) return '';
      // Decode UID from JWT payload without external libs
      let uid = '';
      try {
        const parts = idToken.split('.');
        if (parts.length === 3) {
          const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
          const padded = b64 + '='.repeat((4 - b64.length % 4) % 4);
          const payload = JSON.parse(atob(padded));
          uid = String(payload.user_id || payload.sub || '').trim();
        }
      } catch (e) {}
      if (!uid) return '';
      try {
        const res = await fetch(`${baseUrl}/users/${encodeURIComponent(uid)}/role.json?auth=${encodeURIComponent(idToken)}`, { cache: 'no-store' });
        if (!res.ok) return '';
        const roleVal = await res.json();
        return typeof roleVal === 'string' ? roleVal.trim().toLowerCase() : '';
      } catch (e) {
        return '';
      }
    }

    async function patchFirebaseStateSubpath(baseUrl, subpath, dataObj, idToken) {
      let endpoint = `${baseUrl}/smm_sammelan_2027/state/${subpath}.json?auth=${encodeURIComponent(idToken)}`;
      let res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json;charset=utf-8' },
        body: JSON.stringify(dataObj)
      });
      if (res.status === 401) {
        const fresh = await forceRefreshFirebaseIdToken();
        if (fresh) {
          endpoint = `${baseUrl}/smm_sammelan_2027/state/${subpath}.json?auth=${encodeURIComponent(fresh)}`;
          res = await fetch(endpoint, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json;charset=utf-8' },
            body: JSON.stringify(dataObj)
          });
        }
      }
      return res;
    }

    async function syncWithFirebaseRealtime(cfg, isSilent) {
      const baseUrl = normalizeFirebaseBaseUrl(cfg.url);
      const idToken = await getValidFirebaseIdToken();
      const getEndpoint = buildFirebaseStateUrl(baseUrl, idToken);
      const putEndpoint = `${baseUrl}/smm_sammelan_2027/state.json${idToken ? `?auth=${encodeURIComponent(idToken)}` : ''}`;
      if (!isSilent) showToast('🔥 Firebase Realtime Database वर सिंक सुरू आहे...');

      const prevFingerprint = getStateFingerprint();

      const fbSess = getFirebaseAuthSession();
      const isMemberOnly = (typeof isMemberRole === 'function' && isMemberRole()) || (!fbSess.email && typeof userSession !== 'undefined' && userSession && userSession.role === 'member');
      if (isMemberOnly) {
        try {
          const pubData = await pullPublicMemberDirectoryFromFirebase();
          if (pubData) {
            applyPublicMemberDataToState(pubData);
          }
        } catch (e) {}
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        if (!isSilent) renderAll();
        if (!isSilent) showToast('✔ Member मोड: Trust माहिती व Directory वाचली (budget, deposits, PINs सुरक्षित).');
        return;
      }

      // Step 1: Pull latest remote data from Firebase and deep-merge with local state
      try {
        const getRes = await fetch(getEndpoint, { cache: 'no-store' });
        if (getRes.status === 401 || getRes.status === 403) {
          throw new Error(`Firebase Read Permission Denied (HTTP ${getRes.status}) — Database Rules तपासा`);
        }
        if (getRes.ok) {
          const remoteState = await getRes.json();
          if (remoteState && typeof remoteState === 'object') {
            applyMergedDriveState(remoteState);
          }
        }
      } catch (getErr) {
        if (String(getErr && getErr.message || '').includes('Permission Denied')) {
          throw getErr;
        }
      }

      // Step 2: Role-scoped write (Option 1) — Admin does full PUT, Khajindar/Karyakarta write only allowed sub-paths
      ensureMultiSammelanState(state);
      const fbRole = await fetchFirebaseUserRole(baseUrl, idToken);
      const appRole = String((userSession && userSession.role) || '').toLowerCase();
      const effectiveRole = fbRole || appRole;

      if (effectiveRole === 'admin' || effectiveRole === 'master') {
        const payload = {
          ...state,
          _lastSyncedAt: new Date().toISOString(),
          _lastSender: userSession.name || userSession.role || 'User'
        };
        let putRes = await fetch(putEndpoint, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        if (putRes.status === 401) {
          const freshToken = await forceRefreshFirebaseIdToken();
          if (freshToken) {
            const retryPutEndpoint = `${baseUrl}/smm_sammelan_2027/state.json?auth=${encodeURIComponent(freshToken)}`;
            putRes = await fetch(retryPutEndpoint, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json;charset=utf-8' },
              body: JSON.stringify(payload)
            });
          }
        }
        if (!putRes.ok) {
          const reason = (putRes.status === 401 || putRes.status === 403)
            ? `Firebase Write Permission Denied (HTTP ${putRes.status})`
            : `Firebase HTTP ${putRes.status}`;
          throw new Error(reason);
        }
        const savedRemote = await putRes.json();
        if (savedRemote && typeof savedRemote === 'object') {
          applyMergedDriveState(savedRemote);
        }
      } else if (effectiveRole === 'khajindar' || effectiveRole === 'karyakarta') {
        const allowedPaths = effectiveRole === 'khajindar'
          ? ['registrations', 'memberAccounts', 'memberProfiles', 'budget', 'karyakartaDeposits']
          : ['registrations', 'memberAccounts', 'memberProfiles'];

        for (const p of allowedPaths) {
          if (typeof state[p] === 'undefined') continue;
          const subRes = await patchFirebaseStateSubpath(baseUrl, p, state[p], idToken);
          if (!subRes.ok) {
            const reason = (subRes.status === 401 || subRes.status === 403)
              ? `Firebase Write Permission Denied on ${p} (HTTP ${subRes.status})`
              : `Firebase HTTP ${subRes.status} on ${p}`;
            throw new Error(reason);
          }
        }
      } else {
        throw new Error('Firebase Role mapped नाही (users/<uid>/role तपासा)');
      }

      try { await publishPublicMemberDirectoryToFirebase(); } catch (e) {}

      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}

      const nextFingerprint = getStateFingerprint();
      const dataActuallyChanged = prevFingerprint !== nextFingerprint;
      if (!isSilent || (dataActuallyChanged && !isUserActivelyEditing())) {
        renderAll();
      }

      const nowStr = new Date().toLocaleString('mr-IN', {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
      });
      setDriveSyncConfig({ ...cfg, url: baseUrl, lastSyncedAt: nowStr });
      if (!isSilent) showToast('✔ Firebase Realtime Database सिंक यशस्वी!');
    }

    async function syncWithGoogleDrive(isSilent = false) {
      const cfg = getDriveSyncConfig();
      if (!cfg.url || driveSyncInProgress) return;

      driveSyncInProgress = true;
      updateDriveSyncButtonUI();

      try {
        if (isFirebaseRealtimeUrl(cfg.url)) {
          await syncWithFirebaseRealtime(cfg, isSilent);
          return;
        }

        if (!isSilent) showToast('☁️ Google Drive वर सिंक सुरू आहे...');

        try {
          const preRes = await fetch(cfg.url + '?action=get&t=' + Date.now());
          const preJson = await preRes.json();
          if (preJson && preJson.ok && preJson.data) {
            applyMergedDriveState(preJson.data);
          }
        } catch (preErr) {}

        ensureMultiSammelanState(state);
        const res = await fetch(cfg.url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'sync',
            sender: userSession.name || userSession.role || 'User',
            data: state
          })
        });

        const json = await res.json();
        if (!json || !json.ok) {
          throw new Error((json && json.error) || 'Sync failed');
        }

        if (json.data) {
          const prevFingerprint = getStateFingerprint();
          applyMergedDriveState(json.data);
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
          const nextFingerprint = getStateFingerprint();
          if (!isSilent || (prevFingerprint !== nextFingerprint && !isUserActivelyEditing())) {
            renderAll();
          }
        }

        const nowStr = new Date().toLocaleString('mr-IN', {
          day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
        });
        setDriveSyncConfig({ ...cfg, lastSyncedAt: nowStr });
        if (!isSilent) showToast('✔ Google Drive सिंक यशस्वी');
      } catch (err) {
        console.error('Sync error:', err);
        if (!isFirebaseRealtimeUrl(cfg.url)) {
          try {
            await fetch(cfg.url, {
              method: 'POST',
              mode: 'no-cors',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify({
                action: 'sync',
                sender: userSession.name || userSession.role || 'User',
                data: state
              })
            });
            const nowStr = new Date().toLocaleString('mr-IN', {
              day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
            });
            setDriveSyncConfig({ ...cfg, lastSyncedAt: nowStr });
            if (!isSilent) showToast('✔ Google Drive सिंक पाठवले (no-cors)');
          } catch (fallbackErr) {
            if (!isSilent) showToast('सिंक अयशस्वी: ' + (err && err.message ? err.message : 'URL व इंटरनेट तपासा'), true);
          }
        } else {
          if (!isSilent) showToast('Firebase सिंक अयशस्वी: ' + (err && err.message ? err.message : 'Database Rules व इंटरनेट तपासा'), true);
        }
      } finally {
        driveSyncInProgress = false;
        updateDriveSyncButtonUI();
      }
    }

    async function pullFromGoogleDriveOnly() {
      const rawUrl = (document.getElementById('drive-url-input').value || '').trim();
      const cleanUrl = normalizeFirebaseBaseUrl(rawUrl);
      const errEl = document.getElementById('drive-sync-error');
      errEl.classList.add('hidden');
      if (!cleanUrl || (!cleanUrl.startsWith('https://script.google.com/') && !isFirebaseRealtimeUrl(cleanUrl))) {
        errEl.textContent = 'कृपया आधी वैध Firebase Realtime Database URL किंवा Web App URL टाका.';
        errEl.classList.remove('hidden');
        return;
      }

      driveSyncInProgress = true;
      updateDriveSyncButtonUI();
      showToast('🔥 क्लाउड डेटाबेसमधून ताजा डेटा आणत आहे...');
      try {
        if (isFirebaseRealtimeUrl(cleanUrl)) {
          const idToken = await getValidFirebaseIdToken();
          const fbRes = await fetch(buildFirebaseStateUrl(cleanUrl, idToken), { cache: 'no-store' });
          if (!fbRes.ok) throw new Error(`HTTP ${fbRes.status}`);
          const fbData = await fbRes.json();
          if (fbData && typeof fbData === 'object') {
            applyMergedDriveState(fbData);
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
            renderAll();
          }
        } else {
          const res = await fetch(cleanUrl + '?action=get&t=' + Date.now());
          const json = await res.json();
          if (!json || !json.ok) throw new Error((json && json.error) || 'Load failed');
          if (json.data) {
            applyMergedDriveState(json.data);
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
            renderAll();
          }
        }
        const nowStr = new Date().toLocaleString('mr-IN', {
          day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
        });
        setDriveSyncConfig({ url: cleanUrl, autoSync: !!document.getElementById('drive-autosync-chk').checked, lastSyncedAt: nowStr });
        closeDriveSyncModal();
        showToast('✔ क्लाउडमधून सर्व डेटा लोड व मर्ज झाला!');
      } catch (err) {
        console.error('Pull error:', err);
        errEl.textContent = 'डेटा लोड करताना अडचण आली — Firebase Database Rules व URL तपासा.';
        errEl.classList.remove('hidden');
      } finally {
        driveSyncInProgress = false;
        updateDriveSyncButtonUI();
      }
    }

    function scheduleAutoDriveSync(delayMs = 1200) {
      const cfg = getDriveSyncConfig();
      if (!cfg.url || !cfg.autoSync) return;
      pendingSyncQueue = true;
      clearTimeout(driveAutoSyncTimer);
      driveAutoSyncTimer = setTimeout(async () => {
        if (driveSyncInProgress) {
          scheduleAutoDriveSync(2000);
          return;
        }
        pendingSyncQueue = false;
        await syncWithGoogleDrive(true);
        if (pendingSyncQueue) scheduleAutoDriveSync(1500);
      }, delayMs);
    }

    // Automatic background sync on startup, tab focus & periodic interval (every 45 seconds)
    (function initBackgroundDriveSync() {
      const cfg = getDriveSyncConfig();
      if (!cfg.url) return;
      setTimeout(() => {
        if (!driveSyncInProgress && !isUserActivelyEditing()) syncWithGoogleDrive(true);
      }, 4000);
      setInterval(() => {
        if (!document.hidden && !driveSyncInProgress && !isUserActivelyEditing()) {
          syncWithGoogleDrive(true);
        }
      }, 45000);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !driveSyncInProgress && !isUserActivelyEditing()) {
          const c = getDriveSyncConfig();
          if (c.url && c.autoSync) syncWithGoogleDrive(true);
        }
      });
    })();
    const AUDIO_DB_NAME = 'smm_sammelan_2027_audio_db';
    const AUDIO_STORE_NAME = 'cultural_songs';
    let currentAudioEl = null;
    let currentPlayingCulturalId = null;

    function openAudioDB() {
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error('IndexedDB not supported'));
        const req = indexedDB.open(AUDIO_DB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
            db.createObjectStore(AUDIO_STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }

    async function saveSongBlob(culturalId, file) {
      const db = await openAudioDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
        tx.objectStore(AUDIO_STORE_NAME).put({ blob: file, name: file.name, type: file.type }, culturalId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }

    async function getSongBlob(culturalId) {
      const db = await openAudioDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
        const req = tx.objectStore(AUDIO_STORE_NAME).get(culturalId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    }

    async function deleteSongBlob(culturalId) {
      try {
        const db = await openAudioDB();
        return new Promise((resolve) => {
          const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
          tx.objectStore(AUDIO_STORE_NAME).delete(culturalId);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch (e) {}
    }

    async function togglePlayCulturalSong(culturalId) {
      if (currentAudioEl && currentPlayingCulturalId === culturalId) {
        currentAudioEl.pause();
        currentAudioEl = null;
        currentPlayingCulturalId = null;
        renderAll();
        return;
      }
      if (currentAudioEl) {
        currentAudioEl.pause();
        currentAudioEl = null;
        currentPlayingCulturalId = null;
      }
      try {
        const data = await getSongBlob(culturalId);
        if (!data || !data.blob) {
          showToast('गाण्याची फाईल सापडली नाही — कृपया पुन्हा अपलोड करा', true);
          return;
        }
        const url = URL.createObjectURL(data.blob);
        const audio = new Audio(url);
        currentAudioEl = audio;
        currentPlayingCulturalId = culturalId;
        audio.onended = () => {
          URL.revokeObjectURL(url);
          if (currentPlayingCulturalId === culturalId) {
            currentAudioEl = null;
            currentPlayingCulturalId = null;
            renderAll();
          }
        };
        await audio.play();
        renderAll();
      } catch (err) {
        console.error(err);
        showToast('गाणे प्ले करताना अडचण आली', true);
      }
    }

    async function downloadCulturalSong(culturalId) {
      try {
        const data = await getSongBlob(culturalId);
        if (!data || !data.blob) {
          showToast('गाण्याची फाईल सापडली नाही', true);
          return;
        }
        triggerBlobDownload(data.blob, data.name || 'dance_song.mp3');
        showToast('गाण्याची फाईल डाउनलोड झाली');
      } catch (err) {
        showToast('फाईल डाउनलोड करताना अडचण आली', true);
      }
    }

    function toggleCulturalDanceFields(typeVal, wrapperId) {
      const el = document.getElementById(wrapperId);
      if (!el) return;
      if (typeVal === 'नृत्य') {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
