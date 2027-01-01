// Module: js/12-trust-pro-suite.js | Registered Trust Pro Suite (v8): Vouchers, 80G, FY Report, Bank/Cash, Assets, MOM, Compliance (Lines 15761-17484)
    // =========================================================================
    // ============== PROFESSIONAL REGISTERED TRUST SUITE (v8) =================
    // =========================================================================
    let page6SubTab = 'sammelans'; // 'sammelans' | 'fy' | 'bankcash' | 'assets' | 'mom' | 'compliance'
    let selectedFY = '2026-27';

    function getDefaultComplianceReminders() {
      return [
        { id: 'CMP_1', title: 'वार्षिक CA ऑडिट व फॉर्म 10B / 10BB (Annual Statutory Audit)', authority: 'Chartered Accountant / Income Tax', dueDate: '30 सप्टेंबर (दरवर्षी)', status: 'बाकी', notes: 'सर्व संमेलन व सामान्य ट्रस्ट पावत्या, व्हाउचर, बँक स्टेटमेंट तयार ठेवणे' },
        { id: 'CMP_2', title: 'आयकर रिटर्न भरणे (ITR-7 Filing)', authority: 'Income Tax Department', dueDate: '31 ऑक्टोबर (दरवर्षी)', status: 'बाकी', notes: 'ऑडिट अहवालानंतर ITR-7 फाईल करणे' },
        { id: 'CMP_3', title: 'चॅरिटी कमिशनर वार्षिक हिशेब सादर करणे (Schedule VIII / IX)', authority: 'Charity Commissioner, Ahmedabad (Gujarat)', dueDate: '30 सप्टेंबर (दरवर्षी)', status: 'बाकी', notes: 'GUJ/23664/AHMEDABAD नोंदणीनुसार ऑडिटेड हिशेब जमा करणे' },
        { id: 'CMP_4', title: 'वार्षिक सर्वसाधारण सभा (AGM) व इतिवृत्त (Minutes)', authority: 'Trustees & Members', dueDate: 'दरवर्षी (संमेलनानंतर / मार्चपूर्वी)', status: 'बाकी', notes: 'वार्षिक हिशेब मंजुरी व पुढील वर्षाचे नियोजन ठराव' },
        { id: 'CMP_5', title: 'पदाधिकारी बदल अहवाल (Change Report — असल्यास)', authority: 'Deputy Charity Commissioner, Ahmedabad', dueDate: 'बदल झाल्यापासून ९० दिवसांत', status: 'बाकी', notes: 'कमिटी/ट्रस्टी बदलल्यास ठरावासह Change Report सादर करणे' },
        { id: 'CMP_6', title: '12A / 80G नोंदणी व नूतनीकरण / Form 10BD-10BE', authority: 'Income Tax Portal', dueDate: '31 मे (Form 10BD असल्यास)', status: 'बाकी', notes: '80G मंजूर झाल्यावर देणगीदार यादी Form 10BD अपलोड करणे' }
      ];
    }

    function ensureTrustProState(targetState) {
      if (!targetState || typeof targetState !== 'object') return;
      if (!Array.isArray(targetState.trustGeneralTx)) targetState.trustGeneralTx = [];
      if (!Array.isArray(targetState.bankCashLedger)) targetState.bankCashLedger = [];
      if (!targetState.trustBankConfig || typeof targetState.trustBankConfig !== 'object') {
        targetState.trustBankConfig = { openingBank: 0, openingCash: 0, bankName: '' };
      }
      if (!Array.isArray(targetState.trustAssets)) targetState.trustAssets = [];

    function getDefaultSeededMOM() {
      return [
        {
          id: 'MOM_2026_27_06_12_26',
          resolutionNo: 'MOM/2026-27 / 06-12-26',
          meetingType: 'साधारण सभा / कार्यकारिणी सभा (General / Committee Meeting)',
          date: '2026-12-06',
          timeText: 'वेळः रविवार, संध्याकाळी ५:०० वाजता',
          venue: 'श्री गणपती मंदिर, मेघाणी नगर, अहमदाबाद',
          chairperson: 'श्री रविकांत गावडे',
          attendees: '१. रविकांत गावडे, २. सुधीर पेडणेकर, ३. हेमंत राणे, ४. कृणाल परब, ५. प्रणय हिंडलेकर, ६. रुपेश राऊळ, ७. सुरज सावंत, ८. मनीष खानोलकर, ९. अमित दाभोलकर, १०. देवेन्द्र कोरगावकर, ११. राम दळवी, १२. दिगंबर बुधावलेकर, १३. दत्ताराम परब, १४. हेतल जोशी, १५. धिरेंद्र आरेकर (एकूण उपस्थितीः 15 सदस्य)',
          absentNote: 'नोंदवहीप्रमाणे',
          condolenceTitle: '२. मागील मीटिंग (१/३/२६) पासून शोक व श्रद्धांजली',
          condolenceIntro: 'मागील मीटिंग १/३/२६ रोजी झाली. त्या दिवसापासून ते आजपर्यंत समाजाचे निधन पावलेले सभासद व आप्तः',
          condolences: [
            'ग.भा. आरती राणे (कृष्णनगर)',
            'स्व. श्री लक्ष्मण परब (मेघाणी नगर)',
            'स्व. श्री कार्तिक परब यांच्या आई (कलापीनगर, अस्लाली)',
            'दिलीप तुकाराम राणे (सत्यम नगर, आंबामियम परब)',
            'प्रभाकर परब (वस्त्राल)',
            'ग.भा. प्रतिभा परशुराम परब (कृष्णनगर)',
            'चंद्रकांत गणपत तिळवे (बापूनगर)',
            'स्व. श्री केतन नाईक (ईदगाह)'
          ],
          agendaTopics: [
            {
              topicTitle: 'विषय 1: समाजासाठी व या वर्षाच्या कार्यक्रमासाठी पूर्ण झालेली कामे',
              details: '१) हॉल बुक झालेला आहे. २) पावती बुक प्रिंट झालेली आहे. ३) पावती बुक व्हॉट्सअॅपवर उपलब्ध / शेअर करणे. ४) जेवणाचा मेन्यू आणि जेवणाचे नक्की करणे. ५) समाजाचे रजिस्ट्रेशन झालेले आहे.',
              resolutionNo: 'ठराव क्र. ०१',
              resolutionText: '"पूर्ण झालेल्या कामांची नोंद घेऊन पुढील कार्यवाही त्वरित सुरू करण्याचा ठराव सर्वानुमते मंजूर करण्यात आला."',
              proposer: 'रविकांत गावडे',
              seconder: 'हेमंत राणे',
              status: 'सर्वानुमते मंजूर'
            },
            {
              topicTitle: 'विषय 2: जेवणाचा मेन्यू नक्की करणे',
              details: '१) भात, २) डाळ, ३) पुरी, ४) मिक्स भाजी, ५) गाजरचा हलवा, ६) रमकडा, ७) पाणी जग.',
              resolutionNo: 'ठराव क्र. ०२',
              resolutionText: '"ठरविलेला जेवणाचा मेन्यू सर्वानुमते मंजूर करण्यात आला."',
              proposer: 'सुधीर पेडणेकर',
              seconder: 'कृणाल परब',
              status: 'सर्वानुमते मंजूर'
            },
            {
              topicTitle: 'विषय 3: कार्यक्रमासाठी स्पॉन्सर (Sponsors) नोंद',
              details: '१) श्री बाबाजी परब : शालेय विद्यार्थ्यांसाठी. २) श्री कल्पना लाड : सांस्कृतिक कार्यक्रमासाठी.',
              resolutionNo: 'ठराव क्र. ०३',
              resolutionText: '"स्पॉन्सरशिपचे सहकार्य स्वीकारून संबंधित विभागासाठी विनियोग करण्याचा ठराव मंजूर करण्यात आला."',
              proposer: 'मनीष खानोलकर',
              seconder: 'हेतल जोशी',
              status: 'सर्वानुमते मंजूर'
            }
          ],
          workItems: [
            { task: 'पावती बुक आणि समाजाची दर्शिका कार्यकर्त्यांना देऊन, नंतर वर्गणी करून झाल्यावर कार्यकर्त्यांकडून परत घेऊन हिशेब करण्याची जबाबदारी', responsible: '१) सुधीर पेडणेकर, २) कृणाल परब, ३) धिरेंद्र आरेकर', dueDate: '', status: 'सुरू आहे' },
            { task: 'समाजाची दर्शिका आणि पावती बुक प्रिंट करणे, त्यात जे काही बदल (change) करायचे आहेत वगैरे काम', responsible: '१) प्रणय हिंडलेकर, २) राम दळवी, ३) सुरज सावंत', dueDate: '', status: 'सुरू आहे' },
            { task: 'जेवणाचा संपूर्ण कार्यभार म्हणजे मेन्यू, वेळ वगैरे काम', responsible: '१) कृणाल परब, २) हेमंत राणे', dueDate: '', status: 'सुरू आहे' },
            { task: 'हळदी कुंकू कार्यक्रमाचा पूर्ण कार्यभार', responsible: '१) हेतल जोशी, २) मिलन दळवी, ३) मनीषा सावंत वगैरे', dueDate: '', status: 'सुरू आहे' },
            { task: 'हॉलवर लागणारे फुलहार पाहणे', responsible: '१) सतीश परब', dueDate: '', status: 'बाकी' },
            { task: 'सांस्कृतिक कार्यक्रमात भाग घेणाऱ्यांचे लिस्ट बनवणे वगैरे काम', responsible: '१) रुपेश राऊळ', dueDate: '', status: 'बाकी' },
            { task: 'शालेय विद्यार्थ्यांचे मार्कशीट जमा करण्याचे काम', responsible: '१) मनीष खानोलकर, २) कृणाल परब, ३) अमित दाभोलकर', dueDate: '', status: 'बाकी' },
            { task: 'वर्गणी जमा करणे महत्त्वाचे काम सर्व कार्यकर्त्यांनी स्वतःची जबाबदारी समजून पूर्ण करणे', responsible: 'सर्व कार्यकर्ते', dueDate: '', status: 'सुरू आहे' }
          ],
          closingNote: 'अध्यक्षांच्या परवानगीने आभार प्रदर्शन करून सभा समाप्त झाल्याचे जाहीर करण्यात आले.',
          signSecretary: 'श्री हेमंत राणे',
          signTreasurer: 'श्री सुधीर पेडणेकर',
          signPresident: 'श्री संतोष विश्वास गावडे',
          title: 'साधारण सभा / कार्यकारिणी सभा इतिवृत्त व ठराव (०६/१२/२०२६)',
          details: 'पूर्ण झालेली कामे, जेवणाचा मेन्यू, स्पॉन्सर नोंद ठराव क्र. ०१ ते ०३ आणि ८ कामांचे वाटप मंजूर.',
          status: 'सर्वानुमते मंजूर (Approved)',
          createdAt: 1765035000000,
          updatedAt: 1765035000000
        }
      ];
    }

      if (!Array.isArray(targetState.meetingMinutes)) {
        targetState.meetingMinutes = getDefaultSeededMOM();
      } else {
        const delSet = getDeletedSet(targetState.deletedIds);
        if (!delSet.has('MOM_2026_27_06_12_26') && !targetState.meetingMinutes.some(x => x.id === 'MOM_2026_27_06_12_26')) {
          targetState.meetingMinutes.push(...getDefaultSeededMOM());
        }
      }
      if (!Array.isArray(targetState.complianceReminders) || targetState.complianceReminders.length === 0) {
        targetState.complianceReminders = getDefaultComplianceReminders();
      }
    }

    ensureTrustProState(state);

    // Hook into Drive sync & renderAll
    const _v7ApplyMergedDriveState = applyMergedDriveState;
    applyMergedDriveState = function(remoteData) {
      if (remoteData && typeof remoteData === 'object') {
        ensureTrustProState(state);
        const delSet = getDeletedSet(remoteData.deletedIds);
        if (Array.isArray(remoteData.trustGeneralTx)) state.trustGeneralTx = mergeById(remoteData.trustGeneralTx, state.trustGeneralTx, delSet);
        if (Array.isArray(remoteData.bankCashLedger)) state.bankCashLedger = mergeById(remoteData.bankCashLedger, state.bankCashLedger, delSet);
        if (remoteData.trustBankConfig) state.trustBankConfig = { ...state.trustBankConfig, ...remoteData.trustBankConfig };
        if (Array.isArray(remoteData.trustAssets)) state.trustAssets = mergeById(remoteData.trustAssets, state.trustAssets, delSet);
        if (Array.isArray(remoteData.meetingMinutes)) state.meetingMinutes = mergeById(remoteData.meetingMinutes, state.meetingMinutes, delSet);
        if (Array.isArray(remoteData.complianceReminders) && remoteData.complianceReminders.length) {
          state.complianceReminders = mergeById(remoteData.complianceReminders, state.complianceReminders, delSet);
        }
      }
      _v7ApplyMergedDriveState(remoteData);
      ensureTrustProState(state);
    };

    // ==================== GENERIC PRO DOCUMENT MODAL (VOUCHER / 80G / THARAV) ====================
    function openProDocModal(title, innerHtml, pngFileName) {
      document.getElementById('pro-doc-modal-title').textContent = title;
      document.getElementById('pro-doc-modal-body').innerHTML = innerHtml;
      document.getElementById('pro-doc-print-btn').onclick = () => {
        printMode = 'pro_doc';
        document.getElementById('print-report-container').innerHTML = `<div class="max-w-2xl mx-auto mt-2">${innerHtml}</div>`;
        setTimeout(() => window.print(), 80);
      };
      document.getElementById('pro-doc-png-btn').onclick = async () => {
        try {
          showToast('इमेज तयार होत आहे...');
          const blob = await renderHtmlToBlob(innerHtml, 680);
          triggerBlobDownload(blob, `${pngFileName || 'Trust_Document'}.png`);
          showToast('✔ इमेज (PNG) डाउनलोड झाली');
        } catch (err) {
          showToast('इमेज तयार करताना अडचण आली', true);
        }
      };
      const modal = document.getElementById('pro-doc-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeProDocModal() {
      const modal = document.getElementById('pro-doc-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    // ==================== 1. EXPENSE BILL PHOTO UPLOAD & DIGITAL PAYMENT VOUCHER ====================
    function uploadExpenseBillImage(expenseId, inputEl, isGeneralTx = false) {
      const file = inputEl && inputEl.files && inputEl.files[0];
      if (!file) return;
      if (file.size > 3 * 1024 * 1024) {
        showToast('कृपया ३ MB पेक्षा लहान बिल फोटो अपलोड करा.', true);
        inputEl.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = function(e) {
        const dataUrl = e.target.result || '';
        if (isGeneralTx) {
          const tx = (state.trustGeneralTx || []).find(x => x.id === expenseId);
          if (!tx) return;
          tx.billImg = dataUrl;
          tx.updatedAt = Date.now();
          appendAuditLog('UPLOAD_BILL', 'GeneralTx', `सामान्य खर्च बिल अपलोड: ${tx.title}`);
        } else {
          const ex = (state.budget.expenses || []).find(x => x.id === expenseId);
          if (!ex) return;
          ex.billImg = dataUrl;
          ex.updatedAt = Date.now();
          appendAuditLog('UPLOAD_BILL', 'Expense', `संमेलन खर्च बिल अपलोड: ${ex.category}`);
        }
        saveState();
        renderAll();
        showToast('✔ खर्चाचे बिल सुरक्षितपणे जोडले गेले!');
      };
      reader.readAsDataURL(file);
    }

    function buildPaymentVoucherHTML(vData) {
      const td = state.trustDetails || {};
      const org = getOrgLeadership();
      return `
        <div class="border-2 border-navy rounded-xl p-5 bg-white text-gray-900 relative overflow-hidden">
          <div class="h-1.5 royal-bar -mx-5 -mt-5 mb-4"></div>
          <div class="flex items-center gap-3 border-b-2 border-gold/60 pb-3 mb-4">
            <img src="${OFFICIAL_LOGO_URL}" alt="लोगो" class="w-12 h-12 object-contain shrink-0" />
            <div class="flex-1">
              <div class="text-[10px] font-bold uppercase tracking-wider text-bhagwa-dark">OFFICIAL PAYMENT VOUCHER • अधिकृत खर्च व्हाउचर</div>
              <h2 class="text-base sm:text-lg font-bold text-navy">${esc(td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust')}</h2>
              <div class="text-[10px] font-semibold text-gray-700">Trust Reg. No.: ${esc(td.regNo || 'GUJ/23664/AHMEDABAD')} | Society Reg. No.: ${esc(td.societyRegNo || 'F/23245/Ahmedabad')}${td.panNo ? ' | PAN: ' + esc(td.panNo) : ''}</div>
            </div>
            <div class="text-right text-xs">
              <div class="font-mono font-bold text-navy bg-navy-subtle px-2.5 py-1 rounded border border-navy/20">Voucher: ${esc(vData.voucherNo || 'AUTO')}</div>
              <div class="text-[11px] text-gray-600 mt-1">दिनांक: <strong>${esc(vData.date || new Date().toLocaleDateString('mr-IN'))}</strong></div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 text-xs mb-4 bg-gray-50 p-3 rounded-lg border border-gray-200">
            <div><span class="text-gray-500 block">पैसे प्राप्तकर्ते (Payee / Vendor):</span><strong class="text-sm text-gray-900">${esc(vData.vendor || '-')}</strong></div>
            <div><span class="text-gray-500 block">पेमेंट माध्यम (Payment Mode):</span><strong class="text-gray-900">${esc(vData.paymentMode || 'Cash')}</strong></div>
            <div><span class="text-gray-500 block">संमेलन / विभाग:</span><strong class="text-navy">${esc(vData.contextTitle || getActiveSammelan().title)}</strong></div>
            <div><span class="text-gray-500 block">स्थिती (Status):</span><strong class="text-emerald-800">${esc(vData.status || 'पूर्ण भरले')}</strong></div>
          </div>

          <table class="w-full text-xs border-collapse border border-gray-300 mb-4">
            <thead class="bg-gray-100">
              <tr>
                <th class="border border-gray-300 py-2 px-3 text-left">खर्चाचा तपशील (Expense Particulars)</th>
                <th class="border border-gray-300 py-2 px-3 text-right w-32">रक्कम (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="border border-gray-300 py-2.5 px-3 font-semibold">${esc(vData.category || '-')}</td>
                <td class="border border-gray-300 py-2.5 px-3 text-right font-bold text-navy">${formatINR(vData.amount || 0)}</td>
              </tr>
              ${Number(vData.advance) > 0 ? `
              <tr>
                <td class="border border-gray-300 py-2 px-3 text-gray-600">आगाऊ दिलेली रक्कम (Advance Paid)</td>
                <td class="border border-gray-300 py-2 px-3 text-right text-amber-800">${formatINR(vData.advance)}</td>
              </tr>` : ''}
              <tr class="bg-navy-subtle font-bold text-navy text-sm">
                <td class="border border-gray-300 py-2.5 px-3">एकूण व्हाउचर रक्कम (Total Paid / Payable)</td>
                <td class="border border-gray-300 py-2.5 px-3 text-right">${formatINR(vData.amount || 0)}</td>
              </tr>
            </tbody>
          </table>

          ${vData.billImg ? `
          <div class="mb-4 p-2.5 rounded-lg border border-gray-200 bg-gray-50">
            <div class="text-[11px] font-bold text-navy mb-1.5">📎 संलग्न बिल / पावती प्रत (Attached Bill Proof):</div>
            <img src="${vData.billImg}" alt="Attached Bill" class="max-h-64 mx-auto rounded border border-gray-300 object-contain" />
          </div>` : `<div class="mb-4 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded p-2">टिप: या व्हाउचरला अद्याप बिल फोटो जोडलेला नाही. खर्च तक्त्यातील '📎 बिल' वर क्लिक करून बिल अपलोड करू शकता.</div>`}

          <div class="grid grid-cols-3 gap-4 pt-8 mt-4 border-t border-dashed border-gray-300 text-center text-xs">
            <div>
              <div class="h-6"></div>
              <div class="border-t border-gray-400 pt-1 font-bold text-navy">खजिनदार / तयार करणारे</div>
              <div class="text-[10px] text-gray-500">${esc(org.treasurerName || '')}</div>
            </div>
            <div>
              <div class="h-6"></div>
              <div class="border-t border-gray-400 pt-1 font-bold text-navy">अध्यक्ष / सेक्रेटरी मंजुरी</div>
              <div class="text-[10px] text-gray-500">${esc(org.presidentName || '')}</div>
            </div>
            <div>
              <div class="h-6"></div>
              <div class="border-t border-gray-400 pt-1 font-bold text-navy">रक्कम घेणाऱ्याची स्वाक्षरी</div>
              <div class="text-[10px] text-gray-500">Receiver's Signature</div>
            </div>
          </div>
        </div>
      `;
    }

    function openExpenseVoucherModal(expenseId, isGeneralTx = false) {
      let vData = null;
      if (isGeneralTx) {
        const tx = (state.trustGeneralTx || []).find(x => x.id === expenseId);
        if (!tx) return;
        vData = {
          voucherNo: tx.refNo || `TR-VCH-${tx.id.slice(-4)}`,
          date: tx.date,
          vendor: tx.party || '-',
          paymentMode: tx.mode || 'Cash',
          contextTitle: `सामान्य ट्रस्ट खर्च (FY ${getFinancialYearFromDate(tx.date)})`,
          status: 'पूर्ण भरले',
          category: `${tx.category}: ${tx.title}`,
          amount: Number(tx.amount) || 0,
          advance: 0,
          billImg: tx.billImg || ''
        };
      } else {
        const ex = (state.budget.expenses || []).find(x => x.id === expenseId);
        if (!ex) return;
        const sam = getActiveSammelan();
        vData = {
          voucherNo: ex.voucherNo || `VCH-${sam.year}-${String(ex.id).slice(-3)}`,
          date: ex.billDate || new Date().toLocaleDateString('mr-IN'),
          vendor: ex.vendor || '-',
          paymentMode: ex.paymentMode || 'Cash',
          contextTitle: sam.title,
          status: ex.status || 'बाकी',
          category: ex.category,
          amount: Number(ex.actual) || Number(ex.estimated) || 0,
          advance: Number(ex.advance) || 0,
          billImg: ex.billImg || ''
        };
      }
      openProDocModal('🧾 अधिकृत पेमेंट व्हाउचर (Payment Voucher)', buildPaymentVoucherHTML(vData), `Voucher_${vData.voucherNo}`);
    }

    // ==================== 2. 80G CERTIFICATE & FORM 10BE EXPORT ====================
    function open80GCertificateModal(donationId) {
      const record = (state.registrations.donations || []).find(x => x.id === donationId);
      if (!record) return;
      const td = state.trustDetails || {};
      const sam = getActiveSammelan();
      const org = getOrgLeadership();

      const certHtml = `
        <div class="border-2 border-navy rounded-xl p-5 bg-white text-gray-900 relative overflow-hidden">
          <div class="h-1.5 royal-bar -mx-5 -mt-5 mb-4"></div>
          <div class="flex items-center gap-3 border-b-2 border-gold/60 pb-3 mb-4">
            <img src="${OFFICIAL_LOGO_URL}" alt="लोगो" class="w-14 h-14 object-contain shrink-0" />
            <div class="flex-1">
              <div class="text-[10px] font-bold uppercase tracking-wider text-bhagwa-dark">DONATION & SECTION 80G TAX EXEMPTION CERTIFICATE</div>
              <h2 class="text-lg font-bold text-navy">${esc(td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust')}</h2>
              <div class="text-[11px] font-semibold text-gray-700">
                Trust Reg. No.: ${esc(td.regNo || 'GUJ/23664/AHMEDABAD')} • Society Reg. No.: ${esc(td.societyRegNo || 'F/23245/Ahmedabad')} (Dt. ${esc(td.societyRegDate || '30/10/2026')})
              </div>
              <div class="text-[11px] font-bold text-emerald-800 mt-0.5">
                Trust PAN: ${esc(td.panNo || 'अद्याप प्रविष्ट नाही')} • 12A / 80G Reg. No.: ${esc(td.cert80G || 'अद्याप प्रविष्ट नाही')}
              </div>
              ${td.officeAddress ? `<div class="text-[10px] text-gray-600">${esc(td.officeAddress)}</div>` : ''}
            </div>
          </div>

          <div class="flex justify-between text-xs bg-navy-subtle px-3 py-2 rounded-lg border border-navy/15 mb-4">
            <div>प्रमाणपत्र / पावती क्र.: <strong class="font-mono text-navy">${esc(record.receiptNo || '-')}</strong></div>
            <div>दिनांक: <strong>${esc(record.date || new Date().toLocaleDateString('mr-IN'))}</strong></div>
          </div>

          <div class="space-y-2.5 text-xs leading-relaxed mb-4">
            <p>प्रमाणित करण्यात येते की, खालील देणगीदाराकडून <strong>${esc(td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust')}</strong> ला खालीलप्रमाणे स्वेच्छा देणगी प्राप्त झाली आहे:</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-lg bg-gray-50 border border-gray-200">
              <div><span class="text-gray-500 block">देणगीदाराचे नाव (Donor Name):</span><strong class="text-sm">${esc(record.name)}</strong></div>
              <div><span class="text-gray-500 block">देणगीदाराचा PAN क्र. (Donor PAN):</span><strong class="font-mono text-navy">${esc(record.donorPan || 'Not Provided')}</strong></div>
              <div><span class="text-gray-500 block">मोबाईल क्र.:</span><strong>${esc(record.mobile || '-')}</strong></div>
              <div><span class="text-gray-500 block">पेमेंट माध्यम व स्थिती:</span><strong>${esc(record.mode)} — ${record.status === 'Paid' ? 'प्राप्त (Paid)' : 'बाकी (Pending)'}</strong></div>
              <div class="sm:col-span-2"><span class="text-gray-500 block">पत्ता (Donor Address):</span><strong>${esc(record.donorAddress || '-')}</strong></div>
              <div class="sm:col-span-2"><span class="text-gray-500 block">देणगीचा हेतू व संमेलन:</span><strong>${esc(record.purpose)} (${esc(sam.title)})</strong></div>
            </div>
            <div class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <span class="font-bold text-emerald-900">प्राप्त देणगी रक्कम (Donation Amount):</span>
              <span class="text-lg font-bold text-emerald-900">${formatINR(record.amount)}</span>
            </div>
            <p class="text-[11px] text-gray-600 italic">
              * आयकर कायदा कलम 80G अंतर्गत कर सवलत ही ट्रस्टच्या वैध 80G नोंदणी व Form 10BE (Income Tax Portal) च्या अधीन राहील.
            </p>
          </div>

          <div class="flex items-end justify-between pt-6 mt-4 border-t border-dashed border-gray-300 text-xs">
            <div>
              <div class="text-[11px] text-gray-500">स्वीकारणारे: <strong>${esc(record.receiverName || '-')}</strong></div>
            </div>
            <div class="text-right">
              <div class="h-6"></div>
              <div class="border-t border-gray-400 pt-1 font-bold text-navy">अधिकृत स्वाक्षरी (अध्यक्ष / खजिनदार)</div>
              <div class="text-[10px] text-gray-500">${esc(org.presidentName || '')} / ${esc(org.treasurerName || '')}</div>
            </div>
          </div>
        </div>
      `;
      openProDocModal('📜 80G देणगी प्रमाणपत्र (80G Certificate)', certHtml, `80G_Cert_${record.receiptNo || 'DON'}`);
    }

    function exportForm10BECSV(fyStr = 'ALL') {
      ensureMultiSammelanState(state);
      const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const rows = [
        ['Form 10BD / 10BE Donor Data Export', (state.trustDetails && state.trustDetails.trustNameEnglish) || 'Sindhudurg Mitra Mandal Trust', 'FY: ' + fyStr],
        ['Receipt No', 'Date', 'Financial Year', 'Sammelan / Source', 'Donor Name', 'Donor PAN', 'Donor Address', 'Mobile', 'Donation Type / Purpose', 'Mode', 'Amount (INR)']
      ];
      (state.sammelans || []).forEach(sam => {
        ((sam.registrations && sam.registrations.donations) || []).filter(d => d.status === 'Paid').forEach(d => {
          const fy = getFinancialYearFromDate(d.isoDate || d.date, sam.year);
          if (fyStr !== 'ALL' && fy !== fyStr) return;
          rows.push([d.receiptNo || '', d.date || '', fy, sam.title, d.name || '', d.donorPan || '', d.donorAddress || '', d.mobile || '', d.purpose || '', d.mode || '', Number(d.amount) || 0]);
        });
      });
      (state.trustGeneralTx || []).filter(t => t.type === 'income' && String(t.category || '').includes('देणगी')).forEach(t => {
        const fy = getFinancialYearFromDate(t.date);
        if (fyStr !== 'ALL' && fy !== fyStr) return;
        rows.push([t.refNo || '', t.date || '', fy, 'सामान्य ट्रस्ट देणगी', t.party || '', t.pan || '', t.address || '', '', t.title || '', t.mode || '', Number(t.amount) || 0]);
      });
      const csvContent = '\uFEFF' + rows.map(r => r.map(csvEsc).join(',')).join('\n');
      triggerBlobDownload(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }), `Form_10BE_Donors_${fyStr}.csv`);
      showToast('✔ Form 10BD / 10BE साठी देणगीदार CSV फाईल डाउनलोड झाली!');
    }

    // ==================== 3. FINANCIAL YEAR (FY) CONSOLIDATED REPORT ENGINE ====================
    function getFinancialYearFromDate(dateStr, fallbackYear = 2027) {
      let y = 0, m = 0;
      const s = String(dateStr || '').trim();
      const isoM = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (isoM) {
        y = parseInt(isoM[1], 10);
        m = parseInt(isoM[2], 10);
      } else {
        const dmy = s.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
        if (dmy) {
          m = parseInt(dmy[2], 10);
          y = parseInt(dmy[3], 10);
        }
      }
      if (!y) {
        // Fallback: January sammelan of year Y falls in FY (Y-1)-Y
        const fyStart = (Number(fallbackYear) || 2027) - 1;
        return `${fyStart}-${String((fyStart + 1) % 100).padStart(2, '0')}`;
      }
      const startYr = m >= 4 ? y : (y - 1);
      return `${startYr}-${String((startYr + 1) % 100).padStart(2, '0')}`;
    }

    function getAllAvailableFYs() {
      const set = new Set(['2026-27', '2027-28', '2028-29']);
      (state.sammelans || []).forEach(sam => {
        set.add(getFinancialYearFromDate(sam.eventDateISO, sam.year));
      });
      (state.trustGeneralTx || []).forEach(tx => {
        if (tx.date) set.add(getFinancialYearFromDate(tx.date));
      });
      return Array.from(set).sort().reverse();
    }

    function computeFYConsolidatedData(fy) {
      let samVargani = 0, samDonations = 0, samOther = 0, samExpenses = 0;
      let genIncome = 0, genExpenses = 0;
      const samBreakdown = [];

      (state.sammelans || []).forEach(sam => {
        const samFY = getFinancialYearFromDate(sam.eventDateISO, sam.year);
        if (fy !== 'ALL' && samFY !== fy) return;
        const m = computeSammelanMetrics(sam);
        samVargani += m.varganiPaid;
        samDonations += m.donationsPaid;
        samOther += m.otherDonations;
        samExpenses += m.totalActual;
        samBreakdown.push({ id: sam.id, title: sam.title, status: sam.status, income: m.currentYearIncome, expense: m.totalActual, net: m.currentYearIncome - m.totalActual });
      });

      const genList = (state.trustGeneralTx || []).filter(tx => fy === 'ALL' || getFinancialYearFromDate(tx.date) === fy);
      genList.forEach(tx => {
        const amt = Number(tx.amount) || 0;
        if (tx.type === 'income') genIncome += amt;
        else genExpenses += amt;
      });

      const totalIncome = samVargani + samDonations + samOther + genIncome;
      const totalExpense = samExpenses + genExpenses;
      const surplus = totalIncome - totalExpense;
      return { fy, samVargani, samDonations, samOther, samExpenses, genIncome, genExpenses, totalIncome, totalExpense, surplus, samBreakdown, genList };
    }

    function addTrustGeneralTx() {
      if (!isKhajindarOrAdmin()) { showToast('फक्त अध्यक्ष किंवा खजिनदार नोंद करू शकतात.', true); return; }
      const title = requireInput('gtx-title', 'व्यवहाराचा तपशील');
      if (!title) return;
      const amount = Math.max(0, Number(document.getElementById('gtx-amount')?.value) || 0);
      if (amount <= 0) { showToast('कृपया योग्य रक्कम टाका.', true); return; }

      const newTx = {
        id: uid('GTX'),
        type: document.getElementById('gtx-type')?.value || 'expense',
        category: document.getElementById('gtx-cat')?.value || 'कार्यालयीन खर्च',
        date: document.getElementById('gtx-date')?.value || new Date().toISOString().slice(0, 10),
        title,
        party: (document.getElementById('gtx-party')?.value || '').trim(),
        mode: document.getElementById('gtx-mode')?.value || 'Bank Transfer',
        refNo: (document.getElementById('gtx-ref')?.value || '').trim(),
        amount,
        billImg: '',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      ensureTrustProState(state);
      state.trustGeneralTx.unshift(newTx);
      appendAuditLog('CREATE', 'GeneralTx', `सामान्य ट्रस्ट व्यवहार (${newTx.type === 'income' ? 'जमा' : 'खर्च'}): ${title} — ${formatINR(amount)}`);
      saveState();
      renderAll();
      showToast('✔ सामान्य ट्रस्ट व्यवहार नोंदवला गेला');
    }

    function deleteTrustGeneralTx(id) {
      if (!isAdminRole()) { showToast('फक्त अध्यक्ष (Admin) व्यवहार हटवू शकतात.', true); return; }
      openConfirmModal('व्यवहार हटवायचा का?', 'हा सामान्य ट्रस्ट व्यवहार कायमचा काढायचा का?', () => {
        markDeleted(id);
        state.trustGeneralTx = (state.trustGeneralTx || []).filter(x => x.id !== id);
        appendAuditLog('DELETE', 'GeneralTx', `सामान्य ट्रस्ट व्यवहार हटवला: ${id}`);
        saveState();
        renderAll();
        showToast('व्यवहार हटवला गेला');
      });
    }

    function printFYConsolidatedReport(fy) {
      const data = computeFYConsolidatedData(fy);
      const td = state.trustDetails || {};
      const org = getOrgLeadership();
      const repHtml = `
        <div class="p-2 space-y-4 bg-white text-gray-900">
          <div class="border-b-2 border-navy pb-3 flex items-center gap-3">
            <img src="${OFFICIAL_LOGO_URL}" class="w-14 h-14 object-contain" />
            <div>
              <div class="text-[10px] font-bold uppercase text-bhagwa-dark">FINANCIAL YEAR CONSOLIDATED INCOME & EXPENDITURE STATEMENT</div>
              <h1 class="text-lg font-bold text-navy">${esc(td.trustNameEnglish || 'Sindhudurg Mitra Mandal Trust')}</h1>
              <div class="text-xs text-gray-700">Trust Reg. No.: ${esc(td.regNo || 'GUJ/23664/AHMEDABAD')} | Society Reg. No.: ${esc(td.societyRegNo || 'F/23245/Ahmedabad')}${td.panNo ? ' | PAN: ' + esc(td.panNo) : ''}</div>
              <div class="text-xs font-bold text-emerald-800 mt-0.5">आर्थिक वर्ष (Financial Year): ${fy === 'ALL' ? 'सर्व आर्थिक वर्षे एकत्रित' : 'FY ' + esc(fy) + ' (1 April – 31 March)'}</div>
            </div>
          </div>
          <table class="w-full text-xs border-collapse border border-gray-300">
            <thead class="bg-gray-100">
              <tr><th class="border border-gray-300 py-2 px-3 text-left">विभाग / तपशील (Head of Account)</th><th class="border border-gray-300 py-2 px-3 text-right">जमा (Income ₹)</th><th class="border border-gray-300 py-2 px-3 text-right">खर्च (Expenditure ₹)</th></tr>
            </thead>
            <tbody>
              <tr><td class="border border-gray-300 py-2 px-3">१. संमेलन वर्गणी संकलन (Sammelan Vargani)</td><td class="border border-gray-300 py-2 px-3 text-right">${formatINR(data.samVargani)}</td><td class="border border-gray-300 py-2 px-3 text-right">—</td></tr>
              <tr><td class="border border-gray-300 py-2 px-3">२. संमेलन देणगी व प्रायोजकत्व (Sammelan Donations & Other)</td><td class="border border-gray-300 py-2 px-3 text-right">${formatINR(data.samDonations + data.samOther)}</td><td class="border border-gray-300 py-2 px-3 text-right">—</td></tr>
              <tr><td class="border border-gray-300 py-2 px-3">३. सामान्य ट्रस्ट जमा (बँक व्याज, इतर देणग्या इ.)</td><td class="border border-gray-300 py-2 px-3 text-right">${formatINR(data.genIncome)}</td><td class="border border-gray-300 py-2 px-3 text-right">—</td></tr>
              <tr><td class="border border-gray-300 py-2 px-3">४. वार्षिक संमेलन प्रत्यक्ष खर्च (Sammelan Expenses)</td><td class="border border-gray-300 py-2 px-3 text-right">—</td><td class="border border-gray-300 py-2 px-3 text-right">${formatINR(data.samExpenses)}</td></tr>
              <tr><td class="border border-gray-300 py-2 px-3">५. सामान्य ट्रस्ट / कार्यालयीन / ऑडिट खर्च (General Trust Expenses)</td><td class="border border-gray-300 py-2 px-3 text-right">—</td><td class="border border-gray-300 py-2 px-3 text-right">${formatINR(data.genExpenses)}</td></tr>
              <tr class="bg-navy-subtle font-bold text-navy text-sm">
                <td class="border border-gray-300 py-2.5 px-3">एकूण बेरीज (Grand Total)</td>
                <td class="border border-gray-300 py-2.5 px-3 text-right">${formatINR(data.totalIncome)}</td>
                <td class="border border-gray-300 py-2.5 px-3 text-right">${formatINR(data.totalExpense)}</td>
              </tr>
              <tr class="bg-emerald-50 font-bold text-sm">
                <td colspan="2" class="border border-gray-300 py-2.5 px-3 text-right">${data.surplus >= 0 ? 'निव्वळ शिल्लक (Net Surplus):' : 'निव्वळ तूट (Net Deficit):'}</td>
                <td class="border border-gray-300 py-2.5 px-3 text-right ${data.surplus >= 0 ? 'text-emerald-800' : 'text-red-700'}">${formatINR(data.surplus)}</td>
              </tr>
            </tbody>
          </table>
          <div class="grid grid-cols-4 gap-4 pt-10 text-center text-xs">
            <div><div class="border-t border-gray-400 pt-1 font-bold">खजिनदार</div><div class="text-[10px]">${esc(org.treasurerName || '')}</div></div>
            <div><div class="border-t border-gray-400 pt-1 font-bold">सेक्रेटरी</div><div class="text-[10px]">${esc(org.secretaryName || '')}</div></div>
            <div><div class="border-t border-gray-400 pt-1 font-bold">अध्यक्ष</div><div class="text-[10px]">${esc(org.presidentName || '')}</div></div>
            <div><div class="border-t border-gray-400 pt-1 font-bold">लेखापरीक्षक (CA)</div><div class="text-[10px]">शिक्का व स्वाक्षरी</div></div>
          </div>
        </div>
      `;
      printMode = 'pro_doc';
      document.getElementById('print-report-container').innerHTML = repHtml;
      setTimeout(() => window.print(), 80);
    }

    // ==================== 4. BANK VS. CASH-IN-HAND RECONCILIATION ====================
    function computeBankVsCashSummary() {
      ensureTrustProState(state);
      const cfg = state.trustBankConfig || { openingBank: 0, openingCash: 0 };
      let bankIncome = 0, cashIncome = 0, bankExpense = 0, cashExpense = 0;

      (state.sammelans || []).forEach(sam => {
        const reg = sam.registrations || {};
        (reg.vargani || []).filter(v => v.status === 'Paid').forEach(v => {
          const a = getVarganiParts(v).totalAmt;
          if (String(v.mode || 'Cash').toLowerCase() === 'cash') cashIncome += a;
          else bankIncome += a;
        });
        (reg.donations || []).filter(d => d.status === 'Paid').forEach(d => {
          const a = Number(d.amount) || 0;
          if (String(d.mode || 'Cash').toLowerCase() === 'cash') cashIncome += a;
          else bankIncome += a;
        });
        ((sam.budget && sam.budget.expenses) || []).forEach(e => {
          const a = Number(e.actual) || 0;
          if (a <= 0) return;
          if (String(e.paymentMode || 'Cash').toLowerCase() === 'cash') cashExpense += a;
          else bankExpense += a;
        });
      });

      (state.trustGeneralTx || []).forEach(tx => {
        const a = Number(tx.amount) || 0;
        const isCash = String(tx.mode || 'Cash').toLowerCase() === 'cash';
        if (tx.type === 'income') {
          if (isCash) cashIncome += a; else bankIncome += a;
        } else {
          if (isCash) cashExpense += a; else bankExpense += a;
        }
      });

      let cashDepositedToBank = 0, cashWithdrawnFromBank = 0, bankInterest = 0, bankCharges = 0;
      (state.bankCashLedger || []).forEach(entry => {
        const a = Number(entry.amount) || 0;
        if (entry.entryType === 'deposit_to_bank') cashDepositedToBank += a;
        else if (entry.entryType === 'withdraw_to_cash') cashWithdrawnFromBank += a;
        else if (entry.entryType === 'bank_interest') bankInterest += a;
        else if (entry.entryType === 'bank_charges') bankCharges += a;
      });

      const openingBank = Number(cfg.openingBank) || 0;
      const openingCash = Number(cfg.openingCash) || 0;
      const currentBankBalance = openingBank + bankIncome + cashDepositedToBank + bankInterest - bankExpense - cashWithdrawnFromBank - bankCharges;
      const currentCashBalance = openingCash + cashIncome + cashWithdrawnFromBank - cashExpense - cashDepositedToBank;

      return {
        openingBank, openingCash, bankIncome, cashIncome, bankExpense, cashExpense,
        cashDepositedToBank, cashWithdrawnFromBank, bankInterest, bankCharges,
        currentBankBalance, currentCashBalance,
        totalLiquidFunds: currentBankBalance + currentCashBalance
      };
    }

    function updateTrustOpeningBalances() {
      if (!isKhajindarOrAdmin()) return;
      ensureTrustProState(state);
      state.trustBankConfig.openingBank = Number(document.getElementById('bc-open-bank')?.value) || 0;
      state.trustBankConfig.openingCash = Number(document.getElementById('bc-open-cash')?.value) || 0;
      appendAuditLog('UPDATE', 'BankCash', `आरंभिक शिल्लक अपडेट: बँक ${formatINR(state.trustBankConfig.openingBank)}, रोख ${formatINR(state.trustBankConfig.openingCash)}`);
      saveState();
      renderAll();
      showToast('✔ आरंभिक बँक व रोख शिल्लक सेव्ह झाली');
    }

    function addBankCashEntry() {
      if (!isKhajindarOrAdmin()) { showToast('फक्त अध्यक्ष किंवा खजिनदार नोंद करू शकतात.', true); return; }
      const amount = Math.max(0, Number(document.getElementById('bc-amount')?.value) || 0);
      if (amount <= 0) { showToast('कृपया योग्य रक्कम टाका.', true); return; }
      const entry = {
        id: uid('BCL'),
        entryType: document.getElementById('bc-type')?.value || 'deposit_to_bank',
        date: document.getElementById('bc-date')?.value || new Date().toISOString().slice(0, 10),
        amount,
        refNo: (document.getElementById('bc-ref')?.value || '').trim(),
        notes: (document.getElementById('bc-notes')?.value || '').trim(),
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      ensureTrustProState(state);
      state.bankCashLedger.unshift(entry);
      appendAuditLog('CREATE', 'BankCash', `बँक-रोकड व्यवहार (${entry.entryType}): ${formatINR(amount)}`);
      saveState();
      renderAll();
      showToast('✔ बँक / रोकड नोंद सेव्ह झाली');
    }

    function deleteBankCashEntry(id) {
      if (!isAdminRole()) { showToast('फक्त अध्यक्ष (Admin) नोंद हटवू शकतात.', true); return; }
      markDeleted(id);
      state.bankCashLedger = (state.bankCashLedger || []).filter(x => x.id !== id);
      appendAuditLog('DELETE', 'BankCash', `बँक-रोकड नोंद हटवली: ${id}`);
      saveState();
      renderAll();
      showToast('नोंद हटवली गेली');
    }

    // ==================== 5. TRUST ASSETS & INVENTORY REGISTER ====================
    function addTrustAsset() {
      if (!isKhajindarOrAdmin()) { showToast('फक्त अध्यक्ष किंवा खजिनदार मालमत्ता जोडू शकतात.', true); return; }
      const name = requireInput('ast-name', 'वस्तूचे नाव');
      if (!name) return;
      const item = {
        id: uid('AST'),
        name,
        category: document.getElementById('ast-cat')?.value || 'कार्यक्रम साहित्य',
        qty: Math.max(1, Number(document.getElementById('ast-qty')?.value) || 1),
        purchaseDate: document.getElementById('ast-date')?.value || new Date().toISOString().slice(0, 10),
        value: Math.max(0, Number(document.getElementById('ast-val')?.value) || 0),
        custodian: (document.getElementById('ast-cust')?.value || '').trim(),
        location: (document.getElementById('ast-loc')?.value || '').trim(),
        condition: document.getElementById('ast-cond')?.value || 'चांगली स्थिती',
        updatedAt: Date.now()
      };
      ensureTrustProState(state);
      state.trustAssets.unshift(item);
      appendAuditLog('CREATE', 'Assets', `मालमत्ता जोडली: ${name} (Qty: ${item.qty}, मूल्य: ${formatINR(item.value)})`);
      saveState();
      renderAll();
      showToast('✔ ट्रस्ट मालमत्ता नोंदवहीत जोडली गेली');
    }

    function deleteTrustAsset(id) {
      if (!isAdminRole()) { showToast('फक्त अध्यक्ष (Admin) मालमत्ता हटवू शकतात.', true); return; }
      markDeleted(id);
      state.trustAssets = (state.trustAssets || []).filter(x => x.id !== id);
      appendAuditLog('DELETE', 'Assets', `मालमत्ता नोंद हटवली: ${id}`);
      saveState();
      renderAll();
      showToast('मालमत्ता नोंद हटवली');
    }

    // ==================== 6. MEETING MINUTES & THARAV NONDVAHI ====================
    let momFormDraft = {
      condolences: [''],
      topics: [
        { topicTitle: 'विषय 1: ', details: '', resolutionNo: 'ठराव क्र. ०१', resolutionText: '', proposer: '', seconder: '', status: 'सर्वानुमते मंजूर' }
      ],
      workItems: [
        { task: '', responsible: '', dueDate: '', status: 'सुरू आहे' }
      ],
      editingId: null
    };

    function syncMomDraftFromDOM() {
      const condInputs = document.querySelectorAll('.mom-cond-input');
      if (condInputs.length) {
        momFormDraft.condolences = Array.from(condInputs).map(el => el.value);
      }
      const topicCards = document.querySelectorAll('.mom-topic-card');
      if (topicCards.length) {
        momFormDraft.topics = Array.from(topicCards).map(card => ({
          topicTitle: card.querySelector('.mom-t-title')?.value || '',
          details: card.querySelector('.mom-t-details')?.value || '',
          resolutionNo: card.querySelector('.mom-t-resno')?.value || '',
          resolutionText: card.querySelector('.mom-t-restext')?.value || '',
          proposer: card.querySelector('.mom-t-proposer')?.value || '',
          seconder: card.querySelector('.mom-t-seconder')?.value || '',
          status: card.querySelector('.mom-t-status')?.value || 'सर्वानुमते मंजूर'
        }));
      }
      const workRows = document.querySelectorAll('.mom-work-row');
      if (workRows.length) {
        momFormDraft.workItems = Array.from(workRows).map(row => ({
          task: row.querySelector('.mom-w-task')?.value || '',
          responsible: row.querySelector('.mom-w-resp')?.value || '',
          dueDate: row.querySelector('.mom-w-due')?.value || '',
          status: row.querySelector('.mom-w-status')?.value || 'सुरू आहे'
        }));
      }
    }

    function addMomCondolenceRow() {
      syncMomDraftFromDOM();
      momFormDraft.condolences.push('');
      renderAll();
    }

    function removeMomCondolenceRow(idx) {
      syncMomDraftFromDOM();
      momFormDraft.condolences.splice(idx, 1);
      if (!momFormDraft.condolences.length) momFormDraft.condolences.push('');
      renderAll();
    }

    function addMomTopicRow() {
      syncMomDraftFromDOM();
      const nextNum = String(momFormDraft.topics.length + 1).padStart(2, '0');
      const marathiDigits = nextNum.replace(/0/g,'०').replace(/1/g,'१').replace(/2/g,'२').replace(/3/g,'३').replace(/4/g,'४').replace(/5/g,'५').replace(/6/g,'६').replace(/7/g,'७').replace(/8/g,'८').replace(/9/g,'९');
      momFormDraft.topics.push({
        topicTitle: `विषय ${momFormDraft.topics.length + 1}: `,
        details: '',
        resolutionNo: `ठराव क्र. ${marathiDigits}`,
        resolutionText: '',
        proposer: '',
        seconder: '',
        status: 'सर्वानुमते मंजूर'
      });
      renderAll();
    }

    function removeMomTopicRow(idx) {
      syncMomDraftFromDOM();
      if (momFormDraft.topics.length <= 1) { showToast('किमान १ विषय / ठराव आवश्यक आहे.', true); return; }
      momFormDraft.topics.splice(idx, 1);
      renderAll();
    }

    function addMomWorkRow() {
      syncMomDraftFromDOM();
      momFormDraft.workItems.push({ task: '', responsible: '', dueDate: '', status: 'सुरू आहे' });
      renderAll();
    }

    function removeMomWorkRow(idx) {
      syncMomDraftFromDOM();
      if (momFormDraft.workItems.length <= 1) { showToast('किमान १ काम नोंद आवश्यक आहे.', true); return; }
      momFormDraft.workItems.splice(idx, 1);
      renderAll();
    }

    function resetMomFormDraft() {
      momFormDraft = {
        condolences: [''],
        topics: [
          { topicTitle: 'विषय 1: ', details: '', resolutionNo: 'ठराव क्र. ०१', resolutionText: '', proposer: '', seconder: '', status: 'सर्वानुमते मंजूर' }
        ],
        workItems: [
          { task: '', responsible: '', dueDate: '', status: 'सुरू आहे' }
        ],
        editingId: null
      };
    }

    function editMeetingMinute(id) {
      if (!isAdminRole()) { showToast('फक्त अध्यक्ष / Admin सभा इतिवृत्त (MOM) एडिट करू शकतात.', true); return; }
      const mom = (state.meetingMinutes || []).find(x => x.id === id);
      if (!mom) return;
      momFormDraft = {
        editingId: mom.id,
        condolences: Array.isArray(mom.condolences) && mom.condolences.length ? [...mom.condolences] : [''],
        topics: Array.isArray(mom.agendaTopics) && mom.agendaTopics.length
          ? mom.agendaTopics.map(t => ({ ...t }))
          : [{ topicTitle: mom.title || 'विषय 1: ', details: mom.details || '', resolutionNo: 'ठराव क्र. ०१', resolutionText: mom.details || '', proposer: '', seconder: '', status: mom.status || 'सर्वानुमते मंजूर' }],
        workItems: Array.isArray(mom.workItems) && mom.workItems.length
          ? mom.workItems.map(w => ({ ...w }))
          : [{ task: '', responsible: '', dueDate: '', status: 'सुरू आहे' }]
      };
      renderAll();
      setTimeout(() => {
        if (document.getElementById('mom-type')) document.getElementById('mom-type').value = mom.meetingType || 'साधारण सभा / कार्यकारिणी सभा (General / Committee Meeting)';
        if (document.getElementById('mom-resno')) document.getElementById('mom-resno').value = mom.resolutionNo || '';
        if (document.getElementById('mom-date')) document.getElementById('mom-date').value = mom.date || '';
        if (document.getElementById('mom-time')) document.getElementById('mom-time').value = mom.timeText || '';
        if (document.getElementById('mom-venue')) document.getElementById('mom-venue').value = mom.venue || '';
        if (document.getElementById('mom-chairperson')) document.getElementById('mom-chairperson').value = mom.chairperson || '';
        if (document.getElementById('mom-attendees')) document.getElementById('mom-attendees').value = mom.attendees || '';
        if (document.getElementById('mom-absent')) document.getElementById('mom-absent').value = mom.absentNote || 'नोंदवहीप्रमाणे';
        if (document.getElementById('mom-cond-title')) document.getElementById('mom-cond-title').value = mom.condolenceTitle || '२. मागील मीटिंग पासून शोक व श्रद्धांजली';
        if (document.getElementById('mom-cond-intro')) document.getElementById('mom-cond-intro').value = mom.condolenceIntro || '';
        if (document.getElementById('mom-closing')) document.getElementById('mom-closing').value = mom.closingNote || 'अध्यक्षांच्या परवानगीने आभार प्रदर्शन करून सभा समाप्त झाल्याचे जाहीर करण्यात आले.';
        if (document.getElementById('mom-sign-sec')) document.getElementById('mom-sign-sec').value = mom.signSecretary || '';
        if (document.getElementById('mom-sign-treas')) document.getElementById('mom-sign-treas').value = mom.signTreasurer || '';
        if (document.getElementById('mom-sign-pres')) document.getElementById('mom-sign-pres').value = mom.signPresident || '';
        document.getElementById('mom-form-box')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
      showToast('MOM एडिट मोड सुरू झाला — बदल करून सेव्ह करा');
    }

    function addMeetingMinute() {
      if (!isAdminRole()) { showToast('फक्त अध्यक्ष / Admin सभा इतिवृत्त (MOM) जोडू किंवा एडिट करू शकतात.', true); return; }
      syncMomDraftFromDOM();
      const org = getOrgLeadership();
      const dateVal = document.getElementById('mom-date')?.value || new Date().toISOString().slice(0, 10);
      const ddMMyy = dateVal.includes('-') ? `${dateVal.slice(8,10)}-${dateVal.slice(5,7)}-${dateVal.slice(2,4)}` : dateVal;
      const venue = requireInput('mom-venue', 'सभेचे ठिकाण');
      if (!venue) return;
      const attendees = requireInput('mom-attendees', 'उपस्थित कार्यकारिणी मंडळी व कार्यकर्ते');
      if (!attendees) return;

      const cleanCondolences = momFormDraft.condolences.map(s => s.trim()).filter(Boolean);
      const cleanTopics = momFormDraft.topics
        .map(t => ({
          topicTitle: (t.topicTitle || '').trim(),
          details: (t.details || '').trim(),
          resolutionNo: (t.resolutionNo || '').trim(),
          resolutionText: (t.resolutionText || '').trim(),
          proposer: (t.proposer || '').trim(),
          seconder: (t.seconder || '').trim(),
          status: (t.status || 'सर्वानुमते मंजूर').trim()
        }))
        .filter(t => t.topicTitle || t.details || t.resolutionText);

      if (!cleanTopics.length) {
        showToast('किमान १ विषय व ठराव भरणे आवश्यक आहे.', true);
        return;
      }

      const cleanWorkItems = momFormDraft.workItems
        .map(w => ({
          task: (w.task || '').trim(),
          responsible: (w.responsible || '').trim(),
          dueDate: (w.dueDate || '').trim(),
          status: (w.status || 'सुरू आहे').trim()
        }))
        .filter(w => w.task || w.responsible);

      const resolutionNo = (document.getElementById('mom-resno')?.value || '').trim() || `MOM/2026-27 / ${ddMMyy}`;
      const meetingType = document.getElementById('mom-type')?.value || 'साधारण सभा / कार्यकारिणी सभा (General / Committee Meeting)';
      const timeText = (document.getElementById('mom-time')?.value || '').trim() || 'वेळः संध्याकाळी ५:०० वाजता';
      const chairperson = (document.getElementById('mom-chairperson')?.value || '').trim() || org.presidentName || '';
      const absentNote = (document.getElementById('mom-absent')?.value || '').trim() || 'नोंदवहीप्रमाणे';
      const condolenceTitle = (document.getElementById('mom-cond-title')?.value || '').trim() || '२. मागील मीटिंग पासून शोक व श्रद्धांजली';
      const condolenceIntro = (document.getElementById('mom-cond-intro')?.value || '').trim();
      const closingNote = (document.getElementById('mom-closing')?.value || '').trim() || 'अध्यक्षांच्या परवानगीने आभार प्रदर्शन करून सभा समाप्त झाल्याचे जाहीर करण्यात आले.';
      const signSecretary = (document.getElementById('mom-sign-sec')?.value || '').trim() || org.secretaryName || 'श्री हेमंत राणे';
      const signTreasurer = (document.getElementById('mom-sign-treas')?.value || '').trim() || org.treasurerName || 'श्री सुधीर पेडणेकर';
      const signPresident = (document.getElementById('mom-sign-pres')?.value || '').trim() || org.presidentName || 'श्री संतोष विश्वास गावडे';

      const summaryTitle = `${meetingType.split('(')[0].trim()} इतिवृत्त (${ddMMyy})`;
      const summaryDetails = cleanTopics.map(t => `${t.topicTitle} — ${t.resolutionNo}: ${t.resolutionText || t.details}`).join('\n');

      ensureTrustProState(state);
      const isEdit = Boolean(momFormDraft.editingId);
      const existing = isEdit ? state.meetingMinutes.find(x => x.id === momFormDraft.editingId) : null;

      const momObj = {
        id: isEdit && existing ? existing.id : uid('MOM'),
        resolutionNo,
        meetingType,
        date: dateVal,
        timeText,
        venue,
        chairperson,
        attendees,
        absentNote,
        condolenceTitle,
        condolenceIntro,
        condolences: cleanCondolences,
        agendaTopics: cleanTopics,
        workItems: cleanWorkItems,
        closingNote,
        signSecretary,
        signTreasurer,
        signPresident,
        title: summaryTitle,
        details: summaryDetails,
        status: 'सर्वानुमते मंजूर (Approved)',
        createdAt: existing ? existing.createdAt : Date.now(),
        updatedAt: Date.now()
      };

      if (isEdit && existing) {
        state.meetingMinutes = state.meetingMinutes.map(x => x.id === existing.id ? momObj : x);
        appendAuditLog('UPDATE', 'MOM', `सभा इतिवृत्त अपडेट केले (${momObj.resolutionNo})`);
      } else {
        state.meetingMinutes.unshift(momObj);
        appendAuditLog('CREATE', 'MOM', `नवीन सभा इतिवृत्त व ठराव नोंदवला (${momObj.resolutionNo})`);
      }

      resetMomFormDraft();
      saveState();
      renderAll();
      showToast(isEdit ? '✔ सभा इतिवृत्त अपडेट झाले' : '✔ अधिकृत सभा इतिवृत्त (MOM) सेव्ह झाले');
      openTharavPrintModal(momObj.id);
    }

    function deleteMeetingMinute(id) {
      if (!isAdminRole()) { showToast('फक्त अध्यक्ष (Admin) ठराव हटवू शकतात.', true); return; }
      markDeleted(id);
      state.meetingMinutes = (state.meetingMinutes || []).filter(x => x.id !== id);
      appendAuditLog('DELETE', 'MOM', `सभा इतिवृत्त हटवले: ${id}`);
      saveState();
      renderAll();
      showToast('सभा इतिवृत्त हटवले गेले');
    }

    function formatMomDisplayDate(dStr) {
      if (!dStr) return '';
      if (/^\d{4}-\d{2}-\d{2}$/.test(dStr)) {
        const [y, m, d] = dStr.split('-');
        return `${d}/${m}/${y}`;
      }
      return dStr;
    }

    function openTharavPrintModal(id) {
      const mom = (state.meetingMinutes || []).find(x => x.id === id);
      if (!mom) return;
      const td = state.trustDetails || {};
      const org = getOrgLeadership();
      const dispDate = formatMomDisplayDate(mom.date);
      const condolences = Array.isArray(mom.condolences) ? mom.condolences : [];
      const topics = Array.isArray(mom.agendaTopics) && mom.agendaTopics.length
        ? mom.agendaTopics
        : [{ topicTitle: mom.title || 'विषय', details: mom.details || '', resolutionNo: 'ठराव क्र. ०१', resolutionText: mom.details || '', proposer: '', seconder: '', status: mom.status || 'सर्वानुमते मंजूर' }];
      const workItems = Array.isArray(mom.workItems) ? mom.workItems : [];

      const tharavHtml = `
        <div class="border-2 border-navy rounded-xl p-5 sm:p-6 bg-white text-gray-900 space-y-4 text-xs leading-relaxed">
          <!-- Official Letterhead Header matching Sindhudurg_Trust_MOM PDF -->
          <div class="text-center border-b-2 border-navy pb-3">
            <div class="text-[11px] font-bold text-bhagwa-dark tracking-wide">॥ जय शिवाजी ॥ OFFICIAL MINUTES OF MEETING &amp; RESOLUTIONS</div>
            <div class="flex items-center justify-center gap-3 mt-1">
              <img src="${OFFICIAL_LOGO_URL}" class="w-12 h-12 object-contain shrink-0" />
              <div class="text-left sm:text-center">
                <h2 class="text-base sm:text-lg font-bold text-navy uppercase">${esc(td.trustNameEnglish || 'SINDHUDURG MITRA MANDAL TRUST, AHMEDABAD')}</h2>
                <div class="text-[11px] text-gray-700 font-semibold">
                  Trust Reg. No.: ${esc(td.regNo || 'GUJ/23664/AHMEDABAD')} | Society Reg. No.: ${esc(td.societyRegNo || 'F/23245/Ahmedabad')} (Dt. ${esc(td.societyRegDate || '30/10/2026')})
                </div>
              </div>
            </div>
          </div>

          <!-- Metadata Grid Table -->
          <table class="w-full border-collapse border border-gray-300 text-xs">
            <tbody>
              <tr class="border-b border-gray-300">
                <td class="p-2 font-bold bg-navy-subtle text-navy w-1/3 border-r border-gray-300">सभेचा प्रकार (Meeting Type)</td>
                <td class="p-2 font-semibold">${esc(mom.meetingType)}</td>
              </tr>
              <tr class="border-b border-gray-300">
                <td class="p-2 font-bold bg-navy-subtle text-navy border-r border-gray-300">सभा क्रमांक (MOM / Ref. No.)</td>
                <td class="p-2 font-mono font-bold text-navy">${esc(mom.resolutionNo)}</td>
              </tr>
              <tr class="border-b border-gray-300">
                <td class="p-2 font-bold bg-navy-subtle text-navy border-r border-gray-300">दिनांक व वेळ (Date &amp; Time)</td>
                <td class="p-2"><strong>${esc(dispDate)}</strong> ${mom.timeText ? `| ${esc(mom.timeText)}` : ''}</td>
              </tr>
              <tr class="border-b border-gray-300">
                <td class="p-2 font-bold bg-navy-subtle text-navy border-r border-gray-300">सभेचे ठिकाण (Venue)</td>
                <td class="p-2 font-semibold">${esc(mom.venue)}</td>
              </tr>
              <tr>
                <td class="p-2 font-bold bg-navy-subtle text-navy border-r border-gray-300">सभेचे अध्यक्ष (Chairperson)</td>
                <td class="p-2 font-bold">${esc(mom.chairperson || org.presidentName || '')}</td>
              </tr>
            </tbody>
          </table>

          <div class="text-center font-bold text-sm text-navy bg-amber-50 border border-amber-300 py-1.5 rounded">
            MINUTES OF MEETING (MOM) / सभा इतिवृत्त व ठराव
          </div>

          <!-- Section 1: Attendees -->
          <div class="space-y-1">
            <h4 class="font-bold text-navy text-sm">१. उपस्थित कार्यकारिणी मंडळी व कार्यकर्ते</h4>
            <div class="p-2.5 rounded bg-gray-50 border border-gray-200 whitespace-pre-line">${esc(mom.attendees)}</div>
            <div class="text-[11px] text-gray-600"><strong>अनुपस्थित / रजाः</strong> ${esc(mom.absentNote || 'नोंदवहीप्रमाणे')}</div>
          </div>

          <!-- Section 2: Condolences (Optional) -->
          ${condolences.length ? `
          <div class="space-y-1">
            <h4 class="font-bold text-navy text-sm">${esc(mom.condolenceTitle || '२. मागील मीटिंग पासून शोक व श्रद्धांजली')}</h4>
            ${mom.condolenceIntro ? `<p class="text-gray-700">${esc(mom.condolenceIntro)}</p>` : ''}
            <div class="p-2.5 rounded bg-gray-50 border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-1">
              ${condolences.map((c, i) => `<div>${i + 1}) ${esc(c)}</div>`).join('')}
            </div>
          </div>` : ''}

          <!-- Section 3: Resolutions -->
          <div class="space-y-2.5">
            <h4 class="font-bold text-navy text-sm">${condolences.length ? '३.' : '२.'} पूर्ण झालेली कामे, विषय व ठराव (Resolutions)</h4>
            ${topics.map(t => `
              <div class="p-3 rounded-lg border border-gray-300 bg-white space-y-1.5 print-break-inside-avoid">
                <div class="font-bold text-navy text-xs sm:text-sm">${esc(t.topicTitle)}</div>
                ${t.details ? `<div><strong>तपशील / चर्चाः</strong> <span class="whitespace-pre-line">${esc(t.details)}</span></div>` : ''}
                ${(t.resolutionNo || t.resolutionText) ? `
                  <div class="p-2 rounded bg-emerald-50/70 border border-emerald-200">
                    <strong>${esc(t.resolutionNo || 'ठराव')}:</strong> <span class="font-semibold">${esc(t.resolutionText)}</span>
                    <div class="flex flex-wrap items-center justify-between gap-2 mt-1 text-[11px] text-gray-700">
                      <span>${t.proposer ? `<strong>सूचकः</strong> ${esc(t.proposer)}` : ''} ${t.seconder ? `&nbsp;&nbsp;<strong>अनुमोदकः</strong> ${esc(t.seconder)}` : ''}</span>
                      <span class="font-bold text-emerald-800">✓ ${esc(t.status || 'सर्वानुमते मंजूर')}</span>
                    </div>
                  </div>` : ''}
              </div>
            `).join('')}
          </div>

          <!-- Section 4: Work Allocation Table -->
          ${workItems.length ? `
          <div class="space-y-1.5 print-break-inside-avoid">
            <h4 class="font-bold text-navy text-sm">${condolences.length ? '४.' : '३.'} कामाचे वाटप व पुढील कार्यवाही (Work Allocation)</h4>
            <table class="w-full border-collapse border border-gray-300 text-[11px]">
              <thead>
                <tr class="bg-navy text-white">
                  <th class="p-1.5 border border-gray-300 text-center w-8">क्र.</th>
                  <th class="p-1.5 border border-gray-300 text-left">कामाचा तपशील (Work / Action Item)</th>
                  <th class="p-1.5 border border-gray-300 text-left w-1/3">जबाबदार व्यक्ती</th>
                  <th class="p-1.5 border border-gray-300 text-center w-20">अंतिम तारीख</th>
                  <th class="p-1.5 border border-gray-300 text-center w-20">स्थिती</th>
                </tr>
              </thead>
              <tbody>
                ${workItems.map((w, idx) => `
                  <tr class="border-b border-gray-300">
                    <td class="p-1.5 border border-gray-300 text-center font-bold">${idx + 1}</td>
                    <td class="p-1.5 border border-gray-300">${esc(w.task)}</td>
                    <td class="p-1.5 border border-gray-300 font-semibold">${esc(w.responsible)}</td>
                    <td class="p-1.5 border border-gray-300 text-center">${esc(w.dueDate || '—')}</td>
                    <td class="p-1.5 border border-gray-300 text-center font-bold ${w.status === 'पूर्ण' ? 'text-emerald-700' : 'text-amber-800'}">${esc(w.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>` : ''}

          <!-- Closing & Three Signatures -->
          <div class="pt-2 text-xs font-medium text-gray-800">
            ${esc(mom.closingNote || 'अध्यक्षांच्या परवानगीने आभार प्रदर्शन करून सभा समाप्त झाल्याचे जाहीर करण्यात आले.')}
          </div>
          <div class="grid grid-cols-3 gap-4 pt-10 mt-4 border-t border-dashed border-gray-300 text-center text-xs print-break-inside-avoid">
            <div>
              <div class="border-t border-gray-500 pt-1 font-bold text-navy">सेक्रेटरी (Secretary)</div>
              <div class="text-[11px] font-semibold mt-0.5">${esc(mom.signSecretary || org.secretaryName || 'श्री हेमंत राणे')}</div>
            </div>
            <div>
              <div class="border-t border-gray-500 pt-1 font-bold text-navy">खजिनदार (Treasurer)</div>
              <div class="text-[11px] font-semibold mt-0.5">${esc(mom.signTreasurer || org.treasurerName || 'श्री सुधीर पेडणेकर')}</div>
            </div>
            <div>
              <div class="border-t border-gray-500 pt-1 font-bold text-navy">अध्यक्ष (President)</div>
              <div class="text-[11px] font-semibold mt-0.5">${esc(mom.signPresident || org.presidentName || 'श्री संतोष विश्वास गावडे')}</div>
            </div>
          </div>
        </div>
      `;
      const safeFile = (mom.resolutionNo || 'MOM').replace(/[^a-zA-Z0-9_-]+/g, '_');
      openProDocModal(`📜 अधिकृत सभा इतिवृत्त (${mom.resolutionNo})`, tharavHtml, `Sindhudurg_Trust_${safeFile}`);
    }

    // ==================== 7. ANNUAL COMPLIANCE & AUDIT REMINDERS ====================
    function updateComplianceStatus(id, statusVal) {
      ensureTrustProState(state);
      const item = state.complianceReminders.find(x => x.id === id);
      if (!item) return;
      item.status = statusVal;
      item.updatedAt = Date.now();
      appendAuditLog('UPDATE', 'Compliance', `कायदेशीर स्मरणपत्र स्थिती (${item.title}): ${statusVal}`);
      saveState();
      renderAll();
    }

    function addComplianceReminder() {
      if (!isKhajindarOrAdmin()) return;
      const title = requireInput('cmp-title', 'कार्याचा विषय');
      if (!title) return;
      ensureTrustProState(state);
      state.complianceReminders.push({
        id: uid('CMP'),
        title,
        authority: (document.getElementById('cmp-auth')?.value || '').trim() || 'Trust Compliance',
        dueDate: (document.getElementById('cmp-due')?.value || '').trim() || '-',
        status: 'बाकी',
        notes: (document.getElementById('cmp-notes')?.value || '').trim(),
        updatedAt: Date.now()
      });
      saveState();
      renderAll();
      showToast('✔ नवीन स्मरणपत्र जोडले गेले');
    }

    function deleteComplianceReminder(id) {
      if (!isAdminRole()) return;
      markDeleted(id);
      state.complianceReminders = (state.complianceReminders || []).filter(x => x.id !== id);
      saveState();
      renderAll();
    }

    // ==================== OVERRIDE PAGE 6 WITH FULL 6-TAB TRUST PRO & AUDIT HUB ====================
    const _v7RenderPage6SammelansOnly = renderPage6SammelansAndAudit;

    function setPage6SubTab(tabKey) {
      page6SubTab = tabKey;
      renderAll();
    }

    function renderPage6FYTab() {
      const fys = getAllAvailableFYs();
      if (selectedFY !== 'ALL' && !fys.includes(selectedFY)) selectedFY = fys[0] || '2026-27';
      const data = computeFYConsolidatedData(selectedFY);

      return `
        <div class="space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-navy-subtle/70 border border-navy/20">
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <strong class="text-navy">आर्थिक वर्ष निवडा (Financial Year):</strong>
              <select onchange="selectedFY=this.value; renderAll();" class="px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold text-navy">
                ${fys.map(f => `<option value="${f}" ${selectedFY === f ? 'selected' : ''}>FY ${f} (1 Apr – 31 Mar)</option>`).join('')}
                <option value="ALL" ${selectedFY === 'ALL' ? 'selected' : ''}>सर्व आर्थिक वर्षे एकत्रित (All FYs)</option>
              </select>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="printFYConsolidatedReport('${selectedFY}')" class="px-3.5 py-1.5 text-xs font-bold text-white bg-navy rounded-full hover:bg-navy-light">
                🖨️ FY ऑडिट अहवाल प्रिंट / PDF
              </button>
              <button type="button" onclick="exportForm10BECSV('${selectedFY}')" class="px-3.5 py-1.5 text-xs font-bold text-emerald-900 bg-emerald-100 border border-emerald-300 rounded-full hover:bg-emerald-200">
                ⬇ Form 10BD/10BE (80G) CSV
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <div class="text-emerald-800 font-semibold">एकूण FY उत्पन्न (Total Income)</div>
              <div class="text-lg font-bold text-emerald-900 mt-0.5">${formatINR(data.totalIncome)}</div>
              <div class="text-[10px] text-emerald-700">संमेलन: ${formatINR(data.samVargani + data.samDonations + data.samOther)} • सामान्य: ${formatINR(data.genIncome)}</div>
            </div>
            <div class="p-3.5 rounded-xl bg-red-50 border border-red-200">
              <div class="text-red-800 font-semibold">एकूण FY खर्च (Total Expense)</div>
              <div class="text-lg font-bold text-red-900 mt-0.5">${formatINR(data.totalExpense)}</div>
              <div class="text-[10px] text-red-700">संमेलन: ${formatINR(data.samExpenses)} • सामान्य: ${formatINR(data.genExpenses)}</div>
            </div>
            <div class="p-3.5 rounded-xl bg-navy-subtle border border-navy/20">
              <div class="text-navy font-semibold">FY निव्वळ शिल्लक / तूट</div>
              <div class="text-lg font-bold ${data.surplus >= 0 ? 'text-emerald-800' : 'text-red-700'} mt-0.5">${formatINR(data.surplus)}</div>
              <div class="text-[10px] text-gray-600">CA Audit Surplus / Deficit</div>
            </div>
            <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
              <div class="text-amber-900 font-semibold">या FY मधील संमेलने</div>
              <div class="text-lg font-bold text-amber-950 mt-0.5">${data.samBreakdown.length} संमेलन</div>
              <div class="text-[10px] text-amber-800">सामान्य व्यवहार: ${data.genList.length} नोंदी</div>
            </div>
          </div>

          <!-- Add General Non-Sammelan Trust Transaction -->
          <div class="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-2.5">
            <h3 class="text-sm font-bold text-navy">+ संमेलनाशिवाय सामान्य ट्रस्ट जमा / खर्च जोडा (Non-Sammelan Trust Entry)</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
              <select id="gtx-type" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg font-semibold">
                <option value="expense">🔴 सामान्य ट्रस्ट खर्च (Expense)</option>
                <option value="income">🟢 सामान्य ट्रस्ट जमा (Income)</option>
              </select>
              <select id="gtx-cat" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg">
                <option value="कार्यालयीन / स्टेशनरी खर्च">कार्यालयीन / स्टेशनरी खर्च</option>
                <option value="CA ऑडिट / कायदेशीर शुल्क">CA ऑडिट / कायदेशीर शुल्क</option>
                <option value="बँक व्याज (Bank Interest)">बँक व्याज (Bank Interest)</option>
                <option value="सामान्य ट्रस्ट देणगी">सामान्य ट्रस्ट देणगी</option>
                <option value="सामाजिक उपक्रम / मदत">सामाजिक उपक्रम / मदत</option>
                <option value="इतर ट्रस्ट व्यवहार">इतर ट्रस्ट व्यवहार</option>
              </select>
              <input id="gtx-date" type="date" value="${new Date().toISOString().slice(0, 10)}" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="gtx-amount" type="number" min="0" placeholder="रक्कम (₹) *" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="gtx-title" type="text" placeholder="तपशील (उदा. CA ऑडिट फी / बँक व्याज) *" class="sm:col-span-2 px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="gtx-party" type="text" placeholder="व्यक्ती / बँक / संस्था नाव" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <div class="flex gap-1.5">
                <select id="gtx-mode" class="w-1/2 px-2 py-2 bg-white border border-gray-300 rounded-lg">
                  <option value="Bank Transfer">Bank</option>
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                </select>
                <input id="gtx-ref" type="text" placeholder="Ref/बिल क्र." class="w-1/2 px-2 py-2 bg-white border border-gray-300 rounded-lg font-mono" />
              </div>
              <button type="button" onclick="addTrustGeneralTx()" class="sm:col-span-2 lg:col-span-4 py-2 text-xs font-bold text-white bg-navy rounded-full hover:bg-navy-light">
                + सामान्य ट्रस्ट व्यवहार सेव्ह करा
              </button>
            </div>
          </div>

          <div class="overflow-x-auto border border-gray-200 rounded-xl">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th class="py-2 px-2.5">दिनांक</th>
                  <th class="py-2 px-2.5">प्रकार</th>
                  <th class="py-2 px-2.5">विभाग व तपशील</th>
                  <th class="py-2 px-2.5">पार्टी / रेफरन्स</th>
                  <th class="py-2 px-2.5">माध्यम</th>
                  <th class="py-2 px-2.5 text-right">रक्कम (₹)</th>
                  <th class="py-2 px-2.5 text-right">बिल / व्हाउचर</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${data.genList.length ? data.genList.map(tx => `
                  <tr>
                    <td class="py-2 px-2.5 whitespace-nowrap">${esc(tx.date)}</td>
                    <td class="py-2 px-2.5"><span class="px-2 py-0.5 rounded font-bold ${tx.type === 'income' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">${tx.type === 'income' ? 'जमा' : 'खर्च'}</span></td>
                    <td class="py-2 px-2.5"><div class="font-semibold">${esc(tx.title)}</div><div class="text-[10px] text-gray-500">${esc(tx.category)}</div></td>
                    <td class="py-2 px-2.5">${esc(tx.party || '-')} ${tx.refNo ? `<span class="font-mono text-[10px] text-navy">(${esc(tx.refNo)})</span>` : ''}</td>
                    <td class="py-2 px-2.5">${esc(tx.mode)}</td>
                    <td class="py-2 px-2.5 text-right font-bold ${tx.type === 'income' ? 'text-emerald-700' : 'text-red-700'}">${formatINR(tx.amount)}</td>
                    <td class="py-2 px-2.5 text-right whitespace-nowrap space-x-1">
                      ${tx.type === 'expense' ? `
                        <label class="inline-block cursor-pointer px-2 py-0.5 text-[11px] rounded border ${tx.billImg ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-gray-50 text-gray-700 border-gray-300'}">
                          ${tx.billImg ? '📎 ✔' : '📎 बिल'}
                          <input type="file" accept="image/*" class="hidden" onchange="uploadExpenseBillImage('${tx.id}', this, true)" />
                        </label>
                        <button type="button" onclick="openExpenseVoucherModal('${tx.id}', true)" class="px-2 py-0.5 text-[11px] font-semibold text-navy bg-navy-subtle border border-navy/20 rounded">🧾 व्हाउचर</button>
                      ` : ''}
                      ${isAdminRole() ? `<button type="button" onclick="deleteTrustGeneralTx('${tx.id}')" class="text-red-600 px-1">✕</button>` : ''}
                    </td>
                  </tr>`).join('') : '<tr><td colspan="7" class="py-4 text-center text-gray-400">या आर्थिक वर्षात अद्याप सामान्य ट्रस्ट व्यवहार नाहीत.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function renderPage6BankCashTab() {
      const bc = computeBankVsCashSummary();
      const typeLabels = {
        deposit_to_bank: '🏦 रोख बँकेत भरले (Cash → Bank)',
        withdraw_to_cash: '💵 बँकेतून रोख काढले (Bank → Cash)',
        bank_interest: '📈 बँक व्याज जमा (Bank Interest)',
        bank_charges: '📉 बँक शुल्क वजा (Bank Charges)'
      };
      return `
        <div class="space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div class="p-4 rounded-xl bg-indigo-50 border-2 border-indigo-200">
              <div class="text-indigo-900 font-bold">🏦 सध्याची बँक शिल्लक (Current Bank Balance)</div>
              <div class="text-2xl font-bold text-indigo-950 mt-1">${formatINR(bc.currentBankBalance)}</div>
              <div class="text-[11px] text-indigo-700 mt-1">UPI/बँक जमा: ${formatINR(bc.bankIncome)} • बँक जमा रोख: ${formatINR(bc.cashDepositedToBank)} • बँक खर्च: ${formatINR(bc.bankExpense)}</div>
            </div>
            <div class="p-4 rounded-xl bg-amber-50 border-2 border-amber-200">
              <div class="text-amber-900 font-bold">💵 सध्याची हातातील रोकड (Cash-in-Hand)</div>
              <div class="text-2xl font-bold text-amber-950 mt-1">${formatINR(bc.currentCashBalance)}</div>
              <div class="text-[11px] text-amber-800 mt-1">रोख जमा: ${formatINR(bc.cashIncome)} • रोख खर्च: ${formatINR(bc.cashExpense)} • बँकेत भरले: ${formatINR(bc.cashDepositedToBank)}</div>
            </div>
            <div class="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-200">
              <div class="text-emerald-900 font-bold">💰 एकूण उपलब्ध ट्रस्ट निधी (Bank + Cash)</div>
              <div class="text-2xl font-bold text-emerald-900 mt-1">${formatINR(bc.totalLiquidFunds)}</div>
              <div class="text-[11px] text-emerald-700 mt-1">बँक व्याज: ${formatINR(bc.bankInterest)} • बँक शुल्क: ${formatINR(bc.bankCharges)}</div>
            </div>
          </div>

          <!-- Opening Bank & Cash Setup -->
          <div class="p-4 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-wrap items-end gap-3 text-xs">
            <div>
              <label class="block font-semibold text-gray-700 mb-1">आरंभिक बँक शिल्लक (Opening Bank ₹)</label>
              <input id="bc-open-bank" type="number" value="${bc.openingBank}" class="px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold w-40" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 mb-1">आरंभिक रोख शिल्लक (Opening Cash ₹)</label>
              <input id="bc-open-cash" type="number" value="${bc.openingCash}" class="px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold w-40" />
            </div>
            <button type="button" onclick="updateTrustOpeningBalances()" class="px-4 py-2 text-xs font-bold text-white bg-navy rounded-full hover:bg-navy-light">
              ✔ आरंभिक शिल्लक अपडेट करा
            </button>
          </div>

          <!-- Add Bank <-> Cash Entry -->
          <div class="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-2.5 text-xs">
            <h3 class="text-sm font-bold text-navy">+ बँक-रोकड व्यवहार जोडा (Cash Deposit / Withdrawal / Bank Interest)</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              <select id="bc-type" class="lg:col-span-2 px-2.5 py-2 bg-white border border-gray-300 rounded-lg font-semibold">
                <option value="deposit_to_bank">🏦 रोख बँकेत भरले (Cash → Bank)</option>
                <option value="withdraw_to_cash">💵 बँकेतून रोख काढले (Bank → Cash)</option>
                <option value="bank_interest">📈 बँक व्याज जमा (Bank Interest)</option>
                <option value="bank_charges">📉 बँक शुल्क वजा (Bank Charges)</option>
              </select>
              <input id="bc-date" type="date" value="${new Date().toISOString().slice(0, 10)}" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="bc-amount" type="number" min="0" placeholder="रक्कम (₹) *" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="bc-ref" type="text" placeholder="स्लिप / UTR क्र." class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg font-mono" />
              <input id="bc-notes" type="text" placeholder="शेरा / तपशील (उदा. खजिनदारांनी बँकेत रोख जमा केली)" class="sm:col-span-2 lg:col-span-4 px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <button type="button" onclick="addBankCashEntry()" class="py-2 font-bold text-white bg-navy rounded-full hover:bg-navy-light">+ नोंद सेव्ह करा</button>
            </div>
          </div>

          <div class="overflow-x-auto border border-gray-200 rounded-xl">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="bg-gray-50 border-b border-gray-200">
                <tr><th class="py-2 px-2.5">दिनांक</th><th class="py-2 px-2.5">व्यवहार प्रकार</th><th class="py-2 px-2.5">स्लिप / Ref</th><th class="py-2 px-2.5">शेरा</th><th class="py-2 px-2.5 text-right">रक्कम (₹)</th><th class="py-2 px-2"></th></tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${(state.bankCashLedger || []).length ? state.bankCashLedger.map(e => `
                  <tr>
                    <td class="py-2 px-2.5">${esc(e.date)}</td>
                    <td class="py-2 px-2.5 font-semibold">${typeLabels[e.entryType] || esc(e.entryType)}</td>
                    <td class="py-2 px-2.5 font-mono">${esc(e.refNo || '-')}</td>
                    <td class="py-2 px-2.5">${esc(e.notes || '-')}</td>
                    <td class="py-2 px-2.5 text-right font-bold text-navy">${formatINR(e.amount)}</td>
                    <td class="py-2 px-2 text-right">${isAdminRole() ? `<button type="button" onclick="deleteBankCashEntry('${e.id}')" class="text-red-600">✕</button>` : ''}</td>
                  </tr>`).join('') : '<tr><td colspan="6" class="py-4 text-center text-gray-400">अद्याप कोणतीही बँक-रोकड हस्तांतरण नोंद नाही.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function renderPage6AssetsTab() {
      const assets = state.trustAssets || [];
      const totalVal = assets.reduce((s, a) => s + (Number(a.value) || 0), 0);
      return `
        <div class="space-y-5">
          <div class="p-4 rounded-xl bg-navy-subtle/70 border border-navy/20 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div><strong class="text-sm text-navy">📦 ट्रस्ट मालमत्ता व साहित्य नोंदवही (Assets & Inventory Register)</strong><div class="text-gray-600">ट्रस्टच्या मालकीच्या कायमस्वरूपी वस्तू, खरेदी मूल्य व ताब्याचा तपशील.</div></div>
            <div class="text-right"><div class="text-gray-600">एकूण मालमत्ता मूल्य</div><div class="text-lg font-bold text-navy">${formatINR(totalVal)} (${assets.length} वस्तू)</div></div>
          </div>

          <div class="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-2.5 text-xs">
            <h3 class="text-sm font-bold text-navy">+ नवीन ट्रस्ट मालमत्ता / साहित्य जोडा</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <input id="ast-name" type="text" placeholder="वस्तूचे नाव (उदा. स्टेज बॅनर / माईक सेट) *" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <select id="ast-cat" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg">
                <option value="कार्यक्रम साहित्य">कार्यक्रम साहित्य</option>
                <option value="फर्निचर व भांडी">फर्निचर व भांडी</option>
                <option value="इलेक्ट्रॉनिक / साउंड">इलेक्ट्रॉनिक / साउंड</option>
                <option value="कार्यालयीन साहित्य">कार्यालयीन साहित्य</option>
              </select>
              <input id="ast-qty" type="number" min="1" value="1" placeholder="संख्या (Qty)" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="ast-val" type="number" min="0" placeholder="खरेदी किंमत (₹)" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="ast-date" type="date" value="${new Date().toISOString().slice(0, 10)}" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="ast-cust" type="text" placeholder="कोणाकडे ठेवले आहे (Custodian नाव व मो.)" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="ast-loc" type="text" placeholder="ठिकाण (उदा. ऑफिस / पालडी)" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <select id="ast-cond" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg">
                <option value="चांगली स्थिती">चांगली स्थिती (Good)</option>
                <option value="दुरुस्ती आवश्यक">दुरुस्ती आवश्यक</option>
                <option value="निरुपयोगी / बाद">निरुपयोगी / बाद</option>
              </select>
              <button type="button" onclick="addTrustAsset()" class="sm:col-span-2 lg:col-span-4 py-2 font-bold text-white bg-navy rounded-full hover:bg-navy-light">+ मालमत्ता सेव्ह करा</button>
            </div>
          </div>

          <div class="overflow-x-auto border border-gray-200 rounded-xl">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="bg-gray-50 border-b border-gray-200">
                <tr><th class="py-2 px-2.5">वस्तू व प्रकार</th><th class="py-2 px-2.5">संख्या</th><th class="py-2 px-2.5">खरेदी दिनांक</th><th class="py-2 px-2.5">ताबा (Custodian) व ठिकाण</th><th class="py-2 px-2.5">स्थिती</th><th class="py-2 px-2.5 text-right">मूल्य (₹)</th><th class="py-2 px-2"></th></tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${assets.length ? assets.map(a => `
                  <tr>
                    <td class="py-2 px-2.5"><div class="font-semibold">${esc(a.name)}</div><div class="text-[10px] text-gray-500">${esc(a.category)}</div></td>
                    <td class="py-2 px-2.5 font-semibold">${a.qty}</td>
                    <td class="py-2 px-2.5">${esc(a.purchaseDate || '-')}</td>
                    <td class="py-2 px-2.5">${esc(a.custodian || '-')} ${a.location ? `(${esc(a.location)})` : ''}</td>
                    <td class="py-2 px-2.5">${esc(a.condition)}</td>
                    <td class="py-2 px-2.5 text-right font-bold text-navy">${formatINR(a.value)}</td>
                    <td class="py-2 px-2 text-right">${isAdminRole() ? `<button type="button" onclick="deleteTrustAsset('${a.id}')" class="text-red-600">✕</button>` : ''}</td>
                  </tr>`).join('') : '<tr><td colspan="7" class="py-4 text-center text-gray-400">अद्याप कोणतीही ट्रस्ट मालमत्ता नोंदवलेली नाही.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function renderPage6MOMTab() {
      const list = state.meetingMinutes || [];
      const org = getOrgLeadership();
      const todayIso = new Date().toISOString().slice(0, 10);
      const defaultRef = `MOM/2026-27 / ${todayIso.slice(8,10)}-${todayIso.slice(5,7)}-${todayIso.slice(2,4)}`;
      const canEditMom = isAdminRole();

      const adminFormHtml = canEditMom ? `
          <!-- Audit Importance Notice Banner -->
          <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 leading-relaxed">
            <strong>⚖️ ट्रस्ट ऑडिटसाठी महत्त्वपूर्ण (Trust Audit Compliance):</strong> ट्रस्ट नोंदणी (<span class="font-mono font-bold">GUJ/23664/AHMEDABAD</span>) झाल्यानंतर वार्षिक CA ऑडिट, बँक खाते संचालन, खर्चाची मंजुरी व चॅरिटी कमिशनर अहवालासाठी <strong>अधिकृत सभा इतिवृत्त व ठराव (MOM &amp; Resolutions)</strong> अनिवार्य असतात. फक्त <strong>अध्यक्ष / Admin</strong> नवीन MOM जोडू किंवा एडिट करू शकतात.
          </div>

          <!-- Structured MOM Form matching Sindhudurg_Trust_MOM___2026-27___06-12-26.pdf -->
          <div id="mom-form-box" class="p-4 sm:p-5 rounded-xl border-2 border-navy/25 bg-gray-50 space-y-4 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2.5">
              <div>
                <h3 class="text-sm sm:text-base font-bold text-navy">
                  ${momFormDraft.editingId ? '✏️ सभा इतिवृत्त एडिट करा (Edit Official MOM)' : '+ नवीन अधिकृत सभा इतिवृत्त व ठराव नोंदवा (Admin Only)'}
                </h3>
                <p class="text-[11px] text-gray-500">सेव्ह केल्यावर सर्व सदस्य, कार्यकर्ता व खजिनदार यांना ही अधिकृत प्रत पाहता येईल.</p>
              </div>
              ${momFormDraft.editingId ? `<button type="button" onclick="resetMomFormDraft(); renderAll();" class="px-3 py-1 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-full">नवीन फॉर्म उघडा</button>` : ''}
            </div>

            <!-- 1. Basic Meeting Metadata -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">सभेचा प्रकार (Meeting Type) *</label>
                <select id="mom-type" class="w-full px-2.5 py-2 bg-white border border-gray-300 rounded-lg font-semibold">
                  <option value="साधारण सभा / कार्यकारिणी सभा (General / Committee Meeting)">साधारण सभा / कार्यकारिणी सभा</option>
                  <option value="कार्यकारिणी सभा (Committee Meeting)">कार्यकारिणी सभा (Committee)</option>
                  <option value="वार्षिक सर्वसाधारण सभा (AGM)">वार्षिक सर्वसाधारण सभा (AGM)</option>
                  <option value="विशेष सभा (Special Meeting)">विशेष सभा (Special Meeting)</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">सभा क्रमांक (MOM / Ref. No.) *</label>
                <input id="mom-resno" type="text" value="${defaultRef}" placeholder="उदा. MOM/2026-27 / 06-12-26" class="w-full px-2.5 py-2 bg-white border border-gray-300 rounded-lg font-mono font-bold text-navy" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">सभा दिनांक (Date) *</label>
                <input id="mom-date" type="date" value="${todayIso}" class="w-full px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">वार व वेळ (Day &amp; Time)</label>
                <input id="mom-time" type="text" value="वेळः रविवार, संध्याकाळी ५:०० वाजता" placeholder="वेळः रविवार, संध्याकाळी ५:०० वाजता" class="w-full px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">सभेचे ठिकाण (Venue) *</label>
                <input id="mom-venue" type="text" value="श्री गणपती मंदिर, मेघाणी नगर, अहमदाबाद" placeholder="सभेचे ठिकाण" class="w-full px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">सभेचे अध्यक्ष (Chairperson) *</label>
                <input id="mom-chairperson" type="text" value="${esc(org.presidentName || 'श्री संतोष विश्वास गावडे')}" placeholder="सभेचे अध्यक्ष नाव" class="w-full px-2.5 py-2 bg-white border border-gray-300 rounded-lg font-semibold" />
              </div>
            </div>

            <!-- 2. Attendees -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div class="sm:col-span-2">
                <label class="block font-semibold text-gray-700 mb-1">१. उपस्थित कार्यकारिणी मंडळी व कार्यकर्ते (नावे व एकूण संख्या) *</label>
                <textarea id="mom-attendees" rows="2" placeholder="उदा. १. रविकांत गावडे, २. सुधीर पेडणेकर, ... (एकूण उपस्थितीः 15 सदस्य)" class="w-full px-2.5 py-2 bg-white border border-gray-300 rounded-lg"></textarea>
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">अनुपस्थित / रजा</label>
                <input id="mom-absent" type="text" value="नोंदवहीप्रमाणे" class="w-full px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              </div>
            </div>

            <!-- 3. Condolences (Optional) -->
            <div class="p-3 rounded-lg bg-white border border-gray-200 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-bold text-navy">२. शोक व श्रद्धांजली नोंदी (असल्यास — रिकामे ठेवल्यास प्रिंटवर येणार नाही)</span>
                <button type="button" onclick="addMomCondolenceRow()" class="px-2.5 py-1 text-[11px] font-bold text-navy bg-navy-subtle border border-navy/20 rounded-full hover:bg-navy hover:text-white">+ नाव जोडा</button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input id="mom-cond-title" type="text" value="२. मागील मीटिंग पासून शोक व श्रद्धांजली" class="px-2.5 py-1.5 bg-gray-50 border border-gray-300 rounded-lg font-semibold" />
                <input id="mom-cond-intro" type="text" placeholder="प्रस्तावना ओळ (उदा. मागील मीटिंग पासून निधन पावलेले सभासद व आप्तः)" class="px-2.5 py-1.5 bg-gray-50 border border-gray-300 rounded-lg" />
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${momFormDraft.condolences.map((c, idx) => `
                  <div class="flex items-center gap-1.5">
                    <span class="text-gray-500 font-bold w-5">${idx + 1})</span>
                    <input type="text" value="${esc(c)}" placeholder="निधन पावलेल्या सभासदाचे / आप्ताचे नाव व विभाग" class="mom-cond-input flex-1 px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg" />
                    <button type="button" onclick="removeMomCondolenceRow(${idx})" class="px-2 py-1 text-red-600 hover:bg-red-50 rounded">✕</button>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- 4. Agenda Topics & Resolutions -->
            <div class="p-3 rounded-lg bg-white border border-gray-200 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-bold text-navy">३. सभेतील विषय, चर्चा व मंजूर ठराव (Resolutions) *</span>
                <button type="button" onclick="addMomTopicRow()" class="px-3 py-1 text-[11px] font-bold text-white bg-navy rounded-full hover:bg-navy-light">+ नवीन विषय / ठराव जोडा</button>
              </div>
              <div class="space-y-3">
                ${momFormDraft.topics.map((t, idx) => `
                  <div class="mom-topic-card p-3 rounded-lg bg-gray-50 border border-gray-300 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-bold text-navy">विषय व ठराव #${idx + 1}</span>
                      <button type="button" onclick="removeMomTopicRow(${idx})" class="text-xs text-red-600 font-semibold px-2 py-0.5 hover:bg-red-50 rounded">✕ काढा</button>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input type="text" value="${esc(t.topicTitle)}" placeholder="विषय शीर्षक (उदा. विषय 1: बँक खाते संचालन व खर्चास मंजुरी) *" class="mom-t-title sm:col-span-2 px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg font-bold" />
                      <input type="text" value="${esc(t.resolutionNo)}" placeholder="ठराव क्र. (उदा. ठराव क्र. ०१)" class="mom-t-resno px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg font-mono font-bold text-navy" />
                    </div>
                    <textarea rows="2" placeholder="तपशील / चर्चा (उदा. १) हॉल बुक झालेला आहे. २) पावती बुक प्रिंट झालेली आहे...)" class="mom-t-details w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg">${esc(t.details)}</textarea>
                    <textarea rows="2" placeholder='ठरावाचा मजकूर (उदा. "सदर ठराव सर्वानुमते मंजूर करण्यात आला.") *' class="mom-t-restext w-full px-2.5 py-1.5 bg-emerald-50/40 border border-emerald-300 rounded-lg font-semibold">${esc(t.resolutionText)}</textarea>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input type="text" value="${esc(t.proposer)}" placeholder="सूचक (Proposer नाव)" class="mom-t-proposer px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg" />
                      <input type="text" value="${esc(t.seconder)}" placeholder="अनुमोदक (Seconder नाव)" class="mom-t-seconder px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg" />
                      <select class="mom-t-status px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg font-bold text-emerald-800">
                        <option value="सर्वानुमते मंजूर" ${t.status === 'सर्वानुमते मंजूर' ? 'selected' : ''}>✓ सर्वानुमते मंजूर</option>
                        <option value="बहुमताने मंजूर" ${t.status === 'बहुमताने मंजूर' ? 'selected' : ''}>✓ बहुमताने मंजूर</option>
                        <option value="प्रलंबित (Pending)" ${t.status === 'प्रलंबित (Pending)' ? 'selected' : ''}>⏳ प्रलंबित</option>
                      </select>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- 5. Work Allocation Table -->
            <div class="p-3 rounded-lg bg-white border border-gray-200 space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-bold text-navy">४. कामाचे वाटप व पुढील कार्यवाही (Work Allocation Table)</span>
                <button type="button" onclick="addMomWorkRow()" class="px-3 py-1 text-[11px] font-bold text-navy bg-navy-subtle border border-navy/25 rounded-full hover:bg-navy hover:text-white">+ नवीन काम जोडा</button>
              </div>
              <div class="space-y-2">
                ${momFormDraft.workItems.map((w, idx) => `
                  <div class="mom-work-row grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-lg bg-gray-50 border border-gray-200 items-center">
                    <div class="sm:col-span-5 flex items-center gap-1.5">
                      <span class="font-bold text-navy w-5">${idx + 1}.</span>
                      <input type="text" value="${esc(w.task)}" placeholder="कामाचा तपशील (Work / Action Item)" class="mom-w-task flex-1 px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg" />
                    </div>
                    <div class="sm:col-span-3">
                      <input type="text" value="${esc(w.responsible)}" placeholder="जबाबदार व्यक्ती (उदा. १) नाव, २) नाव)" class="mom-w-resp w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg" />
                    </div>
                    <div class="sm:col-span-2">
                      <input type="text" value="${esc(w.dueDate)}" placeholder="अंतिम तारीख" class="mom-w-due w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg" />
                    </div>
                    <div class="sm:col-span-2 flex items-center gap-1">
                      <select class="mom-w-status flex-1 px-2 py-1.5 bg-white border border-gray-300 rounded-lg font-semibold">
                        <option value="सुरू आहे" ${w.status === 'सुरू आहे' ? 'selected' : ''}>सुरू आहे</option>
                        <option value="बाकी" ${w.status === 'बाकी' ? 'selected' : ''}>बाकी</option>
                        <option value="पूर्ण" ${w.status === 'पूर्ण' ? 'selected' : ''}>पूर्ण</option>
                      </select>
                      <button type="button" onclick="removeMomWorkRow(${idx})" class="px-1.5 py-1 text-red-600 hover:bg-red-50 rounded">✕</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- 6. Closing & Official Signatures -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <div class="sm:col-span-3">
                <label class="block font-semibold text-gray-700 mb-1">सभा समारोप ओळ</label>
                <input id="mom-closing" type="text" value="अध्यक्षांच्या परवानगीने आभार प्रदर्शन करून सभा समाप्त झाल्याचे जाहीर करण्यात आले." class="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">सेक्रेटरी (Secretary) स्वाक्षरी नाव</label>
                <input id="mom-sign-sec" type="text" value="${esc(org.secretaryName || 'श्री हेमंत राणे')}" class="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg font-semibold" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">खजिनदार (Treasurer) स्वाक्षरी नाव</label>
                <input id="mom-sign-treas" type="text" value="${esc(org.treasurerName || 'श्री सुधीर पेडणेकर')}" class="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg font-semibold" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">अध्यक्ष (President) स्वाक्षरी नाव</label>
                <input id="mom-sign-pres" type="text" value="${esc(org.presidentName || 'श्री संतोष विश्वास गावडे')}" class="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg font-semibold" />
              </div>
            </div>

            <button type="button" onclick="addMeetingMinute()" class="w-full py-2.5 text-sm font-bold text-white bg-navy rounded-full hover:bg-navy-light shadow-sm">
              ✔ अधिकृत सभा इतिवृत्त व ठराव (MOM) सेव्ह करा व प्रत पहा
            </button>
          </div>
      ` : `
          <div class="p-3.5 rounded-xl bg-navy-subtle border border-navy/20 text-xs text-navy flex flex-wrap items-center justify-between gap-2">
            <span>📜 <strong>अधिकृत सभा इतिवृत्ते व ठराव (MOM):</strong> सर्व सदस्य व कार्यकर्त्यांना पाहण्यासाठी आणि प्रिंट/PDF डाउनलोड करण्यासाठी उपलब्ध (फक्त अध्यक्ष / Admin नवीन MOM जोडू किंवा एडिट करू शकतात).</span>
          </div>
      `;

      return `
        <div class="space-y-5">
          ${adminFormHtml}

          <!-- Saved MOM Records List (Visible to All Roles) -->
          <div class="space-y-3">
            <h4 class="text-sm font-bold text-navy">📚 अधिकृत सभा इतिवृत्ते व ठराव (${list.length})</h4>
            ${list.length ? list.map(m => {
              const tCount = Array.isArray(m.agendaTopics) ? m.agendaTopics.length : 1;
              const wCount = Array.isArray(m.workItems) ? m.workItems.length : 0;
              return `
              <div class="ufx-card p-4 bg-white border border-gray-200 text-xs space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span class="font-mono font-bold text-navy bg-navy-subtle px-2.5 py-0.5 rounded">${esc(m.resolutionNo)}</span>
                    <strong class="text-sm text-gray-900 ml-1.5">${esc(m.title)}</strong>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <button type="button" onclick="openTharavPrintModal('${m.id}')" class="px-3 py-1 text-xs font-bold text-white bg-navy rounded-full hover:bg-navy-light">🖨️ अधिकृत MOM प्रत / PDF</button>
                    ${canEditMom ? `<button type="button" onclick="editMeetingMinute('${m.id}')" class="px-2.5 py-1 text-xs font-semibold text-navy bg-navy-subtle border border-navy/20 rounded-full hover:bg-navy hover:text-white">✏️ एडिट</button>` : ''}
                    ${canEditMom ? `<button type="button" onclick="deleteMeetingMinute('${m.id}')" class="text-red-600 px-1.5 py-1 hover:bg-red-50 rounded">✕</button>` : ''}
                  </div>
                </div>
                <div class="text-gray-600">
                  📅 <strong>${esc(formatMomDisplayDate(m.date))}</strong> • ${esc(m.meetingType)} • 📍 ${esc(m.venue)} •
                  <span class="font-semibold text-navy">${tCount} ठराव</span> • <span class="font-semibold text-amber-800">${wCount} कामांचे वाटप</span>
                </div>
                <div class="p-2.5 rounded bg-gray-50 border border-gray-200 whitespace-pre-line text-gray-800">${esc(m.details)}</div>
              </div>`;
            }).join('') : '<div class="p-6 text-center text-xs text-gray-400 border border-dashed border-gray-300 rounded-xl">अद्याप कोणतेही सभा इतिवृत्त नोंदवलेले नाही.</div>'}
          </div>
        </div>
      `;
    }

    function renderPage6ComplianceTab() {
      const list = state.complianceReminders || [];
      return `
        <div class="space-y-5">
          <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
            <strong>⏰ नोंदणीकृत गुजरात ट्रस्ट वार्षिक कायदेशीर व ऑडिट स्मरणपत्रे:</strong> दरवर्षी Charity Commissioner व Income Tax विभागाची सर्व कायदेशीर पूर्तता वेळेत पूर्ण करण्यासाठी हा ट्रॅकर वापरा.
          </div>

          <div class="overflow-x-auto border border-gray-200 rounded-xl">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="bg-gray-50 border-b border-gray-200">
                <tr><th class="py-2 px-3">कायदेशीर कार्य (Compliance Task)</th><th class="py-2 px-3">विभाग (Authority)</th><th class="py-2 px-3">अंतिम मुदत (Due Date)</th><th class="py-2 px-3">स्थिती</th><th class="py-2 px-2"></th></tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${list.map(c => `
                  <tr>
                    <td class="py-2.5 px-3"><div class="font-bold text-navy">${esc(c.title)}</div>${c.notes ? `<div class="text-[11px] text-gray-500 mt-0.5">${esc(c.notes)}</div>` : ''}</td>
                    <td class="py-2.5 px-3 text-gray-700">${esc(c.authority)}</td>
                    <td class="py-2.5 px-3 font-semibold text-amber-900 whitespace-nowrap">${esc(c.dueDate)}</td>
                    <td class="py-2.5 px-3 w-36">
                      <select onchange="updateComplianceStatus('${c.id}', this.value)" class="w-full px-2 py-1 text-xs font-bold rounded border ${getStatusBadgeClass(c.status)}">
                        ${['बाकी', 'सुरू आहे', 'पूर्ण'].map(s => `<option value="${s}" ${c.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                      </select>
                    </td>
                    <td class="py-2.5 px-2 text-right">${isAdminRole() ? `<button type="button" onclick="deleteComplianceReminder('${c.id}')" class="text-red-600">✕</button>` : ''}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>

          <div class="p-4 rounded-xl border border-gray-200 bg-gray-50 text-xs space-y-2">
            <h3 class="font-bold text-navy">+ नवीन स्मरणपत्र जोडा (Add Custom Reminder)</h3>
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input id="cmp-title" type="text" placeholder="कार्याचा विषय *" class="sm:col-span-2 px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="cmp-auth" type="text" placeholder="विभाग / संस्था" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="cmp-due" type="text" placeholder="अंतिम तारीख (उदा. 30 सप्टेंबर)" class="px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <input id="cmp-notes" type="text" placeholder="तपशील / टिप (Optional)" class="sm:col-span-3 px-2.5 py-2 bg-white border border-gray-300 rounded-lg" />
              <button type="button" onclick="addComplianceReminder()" class="py-2 font-bold text-white bg-navy rounded-full hover:bg-navy-light">+ जोडा</button>
            </div>
          </div>
        </div>
      `;
    }

    let page6SubCardOpen = false;

    function openPage6SubCard(tabId) {
      page6SubTab = tabId;
      page6SubCardOpen = true;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function closePage6SubCard() {
      page6SubCardOpen = false;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    renderPage6SammelansAndAudit = function() {
      ensureMultiSammelanState(state);
      ensureTrustProState(state);

      if (isKaryakartaRole()) {
        page6SubTab = 'mom';
        return `<div>${renderPage6MOMTab()}</div>`;
      }

      const tabs = [
        {
          id: 'sammelans', label: 'संमेलने व ऑडिट', bg: 'bg-rose-100',
          svg: `<svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="10" width="32" height="30" rx="3" fill="#FFFFFF"/><path d="M8 18h32" stroke="#1F2937"/><path d="M16 6v8M32 6v8" stroke="#1F2937"/><path d="M16 26h4v4h-4zM24 26h4v4h-4zM16 33h8" fill="#FB7185" stroke="#FB7185"/></svg>`
        },
        {
          id: 'fy', label: 'आर्थिक वर्ष (FY)', bg: 'bg-amber-100',
          svg: `<svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="8" width="28" height="32" rx="3" fill="#FFFFFF"/><path d="M16 29v-7M24 29V17M32 29v-10" stroke="#D97706" stroke-width="3"/><path d="M14 34h20" stroke="#94A3B8"/></svg>`
        },
        {
          id: 'bankcash', label: 'बँक व रोकड', bg: 'bg-emerald-100',
          svg: `<svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 19L24 9l16 10H8z" fill="#86EFAC"/><path d="M12 19v13M20 19v13M28 19v13M36 19v13M8 32h32v5H8z" fill="#E2E8F0"/></svg>`
        },
        {
          id: 'assets', label: 'मालमत्ता (Assets)', bg: 'bg-orange-100',
          svg: `<svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 7l15 8v18l-15 8-15-8V15l15-8z" fill="#FED7AA"/><path d="M9 15l15 8 15-8M24 23v18" stroke="#1F2937"/></svg>`
        },
        {
          id: 'mom', label: 'सभा व ठराव (MOM)', bg: 'bg-purple-100',
          svg: `<svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="7" width="22" height="32" rx="2.5" fill="#FFFFFF"/><path d="M15 15h12M15 21h10M15 27h8" stroke="#6B7280"/><path d="M27 31l10-10a2.5 2.5 0 0 1 3.5 3.5L30.5 34.5 25 36l2-5z" fill="#C4B5FD"/></svg>`
        },
        {
          id: 'compliance', label: 'ऑडिट स्मरणपत्रे', bg: 'bg-sky-100',
          svg: `<svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="25" r="14" fill="#BAE6FD"/><path d="M24 17v9l6 4" stroke="#1F2937" stroke-width="2.5"/><path d="M17 7h14M24 7v4" stroke="#1F2937"/></svg>`
        },
        {
          id: 'archive', label: 'Archive व Recovery', bg: 'bg-cyan-100',
          svg: `<svg class="w-9 h-9" viewBox="0 0 48 48" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="10" width="32" height="8" rx="2" fill="#A5F3FC"/><path d="M10 18h28v18a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V18z" fill="#FFFFFF"/><path d="M19 26h10" stroke="#0E7490" stroke-width="2.5"/></svg>`
        }
      ];

      if (!page6SubCardOpen) {
        return `
          <div class="space-y-5 ufx-animate-page">
            <div class="mod-page-header">
              <div class="flex items-center gap-3">
                <span class="mod-icon-badge">📊</span>
                <div>
                  <h2 class="text-lg sm:text-xl font-bold text-navy">६. ट्रस्ट ऑडिट व प्रशासन केंद्र</h2>
                  <p class="text-xs text-gray-500 mt-0.5">कोणताही विभाग उघडण्यासाठी खालील कार्डवर क्लिक करा</p>
                </div>
              </div>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
              ${tabs.map(t => `
                <button type="button" onclick="openPage6SubCard('${t.id}')"
                  class="ufx-card group flex flex-col items-center justify-center text-center p-4 sm:p-5 rounded-2xl border-2 border-stone-200/80 bg-white hover:border-navy/40 hover:shadow-md shadow-xs transition min-h-[152px] sm:min-h-[168px]">
                  <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full ${t.bg} flex items-center justify-center mb-3 shrink-0 transition-transform duration-200 group-hover:scale-105">
                    ${t.svg}
                  </div>
                  <span class="text-xs sm:text-sm font-bold text-navy leading-snug">${t.label}</span>
                </button>`).join('')}
            </div>
          </div>
        `;
      }

      const activeTabObj = tabs.find(t => t.id === page6SubTab) || tabs[0];
      let inner = '';
      if (page6SubTab === 'sammelans') {
        inner = _v7RenderPage6SammelansOnly();
      } else if (page6SubTab === 'mom') {
        inner = renderPage6MOMTab();
      } else if (!isKhajindarOrAdmin()) {
        inner = `<div class="p-8 rounded-xl border border-amber-200 bg-amber-50 text-center space-y-3 text-xs text-gray-700">
          <div class="text-base font-bold text-navy">मर्यादित प्रवेश (Khajindar / Admin Only)</div>
          <p>हा आर्थिक ऑडिट विभाग फक्त <strong>खजिनदार</strong> किंवा <strong>अध्यक्ष / Admin</strong> यांच्यासाठी आहे. सभा इतिवृत्त व ठराव पाहण्यासाठी <strong>'📜 सभा व ठराव'</strong> कार्ड निवडा.</p>
          <div class="flex flex-wrap justify-center gap-2">
            <button type="button" onclick="openPage6SubCard('mom')" class="px-4 py-2 text-xs font-bold text-navy bg-white border border-navy rounded-full">📜 सभा व ठराव पहा</button>
            <button type="button" onclick="openRoleModal()" class="px-4 py-2 text-xs font-bold text-white bg-navy rounded-full">खजिनदार / अध्यक्ष लॉगिन करा</button>
          </div>
        </div>`;
      } else if (page6SubTab === 'fy') {
        inner = renderPage6FYTab();
      } else if (page6SubTab === 'bankcash') {
        inner = renderPage6BankCashTab();
      } else if (page6SubTab === 'assets') {
        inner = renderPage6AssetsTab();
      } else if (page6SubTab === 'compliance') {
        inner = renderPage6ComplianceTab();
      } else if (page6SubTab === 'archive') {
        inner = renderPage6ArchiveTab();
      }

      return `
        <div class="space-y-4 ufx-animate-page">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 bg-white rounded-2xl p-3.5 shadow-xs">
            <button type="button" onclick="closePage6SubCard()"
              class="px-4 py-2 text-xs sm:text-sm font-bold text-white bg-navy hover:bg-navy-light rounded-xl shadow-xs transition">
              ← सर्व ऑडिट विभाग (Back)
            </button>
            <span class="text-xs sm:text-sm font-bold text-navy truncate">${esc(activeTabObj.label)}</span>
          </div>
          ${inner}
        </div>
      `;
    };
