// Module: js/08-receipts-whatsapp.js | Official Receipt Generator, Haldi Kunku QR Pass, WhatsApp Share, Edit Modals (Lines 10919-12358)
    // ==================== OFFICIAL RECEIPT GENERATOR ====================
    function buildReceiptHTML(record) {
      const parts = getVarganiParts(record);
      const recDate = record.date || new Date().toLocaleDateString('mr-IN');
      const statusText = record.status === 'Paid' ? 'भरले (Paid)' : 'बाकी (Pending)';

      return `
        <div class="border-2 border-navy rounded-md p-5 bg-white text-gray-900 relative overflow-hidden">
          <div class="h-1.5 royal-bar -mx-5 -mt-5 mb-4"></div>
          <div class="flex items-center gap-3 border-b-2 border-gold/60 pb-3 mb-4">
            <img src="${OFFICIAL_LOGO_URL}" alt="अधिकृत लोगो" class="w-14 h-14 object-contain shrink-0" />
            <div class="flex-1 text-center sm:text-left">
              <div class="text-[10px] font-bold tracking-wider uppercase text-bhagwa-dark">॥ जय शिवाजी ॥ • अधिकृत पावती / OFFICIAL RECEIPT</div>
              <h2 class="text-base sm:text-lg font-bold text-navy mt-0.5">${esc((state.trustDetails && state.trustDetails.trustNameEnglish) || 'Sindhudurg Mitra Mandal Trust')}</h2>
              <div class="text-[11px] font-bold text-gray-800 mt-0.5">Trust Reg. No.: ${esc((state.trustDetails && state.trustDetails.regNo) || 'GUJ/23664/AHMEDABAD')} | Society Reg. No.: ${esc((state.trustDetails && state.trustDetails.societyRegNo) || 'F/23245/Ahmedabad')} (Dt. ${esc((state.trustDetails && state.trustDetails.societyRegDate) || '30/10/2026')})${state.trustDetails && state.trustDetails.panNo ? ' | PAN: ' + esc(state.trustDetails.panNo) : ''}</div>
              <div class="text-[11px] font-medium text-gray-700 mt-0.5">${esc(getActiveSammelan().title)} • ${esc(getActiveSammelan().eventDate)} • ${esc(getActiveSammelan().venue)}</div>
            </div>
          </div>

          <div class="flex justify-between items-center text-xs mb-4 bg-navy-subtle px-3 py-2 rounded border border-navy/15">
            <div><span class="text-gray-600">पावती क्र.:</span> <strong class="font-mono text-navy">${esc(record.receiptNo || '-')}</strong></div>
            <div><span class="text-gray-600">दिनांक:</span> <strong>${esc(recDate)}</strong></div>
          </div>

          <div class="grid grid-cols-2 gap-y-2 gap-x-4 text-xs mb-4">
            <div>
              <span class="text-gray-500 block">सदस्याचे नाव:</span>
              <span class="font-bold text-sm text-gray-900">${esc(record.name)}</span>
            </div>
            <div>
              <span class="text-gray-500 block">मोबाईल क्रमांक:</span>
              <span class="font-semibold text-gray-800">${esc(record.mobile || '-')}</span>
            </div>
            <div>
              <span class="text-gray-500 block">कुटुंबातील व्यक्ती (Headcount):</span>
              <span class="font-semibold text-gray-800">${record.familyCount} व्यक्ती</span>
            </div>
            <div>
              <span class="text-gray-500 block">माध्यम व स्थिती:</span>
              <span class="font-semibold text-gray-800">${esc(record.mode)} — ${statusText}</span>
            </div>
          </div>

          <table class="w-full text-xs border-collapse border border-gray-300 mb-4">
            <thead class="bg-gray-100 text-gray-700">
              <tr>
                <th class="border border-gray-300 py-2 px-3 text-left">तपशील (Particulars)</th>
                <th class="border border-gray-300 py-2 px-3 text-right w-32">रक्कम (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="border border-gray-300 py-2 px-3">१. वार्षिक संमेलन वर्गणी (Vargani)</td>
                <td class="border border-gray-300 py-2 px-3 text-right font-medium">${formatINR(parts.varganiAmt)}</td>
              </tr>
              <tr>
                <td class="border border-gray-300 py-2 px-3">२. हळदीकुंकू प्रवेश पास — १ (वर्गणीत समाविष्ट)</td>
                <td class="border border-gray-300 py-2 px-3 text-right font-medium text-navy">समाविष्ट (Complimentary)</td>
              </tr>
              ${parts.extraPasses > 0 ? `
              <tr>
                <td class="border border-gray-300 py-2 px-3">३. अतिरिक्त हळदीकुंकू पास (${parts.extraPasses} × ₹${EXTRA_HALDI_PASS_RATE})</td>
                <td class="border border-gray-300 py-2 px-3 text-right font-medium">${formatINR(parts.haldiAmt)}</td>
              </tr>` : ''}
              <tr class="bg-navy-subtle font-bold text-navy text-sm">
                <td class="border border-gray-300 py-2.5 px-3">एकूण रक्कम (Total Amount)</td>
                <td class="border border-gray-300 py-2.5 px-3 text-right">${formatINR(parts.totalAmt)}</td>
              </tr>
            </tbody>
          </table>

          <div class="text-xs bg-gray-50 border border-gray-200 rounded px-3 py-2 mb-4 flex items-center justify-between">
            <span>एकूण हळदीकुंकू पास: <strong>${parts.totalPasses} पास</strong> (${parts.extraPasses > 0 ? `१ समाविष्ट + ${parts.extraPasses} अतिरिक्त` : '१ वर्गणीत समाविष्ट'})</span>
            <span class="font-semibold ${record.status === 'Paid' ? 'text-emerald-700' : 'text-amber-700'}">
              ${record.status === 'Paid' ? 'पास तयार (Issued)' : 'पेमेंट बाकी'}
            </span>
          </div>

          <div class="flex items-end justify-between pt-3 border-t border-dashed border-gray-300 text-xs">
            <div class="text-[11px] text-gray-500 max-w-[55%]">
              धन्यवाद! संमेलनाच्या दिवशी नोंदणी डेस्कवर ही पावती सोबत ठेवावी.
            </div>
            <div class="text-right">
              <div class="text-[11px] text-gray-500">स्वीकारणाऱ्याचे नाव (Receiver):</div>
              <div class="text-sm font-bold text-navy mt-0.5">${esc(record.receiverName || '-')}</div>
              <div class="text-[10px] text-gray-400 mt-2">अधिकृत स्वाक्षरी / डिजिटल पावती</div>
            </div>
          </div>
        </div>
      `;
    }

    function openReceiptModal(varganiId) {
      if (isMemberRole() && isActiveSammelanLocked()) {
        showToast('हे संमेलन पूर्ण झाले आहे. पावती पाहणे/डाउनलोड बंद केले आहे.', true);
        return;
      }
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record) return;

      const parts = getVarganiParts(record);
      document.getElementById('receipt-modal-body').innerHTML = buildReceiptHTML(record);
      const _recPrtBtn = document.getElementById('receipt-print-btn');
      if (_recPrtBtn) { _recPrtBtn.classList.toggle('hidden', isMemberRole()); _recPrtBtn.onclick = isMemberRole() ? null : () => printSingleReceipt(varganiId); }
      document.getElementById('receipt-img-btn').onclick = () => downloadReceiptImage(varganiId);
      const recWaBtn = document.getElementById('receipt-whatsapp-btn');
      const recInvBtn = document.getElementById('receipt-invite-whatsapp-btn');
      const recWaWrap = recWaBtn ? recWaBtn.parentElement : null;
      const canSendWa = !isMemberRole();
      if (recWaWrap) recWaWrap.classList.toggle('hidden', !canSendWa);
      if (canSendWa) {
        recWaBtn.textContent = '१. पावती + पास पाठवा (WhatsApp)';
        recWaBtn.onclick = () => sendWhatsAppReceiptAndPass(varganiId);
        recInvBtn.classList.remove('hidden');
        recInvBtn.onclick = () => sendWhatsAppInvitation(varganiId);
      } else {
        recWaBtn.onclick = null;
        recInvBtn.onclick = null;
      }

      const haldiBtn = document.getElementById('receipt-open-haldi-btn');
      if (record.status === 'Paid') {
        haldiBtn.textContent = `हळदीकुंकू पास पहा (${parts.totalPasses}) →`;
        haldiBtn.classList.remove('hidden');
        haldiBtn.onclick = () => {
          closeReceiptModal();
          openHaldiPassModal(varganiId);
        };
      } else {
        haldiBtn.classList.add('hidden');
      }

      const modal = document.getElementById('receipt-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeReceiptModal() {
      const modal = document.getElementById('receipt-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function printSingleReceipt(varganiId) {
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record) return;

      printMode = 'receipt';
      const printEl = document.getElementById('print-report-container');
      printEl.innerHTML = `<div class="max-w-lg mx-auto mt-4">${buildReceiptHTML(record)}</div>`;
      window.print();
    }

    // ==================== SEPARATE HALDI KUNKU PASS GENERATOR (WITH QR & GREEN TICK) ====================
    function generateQRDataURL(text) {
      try {
        if (typeof qrcode === 'function') {
          const qr = qrcode(0, 'M');
          qr.addData(String(text));
          qr.make();
          return qr.createDataURL(4, 2);
        }
      } catch (err) {
        console.error('QR generation error:', err);
      }
      return '';
    }

    const TRUST_UPI_ID = '9033262351@yescred';
    const TRUST_UPI_PAYEE_NAME = 'Sindhudurg Mitra Mandal Trust';
    let varganiReceiptUploadData = '';
    let donationReceiptUploadData = '';

    function buildUpiPaymentQrDataURL(amount, noteText) {
      const cleanAmt = Math.max(0, Number(amount) || 0);
      const params = [
        `pa=${encodeURIComponent(TRUST_UPI_ID)}`,
        `pn=${encodeURIComponent(TRUST_UPI_PAYEE_NAME)}`,
        'cu=INR'
      ];
      if (cleanAmt > 0) params.push(`am=${cleanAmt.toFixed(2)}`);
      if (noteText) params.push(`tn=${encodeURIComponent(String(noteText).slice(0, 50))}`);
      const upiUri = `upi://pay?${params.join('&')}`;
      return generateQRDataURL(upiUri);
    }

    function handlePaymentReceiptFileChange(type, inputEl) {
      const file = inputEl && inputEl.files && inputEl.files[0];
      if (!file) {
        if (type === 'vargani') varganiReceiptUploadData = '';
        else donationReceiptUploadData = '';
        refreshUpiPaymentBox(type);
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        showToast('कृपया ३ MB पेक्षा लहान पावती इमेज अपलोड करा.', true);
        inputEl.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = function (e) {
        if (type === 'vargani') varganiReceiptUploadData = e.target.result || '';
        else donationReceiptUploadData = e.target.result || '';
        refreshUpiPaymentBox(type);
        showToast('✔ पेमेंट पावती अपलोड झाली!');
      };
      reader.readAsDataURL(file);
    }

    function refreshUpiPaymentBox(type) {
      const isVar = type === 'vargani';
      const modeEl = document.getElementById(isVar ? 'v-mode' : 'don-mode');
      const boxEl = document.getElementById(isVar ? 'v-upi-qr-panel' : 'don-upi-qr-panel');
      if (!modeEl || !boxEl) return;

      const isUpi = modeEl.value === 'UPI';
      boxEl.classList.toggle('hidden', !isUpi);
      if (!isUpi) return;

      let totalAmt = 0;
      if (isVar) {
        const vAmt = Math.max(0, Number(document.getElementById('v-amount')?.value) || 0);
        const ep = Math.max(0, Math.floor(Number(document.getElementById('v-extra-passes')?.value) || 0));
        totalAmt = vAmt + ep * EXTRA_HALDI_PASS_RATE;
      } else {
        totalAmt = Math.max(0, Number(document.getElementById('don-amount')?.value) || 0);
      }

      const qrUrl = buildUpiPaymentQrDataURL(totalAmt, isVar ? `Sammelan ${getActiveSammelan().year} Vargani` : `Sammelan ${getActiveSammelan().year} Donation`);
      const qrImg = document.getElementById(isVar ? 'v-upi-qr-img' : 'don-upi-qr-img');
      const amtLabel = document.getElementById(isVar ? 'v-upi-qr-amt' : 'don-upi-qr-amt');
      const prevEl = document.getElementById(isVar ? 'v-upi-receipt-preview' : 'don-upi-receipt-preview');

      if (qrImg && qrUrl) qrImg.src = qrUrl;
      if (amtLabel) amtLabel.textContent = formatINR(totalAmt);

      const uploadedData = isVar ? varganiReceiptUploadData : donationReceiptUploadData;
      if (prevEl) {
        prevEl.innerHTML = uploadedData
          ? `<div class="mt-2 flex items-center gap-2 text-xs text-emerald-700 font-semibold">
               <img src="${uploadedData}" alt="Uploaded Receipt" class="w-12 h-12 object-cover rounded border border-emerald-300" />
               <span>✔ पेमेंट पावती जोडली गेली आहे</span>
             </div>`
          : `<div class="mt-1 text-[11px] text-red-600 font-semibold">* UPI पेमेंट केल्यानंतर पावतीचा स्क्रीनशॉट/फोटो अपलोड करणे अनिवार्य आहे.</div>`;
      }
    }

    function ensurePassCodesForRecord(record) {
      if (!record) return;
      const parts = getVarganiParts(record);
      if (!Array.isArray(record.passCodes)) {
        record.passCodes = [];
      }
      while (record.passCodes.length < parts.totalPasses) {
        const nextCode = getNextPassCode();
        record.passCodes.push(nextCode);
        if (!Array.isArray(state.usedPassCodes)) state.usedPassCodes = [];
        if (!state.usedPassCodes.includes(nextCode)) state.usedPassCodes.push(nextCode);
      }
    }

    function ensureAllPassCodes() {
      let changed = resolveDuplicateNumbersInState();
      (state.registrations.vargani || []).forEach(r => {
        const parts = getVarganiParts(r);
        if (!Array.isArray(r.passCodes) || r.passCodes.length < parts.totalPasses) {
          ensurePassCodesForRecord(r);
          changed = true;
        }
      });
      recordUsedNumbersFromState();
      if (changed) saveState(false);
    }

    function getPassCode(record, passIndex) {
      ensurePassCodesForRecord(record);
      return record.passCodes[passIndex - 1] || `HK-SMM-2027-${String(passIndex).padStart(4, '0')}`;
    }

    function getPassClaimInfo(record, passIndex) {
      if (!record || !record.laniClaims) return null;
      const info = record.laniClaims[String(passIndex)] || record.laniClaims[passIndex];
      return info && info.claimed ? info : null;
    }

    function getRecordClaimedCount(record) {
      if (!record || record.status !== 'Paid') return 0;
      const parts = getVarganiParts(record);
      let count = 0;
      for (let i = 1; i <= parts.totalPasses; i++) {
        if (getPassClaimInfo(record, i)) count++;
      }
      return count;
    }

    function getLaniStats() {
      let total = 0;
      let claimed = 0;
      state.registrations.vargani.forEach(r => {
        if (r.status === 'Paid') {
          const parts = getVarganiParts(r);
          total += parts.totalPasses;
          claimed += getRecordClaimedCount(r);
        }
      });
      return { total, claimed, pending: Math.max(0, total - claimed) };
    }

    function buildSingleHaldiPassHTML(record, passIndex) {
      const parts = getVarganiParts(record);
      const isComp = (passIndex === 1);
      const passCode = getPassCode(record, passIndex);
      const claimInfo = getPassClaimInfo(record, passIndex);
      const isClaimed = !!claimInfo;
      const qrDataUrl = generateQRDataURL(passCode);

      const badgeClass = isComp
        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
        : 'bg-amber-50 text-amber-900 border-amber-300';
      const badgeLabel = isComp
        ? 'वर्गणीत समाविष्ट (Complimentary Pass)'
        : `अतिरिक्त पास (Extra Pass — ₹${EXTRA_HALDI_PASS_RATE})`;

      const cardBorderClass = isClaimed ? 'border-emerald-600' : 'border-navy';

      return `
        <div class="print-break-inside-avoid border-2 ${cardBorderClass} rounded-md p-4 bg-white text-gray-900 relative overflow-hidden">
          <div class="h-1.5 royal-bar -mx-4 -mt-4 mb-3"></div>
          <div class="flex flex-wrap items-start justify-between gap-2 border-b border-gray-300 pb-2.5 mb-3">
            <div class="flex items-center gap-2.5">
              <img src="${OFFICIAL_LOGO_URL}" alt="अधिकृत लोगो" class="w-11 h-11 object-contain shrink-0" />
              <div>
                <div class="text-[11px] font-bold text-navy">${esc((state.trustDetails && state.trustDetails.trustNameEnglish) || 'Sindhudurg Mitra Mandal Trust')} — ${esc(getActiveSammelan().title)}</div>
                <div class="text-[10px] font-bold text-gray-700">Trust Reg. No.: ${esc((state.trustDetails && state.trustDetails.regNo) || 'GUJ/23664/AHMEDABAD')} | Society Reg. No.: ${esc((state.trustDetails && state.trustDetails.societyRegNo) || 'F/23245/Ahmedabad')} (Dt. ${esc((state.trustDetails && state.trustDetails.societyRegDate) || '30/10/2026')})</div>
                <div class="text-base font-bold text-gray-900 mt-0.5">हळदीकुंकू व लाणी प्रवेश पास (HALDI KUNKU PASS)</div>
              </div>
            </div>
            <div class="text-right">
              <span class="inline-block px-2.5 py-0.5 text-[11px] font-bold rounded border ${badgeClass}">
                ${badgeLabel}
              </span>
              <div class="text-[11px] font-mono font-bold text-navy mt-1">पास क्र.: ${esc(passCode)} (${passIndex}/${parts.totalPasses})</div>
            </div>
          </div>

          <div class="flex flex-wrap items-start justify-between gap-3 sm:gap-4 mb-3">
            <div class="grid grid-cols-2 gap-3 text-xs flex-1">
              <div>
                <span class="text-gray-500 block text-[11px]">सदस्याचे नाव:</span>
                <span class="font-bold text-gray-900 text-sm">${esc(record.name)}</span>
              </div>
              <div>
                <span class="text-gray-500 block text-[11px]">पावती क्र.:</span>
                <span class="font-mono font-semibold text-navy">${esc(record.receiptNo || '-')}</span>
              </div>
              <div>
                <span class="text-gray-500 block text-[11px]">स्वीकारणारे (Receiver):</span>
                <span class="font-semibold text-gray-800">${esc(record.receiverName || '-')}</span>
              </div>
              <div>
                <span class="text-gray-500 block text-[11px]">लाणी स्थिती (Lani Status):</span>
                ${isClaimed
                  ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 mt-0.5 rounded bg-emerald-600 text-white font-bold text-[11px]">
                       <span>✔</span> लाणी मिळाली (Received)
                     </span>
                     <div class="text-[10px] text-emerald-700 mt-0.5">${esc(claimInfo.claimedAt || '')}</div>`
                  : `<span class="inline-flex items-center px-2 py-0.5 mt-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-[11px]">
                       लाणी बाकी (QR स्कॅन करा)
                     </span>`
                }
              </div>
            </div>

            <!-- QR CODE BLOCK -->
            <div class="shrink-0 text-center border ${isClaimed ? 'border-emerald-300 bg-emerald-50/40' : 'border-gray-200 bg-white'} rounded p-1.5">
              ${qrDataUrl
                ? `<img src="${qrDataUrl}" alt="QR ${esc(passCode)}" class="w-20 h-20 block mx-auto" />`
                : `<div class="w-20 h-20 flex items-center justify-center text-[10px] text-gray-400 border border-dashed">QR Code</div>`
              }
              <div class="text-[9px] font-mono font-bold text-navy mt-1">${esc(passCode)}</div>
            </div>
          </div>

          ${isClaimed ? `
          <div class="mb-2.5 px-3 py-1.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center justify-between">
            <span>✔ या पासवर लाणी वितरित झाली आहे (One-Time QR Used)</span>
            <span class="text-[11px] font-normal">${esc(claimInfo.claimedAt || '')}</span>
          </div>` : ''}

          <div class="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-dashed border-gray-300 text-[11px] text-gray-600">
            <span><strong>दिनांक:</strong> रविवार, २४/०१/२०२७ | <strong>वेळ:</strong> दुपारी ०१:०० – ०१:३० | <strong>स्थळ:</strong> पालडी हॉल, अहमदाबाद</span>
            <span class="font-semibold text-navy">प्रवेशासाठी १ व्यक्ती • एकदाच स्कॅन</span>
          </div>
        </div>
      `;
    }

    function buildHaldiPassesHTML(record, includePerPassActions = false) {
      if (record.status !== 'Paid') {
        return `
          <div class="p-4 rounded border border-red-200 bg-red-50 text-xs text-red-800">
            पेमेंट अद्याप <strong>बाकी (Pending)</strong> आहे. पेमेंट <strong>भरले (Paid)</strong> केल्यावरच हळदीकुंकू पास तयार होतील.
          </div>
        `;
      }

      const parts = getVarganiParts(record);
      const cards = [];

      for (let i = 1; i <= parts.totalPasses; i++) {
        const cardHtml = buildSingleHaldiPassHTML(record, i);
        const isPassClaimed = !!getPassClaimInfo(record, i);
        const adminLaniBtn = (includePerPassActions && isAdminRole())
          ? (isPassClaimed
              ? `<button type="button" onclick="adminResetLaniConfirm('${record.id}', ${i}, true)" class="px-3 py-1 text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded hover:bg-amber-100 transition">✎ लाणी स्थिती बदला: बाकी करा</button>`
              : `<button type="button" onclick="adminSetLaniStatus('${record.id}', ${i}, true, true)" class="px-3 py-1 text-[11px] font-semibold text-white bg-emerald-600 rounded hover:bg-emerald-700 transition">✔ लाणी मिळाली नोंदवा (Admin)</button>`)
          : '';
        const actionRow = includePerPassActions ? `
          <div class="no-print mt-2 flex flex-wrap items-center justify-end gap-2">
            ${adminLaniBtn}
            <button type="button" onclick="downloadSingleHaldiPassImage('${record.id}', ${i})" class="px-3 py-1 text-[11px] font-semibold text-navy bg-navy-subtle border border-navy/20 rounded hover:bg-navy hover:text-white transition">
              पास ${i} इमेज सेव्ह (PNG)
            </button>
          </div>
        ` : '';
        cards.push(`<div>${cardHtml}${actionRow}</div>`);
      }

      return cards.join('<div class="my-3 border-t border-dashed border-gray-300"></div>');
    }

    function openHaldiPassModal(varganiId) {
      if (isMemberRole() && isActiveSammelanLocked()) {
        showToast('हे संमेलन पूर्ण झाले आहे. हळदीकुंकू पास बंद केले आहेत.', true);
        return;
      }
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record) return;
      if (record.status !== 'Paid') {
        showToast('पेमेंट भरले (Paid) झाल्यावरच हळदीकुंकू पास तयार होतील', true);
        return;
      }

      const parts = getVarganiParts(record);
      document.getElementById('haldi-pass-subtitle').textContent =
        `${record.name} — एकूण ${parts.totalPasses} पास (${parts.extraPasses > 0 ? `१ समाविष्ट + ${parts.extraPasses} अतिरिक्त` : '१ वर्गणीत समाविष्ट'})`;
      document.getElementById('haldi-pass-modal-body').innerHTML = buildHaldiPassesHTML(record, true);
      const _hpPrtBtn = document.getElementById('haldi-pass-print-btn');
      if (_hpPrtBtn) { _hpPrtBtn.classList.toggle('hidden', isMemberRole()); _hpPrtBtn.onclick = isMemberRole() ? null : () => printHaldiPasses(varganiId); }
      document.getElementById('haldi-img-btn').onclick = () => downloadHaldiPassImage(varganiId);
      const hWaBtn = document.getElementById('haldi-whatsapp-btn');
      const hInvBtn = document.getElementById('haldi-invite-whatsapp-btn');
      const showHaldiWa = !isMemberRole();
      if (hWaBtn) {
        hWaBtn.classList.toggle('hidden', !showHaldiWa);
        hWaBtn.onclick = showHaldiWa ? () => sendWhatsAppReceiptAndPass(varganiId) : null;
      }
      if (hInvBtn) {
        hInvBtn.classList.toggle('hidden', !showHaldiWa);
        hInvBtn.onclick = showHaldiWa ? () => sendWhatsAppInvitation(varganiId) : null;
      }

      const modal = document.getElementById('haldi-pass-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeHaldiPassModal() {
      const modal = document.getElementById('haldi-pass-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function printHaldiPasses(varganiId) {
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record || record.status !== 'Paid') return;

      printMode = 'haldiPass';
      const printEl = document.getElementById('print-report-container');
      printEl.innerHTML = `<div class="max-w-2xl mx-auto space-y-3">${buildHaldiPassesHTML(record)}</div>`;
      window.print();
    }

    // ==================== IMAGE GENERATION & WHATSAPP DIRECT SEND ====================
    function formatWhatsAppPhone(rawMobile) {
      const digits = String(rawMobile || '').replace(/\D/g, '');
      if (digits.length === 10) return '91' + digits;
      if (digits.length === 12 && digits.startsWith('91')) return digits;
      if (digits.length === 11 && digits.startsWith('0')) return '91' + digits.slice(1);
      if (digits.length > 10 && digits.endsWith(digits.slice(-10))) return '91' + digits.slice(-10);
      return digits;
    }

    // Opens WhatsApp chat directly on unsaved mobile numbers (works on Android, iOS & Desktop)
    function openDirectWhatsApp(rawMobile, message) {
      const phone = formatWhatsAppPhone(rawMobile);
      const encodedText = encodeURIComponent(message || '');
      const waUrl = phone
        ? `https://api.whatsapp.com/send?phone=${phone}&text=${encodedText}`
        : `https://api.whatsapp.com/send?text=${encodedText}`;

      const a = document.createElement('a');
      a.href = waUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    // MESSAGE 1: Vargani Thank You + Receipt & Haldi Kunku Pass Details
    function buildVarganiReceiptMessage(record) {
      const parts = getVarganiParts(record);
      const isPaid = record.status === 'Paid';
      const recDate = record.date || new Date().toLocaleDateString('mr-IN');
      const passLine = isPaid
        ? `हळदीकुंकू पास: ${parts.totalPasses} पास (${parts.extraPasses > 0 ? `१ समाविष्ट + ${parts.extraPasses} अतिरिक्त` : '१ वर्गणीत समाविष्ट'}) — सोबत जोडले आहेत.`
        : `हळदीकुंकू पास: पेमेंट पूर्ण झाल्यावर जारी केले जातील.`;

      return [
        `नमस्कार ${record.name} जी,`,
        ``,
        `Sindhudurg Mitra Mandal Trust, अहमदाबाद तर्फे आपले मनःपूर्वक आभार!`,
        `आपली ${getActiveSammelan().title} ची वर्गणी यशस्वीरित्या नोंदवली गेली आहे.`,
        ``,
        `*अधिकृत पावती तपशील*`,
        `• पावती क्र.: ${record.receiptNo || '-'}`,
        `• दिनांक: ${recDate}`,
        `• संमेलन वर्गणी: ${formatINR(parts.varganiAmt)}`,
        parts.extraPasses > 0 ? `• हळदीकुंकू पास: १ समाविष्ट (Complimentary) + ${parts.extraPasses} अतिरिक्त (${formatINR(parts.haldiAmt)})` : `• हळदीकुंकू पास: १ वर्गणीत समाविष्ट (Complimentary)`,
        `• *एकूण रक्कम: ${formatINR(parts.totalAmt)}* (${record.mode} — ${isPaid ? 'भरले / Paid' : 'बाकी / Pending'})`,
        `• कुटुंबातील व्यक्ती: ${record.familyCount}`,
        `• स्वीकारणारे (Receiver): ${record.receiverName || '-'}`,
        `• ${passLine}`,
        ``,
        `कृपया संमेलनाच्या दिवशी नोंदणी डेस्कवर ही पावती व हळदीकुंकू पास सोबत ठेवावेत.`,
        `धन्यवाद!`,
        `— Sindhudurg Mitra Mandal Trust, अहमदाबाद`
      ].join('\n');
    }

    // MESSAGE 2: Separate Formal Invitation for Varshik Sammelan 2027
    function buildInvitationMessage(record) {
      const receiverName = String((record && record.receiverName) || '').trim();
      let receiverMobile = String((record && record.receiverMobile) || '').trim();

      if (receiverName && !receiverMobile) {
        const target = receiverName.toLowerCase();
        const kMatch = (Array.isArray(state.karyakartas) ? state.karyakartas : []).find(
          k => String(k.name || '').trim().toLowerCase() === target
        );
        if (kMatch && kMatch.mobile) {
          receiverMobile = String(kMatch.mobile).trim();
        } else {
          const org = getOrgLeadership();
          const execPairs = [
            [org.presidentName, org.presidentMobile],
            [org.vicePresidentName, org.vicePresidentMobile],
            [org.secretaryName, org.secretaryMobile],
            [org.jointSecretaryName, org.jointSecretaryMobile],
            [org.treasurerName, org.treasurerMobile],
            [org.jointTreasurerName, org.jointTreasurerMobile]
          ];
          const eMatch = execPairs.find(([n]) => String(n || '').trim().toLowerCase() === target);
          if (eMatch && eMatch[1]) {
            receiverMobile = String(eMatch[1]).trim();
          }
        }
      }

      const contactLines = [];
      if (receiverName) {
        contactLines.push(`• ${receiverName}${receiverMobile ? ' — ' + receiverMobile : ''}`);
      } else {
        const org = getOrgLeadership();
        if (org.secretaryName || org.secretaryMobile) {
          contactLines.push(`• ${org.secretaryName || 'सेक्रेटरी'}${org.secretaryMobile ? ' — ' + org.secretaryMobile : ''}`);
        }
      }

      return [
        `॥ श्री गणेशाय नमः ॥`,
        `━━━━━━━━━━━━━━━━━━━━`,
        `*सस्नेह निमंत्रण — २० वे वार्षिक स्नेहसंमेलन २०२७*`,
        `*Sindhudurg Mitra Mandal Trust, अहमदाबाद*`,
        `━━━━━━━━━━━━━━━━━━━━`,
        ``,
        `सन्माननीय श्री./सौ. *${record.name}*,`,
        `सप्रेम नमस्कार.`,
        ``,
        `Sindhudurg Mitra Mandal Trust, अहमदाबाद तर्फे आयोजित *२० व्या वार्षिक स्नेहसंमेलनास* आपणास व आपल्या संपूर्ण परिवारास सहकुटुंब उपस्थित राहण्याचे हार्दिक व आग्रहाचे निमंत्रण!`,
        ``,
        `📅 *दिनांक:* रविवार, २४ जानेवारी २०२७`,
        `📍 *स्थळ:* नरोत्तम झवेरी हॉल, पालडी पोलीस चौकीजवळ, म्युझियम रोड, भटाचार्य रोड, कोचरब, पालडी, अहमदाबाद – ३८०००६`,
        ``,
        `📌 *नम्र विनंती:* कृपया वेळेवर उपस्थित राहून कार्यक्रमाची शोभा वाढवावी. येताना आपली डिजिटल पावती व हळदीकुंकू QR पास सोबत ठेवावा.`,
        ``,
        ...(contactLines.length > 0 ? [`📞 *अधिक माहितीसाठी संपर्क:*`, ...contactLines, ``] : []),
        `आपले नम्र,`,
        `*अध्यक्ष, सेक्रेटरी व समस्त कार्यकारिणी सदस्य*`,
        `Sindhudurg Mitra Mandal Trust, अहमदाबाद`
      ].join('\n');
    }

    async function renderHtmlToBlob(innerHtml, captureWidth = 640) {
      if (typeof html2canvas !== 'function') {
        throw new Error('html2canvas not loaded');
      }
      const stage = document.getElementById('image-capture-stage');
      if (!stage) throw new Error('Image capture area not found');

      // Keep the capture node rendered. visibility:hidden causes html2canvas
      // to produce a blank PNG even though the receipt HTML is present.
      stage.style.width = captureWidth + 'px';
      stage.style.maxWidth = captureWidth + 'px';
      stage.style.visibility = 'visible';
      stage.style.display = 'block';
      stage.innerHTML = innerHtml;

      try {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
        // Wait for embedded or external images (including the inline logo).
        const images = Array.from(stage.querySelectorAll('img'));
        await Promise.all(images.map(img => {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          if (typeof img.decode === 'function') return img.decode().catch(() => {});
          return new Promise(resolve => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        }));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

        const canvas = await html2canvas(stage, {
          scale: 2,
          backgroundColor: '#FFFFFF',
          useCORS: true,
          allowTaint: false,
          logging: false,
          width: captureWidth,
          windowWidth: Math.max(document.documentElement.clientWidth, captureWidth)
        });

        return await new Promise((resolve, reject) => {
          canvas.toBlob(blob => {
            if (blob && blob.size > 1000) resolve(blob);
            else reject(new Error('Receipt image is empty or could not be created'));
          }, 'image/png');
        });
      } finally {
        stage.innerHTML = '';
      }
    }

    function triggerBlobDownload(blob, filename) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    async function downloadReceiptImage(varganiId) {
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record) return;
      try {
        showToast('पावती इमेज तयार होत आहे...');
        const blob = await renderHtmlToBlob(buildReceiptHTML(record), 600);
        const safeNo = (record.receiptNo || 'receipt').replace(/[^a-zA-Z0-9_-]/g, '_');
        triggerBlobDownload(blob, `Receipt_${safeNo}.png`);
        showToast('पावती इमेज (PNG) डाउनलोड झाली');
      } catch (err) {
        console.error(err);
        showToast('इमेज तयार करताना अडचण आली — इंटरनेट कनेक्शन तपासा', true);
      }
    }

    async function downloadSingleHaldiPassImage(varganiId, passIndex) {
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record || record.status !== 'Paid') {
        showToast('पेमेंट भरले (Paid) झाल्यावरच पास इमेज मिळेल', true);
        return;
      }
      try {
        showToast(`पास ${passIndex} ची इमेज तयार होत आहे...`);
        const blob = await renderHtmlToBlob(buildSingleHaldiPassHTML(record, passIndex), 680);
        const safeNo = (record.receiptNo || 'pass').replace(/[^a-zA-Z0-9_-]/g, '_');
        triggerBlobDownload(blob, `HaldiKunku_Pass_${safeNo}_${passIndex}.png`);
        showToast(`पास ${passIndex} इमेज (PNG) डाउनलोड झाली`);
      } catch (err) {
        console.error(err);
        showToast('पास इमेज तयार करताना अडचण आली — इंटरनेट कनेक्शन तपासा', true);
      }
    }

    async function downloadHaldiPassImage(varganiId) {
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record || record.status !== 'Paid') {
        showToast('पेमेंट भरले (Paid) झाल्यावरच पास इमेज मिळेल', true);
        return;
      }
      try {
        const parts = getVarganiParts(record);
        const safeNo = (record.receiptNo || 'pass').replace(/[^a-zA-Z0-9_-]/g, '_');
        showToast(`एकूण ${parts.totalPasses} वेगवेगळ्या पास इमेज तयार होत आहेत...`);
        for (let i = 1; i <= parts.totalPasses; i++) {
          const blob = await renderHtmlToBlob(buildSingleHaldiPassHTML(record, i), 680);
          triggerBlobDownload(blob, `HaldiKunku_Pass_${safeNo}_${i}.png`);
          if (i < parts.totalPasses) {
            await new Promise(r => setTimeout(r, 350));
          }
        }
        showToast(`सर्व ${parts.totalPasses} पास वेगवेगळ्या PNG इमेजमध्ये डाउनलोड झाले`);
      } catch (err) {
        console.error(err);
        showToast('पास इमेज तयार करताना अडचण आली — इंटरनेट कनेक्शन तपासा', true);
      }
    }

    // SEND MESSAGE 1: Receipt + Pass PNG Images + Vargani Thank You Message
    async function sendWhatsAppReceiptAndPass(varganiId) {
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record) return;

      const message = buildVarganiReceiptMessage(record);
      const phone = formatWhatsAppPhone(record.mobile);
      const safeNo = (record.receiptNo || 'SMM2027').replace(/[^a-zA-Z0-9_-]/g, '_');
      const isPaid = record.status === 'Paid';

      const filesToShare = [];

      // 1. Generate Receipt PNG & Haldi Kunku Pass PNG
      try {
        showToast('पावती व पास इमेज तयार होत आहेत...');
        const receiptBlob = await renderHtmlToBlob(buildReceiptHTML(record), 600);
        filesToShare.push(new File([receiptBlob], `Receipt_${safeNo}.png`, { type: 'image/png' }));

        if (isPaid) {
          const parts = getVarganiParts(record);
          for (let i = 1; i <= parts.totalPasses; i++) {
            const passBlob = await renderHtmlToBlob(buildSingleHaldiPassHTML(record, i), 680);
            filesToShare.push(new File([passBlob], `HaldiKunku_Pass_${safeNo}_${i}.png`, { type: 'image/png' }));
          }
        }
      } catch (err) {
        console.error('Image capture failed:', err);
      }

      // 2. Download PNG files so they are ready in Gallery/Downloads to attach
      for (let idx = 0; idx < filesToShare.length; idx++) {
        triggerBlobDownload(filesToShare[idx], filesToShare[idx].name);
        if (idx < filesToShare.length - 1) {
          await new Promise(r => setTimeout(r, 300));
        }
      }

      // 3. Always open direct WhatsApp chat for the phone number (works even if contact is NOT saved)
      openDirectWhatsApp(record.mobile, message);

      showToast(
        filesToShare.length > 0
          ? 'थेट नंबरवर WhatsApp उघडले! पावती व पास इमेज Downloads मध्ये सेव्ह झाल्या आहेत — Attach करून Send करा.'
          : 'थेट मोबाईल नंबरवर WhatsApp उघडले'
      );
    }

    // SEND MESSAGE 2: Separate Invitation Message directly to WhatsApp
    function sendWhatsAppInvitation(varganiId) {
      const record = state.registrations.vargani.find(x => x.id === varganiId);
      if (!record) return;

      const message = buildInvitationMessage(record);
      openDirectWhatsApp(record.mobile, message);
      showToast(record.mobile ? 'थेट मोबाईल नंबरवर निमंत्रण WhatsApp उघडले' : 'संमेलन निमंत्रण मेसेजसह WhatsApp उघडले');
    }

    function addStudent() {
      if (!canManageCommitteeSection('students')) {
        showToast(`फक्त विद्यार्थी गुणगौरव समिती जबाबदार कार्यकर्ता (किंवा अध्यक्ष) नोंद करू शकतात: ${getCommitteeHeadDisplayText('students')}`, true);
        return;
      }
      const name = requireInput('s-name', 'विद्यार्थ्याचे नाव');
      if (!name) return;
      const exam = document.getElementById('s-exam').value;
      const rawResult = document.getElementById('s-result').value.trim();
      const elig = validateStudentEligibility(exam, rawResult);
      if (!elig.ok) {
        showToast(elig.msg, true);
        document.getElementById('s-result')?.focus();
        return;
      }
      const nowTs = Date.now();
      const hasPhoto = !!staffMarksheetUploadData;

      state.registrations.students.push({
        id: uid('S'),
        name,
        parent: document.getElementById('s-parent').value.trim(),
        exam,
        result: elig.formatted,
        mobile: (document.getElementById('s-mobile')?.value || '').trim(),
        marksheet: hasPhoto ? 'होय' : document.getElementById('s-marksheet').value,
        marksheetPhoto: staffMarksheetUploadData || '',
        marksheetPhotoName: staffMarksheetUploadName || '',
        gift: document.getElementById('s-gift').value,
        createdAt: nowTs,
        updatedAt: nowTs
      });
      staffMarksheetUploadData = '';
      staffMarksheetUploadName = '';
      saveState();
      renderAll();
      showToast(hasPhoto ? '✔ विद्यार्थ्याची नोंद व गुणपत्रिका फोटो सेव्ह झाली' : 'विद्यार्थ्याची नोंद झाली');
    }

    async function addCultural() {
      if (!canManageCommitteeSection('cultural')) {
        showToast(`फक्त सांस्कृतिक समिती जबाबदार कार्यकर्ता (किंवा अध्यक्ष) नोंद करू शकतात: ${getCommitteeHeadDisplayText('cultural')}`, true);
        return;
      }
      const name = requireInput('cu-name', 'कलाकार / ग्रुपचे नाव');
      if (!name) return;

      const type = document.getElementById('cu-type').value;
      const isDance = (type === 'नृत्य');
      const songNameEl = document.getElementById('cu-song-name');
      const songFileEl = document.getElementById('cu-song-file');
      const songName = isDance && songNameEl ? songNameEl.value.trim() : '';
      const songFile = isDance && songFileEl && songFileEl.files && songFileEl.files[0] ? songFileEl.files[0] : null;

      const newId = uid('CU');
      let hasSongFile = false;
      let songFileName = '';

      if (songFile) {
        try {
          await saveSongBlob(newId, songFile);
          hasSongFile = true;
          songFileName = songFile.name;
        } catch (err) {
          console.error('Audio save error:', err);
          showToast('गाण्याची फाईल सेव्ह करताना अडचण आली', true);
        }
      }

      state.registrations.cultural.push({
        id: newId,
        name,
        type,
        songName,
        hasSongFile,
        songFileName,
        duration: Math.max(1, Number(document.getElementById('cu-dur').value) || 5),
        contact: document.getElementById('cu-contact').value.trim(),
        ready: hasSongFile ? 'होय' : 'नाही'
      });
      saveState();
      renderAll();
      showToast(hasSongFile ? 'सांस्कृतिक कार्यक्रम व गाण्याची फाईल सेव्ह झाली' : 'सांस्कृतिक कार्यक्रम नोंदवला');
    }

    function addSweetDonor() {
      const name = requireInput('sd-name', 'देणगीदाराचे नाव');
      if (!name) return;

      state.registrations.sweetDonors.push({
        id: uid('SD'),
        name,
        item: document.getElementById('sd-item').value.trim(),
        checked: 'नाही'
      });
      saveState();
      renderAll();
      showToast('स्वीट देणगीदार नोंदवला');
    }

    function addSeniorCitizen() {
      if (!canManageCommitteeSection('seniors')) {
        showToast(`फक्त वरिष्ठ नागरिक समिती जबाबदार कार्यकर्ता (किंवा अध्यक्ष) नोंद करू शकतात: ${getCommitteeHeadDisplayText('seniors')}`, true);
        return;
      }
      const name = requireInput('sc-name', 'वरिष्ठ नागरिकाचे नाव');
      if (!name) return;

      if (!Array.isArray(state.registrations.seniorCitizens)) {
        state.registrations.seniorCitizens = [];
      }

      const age = (document.getElementById('sc-age')?.value || '').trim();
      const gav = (document.getElementById('sc-gav')?.value || '').trim();
      const mobile = (document.getElementById('sc-mobile')?.value || '').trim();
      const honoured = (document.getElementById('sc-honoured')?.value || 'नाही');
      const notes = (document.getElementById('sc-notes')?.value || '').trim();
      const nowTs = Date.now();

      state.registrations.seniorCitizens.push({
        id: uid('SC'),
        name,
        age,
        gav,
        mobile,
        honoured,
        notes,
        createdAt: nowTs,
        updatedAt: nowTs
      });
      regListExpanded.seniorCitizens = true;
      saveState();
      renderAll();
      showToast(`✔ वरिष्ठ नागरिक '${name}' नोंदवले गेले`);
    }

    function toggleRegField(listKey, id, field, valA, valB) {
      const commMap = { cultural: 'cultural', students: 'students', seniorCitizens: 'seniors' };
      if (commMap[listKey] && !canManageCommitteeSection(commMap[listKey])) {
        showToast('या यादीत बदल करण्याचे अधिकार फक्त जबाबदार कार्यकर्त्याकडे (किंवा अध्यक्षांकडे) आहेत.', true);
        return;
      }
      const item = state.registrations[listKey].find(x => x.id === id);
      if (!item) return;
      item[field] = item[field] === valA ? valB : valA;
      item.updatedAt = Date.now();
      saveState();
      renderAll();
    }

    function deleteRegItem(listKey, id) {
      if (isMemberRole()) {
        showToast('फक्त कार्यकर्ता / खजिनदार / अध्यक्ष नोंद काढू शकतात', true);
        return;
      }
      if ((listKey === 'vargani' || listKey === 'donations') && !isKhajindarOrAdmin()) {
        showToast('फक्त अध्यक्ष (Admin) किंवा खजिनदार (Khajanchi) वर्गणी किंवा देणगी नोंद काढू शकतात', true);
        return;
      }
      const delCommMap = { cultural: 'cultural', students: 'students', seniorCitizens: 'seniors' };
      if (delCommMap[listKey] && !canManageCommitteeSection(delCommMap[listKey])) {
        showToast('या यादीतून नाव काढण्याचे अधिकार फक्त जबाबदार कार्यकर्त्याकडे (किंवा अध्यक्षांकडे) आहेत.', true);
        return;
      }
      openConfirmModal('नोंद कायमची काढायची का?', 'ही नोंद तुमच्या मोबाईलमधून आणि Google Drive मधून कायमची काढली जाईल.', () => {
        if (listKey === 'cultural') {
          if (currentPlayingCulturalId === id && currentAudioEl) {
            currentAudioEl.pause();
            currentAudioEl = null;
            currentPlayingCulturalId = null;
          }
          deleteSongBlob(id);
        }
        const removedObj = (state.registrations[listKey] || []).find(x => x.id === id);
        if (removedObj && typeof archiveDeletedRecord === 'function') archiveDeletedRecord(listKey, removedObj, listKey);
        markDeleted(id);
        state.registrations[listKey] = (state.registrations[listKey] || []).filter(x => x.id !== id);
        appendAuditLog('DELETE', listKey, `नोंद हटवली: ${(removedObj && (removedObj.receiptNo || removedObj.name)) || id}`);
        saveState();
        renderAll();
        showToast('नोंद कायमची काढली गेली (Drive वर सिंक होत आहे)');
      });
    }

    // ==================== EDIT SAVED ENTRIES (MODALS) ====================
    function showEditModal(title, bodyHtml, onSave) {
      document.getElementById('edit-modal-title').textContent = title;
      document.getElementById('edit-modal-body').innerHTML = bodyHtml;
      document.getElementById('edit-modal-save-btn').onclick = onSave;
      const modal = document.getElementById('edit-record-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeEditModal() {
      const modal = document.getElementById('edit-record-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function updateEditVarganiTotal() {
      const vEl = document.getElementById('ev-amount');
      const epEl = document.getElementById('ev-extra-passes');
      const totalEl = document.getElementById('ev-live-total');
      const vAmt = vEl ? Math.max(0, Number(vEl.value) || 0) : 0;
      const extraPasses = epEl ? Math.max(0, Math.floor(Number(epEl.value) || 0)) : 0;
      const haldiAmt = extraPasses * EXTRA_HALDI_PASS_RATE;
      if (totalEl) {
        totalEl.textContent = `${formatINR(vAmt + haldiAmt)} (एकूण ${1 + extraPasses} पास)`;
      }
    }

    function openEditVarganiModal(id) {
      const r = state.registrations.vargani.find(x => x.id === id);
      if (!r) return;
      const parts = getVarganiParts(r);

      const bodyHtml = `
        <div class="p-2.5 rounded bg-navy-subtle border border-navy/15 text-xs flex items-center justify-between">
          <span class="text-navy font-medium">नवीन एकूण रक्कम व पास:</span>
          <strong id="ev-live-total" class="text-emerald-700">${formatINR(parts.totalAmt)} (एकूण ${parts.totalPasses} पास)</strong>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label class="block font-semibold text-gray-700 mb-1">सदस्याचे नाव *</label>
            <input id="ev-name" type="text" value="${esc(r.name)}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">मोबाईल क्रमांक</label>
            <input id="ev-mobile" type="tel" inputmode="numeric" maxlength="10" value="${esc(r.mobile || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">पावती क्र.</label>
            <input id="ev-receipt" type="text" value="${esc(r.receiptNo || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded font-mono" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">संमेलन वर्गणी (₹)</label>
            <input id="ev-amount" type="number" min="0" value="${parts.varganiAmt}" oninput="updateEditVarganiTotal()" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">अतिरिक्त हळदीकुंकू पास (₹५०/पास)</label>
            <input id="ev-extra-passes" type="number" min="0" step="1" value="${parts.extraPasses}" oninput="updateEditVarganiTotal()" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">कुटुंबातील व्यक्ती</label>
            <input id="ev-family" type="number" min="1" value="${r.familyCount || 1}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">माध्यम (Mode)</label>
            <select id="ev-mode" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="UPI" ${r.mode === 'UPI' ? 'selected' : ''}>UPI</option>
              <option value="Cash" ${r.mode === 'Cash' ? 'selected' : ''}>रोख (Cash)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">स्थिती (Status)</label>
            <select id="ev-status" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="Paid" ${r.status === 'Paid' ? 'selected' : ''}>भरले (Paid)</option>
              <option value="Pending" ${r.status !== 'Paid' ? 'selected' : ''}>बाकी (Pending)</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-gray-700 mb-1">स्वीकारणाऱ्याचे नाव (Receiver) *</label>
            <input id="ev-receiver" type="text" value="${esc(r.receiverName || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div class="sm:col-span-2 pt-2 border-t border-gray-200">
            <label class="block font-bold text-navy mb-1.5">हळदीकुंकू लाणी वितरण स्थिती (Admin Edit — प्रत्येक पासनुसार):</label>
            <div class="space-y-1.5">
              ${Array.from({ length: parts.totalPasses }, (_, idx) => {
                const pIdx = idx + 1;
                const pCode = getPassCode(r, pIdx);
                const cInfo = getPassClaimInfo(r, pIdx);
                return `
                  <div class="flex items-center justify-between gap-2 p-2 rounded bg-gray-50 border border-gray-200">
                    <div>
                      <span class="font-mono font-bold text-navy">${esc(pCode)}</span>
                      <span class="text-gray-500 ml-1">(${pIdx === 1 ? 'समाविष्ट पास' : 'अतिरिक्त पास'})</span>
                      ${cInfo && cInfo.claimedAt ? `<div class="text-[10px] text-emerald-700">वेळ: ${esc(cInfo.claimedAt)}</div>` : ''}
                    </div>
                    <select id="ev-lani-pass-${pIdx}" class="px-2.5 py-1.5 text-xs font-semibold border border-gray-300 rounded bg-white">
                      <option value="pending" ${!cInfo ? 'selected' : ''}>लाणी बाकी (Pending)</option>
                      <option value="claimed" ${cInfo ? 'selected' : ''}>✔ लाणी मिळाली (Received)</option>
                    </select>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      showEditModal('वर्गणी नोंद एडिट करा (Edit Vargani)', bodyHtml, () => {
        const name = requireInput('ev-name', 'सदस्याचे नाव');
        if (!name) return;
        const receiverName = requireInput('ev-receiver', 'स्वीकारणाऱ्याचे नाव (Receiver)');
        if (!receiverName) return;

        const editedReceipt = document.getElementById('ev-receipt').value.trim() || r.receiptNo;
        if (isReceiptNoTaken(editedReceipt, r.id)) {
          showToast(`पावती क्र. '${editedReceipt}' दुसऱ्या नोंदीसाठी आधीच वापरला आहे!`, true);
          return;
        }

        const varganiAmount = Math.max(0, Number(document.getElementById('ev-amount').value) || 0);
        const extraHaldiPasses = Math.max(0, Math.floor(Number(document.getElementById('ev-extra-passes').value) || 0));
        const haldiAmount = extraHaldiPasses * EXTRA_HALDI_PASS_RATE;

        r.name = name;
        r.mobile = document.getElementById('ev-mobile').value.trim();
        r.receiptNo = editedReceipt;
        r.varganiAmount = varganiAmount;
        r.extraHaldiPasses = extraHaldiPasses;
        r.haldiAmount = haldiAmount;
        r.amount = varganiAmount + haldiAmount;
        r.familyCount = Math.max(1, Number(document.getElementById('ev-family').value) || 1);
        r.mode = document.getElementById('ev-mode').value;
        r.status = document.getElementById('ev-status').value;
        r.receiverName = receiverName;
        ensurePassCodesForRecord(r);

        // Save Admin edits to Lani status for each existing pass
        if (!r.laniClaims) r.laniClaims = {};
        const nowStr = new Date().toLocaleString('mr-IN', {
          day: '2-digit', month: '2-digit', year: 'numeric',
          hour: '2-digit', minute: '2-digit'
        });
        for (let pIdx = 1; pIdx <= parts.totalPasses; pIdx++) {
          const selEl = document.getElementById(`ev-lani-pass-${pIdx}`);
          if (!selEl) continue;
          const pKey = String(pIdx);
          if (selEl.value === 'claimed') {
            if (!r.laniClaims[pKey] || !r.laniClaims[pKey].claimed) {
              r.laniClaims[pKey] = {
                claimed: true,
                claimedAt: nowStr,
                passCode: getPassCode(r, pIdx),
                editedByAdmin: true
              };
            }
          } else {
            delete r.laniClaims[pKey];
          }
        }
        r.updatedAt = Date.now();
        recordUsedNumbersFromState();
        appendAuditLog('UPDATE', 'Vargani', `वर्गणी पावती ${r.receiptNo} अपडेट: ${r.name} — ${formatINR(r.amount)} (${r.mode}, ${r.status})`);

        saveState();
        renderAll();
        closeEditModal();
        refreshOpenReceiptAndPassModals(r.id);
        showToast('वर्गणी नोंद, पावती व पास आपोआप अपडेट झाले');
      });
    }

    function openEditStudentModal(id) {
      if (!canManageCommitteeSection('students')) {
        showToast('फक्त विद्यार्थी गुणगौरव समिती जबाबदार कार्यकर्ता (किंवा अध्यक्ष) एडिट करू शकतात.', true);
        return;
      }
      const r = state.registrations.students.find(x => x.id === id);
      if (!r) return;

      const bodyHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label class="block font-semibold text-gray-700 mb-1">विद्यार्थ्याचे नाव *</label>
            <input id="es-name" type="text" value="${esc(r.name)}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">पालकांचे नाव</label>
            <input id="es-parent" type="text" value="${esc(r.parent || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">परीक्षा</label>
            <select id="es-exam" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="१०वी" ${r.exam === '१०वी' ? 'selected' : ''}>१०वी (10th)</option>
              <option value="१२वी" ${r.exam === '१२वी' ? 'selected' : ''}>१२वी (12th)</option>
              <option value="डिग्री" ${r.exam === 'डिग्री' ? 'selected' : ''}>डिग्री (Degree)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">टक्केवारी / निकाल</label>
            <input id="es-result" type="text" value="${esc(r.result || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">गुणपत्रिका मिळाली</label>
            <select id="es-marksheet" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="होय" ${r.marksheet === 'होय' ? 'selected' : ''}>होय</option>
              <option value="नाही" ${r.marksheet !== 'होय' ? 'selected' : ''}>नाही</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">भेटवस्तू तयार</label>
            <select id="es-gift" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="होय" ${r.gift === 'होय' ? 'selected' : ''}>होय</option>
              <option value="नाही" ${r.gift !== 'होय' ? 'selected' : ''}>नाही</option>
            </select>
          </div>
        </div>
      `;

      showEditModal('विद्यार्थी नोंद एडिट करा (Edit Student)', bodyHtml, () => {
        const name = requireInput('es-name', 'विद्यार्थ्याचे नाव');
        if (!name) return;

        r.name = name;
        r.parent = document.getElementById('es-parent').value.trim();
        r.exam = document.getElementById('es-exam').value;
        r.result = document.getElementById('es-result').value.trim();
        r.marksheet = document.getElementById('es-marksheet').value;
        r.gift = document.getElementById('es-gift').value;

        saveState();
        renderAll();
        closeEditModal();
        showToast('विद्यार्थ्याची नोंद अपडेट झाली');
      });
    }

    function openEditCulturalModal(id) {
      if (!canManageCommitteeSection('cultural')) {
        showToast('फक्त सांस्कृतिक समिती जबाबदार कार्यकर्ता (किंवा अध्यक्ष) एडिट करू शकतात.', true);
        return;
      }
      const r = state.registrations.cultural.find(x => x.id === id);
      if (!r) return;

      const isDance = r.type === 'नृत्य';
      const bodyHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="sm:col-span-2">
            <label class="block font-semibold text-gray-700 mb-1">कलाकार / ग्रुपचे नाव *</label>
            <input id="ecu-name" type="text" value="${esc(r.name)}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">प्रकार</label>
            <select id="ecu-type" onchange="toggleCulturalDanceFields(this.value, 'ecu-dance-fields')" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="नृत्य" ${r.type === 'नृत्य' ? 'selected' : ''}>नृत्य (Dance)</option>
              <option value="गाणे" ${r.type === 'गाणे' ? 'selected' : ''}>गाणे (Song)</option>
              <option value="नाटिका" ${r.type === 'नाटिका' ? 'selected' : ''}>नाटिका (Skit)</option>
              <option value="इतर" ${r.type === 'इतर' ? 'selected' : ''}>इतर (Other)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">वेळ (मिनिटे)</label>
            <input id="ecu-dur" type="number" min="1" value="${r.duration || 5}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">संपर्क क्रमांक</label>
            <input id="ecu-contact" type="tel" inputmode="numeric" maxlength="10" value="${esc(r.contact || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">ट्रॅक / साहित्य तयार</label>
            <select id="ecu-ready" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="होय" ${r.ready === 'होय' ? 'selected' : ''}>होय</option>
              <option value="नाही" ${r.ready !== 'होय' ? 'selected' : ''}>नाही</option>
            </select>
          </div>
        </div>

        <div id="ecu-dance-fields" class="${isDance ? '' : 'hidden'} mt-3 pt-3 border-t border-gray-200 space-y-3 text-xs">
          <div>
            <label class="block font-semibold text-navy mb-1">नृत्यासाठी गाण्याचे नाव (Song Name)</label>
            <input id="ecu-song-name" type="text" value="${esc(r.songName || '')}" placeholder="गाण्याचे नाव..." class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-navy mb-1">गाण्याची ऑडिओ फाईल अपलोड / बदला (MP3 / Audio)</label>
            <input id="ecu-song-file" type="file" accept="audio/*" class="w-full px-2 py-1.5 border border-gray-300 rounded bg-white" />
            ${r.hasSongFile ? `<p class="text-[11px] text-emerald-700 mt-1">सध्याची फाईल: <strong>${esc(r.songFileName || 'Audio File')}</strong> (नवीन फाईल निवडल्यास जुनी बदलेल)</p>` : ''}
          </div>
        </div>
      `;

      showEditModal('सांस्कृतिक कार्यक्रम एडिट करा', bodyHtml, async () => {
        const name = requireInput('ecu-name', 'कलाकार / ग्रुपचे नाव');
        if (!name) return;

        const type = document.getElementById('ecu-type').value;
        r.name = name;
        r.type = type;
        r.duration = Math.max(1, Number(document.getElementById('ecu-dur').value) || 5);
        r.contact = document.getElementById('ecu-contact').value.trim();
        r.ready = document.getElementById('ecu-ready').value;

        if (type === 'नृत्य') {
          r.songName = document.getElementById('ecu-song-name').value.trim();
          const fileEl = document.getElementById('ecu-song-file');
          const newFile = fileEl && fileEl.files && fileEl.files[0] ? fileEl.files[0] : null;
          if (newFile) {
            try {
              await saveSongBlob(r.id, newFile);
              r.hasSongFile = true;
              r.songFileName = newFile.name;
              r.ready = 'होय';
            } catch (err) {
              showToast('गाण्याची फाईल सेव्ह करताना अडचण आली', true);
            }
          }
        } else {
          r.songName = '';
        }

        saveState();
        renderAll();
        closeEditModal();
        showToast('सांस्कृतिक नोंद अपडेट झाली');
      });
    }

    function openEditSweetDonorModal(id) {
      const r = state.registrations.sweetDonors.find(x => x.id === id);
      if (!r) return;

      const bodyHtml = `
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold text-gray-700 mb-1">देणगीदाराचे नाव (बॅनरसाठी) *</label>
            <input id="esd-name" type="text" value="${esc(r.name)}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">रक्कम / मिठाई तपशील</label>
            <input id="esd-item" type="text" value="${esc(r.item || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">बॅनर नाव तपासले का?</label>
            <select id="esd-checked" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="होय" ${r.checked === 'होय' ? 'selected' : ''}>होय</option>
              <option value="नाही" ${r.checked !== 'होय' ? 'selected' : ''}>नाही</option>
            </select>
          </div>
        </div>
      `;

      showEditModal('स्वीट देणगीदार एडिट करा', bodyHtml, () => {
        const name = requireInput('esd-name', 'देणगीदाराचे नाव');
        if (!name) return;

        r.name = name;
        r.item = document.getElementById('esd-item').value.trim();
        r.checked = document.getElementById('esd-checked').value;

        saveState();
        renderAll();
        closeEditModal();
        showToast('देणगीदाराची नोंद अपडेट झाली');
      });
    }

    function openEditSeniorCitizenModal(id) {
      if (!canManageCommitteeSection('seniors')) {
        showToast('फक्त वरिष्ठ नागरिक समिती जबाबदार कार्यकर्ता (किंवा अध्यक्ष) एडिट करू शकतात.', true);
        return;
      }
      const r = (state.registrations.seniorCitizens || []).find(x => x.id === id);
      if (!r) return;

      const bodyHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="sm:col-span-2">
            <label class="block font-semibold text-gray-700 mb-1">वरिष्ठ नागरिकाचे पूर्ण नाव *</label>
            <input id="esc-name" type="text" value="${esc(r.name)}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">वय (Age)</label>
            <input id="esc-age" type="number" min="50" max="120" value="${esc(r.age || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">मूळ गाव / तालुका</label>
            <input id="esc-gav" type="text" value="${esc(r.gav || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">मोबाईल क्रमांक</label>
            <input id="esc-mobile" type="tel" inputmode="numeric" maxlength="10" value="${esc(r.mobile || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">सत्कार स्थिती</label>
            <select id="esc-honoured" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="नाही" ${r.honoured !== 'होय' ? 'selected' : ''}>बाकी</option>
              <option value="होय" ${r.honoured === 'होय' ? 'selected' : ''}>पूर्ण (सत्कार झाला)</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-gray-700 mb-1">विशेष परिचय / सन्मान तपशील</label>
            <input id="esc-notes" type="text" value="${esc(r.notes || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
        </div>
      `;

      showEditModal('वरिष्ठ नागरिक नोंद एडिट करा', bodyHtml, () => {
        const name = requireInput('esc-name', 'वरिष्ठ नागरिकाचे नाव');
        if (!name) return;

        r.name = name;
        r.age = document.getElementById('esc-age').value.trim();
        r.gav = document.getElementById('esc-gav').value.trim();
        r.mobile = document.getElementById('esc-mobile').value.trim();
        r.honoured = document.getElementById('esc-honoured').value;
        r.notes = document.getElementById('esc-notes').value.trim();
        r.updatedAt = Date.now();

        saveState();
        renderAll();
        closeEditModal();
        showToast('वरिष्ठ नागरिक नोंद अपडेट झाली');
      });
    }

    function openEditEscalationModal(id) {
      const e = state.escalations.find(x => x.id === id);
      if (!e) return;

      const bodyHtml = `
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold text-gray-700 mb-1">अडचणीचा तपशील *</label>
            <input id="eesc-issue" type="text" value="${esc(e.issue)}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-gray-700 mb-1">कळवणारे सदस्य</label>
              <input id="eesc-by" type="text" value="${esc(e.reportedBy || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">सेक्रेटरी श्री यांना कळवले?</label>
              <select id="eesc-sec" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
                <option value="होय" ${e.reportedToSec === 'होय' ? 'selected' : ''}>होय</option>
                <option value="नाही" ${e.reportedToSec !== 'होय' ? 'selected' : ''}>नाही</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">पर्यायी व्यवस्था / उपाय</label>
            <input id="eesc-sol" type="text" value="${esc(e.solution || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">स्थिती</label>
            <select id="eesc-status" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="प्रलंबित" ${e.status !== 'सोडवले' ? 'selected' : ''}>प्रलंबित</option>
              <option value="सोडवले" ${e.status === 'सोडवले' ? 'selected' : ''}>सोडवले</option>
            </select>
          </div>
        </div>
      `;

      showEditModal('अडचण नोंद एडिट करा', bodyHtml, () => {
        const issue = requireInput('eesc-issue', 'अडचणीचा तपशील');
        if (!issue) return;

        e.issue = issue;
        e.reportedBy = document.getElementById('eesc-by').value.trim();
        e.reportedToSec = document.getElementById('eesc-sec').value;
        e.solution = document.getElementById('eesc-sol').value.trim();
        e.status = document.getElementById('eesc-status').value;

        saveState();
        renderAll();
        closeEditModal();
        showToast('अडचणीची नोंद अपडेट झाली');
      });
    }

