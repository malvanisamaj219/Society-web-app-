// Module: js/07-donations-regfees.js | Donation Pavati, New Member Registration Fees & Receipts (Lines 9269-10918)
    // ==================== DONATION PAVATI (SCHOOL STUDENTS, PARTICIPANTS GIFTS, HALDI KUNKU LANI) ====================
    const DONATION_PURPOSES = [
      'शालेय विद्यार्थी मदत (School Students)',
      'सहभागी भेटवस्तू / बक्षिसे (Participants Gifts)',
      'हळदीकुंकू व लाणी (Haldi Kunku & Lani)',
      'स्नेहभोजन / मिठाई (Food / Sweets)',
      'सर्वसाधारण देणगी (General Donation)'
    ];

    function renderSubTabDonations() {
      const rows = getVisibleDonations();
      const donationsPaid = rows.filter(d => d.status === 'Paid').reduce((s, d) => s + (Number(d.amount) || 0), 0);
      const donationsPending = rows.filter(d => d.status !== 'Paid').reduce((s, d) => s + (Number(d.amount) || 0), 0);
      const m = { donationsPaid, donationsPending };
      const donRoleNote = isKaryakartaRole()
        ? `<div class="p-2.5 rounded border border-amber-200 bg-amber-50/70 text-xs text-amber-900 flex items-center justify-between gap-2">
             <span><strong>कार्यकर्ता मोड (${esc(userSession.name || 'नाव सेट नाही')}):</strong> येथे फक्त तुम्ही गोळा केलेल्या देणग्या दिसत आहेत.</span>
             <button type="button" onclick="openRoleModal()" class="text-navy font-semibold hover:underline">रोल बदला</button>
           </div>`
        : '';

      const byPurpose = (keyword) => rows
        .filter(d => d.status === 'Paid' && String(d.purpose || '').includes(keyword))
        .reduce((s, d) => s + (Number(d.amount) || 0), 0);

      const schoolTotal = byPurpose('School Students');
      const giftsTotal = byPurpose('Participants Gifts');
      const laniTotal = byPurpose('Haldi Kunku');

      return `
        <div class="space-y-4">
          ${donRoleNote}
          <!-- Donation Summary Strip -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            <div class="p-3.5 rounded border border-emerald-200 bg-emerald-50">
              <div class="text-xs text-emerald-800">एकूण जमा देणगी (Collected)</div>
              <div class="text-xl font-bold text-emerald-900 mt-0.5">${formatINR(m.donationsPaid)}</div>
              ${m.donationsPending > 0 ? `<div class="text-[11px] text-amber-800 mt-0.5">बाकी: ${formatINR(m.donationsPending)}</div>` : ''}
            </div>
            <div class="p-3.5 rounded border border-navy/20 bg-navy-subtle">
              <div class="text-xs text-navy">शालेय विद्यार्थी मदत</div>
              <div class="text-lg font-bold text-navy mt-0.5">${formatINR(schoolTotal)}</div>
            </div>
            <div class="p-3.5 rounded border border-gray-200 bg-white">
              <div class="text-xs text-gray-600">सहभागी भेटवस्तू (Gifts)</div>
              <div class="text-lg font-bold text-navy mt-0.5">${formatINR(giftsTotal)}</div>
            </div>
            <div class="p-3.5 rounded border border-amber-200 bg-amber-50">
              <div class="text-xs text-amber-900">हळदीकुंकू व लाणी</div>
              <div class="text-lg font-bold text-amber-900 mt-0.5">${formatINR(laniTotal)}</div>
            </div>
          </div>

          <!-- Add Donation Panel -->
          <div class="p-4 rounded border border-gray-200 bg-gray-50 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs font-bold text-navy">नवीन देणगी नोंद व अधिकृत देणगी पावती (Donation Receipt)</span>
              <span class="text-[11px] text-gray-600">जमा देणगी आपोआप <strong>५. अंदाजपत्रक व हिशेब</strong> मध्ये जोडली जाते.</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div>
                <label class="block text-[11px] font-medium text-gray-600 mb-1">देणगीदाराचे नाव (Donor Name) *</label>
                <input id="don-name" type="text" placeholder="देणगीदाराचे पूर्ण नाव" onkeydown="if(event.key==='Enter') addDonation()" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-gray-600 mb-1">मोबाईल क्रमांक</label>
                <input id="don-mobile" type="tel" inputmode="numeric" maxlength="10" placeholder="मोबाईल नं." onkeydown="if(event.key==='Enter') addDonation()" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-gray-600 mb-1">देणगीचा हेतू (Purpose) *</label>
                <select id="don-purpose" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded">
                  ${DONATION_PURPOSES.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-medium text-gray-600 mb-1">देणगी रक्कम (₹) *</label>
                <input id="don-amount" type="number" min="0" placeholder="उदा. 1100 / 2100" oninput="refreshUpiPaymentBox('donation')" onkeydown="if(event.key==='Enter') addDonation()" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              </div>

              <div>
                <label class="block text-[11px] font-medium text-gray-600 mb-1">पावती क्र. (रिकामे सोडल्यास Auto)</label>
                <input id="don-receipt" type="text" placeholder="उदा. DON-2027-001" onkeydown="if(event.key==='Enter') addDonation()" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-gray-600 mb-1">माध्यम (Mode)</label>
                <select id="don-mode" onchange="refreshUpiPaymentBox('donation')" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded">
                  <option value="UPI">UPI</option>
                  <option value="Cash">रोख (Cash)</option>
                  <option value="Bank Transfer">बँक ट्रान्सफर</option>
                  <option value="Cheque">चेक (Cheque)</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-medium text-gray-600 mb-1">स्थिती (Status)</label>
                <select id="don-status" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded">
                  <option value="Paid">जमा झाले (Paid)</option>
                  <option value="Pending">बाकी (Pending)</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-medium text-gray-600 mb-1">स्वीकारणाऱ्याचे नाव (Receiver) *</label>
                <input id="don-receiver" type="text" value="${isKaryakartaRole() ? esc(userSession.name) : ''}" ${isKaryakartaRole() && userSession.name ? 'readonly' : ''} placeholder="पावती देणाऱ्याचे नाव *" onkeydown="if(event.key==='Enter') addDonation()" class="w-full px-2.5 py-2 text-xs ${isKaryakartaRole() && userSession.name ? 'bg-gray-100 text-gray-700' : 'bg-white'} border border-gray-300 rounded" />
              </div>

              <div>
                <label class="block text-[11px] font-medium text-gray-600 mb-1">देणगीदाराचा PAN क्र. (80G साठी पर्यायी)</label>
                <input id="don-pan" type="text" placeholder="उदा. ABCDE1234F" onkeydown="if(event.key==='Enter') addDonation()" class="w-full px-2.5 py-2 text-xs font-mono uppercase bg-white border border-gray-300 rounded" />
              </div>
              <div class="sm:col-span-2 lg:col-span-2">
                <label class="block text-[11px] font-medium text-gray-600 mb-1">देणगीदाराचा पत्ता (80G / Form 10BE साठी पर्यायी)</label>
                <input id="don-address" type="text" placeholder="उदा. पालडी, अहमदाबाद" onkeydown="if(event.key==='Enter') addDonation()" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              </div>
              <div class="sm:col-span-2 lg:col-span-3">
                <label class="block text-[11px] font-medium text-gray-600 mb-1">विशेष तपशील / शेरा (Optional)</label>
                <input id="don-notes" type="text" placeholder="उदा. १०वी विद्यार्थ्यांसाठी बक्षिसे / हळदीकुंकू लाणी प्रायोजकत्व..." onkeydown="if(event.key==='Enter') addDonation()" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              </div>
              <div class="flex items-end">
                <button id="btn-add-donation" type="button" onclick="addDonation()" class="w-full px-4 py-2 text-xs font-semibold text-white bg-navy rounded hover:bg-navy-light">
                  + देणगी जोडा व पावती काढा
                </button>
              </div>
            </div>

            <!-- UPI QR & Mandatory Receipt Upload Panel -->
            <div id="don-upi-qr-panel" class="p-4 rounded-xl border-2 border-navy/30 bg-navy-subtle/40 flex flex-col sm:flex-row items-center gap-4">
              <div class="bg-white p-2.5 rounded-xl border border-stone-300 shadow-xs text-center shrink-0">
                <img id="don-upi-qr-img" src="${buildUpiPaymentQrDataURL(0, 'Sammelan 2027 Donation')}" alt="UPI QR Code" class="w-36 h-36 mx-auto object-contain" />
                <div class="text-[11px] font-mono font-bold text-navy mt-1">9033262351@yescred</div>
              </div>
              <div class="flex-1 space-y-2 text-xs w-full">
                <div class="font-bold text-navy text-sm">📱 UPI देणगी पेमेंट स्कॅन करा (रक्कम: <span id="don-upi-qr-amt">₹0</span>)</div>
                <p class="text-gray-600">वरील QR कोड स्कॅन करून देणगी रक्कम जमा करा व पेमेंटची पावती अपलोड करा.</p>
                <div>
                  <label class="block text-xs font-bold text-gray-800 mb-1">UPI पेमेंट पावती अपलोड करा (Receipt Screenshot/Photo) *</label>
                  <input id="don-upi-receipt-file" type="file" accept="image/*" onchange="handlePaymentReceiptFileChange('donation', this)"
                    class="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg" />
                  <div id="don-upi-receipt-preview">
                    ${donationReceiptUploadData
                      ? `<div class="mt-2 flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                           <img src="${donationReceiptUploadData}" alt="Uploaded Receipt" class="w-12 h-12 object-cover rounded border border-emerald-300" />
                           <span>✔ पेमेंट पावती जोडली गेली आहे</span>
                         </div>`
                      : `<div class="mt-1 text-[11px] text-red-600 font-semibold">* UPI पेमेंट केल्यानंतर पावतीचा स्क्रीनशॉट/फोटो अपलोड करणे अनिवार्य आहे.</div>`
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Donations Filter Strip & Table -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span class="font-bold text-gray-700">फिल्टर:</span>
              <button type="button" onclick="window.donationStatusFilter='ALL'; renderAll();" class="px-2.5 py-1 rounded-full font-semibold border ${(window.donationStatusFilter || 'ALL') === 'ALL' ? 'bg-navy text-white border-navy' : 'bg-white text-gray-700 border-stone-300'}">सर्व (${rows.length})</button>
              <button type="button" onclick="window.donationStatusFilter='Paid'; renderAll();" class="px-2.5 py-1 rounded-full font-semibold border ${window.donationStatusFilter === 'Paid' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-emerald-800 border-emerald-200'}">✔ जमा (${rows.filter(d => d.status === 'Paid').length})</button>
              <button type="button" onclick="window.donationStatusFilter='Pending'; regListExpanded.donations=true; renderAll();" class="px-2.5 py-1 rounded-full font-semibold border ${window.donationStatusFilter === 'Pending' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-amber-800 border-amber-300'}">⏳ बाकी (${rows.filter(d => d.status !== 'Paid').length})</button>
            </div>
          </div>
          ${renderShowListButton('donations', rows.length, 'देणगी यादी पहा (Show List)')}
          ${regListExpanded.donations ? `
          <div class="table-scroll-hint text-[11px] text-gray-400 text-right mb-1">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
          <div class="overflow-x-auto border border-gray-200 rounded">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead class="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">पावती क्र.</th>
                  <th class="py-2.5 px-3">देणगीदाराचे नाव</th>
                  <th class="py-2.5 px-3">देणगीचा हेतू (Purpose)</th>
                  <th class="py-2.5 px-3">रक्कम</th>
                  <th class="py-2.5 px-3">स्वीकारणारे</th>
                  <th class="py-2.5 px-3">स्थिती</th>
                  <th class="py-2.5 px-3 text-right">पावती / कृती</th>
                </tr>
              </thead>
              <tbody>
                ${(() => {
                  const dSt = window.donationStatusFilter || 'ALL';
                  const filteredDonations = dSt === 'ALL' ? rows : rows.filter(d => d.status === dSt);
                  return filteredDonations.length === 0
                  ? `<tr><td colspan="8" class="py-6 text-center text-xs text-gray-500">या फिल्टरमध्ये कोणतीही देणगी नोंद सापडली नाही.</td></tr>`
                  : filteredDonations.map((d, i) => `
                    <tr class="border-b border-gray-100">
                      <td class="py-2.5 px-3 text-gray-500">${i + 1}</td>
                      <td class="py-2.5 px-3 font-mono text-xs font-semibold text-navy">${esc(d.receiptNo || '-')}</td>
                      <td class="py-2.5 px-3">
                        <div class="font-medium">${esc(d.name)}</div>
                        ${d.mobile ? `<div class="text-[11px] text-gray-500">${esc(d.mobile)}</div>` : ''}
                      </td>
                      <td class="py-2.5 px-3 text-xs">
                        <div class="font-medium text-gray-800">${esc(d.purpose)}</div>
                        ${d.notes ? `<div class="text-[11px] text-gray-500">${esc(d.notes)}</div>` : ''}
                      </td>
                      <td class="py-2.5 px-3 font-bold text-navy">${formatINR(d.amount)}</td>
                      <td class="py-2.5 px-3 text-xs text-gray-700">${esc(d.receiverName || '-')}</td>
                      <td class="py-2.5 px-3">
                        <button type="button" onclick="toggleRegField('donations', '${d.id}', 'status', 'Paid', 'Pending')"
                          class="px-2 py-0.5 text-xs font-semibold rounded border ${getStatusBadgeClass(d.status)}">
                          ${d.status === 'Paid' ? 'जमा' : 'बाकी'}
                        </button>
                      </td>
                      <td class="py-2.5 px-3 text-right whitespace-nowrap space-x-1">
                        <button type="button" onclick="openDonationReceiptModal('${d.id}')" class="px-2 py-1 text-xs font-semibold text-navy bg-navy-subtle border border-navy/20 rounded hover:bg-navy hover:text-white transition">
                          पावती
                        </button>
                        <button type="button" onclick="open80GCertificateModal('${d.id}')" title="80G प्रमाणपत्र पहा व प्रिंट करा" class="px-2 py-1 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded hover:bg-amber-100 transition">
                          80G
                        </button>
                        <button type="button" onclick="sendDonationWhatsApp('${d.id}')" class="px-2 py-1 text-xs font-semibold text-white bg-emerald-600 rounded hover:bg-emerald-700 transition">
                          WhatsApp
                        </button>
                        ${isAdminRole() ? `
                        <button type="button" onclick="openEditDonationModal('${d.id}')" title="नोंद एडिट करा (Edit)" class="px-2 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50">✏️ एडिट</button>
                        <button type="button" onclick="deleteRegItem('donations', '${d.id}')" class="text-red-600 hover:underline text-xs ml-1" title="नोंद काढा (Delete)">🗑️ काढा</button>` : ''}
                      </td>
                    </tr>
                  `).join('');
                })()}
              </tbody>
            </table>
          </div>
          ` : ''}
        </div>
      `;
    }

    let addingDonationInProgress = false;
    async function addDonation() {
      if (addingDonationInProgress) return;
      const name = requireInput('don-name', 'देणगीदाराचे नाव');
      if (!name) return;
      const amtVal = requireInput('don-amount', 'देणगी रक्कम');
      if (!amtVal) return;
      const receiverName = requireInput('don-receiver', 'स्वीकारणाऱ्याचे नाव (Receiver)');
      if (!receiverName) return;

      if (!Array.isArray(state.registrations.donations)) {
        state.registrations.donations = [];
      }

      const mobile = document.getElementById('don-mobile').value.trim();
      const manualReceipt = document.getElementById('don-receipt').value.trim();
      const purpose = document.getElementById('don-purpose').value;
      const amount = Math.max(0, Number(amtVal) || 0);
      const mode = document.getElementById('don-mode').value;
      const status = document.getElementById('don-status').value;
      const notes = document.getElementById('don-notes').value.trim();
      const donorPan = (document.getElementById('don-pan')?.value || '').trim().toUpperCase();
      const donorAddress = (document.getElementById('don-address')?.value || '').trim();

      if (mode === 'UPI' && !donationReceiptUploadData) {
        showToast('UPI पेमेंटची पावती (Screenshot/Photo) अपलोड करणे अनिवार्य आहे!', true);
        document.getElementById('don-upi-receipt-file')?.focus();
        return;
      }

      addingDonationInProgress = true;
      const btn = document.getElementById('btn-add-donation');
      if (btn) { btn.disabled = true; btn.textContent = 'युनिक पावती तपासत आहे...'; }

      try {
        await fetchLatestFromDriveBeforeCreate();

        const normDonMob = normMobile10(mobile);
        const dupD = (state.registrations.donations || []).find(d =>
          (normDonMob && normDonMob.length === 10 && normMobile10(d.mobile) === normDonMob && Number(d.amount) === amount) ||
          (String(d.name || '').trim().toLowerCase() === name.toLowerCase() && Number(d.amount) === amount)
        );
        if (dupD && !window._confirmDupDonationBypass) {
          window._confirmDupDonationBypass = true;
          openConfirmModal(
            '⚠️ डुप्लिकेट देणगी तपासणी (Duplicate Alert)',
            `"${dupD.name}" यांची ${formatINR(dupD.amount)} देणगी (पावती: ${dupD.receiptNo || '-'}) आधीच नोंदवलेली आहे. तरीही नवीन देणगी सेव्ह करायची का?`,
            () => {
              addDonation();
            }
          );
          return;
        }
        window._confirmDupDonationBypass = false;

        let receiptNo = manualReceipt;
        if (receiptNo) {
          if (isReceiptNoTaken(receiptNo, null)) {
            showToast(`देणगी पावती क्र. '${receiptNo}' आधीच वापरला गेला आहे! कृपया रिकामा सोडा.`, true);
            const rInp = document.getElementById('don-receipt');
            if (rInp) rInp.focus();
            return;
          }
        } else {
          receiptNo = getNextDonationReceiptNo();
        }

        const nowTs = Date.now();
        const newDon = {
          id: uid('DON'),
          name,
          mobile,
          receiptNo,
          purpose,
          amount,
          mode,
          paymentReceiptImg: mode === 'UPI' ? donationReceiptUploadData : '',
          status,
          receiverName,
          notes,
          donorPan,
          donorAddress,
          date: new Date().toLocaleDateString('mr-IN'),
          isoDate: new Date().toISOString().slice(0, 10),
          createdAt: nowTs,
          updatedAt: nowTs
        };

        state.registrations.donations.push(newDon);
        donationReceiptUploadData = '';
        recordUsedNumbersFromState();
        appendAuditLog('CREATE', 'Donation', `देणगी पावती ${receiptNo}: ${name} — ${formatINR(amount)} (${mode})`);
        saveState();
        renderAll();
        showToast(`✔ युनिक देणगी पावती (${receiptNo}) तयार झाली`);
        openDonationReceiptModal(newDon.id);
      } finally {
        addingDonationInProgress = false;
        const b = document.getElementById('btn-add-donation');
        if (b) { b.disabled = false; b.textContent = '+ देणगी जोडा व पावती काढा'; }
      }
    }

    function buildDonationReceiptHTML(record) {
      const recDate = record.date || new Date().toLocaleDateString('mr-IN');
      const statusText = record.status === 'Paid' ? 'जमा झाले (Paid)' : 'बाकी (Pending)';

      return `
        <div class="border-2 border-navy rounded-md p-5 bg-white text-gray-900 relative overflow-hidden">
          <div class="h-1.5 royal-bar -mx-5 -mt-5 mb-4"></div>
          <div class="flex items-center gap-3 border-b-2 border-gold/60 pb-3 mb-4">
            <img src="${OFFICIAL_LOGO_URL}" alt="अधिकृत लोगो" class="w-14 h-14 object-contain shrink-0" />
            <div class="flex-1 text-center sm:text-left">
              <div class="text-[10px] font-bold tracking-wider uppercase text-bhagwa-dark">॥ जय शिवाजी ॥ • अधिकृत देणगी पावती / OFFICIAL DONATION RECEIPT</div>
              <h2 class="text-base sm:text-lg font-bold text-navy mt-0.5">${esc((state.trustDetails && state.trustDetails.trustNameEnglish) || 'Sindhudurg Mitra Mandal Trust')}</h2>
              <div class="text-[11px] font-bold text-gray-800 mt-0.5">Trust Reg. No.: ${esc((state.trustDetails && state.trustDetails.regNo) || 'GUJ/23664/AHMEDABAD')} | Society Reg. No.: ${esc((state.trustDetails && state.trustDetails.societyRegNo) || 'F/23245/Ahmedabad')} (Dt. ${esc((state.trustDetails && state.trustDetails.societyRegDate) || '30/10/2026')})${state.trustDetails && state.trustDetails.panNo ? ' | PAN: ' + esc(state.trustDetails.panNo) : ''}</div>
              <div class="text-[11px] font-medium text-gray-700 mt-0.5">${esc(getActiveSammelan().title)} • ${esc(getActiveSammelan().eventDate)} • ${esc(getActiveSammelan().venue)}</div>
            </div>
          </div>

          <div class="flex justify-between items-center text-xs mb-4 bg-navy-subtle px-3 py-2 rounded border border-navy/15">
            <div><span class="text-gray-600">देणगी पावती क्र.:</span> <strong class="font-mono text-navy">${esc(record.receiptNo || '-')}</strong></div>
            <div><span class="text-gray-600">दिनांक:</span> <strong>${esc(recDate)}</strong></div>
          </div>

          <div class="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs mb-4">
            <div>
              <span class="text-gray-500 block">देणगीदाराचे नाव (Donor):</span>
              <span class="font-bold text-sm text-gray-900">${esc(record.name)}</span>
            </div>
            <div>
              <span class="text-gray-500 block">मोबाईल क्रमांक:</span>
              <span class="font-semibold text-gray-800">${esc(record.mobile || '-')}</span>
            </div>
            <div>
              <span class="text-gray-500 block">माध्यम व स्थिती:</span>
              <span class="font-semibold text-gray-800">${esc(record.mode)} — ${statusText}</span>
            </div>
            <div>
              <span class="text-gray-500 block">देणगीदाराचा PAN क्र. (80G):</span>
              <span class="font-mono font-semibold text-gray-800">${esc(record.donorPan || '-')}</span>
            </div>
            ${record.donorAddress ? `<div class="col-span-2"><span class="text-gray-500 block">पत्ता (Address):</span><span class="font-medium text-gray-800">${esc(record.donorAddress)}</span></div>` : ''}
          </div>

          <table class="w-full text-xs border-collapse border border-gray-300 mb-4">
            <thead class="bg-gray-100 text-gray-700">
              <tr>
                <th class="border border-gray-300 py-2 px-3 text-left">देणगीचा हेतू / तपशील (Donation Purpose)</th>
                <th class="border border-gray-300 py-2 px-3 text-right w-32">रक्कम (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="border border-gray-300 py-2.5 px-3">
                  <div class="font-semibold text-gray-900">${esc(record.purpose)}</div>
                  ${record.notes ? `<div class="text-[11px] text-gray-600 mt-0.5">${esc(record.notes)}</div>` : ''}
                </td>
                <td class="border border-gray-300 py-2.5 px-3 text-right font-bold text-navy">${formatINR(record.amount)}</td>
              </tr>
              <tr class="bg-navy-subtle font-bold text-navy text-sm">
                <td class="border border-gray-300 py-2.5 px-3">एकूण देणगी रक्कम (Total Donation)</td>
                <td class="border border-gray-300 py-2.5 px-3 text-right">${formatINR(record.amount)}</td>
              </tr>
            </tbody>
          </table>

          <div class="flex items-end justify-between pt-3 border-t border-dashed border-gray-300 text-xs">
            <div class="text-[11px] text-gray-600 max-w-[58%]">
              आपल्या अमूल्य देणगीबद्दल व सामाजिक सहकार्याबद्दल सिंधुदुर्ग मित्र मंडळ आपले मनःपूर्वक आभारी आहे!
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

    function openDonationReceiptModal(donationId) {
      const record = (state.registrations.donations || []).find(x => x.id === donationId);
      if (!record) return;

      document.getElementById('receipt-modal-body').innerHTML = buildDonationReceiptHTML(record);
      const _dPrt = document.getElementById('receipt-print-btn');
      if (_dPrt) { _dPrt.classList.toggle('hidden', isMemberRole()); _dPrt.onclick = isMemberRole() ? null : () => printDonationReceipt(donationId); }
      document.getElementById('receipt-img-btn').onclick = () => downloadDonationReceiptImage(donationId);

      const recWaBtn = document.getElementById('receipt-whatsapp-btn');
      const recInvBtn = document.getElementById('receipt-invite-whatsapp-btn');
      recWaBtn.textContent = 'देणगी पावती व आभार पाठवा (WhatsApp)';
      recWaBtn.onclick = () => sendDonationWhatsApp(donationId);
      recInvBtn.classList.add('hidden');
      document.getElementById('receipt-open-haldi-btn').classList.add('hidden');

      const modal = document.getElementById('receipt-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function printDonationReceipt(donationId) {
      const record = (state.registrations.donations || []).find(x => x.id === donationId);
      if (!record) return;

      printMode = 'receipt';
      const printEl = document.getElementById('print-report-container');
      printEl.innerHTML = `<div class="max-w-lg mx-auto mt-4">${buildDonationReceiptHTML(record)}</div>`;
      window.print();
    }

    async function downloadDonationReceiptImage(donationId) {
      const record = (state.registrations.donations || []).find(x => x.id === donationId);
      if (!record) return;
      try {
        showToast('देणगी पावती इमेज तयार होत आहे...');
        const blob = await renderHtmlToBlob(buildDonationReceiptHTML(record), 600);
        const safeNo = (record.receiptNo || 'donation').replace(/[^a-zA-Z0-9_-]/g, '_');
        triggerBlobDownload(blob, `Donation_Receipt_${safeNo}.png`);
        showToast('देणगी पावती इमेज (PNG) डाउनलोड झाली');
      } catch (err) {
        console.error(err);
        showToast('इमेज तयार करताना अडचण आली', true);
      }
    }

    async function sendDonationWhatsApp(donationId) {
      const record = (state.registrations.donations || []).find(x => x.id === donationId);
      if (!record) return;

      const recDate = record.date || new Date().toLocaleDateString('mr-IN');
      const message = [
        `नमस्कार ${record.name} जी,`,
        ``,
        `Sindhudurg Mitra Mandal Trust, अहमदाबाद तर्फे आपल्या अमूल्य देणगीबद्दल मनःपूर्वक आभार!`,
        ``,
        `*अधिकृत देणगी पावती तपशील*`,
        `• पावती क्र.: ${record.receiptNo || '-'}`,
        `• दिनांक: ${recDate}`,
        `• देणगीचा हेतू: ${record.purpose}`,
        record.notes ? `• तपशील: ${record.notes}` : null,
        `• *देणगी रक्कम: ${formatINR(record.amount)}* (${record.mode} — ${record.status === 'Paid' ? 'जमा / Paid' : 'बाकी / Pending'})`,
        `• स्वीकारणारे (Receiver): ${record.receiverName || '-'}`,
        ``,
        `आपल्या या सहकार्यामुळे ${getActiveSammelan().title} अधिक यशस्वी होईल.`,
        `धन्यवाद!`,
        `— Sindhudurg Mitra Mandal Trust, अहमदाबाद`
      ].filter(line => line !== null).join('\n');

      const phone = formatWhatsAppPhone(record.mobile);
      const safeNo = (record.receiptNo || 'DON2027').replace(/[^a-zA-Z0-9_-]/g, '_');

      let pngFile = null;
      try {
        showToast('देणगी पावती इमेज तयार होत आहे...');
        const blob = await renderHtmlToBlob(buildDonationReceiptHTML(record), 600);
        pngFile = new File([blob], `Donation_Receipt_${safeNo}.png`, { type: 'image/png' });
      } catch (e) {}

      if (pngFile) triggerBlobDownload(pngFile, pngFile.name);
      openDirectWhatsApp(record.mobile, message);
      showToast('थेट नंबरवर देणगी WhatsApp उघडले! पावती इमेज Downloads मधून Attach करा.');
    }

    // ==================== SUB-TAB: NEW MEMBER REGISTRATION FEES & RECEIPTS ====================
    let regFeeSearchQuery = '';
    let regFeeStatusFilter = 'ALL';

    function getVisibleRegFeeAccounts() {
      const list = (Array.isArray(state.memberAccounts) ? state.memberAccounts : []).filter(m =>
        m && (
          m.memberType === 'new' ||
          Number(m.feeAmount || 0) > 0 ||
          m.status === 'payment_pending' ||
          m.status === 'payment_submitted' ||
          m.feeStatus === 'confirmed' ||
          m.feeStatus === 'pending_confirmation'
        )
      );
      if (isKaryakartaRole()) {
        return list.filter(m => isMemberAccountInMyArea(m) || isFeeConfirmationForMe(m));
      }
      return list;
    }

    function setRegFeeSearch(val) {
      regFeeSearchQuery = String(val || '');
      renderAll();
      const inp = document.getElementById('regfee-search-input');
      if (inp) {
        inp.focus();
        try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
      }
    }

    function setRegFeeStatusFilter(val) {
      regFeeStatusFilter = val || 'ALL';
      renderAll();
    }

    function resendNewMemberFeeRequest(accId) {
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      openMemberWhatsAppMessage(acc.mobile, buildNewMemberFeeRequestWhatsAppMsg(acc));
      showToast(`💬 '${acc.name}' यांना नोंदणी फी रिमाइंडर पाठवण्यासाठी WhatsApp उघडले आहे.`);
    }

    function renderSubTabRegFees() {
      const allFees = getVisibleRegFeeAccounts();
      const confirmedList = allFees.filter(m => m.feeStatus === 'confirmed' || (m.status === 'approved' && m.memberType === 'new'));
      const pendingConfirmList = allFees.filter(m => m.feeStatus === 'pending_confirmation' || m.status === 'payment_submitted');
      const unpaidList = allFees.filter(m => m.status === 'payment_pending' || (m.memberType === 'new' && (!m.feeStatus || m.feeStatus === 'unpaid')));

      const totalConfirmedAmt = confirmedList.reduce((s, m) => s + Number(m.feeAmount || 0), 0);
      const totalPendingAmt = pendingConfirmList.reduce((s, m) => s + Number(m.feeAmount || 0), 0);
      const cashConfirmedAmt = confirmedList.filter(m => String(m.feeMode || '').toLowerCase() === 'cash').reduce((s, m) => s + Number(m.feeAmount || 0), 0);
      const upiConfirmedAmt = confirmedList.filter(m => String(m.feeMode || '').toLowerCase() !== 'cash').reduce((s, m) => s + Number(m.feeAmount || 0), 0);

      const q = regFeeSearchQuery.trim().toLowerCase();
      const filtered = allFees.filter(m => {
        const isConf = m.feeStatus === 'confirmed' || (m.status === 'approved' && m.memberType === 'new');
        const isPend = m.feeStatus === 'pending_confirmation' || m.status === 'payment_submitted';
        const isUnpaid = m.status === 'payment_pending' || (m.memberType === 'new' && (!m.feeStatus || m.feeStatus === 'unpaid'));

        if (regFeeStatusFilter === 'confirmed' && !isConf) return false;
        if (regFeeStatusFilter === 'pending_confirmation' && !isPend) return false;
        if (regFeeStatusFilter === 'unpaid' && !isUnpaid) return false;

        if (!q) return true;
        const hay = [
          m.name, m.mobile, m.area, m.membershipId, m.feeReceiptNo,
          m.feeReceiverName, m.feeMode, m.feeRef
        ].join(' ').toLowerCase();
        return hay.includes(q);
      }).sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0));

      return `
        <div class="space-y-4">
          <!-- KPI Summary Cards -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div class="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70">
              <div class="text-[11px] font-semibold text-emerald-800">✔ नोंदणी फी जमा (Confirmed)</div>
              <div class="text-lg sm:text-xl font-bold text-emerald-900 mt-0.5">${formatINR(totalConfirmedAmt)}</div>
              <div class="text-[11px] text-emerald-700 mt-0.5">${confirmedList.length} नवीन सदस्य मंजूर</div>
            </div>
            <div class="p-3.5 rounded-xl border border-amber-200 bg-amber-50/70">
              <div class="text-[11px] font-semibold text-amber-800">⏳ पडताळणी प्रलंबित (Pending)</div>
              <div class="text-lg sm:text-xl font-bold text-amber-900 mt-0.5">${formatINR(totalPendingAmt)}</div>
              <div class="text-[11px] text-amber-700 mt-0.5">${pendingConfirmList.length} पेमेंट Confirm बाकी</div>
            </div>
            <div class="p-3.5 rounded-xl border border-rose-200 bg-rose-50/70">
              <div class="text-[11px] font-semibold text-rose-800">💳 फी भरणे बाकी (Unpaid)</div>
              <div class="text-lg sm:text-xl font-bold text-rose-900 mt-0.5">${unpaidList.length} सदस्य</div>
              <div class="text-[11px] text-rose-700 mt-0.5">नवीन सदस्य फी प्रलंबित</div>
            </div>
            <div class="p-3.5 rounded-xl border border-navy/20 bg-navy-subtle/60">
              <div class="text-[11px] font-semibold text-navy">💵 रोख / 📱 ऑनलाइन जमा</div>
              <div class="text-xs font-bold text-gray-800 mt-1">Cash: ${formatINR(cashConfirmedAmt)}</div>
              <div class="text-xs font-bold text-navy mt-0.5">UPI / Bank: ${formatINR(upiConfirmedAmt)}</div>
            </div>
          </div>

          <!-- Search & Status Filter -->
          <div class="p-3.5 rounded-xl border border-gray-200 bg-gray-50 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
            <div class="flex-1">
              <input id="regfee-search-input" type="text" value="${esc(regFeeSearchQuery)}" oninput="setRegFeeSearch(this.value)"
                placeholder="🔍 सदस्याचे नाव, मोबाईल, Membership ID, एरिया, पावती क्र. किंवा Receiver शोधा..."
                class="w-full px-3 py-2 text-xs bg-white border border-gray-300 rounded-lg" />
            </div>
            <div class="flex items-center gap-2">
              <select onchange="setRegFeeStatusFilter(this.value)" class="px-3 py-2 text-xs bg-white border border-gray-300 rounded-lg font-semibold">
                <option value="ALL" ${regFeeStatusFilter === 'ALL' ? 'selected' : ''}>सर्व नोंदी (${allFees.length})</option>
                <option value="confirmed" ${regFeeStatusFilter === 'confirmed' ? 'selected' : ''}>✔ जमा झालेले (${confirmedList.length})</option>
                <option value="pending_confirmation" ${regFeeStatusFilter === 'pending_confirmation' ? 'selected' : ''}>⏳ पडताळणी प्रलंबित (${pendingConfirmList.length})</option>
                <option value="unpaid" ${regFeeStatusFilter === 'unpaid' ? 'selected' : ''}>💳 फी भरणे बाकी (${unpaidList.length})</option>
              </select>
            </div>
          </div>

          <!-- Registration Fee Details Table -->
          <div class="overflow-x-auto border border-gray-200 rounded-xl bg-white">
            <table class="w-full text-xs text-left border-collapse min-w-[760px]">
              <thead class="bg-gray-50 text-gray-700 border-b border-gray-200">
                <tr>
                  <th class="py-2.5 px-3">पावती क्र. / दिनांक</th>
                  <th class="py-2.5 px-3">सदस्याचे नाव व ID</th>
                  <th class="py-2.5 px-3">एरिया</th>
                  <th class="py-2.5 px-3 text-right">फी रक्कम (₹)</th>
                  <th class="py-2.5 px-3">माध्यम / Ref</th>
                  <th class="py-2.5 px-3">स्वीकारणारे (Receiver)</th>
                  <th class="py-2.5 px-3">स्थिती (Status)</th>
                  <th class="py-2.5 px-3 text-right">पावती व कृती</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${filtered.length === 0 ? `
                  <tr>
                    <td colspan="8" class="py-8 px-4 text-center text-gray-500">
                      सध्या कोणतीही नवीन सदस्य नोंदणी फी नोंद उपलब्ध नाही.
                    </td>
                  </tr>
                ` : filtered.map(m => {
                  const isConf = m.feeStatus === 'confirmed' || (m.status === 'approved' && m.memberType === 'new');
                  const isPend = m.feeStatus === 'pending_confirmation' || m.status === 'payment_submitted';
                  const recDate = m.feeConfirmedAt || m.feeSubmittedAt || m.approvedAt || '-';
                  const statusBadge = isConf
                    ? '<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">✔ जमा (Confirmed)</span>'
                    : isPend
                      ? '<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">⏳ पडताळणी बाकी</span>'
                      : '<span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">💳 फी बाकी</span>';

                  let actionBtns = '';
                  if (isConf) {
                    actionBtns = `
                      <div class="inline-flex flex-wrap justify-end gap-1.5">
                        <button type="button" onclick="openRegFeeReceiptModal('${m.id}')"
                          class="px-2.5 py-1 text-[11px] font-semibold text-white bg-navy rounded hover:bg-navy-light transition">
                          🧾 पावती पहा
                        </button>
                        <button type="button" onclick="sendRegFeeReceiptWhatsApp('${m.id}')"
                          class="px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-600 rounded hover:bg-emerald-700 transition">
                          💬 WhatsApp
                        </button>
                      </div>
                    `;
                  } else if (isPend) {
                    actionBtns = canVerifyMembers() && isFeeConfirmationForMe(m)
                      ? `
                        <div class="inline-flex flex-wrap justify-end gap-1.5">
                          <button type="button" onclick="confirmMemberFeePayment('${m.id}')"
                            class="px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-600 rounded hover:bg-emerald-700 transition">
                            ✔ मंजूर (Confirm)
                          </button>
                          <button type="button" onclick="rejectMemberFeePayment('${m.id}')"
                            class="px-2 py-1 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded hover:bg-red-100 transition">
                            ✕ नाकारा
                          </button>
                        </div>
                      `
                      : `<span class="text-[11px] text-amber-800 font-medium">${esc(m.feeReceiverName || 'कार्यकर्ता')} यांच्याकडे प्रलंबित</span>`;
                  } else {
                    actionBtns = `
                      <button type="button" onclick="resendNewMemberFeeRequest('${m.id}')"
                        class="px-2.5 py-1 text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded hover:bg-amber-100 transition">
                        💬 फी रिमाइंडर
                      </button>
                    `;
                  }

                  return `
                    <tr class="hover:bg-gray-50/80">
                      <td class="py-2.5 px-3 whitespace-nowrap">
                        <div class="font-mono font-bold text-navy">${esc(m.feeReceiptNo || (isConf ? 'ऑटो जनरेट' : '-'))}</div>
                        <div class="text-[10px] text-gray-500">${esc(recDate)}</div>
                      </td>
                      <td class="py-2.5 px-3">
                        <div class="font-bold text-gray-900">${esc(m.name || '-')}</div>
                        <div class="text-[11px] text-gray-600">📞 ${esc(m.mobile || '-')}${m.membershipId ? ` • <span class="font-mono font-semibold text-navy">${esc(m.membershipId)}</span>` : ''}</div>
                      </td>
                      <td class="py-2.5 px-3 text-gray-700">${esc(m.area || '-')}</td>
                      <td class="py-2.5 px-3 text-right font-bold text-navy whitespace-nowrap">${Number(m.feeAmount || 0) > 0 ? formatINR(m.feeAmount) : '-'}</td>
                      <td class="py-2.5 px-3">
                        <div class="font-semibold text-gray-800">${esc(m.feeMode || '-')}</div>
                        ${m.feeRef ? `<div class="text-[10px] font-mono text-gray-500">Ref: ${esc(m.feeRef)}</div>` : ''}
                      </td>
                      <td class="py-2.5 px-3">
                        <div class="font-semibold text-gray-800">${esc(m.feeReceiverName || '-')}</div>
                        ${m.feeConfirmedBy ? `<div class="text-[10px] text-emerald-700">Confirm: ${esc(m.feeConfirmedBy)}</div>` : ''}
                      </td>
                      <td class="py-2.5 px-3 whitespace-nowrap">${statusBadge}</td>
                      <td class="py-2.5 px-3 text-right whitespace-nowrap">${actionBtns}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function buildRegFeeReceiptHTML(acc) {
      const receiptNo = ensureRegFeeReceiptNo(acc);
      const recDate = acc.feeConfirmedAt || acc.feeSubmittedAt || new Date().toLocaleDateString('mr-IN');
      const isConf = acc.feeStatus === 'confirmed' || acc.status === 'approved';
      const statusText = isConf ? 'जमा झाले (Paid / Confirmed)' : 'पडताळणी प्रलंबित (Pending)';

      return `
        <div class="border-2 border-navy rounded-md p-5 bg-white text-gray-900 relative overflow-hidden">
          <div class="h-1.5 royal-bar -mx-5 -mt-5 mb-4"></div>
          <div class="flex items-center gap-3 border-b-2 border-gold/60 pb-3 mb-4">
            <img src="${OFFICIAL_LOGO_URL}" alt="अधिकृत लोगो" class="w-14 h-14 object-contain shrink-0" />
            <div class="flex-1 text-center sm:text-left">
              <div class="text-[10px] font-bold tracking-wider uppercase text-bhagwa-dark">॥ जय शिवाजी ॥ • नवीन सदस्य नोंदणी फी पावती / REGISTRATION FEE RECEIPT</div>
              <h2 class="text-base sm:text-lg font-bold text-navy mt-0.5">${esc((state.trustDetails && state.trustDetails.trustNameEnglish) || 'Sindhudurg Mitra Mandal Trust')}</h2>
              <div class="text-[11px] font-bold text-gray-800 mt-0.5">Trust Reg. No.: ${esc((state.trustDetails && state.trustDetails.regNo) || 'GUJ/23664/AHMEDABAD')} | Society Reg. No.: ${esc((state.trustDetails && state.trustDetails.societyRegNo) || 'F/23245/Ahmedabad')} (Dt. ${esc((state.trustDetails && state.trustDetails.societyRegDate) || '30/10/2026')})</div>
              <div class="text-[11px] font-medium text-gray-700 mt-0.5">${esc(getActiveSammelan().title)} • अहमदाबाद</div>
            </div>
          </div>

          <div class="flex justify-between items-center text-xs mb-4 bg-navy-subtle px-3 py-2 rounded border border-navy/15">
            <div><span class="text-gray-600">फी पावती क्र.:</span> <strong class="font-mono text-navy">${esc(receiptNo)}</strong></div>
            <div><span class="text-gray-600">दिनांक:</span> <strong>${esc(recDate)}</strong></div>
          </div>

          <div class="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs mb-4">
            <div>
              <span class="text-gray-500 block">सदस्याचे नाव (Member Name):</span>
              <span class="font-bold text-sm text-gray-900">${esc(acc.name || '-')}</span>
            </div>
            <div>
              <span class="text-gray-500 block">Membership ID:</span>
              <span class="font-mono font-bold text-sm text-navy">${esc(acc.membershipId || '-')}</span>
            </div>
            <div>
              <span class="text-gray-500 block">मोबाईल क्रमांक:</span>
              <span class="font-semibold text-gray-800">${esc(acc.mobile || '-')}</span>
            </div>
            <div>
              <span class="text-gray-500 block">विभाग / एरिया (Area):</span>
              <span class="font-semibold text-gray-800">${esc(acc.area || '-')}</span>
            </div>
            <div>
              <span class="text-gray-500 block">पेमेंट माध्यम व स्थिती:</span>
              <span class="font-semibold text-gray-800">${esc(acc.feeMode || 'Cash')} — ${statusText}</span>
            </div>
            <div>
              <span class="text-gray-500 block">UTR / Reference क्र.:</span>
              <span class="font-mono font-semibold text-gray-800">${esc(acc.feeRef || '-')}</span>
            </div>
          </div>

          <table class="w-full text-xs border-collapse border border-gray-300 mb-4">
            <thead class="bg-gray-100 text-gray-700">
              <tr>
                <th class="border border-gray-300 py-2 px-3 text-left">तपशील (Description)</th>
                <th class="border border-gray-300 py-2 px-3 text-right w-32">रक्कम (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="border border-gray-300 py-2.5 px-3">
                  <div class="font-semibold text-gray-900">नवीन सदस्य नोंदणी फी (New Member Registration Fee)</div>
                  <div class="text-[11px] text-gray-600 mt-0.5">Sindhudurg Mitra Mandal Trust, अहमदाबाद सदस्यत्व नोंदणी</div>
                </td>
                <td class="border border-gray-300 py-2.5 px-3 text-right font-bold text-navy">${formatINR(acc.feeAmount || 0)}</td>
              </tr>
              <tr class="bg-navy-subtle font-bold text-navy text-sm">
                <td class="border border-gray-300 py-2.5 px-3">एकूण जमा फी रक्कम (Total Registration Fee)</td>
                <td class="border border-gray-300 py-2.5 px-3 text-right">${formatINR(acc.feeAmount || 0)}</td>
              </tr>
            </tbody>
          </table>

          <div class="flex items-end justify-between pt-3 border-t border-dashed border-gray-300 text-xs">
            <div class="text-[11px] text-gray-600 max-w-[58%]">
              सिंधुदुर्ग मित्र मंडळ ट्रस्ट, अहमदाबाद परिवारात आपले हार्दिक स्वागत आहे!
            </div>
            <div class="text-right">
              <div class="text-[11px] text-gray-500">स्वीकारणारे (Receiver):</div>
              <div class="text-sm font-bold text-navy mt-0.5">${esc(acc.feeReceiverName || acc.feeConfirmedBy || '-')}</div>
              <div class="text-[10px] text-gray-400 mt-2">अधिकृत डिजिटल पावती</div>
            </div>
          </div>
        </div>
      `;
    }

    function openRegFeeReceiptModal(accId) {
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      ensureRegFeeReceiptNo(acc);

      document.getElementById('receipt-modal-body').innerHTML = buildRegFeeReceiptHTML(acc);
      const _rPrt = document.getElementById('receipt-print-btn');
      if (_rPrt) { _rPrt.classList.toggle('hidden', isMemberRole()); _rPrt.onclick = isMemberRole() ? null : () => printRegFeeReceipt(accId); }
      document.getElementById('receipt-img-btn').onclick = () => downloadRegFeeReceiptImage(accId);

      const recWaBtn = document.getElementById('receipt-whatsapp-btn');
      const recInvBtn = document.getElementById('receipt-invite-whatsapp-btn');
      recWaBtn.textContent = 'नोंदणी फी पावती पाठवा (WhatsApp)';
      recWaBtn.onclick = () => sendRegFeeReceiptWhatsApp(accId);
      recInvBtn.classList.add('hidden');
      document.getElementById('receipt-open-haldi-btn').classList.add('hidden');

      const modal = document.getElementById('receipt-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function printRegFeeReceipt(accId) {
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      printMode = 'receipt';
      const printEl = document.getElementById('print-report-container');
      printEl.innerHTML = `<div class="max-w-lg mx-auto mt-4">${buildRegFeeReceiptHTML(acc)}</div>`;
      window.print();
    }

    async function downloadRegFeeReceiptImage(accId) {
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      try {
        showToast('नोंदणी फी पावती इमेज तयार होत आहे...');
        const blob = await renderHtmlToBlob(buildRegFeeReceiptHTML(acc), 600);
        const safeNo = (ensureRegFeeReceiptNo(acc) || 'regfee').replace(/[^a-zA-Z0-9_-]/g, '_');
        triggerBlobDownload(blob, `Registration_Fee_Receipt_${safeNo}.png`);
        showToast('नोंदणी फी पावती इमेज (PNG) डाउनलोड झाली');
      } catch (err) {
        console.error(err);
        showToast('इमेज तयार करताना अडचण आली', true);
      }
    }

    async function sendRegFeeReceiptWhatsApp(accId) {
      const acc = (state.memberAccounts || []).find(m => m.id === accId);
      if (!acc) return;
      const receiptNo = ensureRegFeeReceiptNo(acc);
      const recDate = acc.feeConfirmedAt || acc.feeSubmittedAt || new Date().toLocaleDateString('mr-IN');
      const message = [
        `🙏 नमस्कार ${acc.name || 'सदस्य'} जी,`,
        ``,
        `Sindhudurg Mitra Mandal Trust, अहमदाबाद मध्ये आपले हार्दिक स्वागत आहे!`,
        ``,
        `*अधिकृत नवीन सदस्य नोंदणी फी पावती*`,
        `• पावती क्र.: ${receiptNo}`,
        `• दिनांक: ${recDate}`,
        `• Membership ID: ${acc.membershipId || '-'}`,
        `• विभाग / एरिया: ${acc.area || '-'}`,
        `• *जमा नोंदणी फी: ${formatINR(acc.feeAmount || 0)}* (${acc.feeMode || 'Cash'})`,
        acc.feeRef ? `• UTR / Ref: ${acc.feeRef}` : null,
        `• स्वीकारणारे (Receiver): ${acc.feeReceiverName || acc.feeConfirmedBy || '-'}`,
        ``,
        `धन्यवाद!`,
        `— Sindhudurg Mitra Mandal Trust, अहमदाबाद`
      ].filter(line => line !== null).join('\n');

      const safeNo = (receiptNo || 'REGFEE').replace(/[^a-zA-Z0-9_-]/g, '_');
      let pngFile = null;
      try {
        showToast('नोंदणी फी पावती इमेज तयार होत आहे...');
        const blob = await renderHtmlToBlob(buildRegFeeReceiptHTML(acc), 600);
        pngFile = new File([blob], `Registration_Fee_Receipt_${safeNo}.png`, { type: 'image/png' });
      } catch (e) {}

      if (pngFile) triggerBlobDownload(pngFile, pngFile.name);
      openDirectWhatsApp(acc.mobile, message);
      showToast('थेट नंबरवर WhatsApp उघडले! पावती इमेज Downloads मधून Attach करा.');
    }

    function openEditDonationModal(id) {
      const r = (state.registrations.donations || []).find(x => x.id === id);
      if (!r) return;

      const bodyHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label class="block font-semibold text-gray-700 mb-1">देणगीदाराचे नाव *</label>
            <input id="edon-name" type="text" value="${esc(r.name)}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">मोबाईल क्रमांक</label>
            <input id="edon-mobile" type="tel" inputmode="numeric" maxlength="10" value="${esc(r.mobile || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-gray-700 mb-1">देणगीचा हेतू (Purpose)</label>
            <select id="edon-purpose" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              ${DONATION_PURPOSES.map(p => `<option value="${esc(p)}" ${r.purpose === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">देणगी रक्कम (₹) *</label>
            <input id="edon-amount" type="number" min="0" value="${r.amount || 0}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">पावती क्र.</label>
            <input id="edon-receipt" type="text" value="${esc(r.receiptNo || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded font-mono" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">माध्यम (Mode)</label>
            <select id="edon-mode" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="UPI" ${r.mode === 'UPI' ? 'selected' : ''}>UPI</option>
              <option value="Cash" ${r.mode === 'Cash' ? 'selected' : ''}>रोख (Cash)</option>
              <option value="Bank Transfer" ${r.mode === 'Bank Transfer' ? 'selected' : ''}>बँक ट्रान्सफर</option>
              <option value="Cheque" ${r.mode === 'Cheque' ? 'selected' : ''}>चेक (Cheque)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">स्थिती (Status)</label>
            <select id="edon-status" class="w-full px-2.5 py-2 border border-gray-300 rounded bg-white">
              <option value="Paid" ${r.status === 'Paid' ? 'selected' : ''}>जमा झाले (Paid)</option>
              <option value="Pending" ${r.status !== 'Paid' ? 'selected' : ''}>बाकी (Pending)</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-gray-700 mb-1">स्वीकारणाऱ्याचे नाव (Receiver) *</label>
            <input id="edon-receiver" type="text" value="${esc(r.receiverName || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">देणगीदाराचा PAN क्र. (80G)</label>
            <input id="edon-pan" type="text" value="${esc(r.donorPan || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded font-mono uppercase" />
          </div>
          <div>
            <label class="block font-semibold text-gray-700 mb-1">देणगीदाराचा पत्ता</label>
            <input id="edon-address" type="text" value="${esc(r.donorAddress || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
          <div class="sm:col-span-2">
            <label class="block font-semibold text-gray-700 mb-1">विशेष तपशील / शेरा</label>
            <input id="edon-notes" type="text" value="${esc(r.notes || '')}" class="w-full px-2.5 py-2 border border-gray-300 rounded" />
          </div>
        </div>
      `;

      showEditModal('देणगी नोंद एडिट करा (Edit Donation)', bodyHtml, () => {
        const name = requireInput('edon-name', 'देणगीदाराचे नाव');
        if (!name) return;
        const receiverName = requireInput('edon-receiver', 'स्वीकारणाऱ्याचे नाव (Receiver)');
        if (!receiverName) return;

        const editedDonReceipt = document.getElementById('edon-receipt').value.trim() || r.receiptNo;
        if (isReceiptNoTaken(editedDonReceipt, r.id)) {
          showToast(`देणगी पावती क्र. '${editedDonReceipt}' दुसऱ्या नोंदीसाठी आधीच वापरला आहे!`, true);
          return;
        }

        r.name = name;
        r.mobile = document.getElementById('edon-mobile').value.trim();
        r.purpose = document.getElementById('edon-purpose').value;
        r.amount = Math.max(0, Number(document.getElementById('edon-amount').value) || 0);
        r.receiptNo = editedDonReceipt;
        r.mode = document.getElementById('edon-mode').value;
        r.status = document.getElementById('edon-status').value;
        r.receiverName = receiverName;
        r.donorPan = (document.getElementById('edon-pan')?.value || '').trim().toUpperCase();
        r.donorAddress = (document.getElementById('edon-address')?.value || '').trim();
        r.notes = document.getElementById('edon-notes').value.trim();
        r.updatedAt = Date.now();
        recordUsedNumbersFromState();
        appendAuditLog('UPDATE', 'Donation', `देणगी पावती ${r.receiptNo} अपडेट: ${r.name} — ${formatINR(r.amount)} (${r.mode}, ${r.status})`);

        saveState();
        renderAll();
        closeEditModal();
        refreshOpenReceiptAndPassModals(r.id);
        showToast('देणगी नोंद व पावती आपोआप अपडेट झाली');
      });
    }

    function renderSubTabStudents() {
      const rows = state.registrations.students;
      const canEditStudents = canManageCommitteeSection('students');
      const studentsHeadTxt = getCommitteeHeadDisplayText('students');
      return `
        <div class="space-y-4">
          <div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span class="font-bold text-amber-900">📌 पात्रता नियम:</span>
            <span>• <strong>१०वी व १२वी:</strong> किमान <strong>७०% (Min. 70%)</strong></span>
            <span>• <strong>पदवी (Graduation):</strong> <strong>First Class</strong> आवश्यक</span>
            <span>• <strong>प्रमाणपत्र साईझ:</strong> <strong>20 KB ते 100 KB</strong></span>
          </div>
          ${!canEditStudents ? `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-800">
            🔒 <strong>विद्यार्थी गुणगौरव यादी अधिकार (View Only):</strong> या यादीत नाव जोडणे, एडिट किंवा डिलीट करण्याचे अधिकार फक्त जबाबदार कार्यकर्त्याकडे (किंवा अध्यक्षांकडे) आहेत — <strong>${esc(studentsHeadTxt)}</strong>
          </div>
          ` : `
          <div class="p-4 rounded border border-gray-200 bg-gray-50 space-y-2.5">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input id="s-name" type="text" placeholder="विद्यार्थ्याचे नाव *" onkeydown="if(event.key==='Enter') addStudent()" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <input id="s-parent" type="text" placeholder="पालकांचे नाव" onkeydown="if(event.key==='Enter') addStudent()" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <select id="s-exam" onchange="updateStudentResultHint('s')" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded">
                <option value="१०वी">१०वी (10th — किमान 70%)</option>
                <option value="१२वी">१२वी (12th — किमान 70%)</option>
                <option value="डिग्री">पदवी / Graduation (First Class)</option>
                <option value="इतर">इतर विशेष यश</option>
              </select>
              <input id="s-result" type="text" placeholder="किमान 70% आवश्यक (उदा. 78.5%)" onkeydown="if(event.key==='Enter') addStudent()" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <input id="s-mobile" type="tel" inputmode="numeric" maxlength="10" placeholder="संपर्क मोबाईल नंबर" onkeydown="if(event.key==='Enter') addStudent()" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <select id="s-marksheet" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded">
                <option value="नाही">गुणपत्रिका मिळाली: नाही</option>
                <option value="होय">गुणपत्रिका मिळाली: होय</option>
              </select>
              <select id="s-gift" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded">
                <option value="नाही">भेटवस्तू तयार: नाही</option>
                <option value="होय">भेटवस्तू तयार: होय</option>
              </select>
              <button type="button" onclick="addStudent()" class="px-4 py-2 text-xs font-semibold text-white bg-navy rounded hover:bg-navy-light">+ विद्यार्थी जोडा</button>
            </div>
            <div class="pt-2 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
              <label class="font-semibold text-navy whitespace-nowrap">📷 गुणपत्रिका / प्रमाणपत्र (20 KB ते 100 KB):</label>
              <input id="s-marksheet-file" type="file" accept="image/*" onchange="handleStudentMarksheetFileChange('staff', this)" class="text-xs bg-white border border-gray-300 rounded px-2 py-1" />
              <div id="s-marksheet-preview"></div>
            </div>
          </div>
          `}

          ${renderShowListButton('students', rows.length, 'विद्यार्थी यादी पहा (Show List)')}
          ${regListExpanded.students ? `
          <div class="table-scroll-hint text-[11px] text-gray-400 text-right mb-1">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
          <div class="overflow-x-auto border border-gray-200 rounded">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead class="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">विद्यार्थ्याचे नाव</th>
                  <th class="py-2.5 px-3">पालकांचे नाव</th>
                  <th class="py-2.5 px-3">परीक्षा</th>
                  <th class="py-2.5 px-3">निकाल</th>
                  <th class="py-2.5 px-3">गुणपत्रिका</th>
                  <th class="py-2.5 px-3">भेटवस्तू</th>
                  <th class="py-2.5 px-3 w-12"></th>
                </tr>
              </thead>
              <tbody>
                ${rows.length === 0 ? `<tr><td colspan="8" class="py-6 text-center text-xs text-gray-500">अद्याप विद्यार्थी नोंदवलेले नाहीत.</td></tr>` : rows.map((r, i) => `
                  <tr class="border-b border-gray-100">
                    <td class="py-2.5 px-3 text-gray-500">${i + 1}</td>
                    <td class="py-2.5 px-3 font-medium">
                      <div>${esc(r.name)} ${r.submittedByRole === 'member' ? `<span class="ml-1 px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200 rounded">सदस्य नोंद</span>` : ''}</div>
                      ${r.mobile ? `<div class="text-[11px] text-gray-500">📱 ${esc(r.mobile)}</div>` : ''}
                    </td>
                    <td class="py-2.5 px-3 text-gray-600">${esc(r.parent || '-')}</td>
                    <td class="py-2.5 px-3">${esc(r.exam)}</td>
                    <td class="py-2.5 px-3 font-semibold">${esc(r.result || '-')}</td>
                    <td class="py-2.5 px-3 space-x-1 whitespace-nowrap">
                      ${canEditStudents
                        ? `<button type="button" onclick="toggleRegField('students', '${r.id}', 'marksheet', 'होय', 'नाही')"
                            class="px-2 py-0.5 text-xs font-semibold rounded border ${r.marksheet === 'होय' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}">
                            ${r.marksheet}
                          </button>`
                        : `<span class="px-2 py-0.5 text-xs font-semibold rounded border ${r.marksheet === 'होय' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}">${r.marksheet}</span>`
                      }
                      ${r.marksheetPhoto ? `<button type="button" onclick="viewStudentMarksheetModal('${r.id}')" class="px-2 py-0.5 text-[11px] font-semibold text-white bg-indigo-600 rounded hover:bg-indigo-700">🖼️ फोटो पहा</button>` : ''}
                    </td>
                    <td class="py-2.5 px-3">
                      ${canEditStudents
                        ? `<button type="button" onclick="toggleRegField('students', '${r.id}', 'gift', 'होय', 'नाही')"
                            class="px-2 py-0.5 text-xs font-semibold rounded border ${r.gift === 'होय' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'}">
                            ${r.gift}
                          </button>`
                        : `<span class="px-2 py-0.5 text-xs font-semibold rounded border ${r.gift === 'होय' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'}">${r.gift}</span>`
                      }
                    </td>
                    <td class="py-2.5 px-3 text-right whitespace-nowrap space-x-2">
                      ${canEditStudents
                        ? `<button type="button" onclick="openEditStudentModal('${r.id}')" title="नोंद एडिट करा (Edit)" class="text-navy font-medium hover:underline text-xs">✏️ एडिट</button>
                           <button type="button" onclick="deleteRegItem('students', '${r.id}')" class="text-red-600 hover:underline text-xs" title="नोंद काढा (Delete)">🗑️ काढा</button>`
                        : `<span class="text-[11px] text-gray-400">🔒</span>`
                      }
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ` : ''}
        </div>
      `;
    }

    function renderSubTabCultural() {
      const rows = state.registrations.cultural;
      const totalMins = rows.reduce((s, r) => s + (Number(r.duration) || 0), 0);
      const canEditCultural = canManageCommitteeSection('cultural');
      const culturalHeadTxt = getCommitteeHeadDisplayText('cultural');
      const maxCulturalLimit = getCulturalMaxLimit();
      return `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="text-xs font-medium text-navy bg-navy-subtle border border-navy/20 px-3.5 py-2 rounded inline-block">
              एकूण सांस्कृतिक सादरीकरणे: <strong>${rows.length} / ${maxCulturalLimit}</strong> | एकूण कालावधी: <strong>${totalMins} मिनिटे</strong>
            </div>
            ${canEditCultural ? `
            <div class="flex flex-wrap items-center gap-2 p-2 rounded-xl bg-amber-50 border border-amber-300 text-xs">
              <label for="cu-max-limit-input" class="font-bold text-amber-950 whitespace-nowrap">⚙️ कमाल नावे मर्यादा:</label>
              <input id="cu-max-limit-input" type="number" min="1" max="200" value="${maxCulturalLimit}"
                onkeydown="if(event.key==='Enter') saveCulturalMaxLimit()"
                class="w-20 px-2 py-1 text-xs font-bold text-center bg-white border border-amber-400 rounded" />
              <button type="button" onclick="saveCulturalMaxLimit()"
                class="px-3 py-1 text-xs font-bold text-white bg-navy rounded hover:bg-navy-light">
                सेव्ह करा
              </button>
            </div>
            ` : ''}
          </div>

          ${!canEditCultural ? `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-800">
            🔒 <strong>सांस्कृतिक यादी अधिकार (View Only):</strong> या यादीत नाव जोडणे, एडिट किंवा डिलीट करण्याचे अधिकार फक्त जबाबदार कार्यकर्त्याकडे (किंवा अध्यक्षांकडे) आहेत — <strong>${esc(culturalHeadTxt)}</strong>
          </div>
          ` : `
          <div class="p-4 rounded border border-gray-200 bg-gray-50 space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              <input id="cu-name" type="text" placeholder="कलाकार / ग्रुपचे नाव *" onkeydown="if(event.key==='Enter') addCultural()" class="lg:col-span-2 px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <select id="cu-type" onchange="toggleCulturalDanceFields(this.value, 'cu-dance-fields')" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded">
                <option value="नृत्य">नृत्य (Dance)</option>
                <option value="गाणे">गाणे (Song)</option>
                <option value="नाटिका">नाटिका (Skit)</option>
                <option value="इतर">इतर (Other)</option>
              </select>
              <input id="cu-dur" type="number" min="1" value="5" placeholder="वेळ (मिनिटे)" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <input id="cu-contact" type="tel" inputmode="numeric" maxlength="10" placeholder="संपर्क क्रमांक" onkeydown="if(event.key==='Enter') addCultural()" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <button type="button" onclick="addCultural()" class="px-4 py-2 text-xs font-semibold text-white bg-navy rounded hover:bg-navy-light">+ जोडा</button>
            </div>

            <!-- Dance-specific Song Name & Audio File Upload -->
            <div id="cu-dance-fields" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2.5 border-t border-gray-200">
              <div>
                <label class="block text-[11px] font-semibold text-navy mb-1">नृत्यासाठी गाण्याचे नाव (Song Name)</label>
                <input id="cu-song-name" type="text" placeholder="उदा. झिंगाट / कोळीगीत मिक्स..." onkeydown="if(event.key==='Enter') addCultural()" class="w-full px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-navy mb-1">गाण्याची ऑडिओ फाईल अपलोड (MP3 / Audio)</label>
                <input id="cu-song-file" type="file" accept="audio/*" class="w-full px-2 py-1.5 text-xs bg-white border border-gray-300 rounded file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-navy-subtle file:text-navy hover:file:bg-navy hover:file:text-white" />
              </div>
            </div>
          </div>
          `}

          ${renderShowListButton('cultural', rows.length, 'सांस्कृतिक यादी पहा (Show List)')}
          ${regListExpanded.cultural ? `
          <div class="table-scroll-hint text-[11px] text-gray-400 text-right mb-1">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
          <div class="overflow-x-auto border border-gray-200 rounded">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead class="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700">
                <tr>
                  <th class="py-2.5 px-3">क्रम</th>
                  <th class="py-2.5 px-3">कलाकार / ग्रुप</th>
                  <th class="py-2.5 px-3">प्रकार</th>
                  <th class="py-2.5 px-3">गाणे व ऑडिओ फाईल</th>
                  <th class="py-2.5 px-3">वेळ</th>
                  <th class="py-2.5 px-3">ट्रॅक तयार</th>
                  <th class="py-2.5 px-3">संपर्क</th>
                  <th class="py-2.5 px-3 w-12"></th>
                </tr>
              </thead>
              <tbody>
                ${rows.length === 0 ? `<tr><td colspan="8" class="py-6 text-center text-xs text-gray-500">अद्याप सांस्कृतिक कार्यक्रम नोंदवलेले नाहीत.</td></tr>` : rows.map((r, i) => {
                  const isPlaying = currentPlayingCulturalId === r.id;
                  const songCell = r.type === 'नृत्य'
                    ? `<div class="space-y-1">
                         <div class="text-xs font-medium text-gray-800">${esc(r.songName || '-')}</div>
                         ${r.hasSongFile
                           ? `<div class="flex flex-wrap items-center gap-1.5">
                                <button type="button" onclick="togglePlayCulturalSong('${r.id}')" class="px-2 py-0.5 text-[11px] font-semibold rounded ${isPlaying ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white hover:bg-emerald-700'}">
                                  ${isPlaying ? '⏹ थांबवा' : '▶ प्ले करा'}
                                </button>
                                <button type="button" onclick="downloadCulturalSong('${r.id}')" class="px-2 py-0.5 text-[11px] font-medium text-navy bg-navy-subtle border border-navy/20 rounded hover:bg-navy hover:text-white" title="${esc(r.songFileName || 'Audio')}">
                                  ⬇ डाउनलोड
                                </button>
                              </div>`
                           : `<span class="text-[11px] text-amber-700">फाईल बाकी</span>`
                         }
                       </div>`
                    : `<span class="text-xs text-gray-400">—</span>`;
                  return `
                  <tr class="border-b border-gray-100">
                    <td class="py-2.5 px-3 text-gray-500 whitespace-nowrap">
                      <div class="inline-flex items-center gap-1">
                        <span class="font-semibold text-navy w-4 text-center">${i + 1}</span>
                        ${canEditCultural ? `
                        <div class="flex flex-col gap-0.5">
                          <button type="button" onclick="moveCulturalItem(${i}, -1)" ${i === 0 ? 'disabled' : ''} title="वर घ्या (Move Up)"
                            class="px-1 py-0.5 text-[9px] leading-none rounded border border-gray-300 bg-white text-gray-700 hover:bg-navy hover:text-white disabled:opacity-30 disabled:cursor-not-allowed">▲</button>
                          <button type="button" onclick="moveCulturalItem(${i}, 1)" ${i === rows.length - 1 ? 'disabled' : ''} title="खाली घ्या (Move Down)"
                            class="px-1 py-0.5 text-[9px] leading-none rounded border border-gray-300 bg-white text-gray-700 hover:bg-navy hover:text-white disabled:opacity-30 disabled:cursor-not-allowed">▼</button>
                        </div>` : ''}
                      </div>
                    </td>
                    <td class="py-2.5 px-3 font-medium">
                      <div>${esc(r.name)} ${r.submittedByRole === 'member' ? `<span class="ml-1 px-1.5 py-0.5 text-[10px] font-semibold bg-amber-50 text-amber-900 border border-amber-200 rounded">सदस्य नोंद</span>` : ''}</div>
                      ${r.participants ? `<div class="text-[11px] text-gray-500">👥 ${esc(r.participants)}</div>` : ''}
                    </td>
                    <td class="py-2.5 px-3">${esc(r.type)}</td>
                    <td class="py-2.5 px-3 min-w-[170px]">${songCell}</td>
                    <td class="py-2.5 px-3 whitespace-nowrap">${r.duration} मिनिटे</td>
                    <td class="py-2.5 px-3">
                      ${canEditCultural
                        ? `<button type="button" onclick="toggleRegField('cultural', '${r.id}', 'ready', 'होय', 'नाही')"
                            class="px-2 py-0.5 text-xs font-semibold rounded border ${r.ready === 'होय' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}">
                            ${r.ready}
                          </button>`
                        : `<span class="px-2 py-0.5 text-xs font-semibold rounded border ${r.ready === 'होय' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}">${r.ready}</span>`
                      }
                    </td>
                    <td class="py-2.5 px-3 text-gray-600">${esc(r.contact || '-')}</td>
                    <td class="py-2.5 px-3 text-right whitespace-nowrap space-x-2">
                      ${canEditCultural
                        ? `<button type="button" onclick="openEditCulturalModal('${r.id}')" title="नोंद एडिट करा (Edit)" class="text-navy font-medium hover:underline text-xs">✏️ एडिट</button>
                           <button type="button" onclick="deleteRegItem('cultural', '${r.id}')" class="text-red-600 hover:underline text-xs" title="नोंद काढा (Delete)">🗑️ काढा</button>`
                        : `<span class="text-[11px] text-gray-400">🔒</span>`
                      }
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

    function renderSubTabSweetDonors() {
      const rows = state.registrations.sweetDonors;
      return `
        <div class="space-y-4">
          <div class="p-4 rounded border border-gray-200 bg-gray-50 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input id="sd-name" type="text" placeholder="देणगीदाराचे नाव (बॅनरसाठी अचूक नाव) *" onkeydown="if(event.key==='Enter') addSweetDonor()" class="sm:col-span-2 px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
            <input id="sd-item" type="text" placeholder="रक्कम / मिठाई तपशील" onkeydown="if(event.key==='Enter') addSweetDonor()" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
            <button type="button" onclick="addSweetDonor()" class="px-4 py-2 text-xs font-semibold text-white bg-navy rounded hover:bg-navy-light">+ देणगीदार जोडा</button>
          </div>

          ${renderShowListButton('sweetDonors', rows.length, 'स्वीट बॅनर यादी पहा (Show List)')}
          ${regListExpanded.sweetDonors ? `
          <div class="table-scroll-hint text-[11px] text-gray-400 text-right mb-1">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
          <div class="overflow-x-auto border border-gray-200 rounded">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead class="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">देणगीदाराचे नाव</th>
                  <th class="py-2.5 px-3">रक्कम / तपशील</th>
                  <th class="py-2.5 px-3">बॅनर नाव तपासले का?</th>
                  <th class="py-2.5 px-3 w-12"></th>
                </tr>
              </thead>
              <tbody>
                ${rows.length === 0 ? `<tr><td colspan="5" class="py-6 text-center text-xs text-gray-500">अद्याप स्वीट देणगीदार नोंदवलेले नाहीत.</td></tr>` : rows.map((r, i) => `
                  <tr class="border-b border-gray-100">
                    <td class="py-2.5 px-3 text-gray-500">${i + 1}</td>
                    <td class="py-2.5 px-3 font-medium">${esc(r.name)}</td>
                    <td class="py-2.5 px-3 text-gray-600">${esc(r.item || '-')}</td>
                    <td class="py-2.5 px-3">
                      <button type="button" onclick="toggleRegField('sweetDonors', '${r.id}', 'checked', 'होय', 'नाही')"
                        class="px-2 py-0.5 text-xs font-semibold rounded border ${r.checked === 'होय' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}">
                        ${r.checked}
                      </button>
                    </td>
                    <td class="py-2.5 px-3 text-right whitespace-nowrap space-x-2">
                      <button type="button" onclick="openEditSweetDonorModal('${r.id}')" title="नोंद एडिट करा (Edit)" class="text-navy font-medium hover:underline text-xs">✏️ एडिट</button>
                      <button type="button" onclick="deleteRegItem('sweetDonors', '${r.id}')" class="text-red-600 hover:underline text-xs" title="नोंद काढा (Delete)">🗑️ काढा</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ` : ''}
        </div>
      `;
    }

    let showHonouredSeniorsArchive = false;

    function toggleShowHonouredSeniorsArchive() {
      showHonouredSeniorsArchive = !showHonouredSeniorsArchive;
      renderAll();
    }

    function parseSeniorAgeNum(val) {
      const ascii = typeof toAsciiDigits === 'function' ? toAsciiDigits(val) : String(val || '');
      const m = ascii.match(/(\d+(?:\.\d+)?)/);
      return m ? parseFloat(m[1]) : NaN;
    }

    function getAutoAndManualSeniorCitizens() {
      if (!state.honouredSeniorKeys || typeof state.honouredSeniorKeys !== 'object') {
        state.honouredSeniorKeys = {};
      }
      if (!Array.isArray(state.registrations.seniorCitizens)) {
        state.registrations.seniorCitizens = [];
      }

      const combined = [];
      const profiles = Array.isArray(state.memberProfiles) ? state.memberProfiles : [];

      profiles.forEach(p => {
        const headAge = parseSeniorAgeNum(p.age);
        const loc = [p.gav, p.taluka].filter(Boolean).join(', ');
        if (!isNaN(headAge) && headAge >= 70 && p.fullName) {
          const key = `AUTO_MP_${p.id}_HEAD`;
          const rec = state.honouredSeniorKeys[key];
          combined.push({
            key,
            source: 'memberForm',
            name: p.fullName,
            age: headAge,
            gav: loc || p.area || '-',
            mobile: p.mobile || '-',
            notes: 'कुटुंब प्रमुख (सदस्य फॉर्ममधून ऑटो-फिल्टर)',
            honoured: !!(rec && rec.honoured),
            honouredBy: rec?.honouredBy || '',
            honouredAt: rec?.honouredAt || ''
          });
        }
        if (Array.isArray(p.familyMembers)) {
          p.familyMembers.forEach((fm, idx) => {
            const fmAge = parseSeniorAgeNum(fm.age);
            if (!isNaN(fmAge) && fmAge >= 70 && fm.name) {
              const key = `AUTO_MP_${p.id}_FM_${idx}`;
              const rec = state.honouredSeniorKeys[key];
              const fmLoc = [fm.gav || p.gav, fm.taluka || p.taluka].filter(Boolean).join(', ');
              combined.push({
                key,
                source: 'memberForm',
                name: fm.name,
                age: fmAge,
                gav: fmLoc || p.area || '-',
                mobile: fm.mobile || p.mobile || '-',
                notes: `${fm.relation ? fm.relation + ' — ' : ''}कुटुंब: ${p.fullName || '-'} (ऑटो-फिल्टर)`,
                honoured: !!(rec && rec.honoured),
                honouredBy: rec?.honouredBy || '',
                honouredAt: rec?.honouredAt || ''
              });
            }
          });
        }
      });

      state.registrations.seniorCitizens.forEach(r => {
        const isHon = r.honoured === 'होय';
        combined.push({
          key: `MANUAL_${r.id}`,
          manualId: r.id,
          source: 'manual',
          name: r.name,
          age: r.age || '-',
          gav: r.gav || '-',
          mobile: r.mobile || '-',
          notes: r.notes || '-',
          honoured: isHon,
          honouredBy: r.honouredBy || '',
          honouredAt: r.honouredAt || ''
        });
      });

      const pending = combined.filter(x => !x.honoured);
      const honoured = combined.filter(x => x.honoured);
      return { all: combined, pending, honoured };
    }

    function markSeniorCitizenHonoured(key, manualId, isHonoured) {
      if (!canManageCommitteeSection('seniors')) {
        showToast(`फक्त वरिष्ठ नागरिक समिती जबाबदार कार्यकर्ता (किंवा अध्यक्ष) बदल करू शकतात: ${getCommitteeHeadDisplayText('seniors')}`, true);
        return;
      }
      const actor = userSession.name || userSession.role || 'Staff';
      const nowStr = new Date().toLocaleString('mr-IN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

      if (manualId) {
        const item = (state.registrations.seniorCitizens || []).find(x => x.id === manualId);
        if (item) {
          item.honoured = isHonoured ? 'होय' : 'नाही';
          item.honouredBy = isHonoured ? actor : '';
          item.honouredAt = isHonoured ? nowStr : '';
          item.updatedAt = Date.now();
        }
      } else {
        if (!state.honouredSeniorKeys || typeof state.honouredSeniorKeys !== 'object') {
          state.honouredSeniorKeys = {};
        }
        if (isHonoured) {
          state.honouredSeniorKeys[key] = { honoured: true, honouredBy: actor, honouredAt: nowStr };
        } else {
          delete state.honouredSeniorKeys[key];
        }
      }

      saveState();
      renderAll();
      showToast(isHonoured ? '✔ सन्मान पूर्ण नोंदवला — नाव यादीतून आपोआप काढले गेले!' : '↩ नाव पुन्हा बाकी यादीत आणले गेले.');
    }

    function renderSubTabSeniorCitizens() {
      const { all, pending, honoured } = getAutoAndManualSeniorCitizens();
      const canEditSeniors = canManageCommitteeSection('seniors');
      const seniorsHeadTxt = getCommitteeHeadDisplayText('seniors');

      return `
        <div class="space-y-4">
          ${!canEditSeniors ? `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-800">
            🔒 <strong>वरिष्ठ नागरिक यादी अधिकार (View Only):</strong> या यादीत नाव जोडणे, एडिट, सन्मान नोंद किंवा डिलीट करण्याचे अधिकार फक्त जबाबदार कार्यकर्त्याकडे (किंवा अध्यक्षांकडे) आहेत — <strong>${esc(seniorsHeadTxt)}</strong>
          </div>
          ` : ''}
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-medium text-navy bg-navy-subtle border border-navy/20 px-3.5 py-2 rounded">
              ७०+ वर्षे वरिष्ठ नागरिक (सत्कार बाकी): <strong class="text-amber-800">${pending.length}</strong> • सन्मान पूर्ण (यादीतून काढलेले): <strong class="text-emerald-700">${honoured.length}</strong> • एकूण: <strong>${all.length}</strong>
            </div>
            <button type="button" onclick="toggleShowHonouredSeniorsArchive()"
              class="px-3 py-1.5 text-xs font-semibold rounded-full border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">
              ${showHonouredSeniorsArchive ? '✕ सन्मान झालेले लपवा' : `✔ सन्मान झालेले पहा (${honoured.length})`}
            </button>
          </div>

          <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
            ℹ️ <strong>ऑटो-फिल्टर नियम:</strong> सदस्य नोंदणी फॉर्ममधून <strong>७० वर्षांवरील सर्व वरिष्ठ नागरिकांची नावे</strong> येथे आपोआप दिसतात. कोणाचाही <strong>"✔ सन्मान झाला"</strong> असे मार्क करताच त्यांचे नाव या मुख्य यादीतून आपोआप निघून जाईल.
          </div>

          <div class="table-scroll-hint text-[11px] text-gray-400 text-right mb-1">← तक्ता डावीकडे-उजवीकडे स्क्रोल करा →</div>
          <div class="overflow-x-auto border border-gray-200 rounded">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead class="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700">
                <tr>
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">वरिष्ठ नागरिकाचे नाव (७०+ वर्षे)</th>
                  <th class="py-2.5 px-3">वय</th>
                  <th class="py-2.5 px-3">मूळ गाव / तालुका</th>
                  <th class="py-2.5 px-3">मोबाईल</th>
                  <th class="py-2.5 px-3">तपशील</th>
                  <th class="py-2.5 px-3 text-right">सन्मान स्थिती (Action)</th>
                </tr>
              </thead>
              <tbody>
                ${pending.length === 0
                  ? `<tr><td colspan="7" class="py-6 text-center text-xs text-emerald-700 font-semibold">✔ सध्या सत्कार बाकी असलेले कोणतेही ७०+ वरिष्ठ नागरिक नाहीत.</td></tr>`
                  : pending.map((r, i) => `
                    <tr class="border-b border-gray-100">
                      <td class="py-2.5 px-3 text-gray-500">${i + 1}</td>
                      <td class="py-2.5 px-3 font-bold text-navy">
                        ${esc(r.name)}
                        ${r.source === 'memberForm' ? `<span class="ml-1 px-1.5 py-0.5 text-[10px] font-semibold bg-navy-subtle text-navy rounded">ऑटो ७०+</span>` : ''}
                      </td>
                      <td class="py-2.5 px-3 font-semibold">${esc(r.age)} वर्षे</td>
                      <td class="py-2.5 px-3 text-gray-600">${esc(r.gav)}</td>
                      <td class="py-2.5 px-3 text-gray-600">${esc(r.mobile)}</td>
                      <td class="py-2.5 px-3 text-[11px] text-gray-600">${esc(r.notes)}</td>
                      <td class="py-2.5 px-3 text-right whitespace-nowrap space-x-1.5">
                        ${canEditSeniors
                          ? `<button type="button" onclick="markSeniorCitizenHonoured('${r.key}', '${r.manualId || ''}', true)"
                               class="px-3 py-1 text-xs font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-xs">
                               ✔ सन्मान झाला
                             </button>
                             ${r.manualId ? `<button type="button" onclick="openEditSeniorCitizenModal('${r.manualId}')" class="text-navy font-medium hover:underline text-xs" title="एडिट">✏️</button>` : ''}
                             ${r.manualId ? `<button type="button" onclick="deleteRegItem('seniorCitizens', '${r.manualId}')" class="text-red-600 hover:underline text-xs" title="काढा">🗑️</button>` : ''}`
                          : `<span class="text-[11px] text-gray-400">🔒 View Only</span>`
                        }
                      </td>
                    </tr>
                  `).join('')
                }
              </tbody>
            </table>
          </div>

          ${showHonouredSeniorsArchive ? `
          <div class="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
            <div class="text-xs font-bold text-emerald-900">✔ सन्मान पूर्ण झालेले वरिष्ठ नागरिक (${honoured.length}) — मुख्य यादीतून काढलेले</div>
            ${honoured.length === 0
              ? `<div class="text-xs text-gray-500">अद्याप कोणाचाही सन्मान पूर्ण मार्क केलेला नाही.</div>`
              : `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  ${honoured.map((r, i) => `
                    <div class="p-2.5 rounded-lg bg-white border border-emerald-200 flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="font-bold text-emerald-900 truncate">${i + 1}. ${esc(r.name)} (${esc(r.age)} वर्षे)</div>
                        <div class="text-[11px] text-gray-500">नोंद: ${esc(r.honouredBy || '-')} • ${esc(r.honouredAt || '')}</div>
                      </div>
                      ${canEditSeniors
                        ? `<button type="button" onclick="markSeniorCitizenHonoured('${r.key}', '${r.manualId || ''}', false)"
                             class="px-2 py-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded hover:bg-amber-100 shrink-0">
                             ↩ पुन्हा बाकी करा
                           </button>`
                        : `<span class="text-[11px] text-emerald-700 font-semibold shrink-0">✔ पूर्ण</span>`
                      }
                    </div>
                  `).join('')}
                </div>`
            }
          </div>
          ` : ''}

          ${canEditSeniors ? `
          <div class="p-4 rounded border border-gray-200 bg-gray-50 space-y-3">
            <div class="text-xs font-bold text-navy">+ अतिरिक्त वरिष्ठ नागरिक मॅन्युअली जोडा (Manual Entry — पर्यायी)</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              <input id="sc-name" type="text" placeholder="वरिष्ठ नागरिकाचे पूर्ण नाव *"
                onkeydown="if(event.key==='Enter') addSeniorCitizen()"
                class="lg:col-span-2 px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <input id="sc-age" type="number" min="70" max="120" placeholder="वय (उदा. 75)"
                onkeydown="if(event.key==='Enter') addSeniorCitizen()"
                class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <input id="sc-gav" type="text" placeholder="मूळ गाव / तालुका"
                onkeydown="if(event.key==='Enter') addSeniorCitizen()"
                class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <input id="sc-mobile" type="tel" inputmode="numeric" maxlength="10" placeholder="मोबाईल क्रमांक"
                onkeydown="if(event.key==='Enter') addSeniorCitizen()"
                class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <select id="sc-honoured" class="px-2.5 py-2 text-xs bg-white border border-gray-300 rounded">
                <option value="नाही">सत्कार स्थिती: बाकी</option>
                <option value="होय">सत्कार स्थिती: पूर्ण</option>
              </select>
              <input id="sc-notes" type="text" placeholder="विशेष परिचय / सन्मान तपशील (पर्यायी)"
                onkeydown="if(event.key==='Enter') addSeniorCitizen()"
                class="sm:col-span-2 lg:col-span-4 px-2.5 py-2 text-xs bg-white border border-gray-300 rounded" />
              <button type="button" onclick="addSeniorCitizen()"
                class="sm:col-span-2 px-4 py-2 text-xs font-semibold text-white bg-navy rounded hover:bg-navy-light">
                + वरिष्ठ नागरिक जोडा
              </button>
            </div>
          </div>
          ` : ''}
        </div>
      `;
    }
    let addingVarganiInProgress = false;
    async function addVargani() {
      if (addingVarganiInProgress) return;
      const name = requireInput('v-name', 'सदस्याचे नाव');
      if (!name) return;
      const status = document.getElementById('v-status').value;
      if (status !== 'Paid') {
        showToast("स्थिती 'भरले' निवडा — फक्त 'भरले' निवडल्यावरच वर्गणी सेव्ह होईल", true);
        document.getElementById('v-status')?.focus();
        return;
      }
      const receiverName = requireInput('v-receiver', 'स्वीकारणाऱ्याचे नाव (Receiver)');
      if (!receiverName) return;

      const mobile = document.getElementById('v-mobile').value.trim();
      const varganiAmount = Math.max(0, Number(document.getElementById('v-amount').value) || 0);
      const extraHaldiPasses = Math.max(0, Math.floor(Number(document.getElementById('v-extra-passes').value) || 0));
      const haldiAmount = extraHaldiPasses * EXTRA_HALDI_PASS_RATE;
      const totalAmount = varganiAmount + haldiAmount;
      const familyCount = Math.max(1, Number(document.getElementById('v-family').value) || 1);
      const mode = document.getElementById('v-mode').value;
      const manualReceipt = document.getElementById('v-receipt').value.trim();

      if (mode === 'UPI' && !varganiReceiptUploadData) {
        showToast('UPI पेमेंटची पावती (Screenshot/Photo) अपलोड करणे अनिवार्य आहे!', true);
        document.getElementById('v-upi-receipt-file')?.focus();
        return;
      }

      addingVarganiInProgress = true;
      const btn = document.getElementById('btn-add-vargani');
      if (btn) { btn.disabled = true; btn.textContent = 'युनिक पावती क्रमांक तपासत आहे...'; }

      try {
        // Pull latest Drive records first so multiple karyakartas never get the same receipt/pass number
        await fetchLatestFromDriveBeforeCreate();

        // Strict Single Vargani Entry check (mobile or exact name)
        const normNewMob = normMobile10(mobile);
        const dupV = (state.registrations.vargani || []).find(v =>
          v && (
            (normNewMob && normNewMob.length === 10 && normMobile10(v.mobile) === normNewMob) ||
            String(v.name || '').trim().toLowerCase() === name.toLowerCase()
          )
        );
        if (dupV) {
          showToast(`You have already paid! (${dupV.name} यांची वर्गणी आधीच नोंदवलेली आहे — पावती: ${dupV.receiptNo || '-'})`, true);
          return;
        }

        let receiptNo = manualReceipt;
        if (receiptNo) {
          if (isReceiptNoTaken(receiptNo, null)) {
            showToast(`पावती क्र. '${receiptNo}' आधीच वापरला गेला आहे! कृपया रिकामा सोडा (Auto Unique होईल).`, true);
            const rInp = document.getElementById('v-receipt');
            if (rInp) rInp.focus();
            return;
          }
        } else {
          receiptNo = getNextVarganiReceiptNo();
        }

        const nowTs = Date.now();
        const newRecord = {
          id: uid('V'),
          name,
          mobile,
          receiptNo,
          varganiAmount,
          extraHaldiPasses,
          haldiAmount,
          amount: totalAmount,
          familyCount,
          mode,
          paymentReceiptImg: mode === 'UPI' ? varganiReceiptUploadData : '',
          status,
          receiverName,
          date: new Date().toLocaleDateString('mr-IN'),
          isoDate: new Date().toISOString().slice(0, 10),
          createdAt: nowTs,
          updatedAt: nowTs
        };

        if (!state.registrations || typeof state.registrations !== 'object') state.registrations = {};
        if (!Array.isArray(state.registrations.vargani)) state.registrations.vargani = [];
        ensurePassCodesForRecord(newRecord);
        state.registrations.vargani.push(newRecord);
        varganiReceiptUploadData = '';
        varganiFormOpen = false;
        varganiSearchQuery = '';
        window.varganiStatusFilter = 'ALL';
        if (typeof regListExpanded === 'object' && regListExpanded) regListExpanded.vargani = true;
        recordUsedNumbersFromState();
        try {
          appendAuditLog('CREATE', 'Vargani', `वर्गणी पावती ${receiptNo}: ${name} — ${formatINR(totalAmount)} (${mode})`);
        } catch (auditErr) {}
        saveState();
        renderAll();
        showToast(status === 'Paid'
          ? `✔ युनिक पावती (${receiptNo}) व हळदीकुंकू पास तयार झाले`
          : `✔ युनिक पावती (${receiptNo}) नोंदवली गेली`);
        try { openReceiptModal(newRecord.id); } catch (modalErr) {}
      } catch (err) {
        console.error('addVargani error:', err);
        showToast('वर्गणी सेव्ह करताना त्रुटी आली: ' + (err && err.message ? err.message : 'पुन्हा प्रयत्न करा'), true);
      } finally {
        addingVarganiInProgress = false;
        const b = document.getElementById('btn-add-vargani');
        if (b) { b.disabled = false; b.textContent = 'सेव्ह करा व पावती काढा'; }
      }
    }

