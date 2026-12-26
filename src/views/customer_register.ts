// LIFE-LINK: 8-Step Customer Registration Module
// For Super Distributor & Sub-Users / Staff

export function renderCustomerRegisterPage(currentUser: any): string {
  return `
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 transition-colors">
    <div class="max-w-4xl mx-auto space-y-6">

      <!-- Header & Role Breadcrumb -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div class="flex items-center space-x-2 text-xs font-bold text-red-600 uppercase tracking-wider mb-1">
            <span>LIFE-LINK Registration Center</span>
            <span>•</span>
            <span class="text-slate-500 dark:text-slate-400">${currentUser?.role === 'admin' ? 'Superadmin Mode' : 'Staff Mode'}</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            New Customer &amp; Vehicle Registration
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Official 8-step enrollment protocol. Enters customer record, verifies DL/RC, generates emergency QR, and schedules sticker printing.
          </p>
        </div>
        <div class="flex items-center space-x-2">
          <a href="${currentUser?.role === 'admin' ? '/admin' : '/staff'}" class="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            ← Cancel / Exit
          </a>
        </div>
      </div>

      <!-- Progressive Stepper Bar -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm overflow-x-auto">
        <div class="flex items-center justify-between min-w-[650px] text-xs font-bold">
          <div id="step-nav-1" class="step-nav-item flex items-center space-x-2 text-red-600">
            <span class="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-[11px]">1</span>
            <span>Personal</span>
          </div>
          <div class="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 mx-2"></div>
          <div id="step-nav-2" class="step-nav-item flex items-center space-x-2 text-slate-400">
            <span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-[11px]">2</span>
            <span>Documents (DL/RC)</span>
          </div>
          <div class="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 mx-2"></div>
          <div id="step-nav-3" class="step-nav-item flex items-center space-x-2 text-slate-400">
            <span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-[11px]">3</span>
            <span>Vehicles</span>
          </div>
          <div class="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 mx-2"></div>
          <div id="step-nav-4" class="step-nav-item flex items-center space-x-2 text-slate-400">
            <span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-[11px]">4</span>
            <span>Medical</span>
          </div>
          <div class="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 mx-2"></div>
          <div id="step-nav-5" class="step-nav-item flex items-center space-x-2 text-slate-400">
            <span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-[11px]">5</span>
            <span>Contacts</span>
          </div>
          <div class="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 mx-2"></div>
          <div id="step-nav-6" class="step-nav-item flex items-center space-x-2 text-slate-400">
            <span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-[11px]">6</span>
            <span>Privacy</span>
          </div>
          <div class="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 mx-2"></div>
          <div id="step-nav-7" class="step-nav-item flex items-center space-x-2 text-slate-400">
            <span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-[11px]">7</span>
            <span>Plan &amp; Pay</span>
          </div>
          <div class="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 mx-2"></div>
          <div id="step-nav-8" class="step-nav-item flex items-center space-x-2 text-slate-400">
            <span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-[11px]">8</span>
            <span>Review</span>
          </div>
        </div>
      </div>

      <!-- Main Form Wrapper -->
      <form id="customer-register-form" onsubmit="submitCustomerRegistration(event)" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">

        <!-- STEP 1: PERSONAL INFORMATION -->
        <div id="step-panel-1" class="step-panel space-y-6">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 class="text-lg font-black text-slate-900 dark:text-white">Step 1: Customer Personal Details</h2>
            <p class="text-xs text-slate-500">Enter the vehicle owner's identity and communication details.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2 flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
              <div class="w-20 h-20 rounded-2xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden border border-slate-300 dark:border-slate-600 flex-shrink-0" id="photo-preview-box">
                <span class="text-xs text-slate-400 text-center px-1">Photo Preview</span>
              </div>
              <div class="space-y-1 text-center sm:text-left flex-1">
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Customer Photograph</label>
                <p class="text-[11px] text-slate-500">Upload portrait photo for emergency paramedic verification.</p>
                <input type="file" id="cust-photo" accept="image/*" onchange="previewImage(event, 'photo-preview-box')" class="text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"><label class="inline-flex items-center rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer">📷 Camera<input type="file" class="sr-only" accept="image/*" capture="environment" onchange="previewImage(event, 'photo-preview-box')"></label>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Full Legal Name *</label>
              <input type="text" id="cust-name" required placeholder="e.g. Vikramaditya Sharma" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Father / Guardian Name</label>
              <input type="text" id="cust-guardian" placeholder="e.g. Late Rameshwar Sharma" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Date of Birth</label>
              <input type="date" id="cust-dob" onchange="calculateAge()" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Age</label>
                <input type="number" id="cust-age" placeholder="34" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Gender</label>
                <select id="cust-gender" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Primary Mobile Number *</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-400">+91</span>
                <input type="tel" id="cust-phone" required maxlength="10" placeholder="9876543210" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-3 pl-11 pr-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">WhatsApp Number</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-400">+91</span>
                <input type="tel" id="cust-wa" maxlength="10" placeholder="9876543210" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-3 pl-11 pr-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Alternate Phone</label>
              <input type="text" id="cust-alt-phone" placeholder="e.g. +91 22 2845 6789" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Email Address</label>
              <input type="email" id="cust-email" placeholder="customer@example.com" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>

            <div class="sm:col-span-2">
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Residential Address (Strictly Internal - Never Public)</label>
              <textarea id="cust-address" rows="2" placeholder="House/Flat No, Wing, Building Name, Street..." class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500"></textarea>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">City</label>
              <input type="text" id="cust-city" value="Mumbai" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">State</label>
                <input type="text" id="cust-state" value="Maharashtra" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">PIN Code</label>
                <input type="text" id="cust-pincode" placeholder="400001" maxlength="6" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 2: DOCUMENT UPLOAD & VERIFICATION -->
        <div id="step-panel-2" class="step-panel hidden space-y-6">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 class="text-lg font-black text-slate-900 dark:text-white">Step 2: Driving Licence &amp; Aadhaar Verification</h2>
            <p class="text-xs text-slate-500">Upload and inspect official government documents. DL &amp; Aadhaar files are stored securely and never exposed on public QR scans.</p>
          </div>

          <!-- DL Section -->
          <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-red-600"></span>
                1. Driving Licence (DL)
              </h3>
              <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                Staff Verified
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">DL Number *</label>
                <input type="text" id="doc-dl-num" placeholder="e.g. MH02 20120045678" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">DL Expiry Date</label>
                <input type="date" id="doc-dl-exp" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Verification Status</label>
                <select id="doc-dl-status" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500 font-semibold">
                  <option value="verified" selected>Verified (Document Inspected)</option>
                  <option value="pending" selected>Pending Document Verification</option>
                  <option value="rejected">Rejected / Incomplete</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div class="space-y-1">
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300">DL Front Image / PDF</label>
                <div class="flex items-center gap-3">
                  <input type="file" id="doc-dl-front" accept="image/*,.pdf" onchange="previewImage(event, 'dl-front-box')" class="text-xs file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-200 dark:file:bg-slate-700 cursor-pointer"><label class="inline-flex items-center rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer">📷 Camera<input type="file" class="sr-only" accept="image/*" capture="environment" onchange="previewImage(event, 'dl-front-box')"></label>
                  <div id="dl-front-box" class="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0 text-[9px] text-slate-400">Front</div>
                </div>
              </div>
              <div class="space-y-1">
                <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300">DL Back Image</label>
                <div class="flex items-center gap-3">
                  <input type="file" id="doc-dl-back" accept="image/*,.pdf" onchange="previewImage(event, 'dl-back-box')" class="text-xs file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-200 dark:file:bg-slate-700 cursor-pointer"><label class="inline-flex items-center rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer">📷 Camera<input type="file" class="sr-only" accept="image/*" capture="environment" onchange="previewImage(event, 'dl-back-box')"></label>
                  <div id="dl-back-box" class="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0 text-[9px] text-slate-400">Back</div>
                </div>
              </div>
            </div>
          </div>

          <!-- RC Section -->
          <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-blue-600"></span>
                2. Aadhaar (masked identity document)
              </h3>
              <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                Private identity document
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Aadhaar last 4 digits (optional)</label>
                <input type="text" id="doc-rc-num" maxlength="4" inputmode="numeric" pattern="[0-9]{4}" placeholder="Last 4 digits only" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500 uppercase">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Aadhaar Verification Status</label>
                <select id="doc-rc-status" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500 font-semibold">
                  <option value="verified">Manually verified</option>
                  <option value="pending">Pending Document Verification</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div class="space-y-1 pt-2">
              <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300">Masked Aadhaar image or PDF (optional; use a copy with only the last four digits visible)</label>
              <div class="flex items-center gap-3">
                <input type="file" id="doc-rc-file" accept="image/*,.pdf" onchange="previewImage(event, 'rc-file-box')" class="text-xs file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-200 dark:file:bg-slate-700 cursor-pointer"><label class="inline-flex items-center rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer">📷 Camera<input type="file" class="sr-only" accept="image/*" capture="environment" onchange="previewImage(event, 'rc-file-box')"></label>
                <div id="rc-file-box" class="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0 text-[9px] text-slate-400">Aadhaar</div><button type="button" class="border rounded-lg p-2 text-xs" onclick="manualAadhaar()">Fill from Aadhaar text</button>
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 3: VEHICLE INFORMATION (MULTI-VEHICLE SUPPORT) -->
        <div id="step-panel-3" class="step-panel hidden space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 class="text-lg font-black text-slate-900 dark:text-white">Step 3: Vehicle Information</h2>
              <p class="text-xs text-slate-500">Register one or more vehicles owned by this customer. Each vehicle receives its own unique QR code.</p>
            </div>
            <button type="button" onclick="addVehicleRow()" class="px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 font-bold text-xs border border-red-200 dark:border-red-800 hover:bg-red-100 transition flex items-center gap-1">
              + Add Another Vehicle
            </button>
          </div>

          <div id="vehicles-container" class="space-y-4">
            <!-- Vehicle 1 (Default) -->
            <div class="vehicle-entry-card p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4 relative" data-vehicle-index="0">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-2">
                  <span class="w-6 h-6 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center text-xs font-bold">1</span>
                  <span class="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Primary Vehicle</span>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Registration Number *</label>
                  <input type="text" name="veh_reg[]" required placeholder="MH 02 CL 4022" class="veh-reg-input w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white uppercase font-bold focus:outline-none focus:border-red-500">
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Vehicle Type *</label>
                  <select name="veh_type[]" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                    <option value="Car">Car (Sedan/Hatchback)</option>
                    <option value="SUV">SUV / Crossover</option>
                    <option value="Bike">Motorcycle / Two-Wheeler</option>
                    <option value="Scooter">Scooter / EV Two-Wheeler</option>
                    <option value="Commercial">Commercial / Taxi</option>
                    <option value="Truck">Truck / Heavy Transport</option>
                    <option value="Bus">Bus / School Van</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Brand / Make *</label>
                  <input type="text" name="veh_brand[]" required placeholder="Honda / Hyundai / Tata" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Model &amp; Variant *</label>
                  <input type="text" name="veh_model[]" required placeholder="City ZX i-VTEC / Nexon EV" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Vehicle Colour *</label>
                  <input type="text" name="veh_colour[]" required placeholder="Pearl White / Midnight Black" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Mfg Year</label>
                    <input type="number" name="veh_year[]" value="2022" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Fuel Type</label>
                    <select name="veh_fuel[]" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="CNG">CNG</option>
                      <option value="Electric">Electric (EV)</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </div>
                </div>

                <div class="sm:col-span-3">
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Chassis Number</label>
                  <input type="text" name="veh_chassis[]" placeholder="e.g. MAKGD3876X89102" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500 uppercase"></div><div><label class="block text-xs font-bold mb-1">Engine Number</label><input name="veh_engine[]" class="w-full border rounded-xl p-2.5 text-xs dark:bg-slate-900" placeholder="Engine number">
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 4: MEDICAL INFORMATION -->
        <div id="step-panel-4" class="step-panel hidden space-y-6">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 class="text-lg font-black text-slate-900 dark:text-white">Step 4: Emergency Medical Information</h2>
            <p class="text-xs text-slate-500">Critical health details needed by trauma doctors and paramedics during the Golden Hour.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80">
              <label class="block text-xs font-extrabold text-red-700 dark:text-red-400 uppercase tracking-wider mb-1">Blood Group *</label>
              <select id="med-blood" required class="w-full bg-white dark:bg-slate-900 border border-red-300 dark:border-red-800 rounded-xl p-3 text-base font-black text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                <option value="O+">O Positive (O+)</option>
                <option value="O-">O Negative (O-)</option>
                <option value="A+">A Positive (A+)</option>
                <option value="A-">A Negative (A-)</option>
                <option value="B+">B Positive (B+)</option>
                <option value="B-">B Negative (B-)</option>
                <option value="AB+">AB Positive (AB+)</option>
                <option value="AB-">AB Negative (AB-)</option>
              </select>
            </div>

            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
              <label class="block text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Blood Group Verification Status</label>
              <select id="med-blood-status" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                <option value="verified" selected>Verified (Lab Report / DL Matched)</option>
                <option value="self_reported">Self Reported by Customer</option>
              </select>
            </div>

            <div class="sm:col-span-2">
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Severe Drug &amp; Food Allergies</label>
              <input type="text" id="med-allergies" placeholder="e.g. Severe Penicillin Allergy, Peanuts, Sulfa Drugs" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Chronic Medical Conditions</label>
              <input type="text" id="med-conditions" placeholder="e.g. Mild Asthma, Type 2 Diabetes, Hypertension, Epilepsy" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Current Critical Medications &amp; Storage</label>
              <input type="text" id="med-medications" placeholder="e.g. Salbutamol Inhaler (kept in driver armrest)" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>

            <div class="sm:col-span-2">
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Special Paramedic &amp; Trauma Instructions</label>
              <textarea id="med-instructions" rows="2" placeholder="e.g. Keep patient seated upright if breathing difficulty occurs. Severe Penicillin allergy — do not administer." class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500"></textarea>
            </div>
          </div>
        </div>

        <!-- STEP 5: FAMILY EMERGENCY CONTACTS -->
        <div id="step-panel-5" class="step-panel hidden space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 class="text-lg font-black text-slate-900 dark:text-white">Step 5: Family Emergency Contacts</h2>
              <p class="text-xs text-slate-500">Add up to 5 family members or trusted contacts to be notified when the QR is scanned.</p>
            </div>
            <button type="button" onclick="addContactRow()" class="px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 font-bold text-xs border border-red-200 dark:border-red-800 hover:bg-red-100 transition flex items-center gap-1">
              + Add Family Contact
            </button>
          </div>

          <div id="contacts-container" class="space-y-4">
            <!-- Contact 1 -->
            <div class="contact-entry-card p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3" data-contact-index="0">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Priority 1 Contact (Immediate First Call)</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Contact Name *</label>
                  <input type="text" name="contact_name[]" required placeholder="e.g. Sunita Sharma" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Relationship *</label>
                  <select name="contact_relation[]" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                    <option value="Spouse">Spouse / Wife / Husband</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Brother">Brother</option>
                    <option value="Sister">Sister</option>
                    <option value="Son">Son</option>
                    <option value="Daughter">Daughter</option>
                    <option value="Friend">Friend / Colleague</option>
                    <option value="Guardian">Guardian</option>
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Phone Number *</label>
                  <input type="tel" name="contact_phone[]" required placeholder="9876543210" maxlength="10" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Alt / WhatsApp</label>
                  <input type="tel" name="contact_wa[]" placeholder="9876543210" maxlength="10" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                </div>
              </div>
            </div>

            <!-- Contact 2 -->
            <div class="contact-entry-card p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3" data-contact-index="1">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Priority 2 Contact (Secondary Backup)</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Contact Name</label>
                  <input type="text" name="contact_name[]" placeholder="e.g. Ramesh Sharma" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Relationship</label>
                  <select name="contact_relation[]" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                    <option value="Brother">Brother</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Sister">Sister</option>
                    <option value="Friend">Friend / Colleague</option>
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Phone Number</label>
                  <input type="tel" name="contact_phone[]" placeholder="9876543211" maxlength="10" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Alt / WhatsApp</label>
                  <input type="tel" name="contact_wa[]" placeholder="" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 6: VISIBILITY & PRIVACY CONSENT -->
        <div id="step-panel-6" class="step-panel hidden space-y-6">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 class="text-lg font-black text-slate-900 dark:text-white">Step 6: Public Emergency Visibility &amp; Privacy</h2>
            <p class="text-xs text-slate-500">Select which details are visible when a bystander scans the physical QR sticker.</p>
          </div>

          <div class="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <div class="font-bold flex items-center gap-1.5">
              <span>🛡️ DPDP Privacy Compliance Rule</span>
            </div>
            <p>
              Customer residential address, Driving Licence number &amp; documents, Vehicle RC smart card copies, email addresses, and payment details are <strong>PERMANENTLY REDACTED</strong> and never visible to public scanners.
            </p>
          </div>

          <div class="space-y-3">
            <label class="flex items-start space-x-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <input type="checkbox" id="priv-owner-name" checked class="mt-1 w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500">
              <div>
                <span class="block text-xs font-bold text-slate-900 dark:text-white">Display Customer Full Name</span>
                <span class="text-[11px] text-slate-500">Allows emergency responders to address the patient by name.</span>
              </div>
            </label>

            <label class="flex items-start space-x-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <input type="checkbox" id="priv-photo" class="mt-1 w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500">
              <div>
                <span class="block text-xs font-bold text-slate-900 dark:text-white">Display Customer Photograph (Requires Explicit Consent)</span>
                <span class="text-[11px] text-slate-500">Helps bystanders confirm identity at crash site. Default is disabled for privacy.</span>
              </div>
            </label>

            <label class="flex items-start space-x-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <input type="checkbox" id="priv-vehicle" checked class="mt-1 w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500">
              <div>
                <span class="block text-xs font-bold text-slate-900 dark:text-white">Display Vehicle Brand &amp; Model</span>
                <span class="text-[11px] text-slate-500">Confirms the QR matches the physical vehicle.</span>
              </div>
            </label>

            <label class="flex items-start space-x-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <input type="checkbox" id="priv-blood" checked class="mt-1 w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500">
              <div>
                <span class="block text-xs font-bold text-slate-900 dark:text-white">Display Verified Blood Group</span>
                <span class="text-[11px] text-slate-500">Critical for emergency blood transfusion.</span>
              </div>
            </label>

            <label class="flex items-start space-x-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <input type="checkbox" id="priv-medical" checked class="mt-1 w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500">
              <div>
                <span class="block text-xs font-bold text-slate-900 dark:text-white">Display Allergies &amp; Paramedic Instructions</span>
                <span class="text-[11px] text-slate-500">Prevents fatal drug errors (e.g. Penicillin) during roadside resuscitation.</span>
              </div>
            </label>

            <label class="flex items-start space-x-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <input type="checkbox" id="priv-contacts" checked class="mt-1 w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500">
              <div>
                <span class="block text-xs font-bold text-slate-900 dark:text-white">Display Emergency Family Contacts (1-Tap Call &amp; WhatsApp)</span>
                <span class="text-[11px] text-slate-500">Enables bystanders to instantly notify the family.</span>
              </div>
            </label>

            <label class="flex items-start space-x-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer">
              <input type="checkbox" id="priv-notify" checked class="mt-1 w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500">
              <div>
                <span class="block text-xs font-bold text-slate-900 dark:text-white">Automatic Scan Notification to Family</span>
                <span class="text-[11px] text-slate-500">Sends alert to family when QR is scanned.</span>
              </div>
            </label>
          </div>
        </div>

        <!-- STEP 7: SERVICE PLAN & PAYMENT -->
        <div id="step-panel-7" class="step-panel hidden space-y-6">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 class="text-lg font-black text-slate-900 dark:text-white">Step 7: Service Plan &amp; Payment Record</h2>
            <p class="text-xs text-slate-500">Record customer plan package, payment mode, and sticker issuance validity.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Service Plan Package *</label>
              <select id="pay-plan" onchange="updatePlanPricing()" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                <option value="PREMIUM" selected>Premium Safety Annual (₹999 / year) - 1 Vehicle</option>
                <option value="BASIC">Basic Annual (₹499 / year) - 1 Vehicle</option>
                <option value="FAMILY">Family Multi-Vehicle (₹1,499 / year) - Up to 3 Vehicles</option>
                <option value="FLEET">Commercial Fleet (₹2,499 / year) - Up to 5 Vehicles</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Fee (₹)</label>
                <input type="number" id="pay-amount" value="999" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm font-black text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Discount (₹)</label>
                <input type="number" id="pay-discount" value="0" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Payment Status</label>
              <select id="pay-status" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                <option value="paid" selected>Paid / Received</option>
                <option value="pending">Pending Payment</option>
                <option value="partial">Partial Payment</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Payment Method</label>
              <select id="pay-method" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                <option value="UPI / QR Code" selected>UPI (GPay / PhonePe / Paytm)</option>
                <option value="Cash">Cash to Staff</option>
                <option value="Credit / Debit Card">Credit / Debit Card (POS)</option>
                <option value="Bank Transfer">NEFT / RTGS Bank Transfer</option>
              </select>
            </div>

            <div class="sm:col-span-2">
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Transaction Ref / Receipt No</label>
              <input type="text" id="pay-ref" placeholder="e.g. UPI-20261117-987452" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>
          </div>
        </div>

        <!-- STEP 8: FINAL REVIEW & SUBMISSION -->
        <div id="step-panel-8" class="step-panel hidden space-y-6">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 class="text-lg font-black text-slate-900 dark:text-white">Step 8: Final Review &amp; QR Sticker Issuance</h2>
            <p class="text-xs text-slate-500">Review all entered customer information before creating the permanent record.</p>
          </div>

          <div id="review-summary-box" class="space-y-4 text-xs">
            <!-- Dynamically populated review summary -->
          </div>

          <div class="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2">
            <label class="flex items-start space-x-3 cursor-pointer">
              <input type="checkbox" id="staff-consent" required class="mt-0.5 w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500">
              <span class="text-xs text-emerald-900 dark:text-emerald-200 font-medium">
                I certify that I have verified the customer's identity, Driving Licence, and Vehicle RC document against physical/digital proof. The customer has consented to the emergency medical profile configuration.
              </span>
            </label>
          </div>

          <div id="reg-error-box" class="hidden p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs font-bold text-red-700 dark:text-red-400"></div>
        </div>

        <!-- Navigation Buttons: Back / Next / Submit -->
        <div class="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" id="prev-step-btn" onclick="prevStep()" class="hidden px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            ← Previous Step
          </button>
          <div class="flex-1"></div>
          <button type="button" id="next-step-btn" onclick="nextStep()" class="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-600/30 transition flex items-center gap-1.5">
            <span>Next Step</span>
            <span>→</span>
          </button>
          <button type="submit" id="submit-reg-btn" class="hidden px-8 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold text-sm shadow-lg shadow-red-600/40 transition">
            ✓ Complete Registration &amp; Generate QR
          </button>
        </div>

      </form>
    </div>
  </div>

  <script>
    let currentStep = 1;
    const totalSteps = 8;
    const uploadedFiles = {};

    function updateStepperUI() {
      for (let i = 1; i <= totalSteps; i++) {
        const nav = document.getElementById('step-nav-' + i);
        const panel = document.getElementById('step-panel-' + i);
        if (panel) panel.classList.toggle('hidden', i !== currentStep);

        if (nav) {
          if (i === currentStep) {
            nav.className = 'step-nav-item flex items-center space-x-2 text-red-600 dark:text-red-400';
            nav.querySelector('span:first-child').className = 'w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-[11px] font-bold';
          } else if (i < currentStep) {
            nav.className = 'step-nav-item flex items-center space-x-2 text-emerald-600 dark:text-emerald-400';
            nav.querySelector('span:first-child').className = 'w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[11px] font-bold';
          } else {
            nav.className = 'step-nav-item flex items-center space-x-2 text-slate-400';
            nav.querySelector('span:first-child').className = 'w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-[11px]';
          }
        }
      }

      document.getElementById('prev-step-btn').classList.toggle('hidden', currentStep === 1);
      document.getElementById('next-step-btn').classList.toggle('hidden', currentStep === totalSteps);
      document.getElementById('submit-reg-btn').classList.toggle('hidden', currentStep !== totalSteps);

      if (currentStep === 8) {
        buildReviewSummary();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function nextStep() {
      // Validate current step
      if (currentStep === 1) {
        const name = document.getElementById('cust-name').value.trim();
        const phone = document.getElementById('cust-phone').value.trim();
        if (!name || phone.length < 10) {
          alert('Please enter customer full name and a valid 10-digit mobile number.');
          return;
        }
      }
      if (currentStep === 3) {
        const regInputs = document.querySelectorAll('.veh-reg-input');
        for (let inp of regInputs) {
          if (!inp.value.trim()) {
            alert('Please enter vehicle registration number.');
            return;
          }
        }
      }

      if (currentStep < totalSteps) {
        currentStep++;
        updateStepperUI();
      }
    }

    function prevStep() {
      if (currentStep > 1) {
        currentStep--;
        updateStepperUI();
      }
    }

    function calculateAge() {
      const dobVal = document.getElementById('cust-dob').value;
      if (dobVal) {
        const dob = new Date(dobVal);
        const diff = Date.now() - dob.getTime();
        const ageDate = new Date(diff);
        const age = Math.abs(ageDate.getUTCFullYear() - 1970);
        document.getElementById('cust-age').value = age;
      }
    }

    function previewImage(event, targetBoxId) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(e) {
        const base64 = e.target.result;
        uploadedFiles[targetBoxId] = base64; if(targetBoxId==='rc-file-box' && file.type.startsWith('image/')) documentOCR(file,'aadhaar');
        const box = document.getElementById(targetBoxId);
        if (box) {
          box.innerHTML = '<img src="' + base64 + '" class="w-full h-full object-cover rounded-lg">';
        }
      };
      reader.readAsDataURL(file);
    }

    function addVehicleRow() {
      const container = document.getElementById('vehicles-container');
      const count = container.querySelectorAll('.vehicle-entry-card').length;
      const card = document.createElement('div');
      card.className = 'vehicle-entry-card p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4 relative';
      card.setAttribute('data-vehicle-index', count);
      card.innerHTML = \`
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <span class="w-6 h-6 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center text-xs font-bold">\${count + 1}</span>
            <span class="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Additional Vehicle</span>
          </div>
          <button type="button" onclick="this.closest('.vehicle-entry-card').remove()" class="text-xs text-red-600 hover:text-red-700 font-bold">Remove ✕</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Registration Number *</label>
            <input type="text" name="veh_reg[]" required placeholder="DL 01 AB 1234" class="veh-reg-input w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white uppercase font-bold focus:outline-none focus:border-red-500">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Vehicle Type *</label>
            <select name="veh_type[]" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              <option value="SUV">SUV / Crossover</option>
              <option value="Car">Car</option>
              <option value="Bike">Motorcycle</option>
              <option value="Scooter">Scooter</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Brand *</label>
            <input type="text" name="veh_brand[]" required placeholder="e.g. Tata" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Model *</label>
            <input type="text" name="veh_model[]" required placeholder="e.g. Safari" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Colour *</label>
            <input type="text" name="veh_colour[]" required placeholder="e.g. Daytona Grey" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Year</label>
              <input type="number" name="veh_year[]" value="2023" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Fuel</label>
              <select name="veh_fuel[]" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
                <option value="Diesel">Diesel</option>
                <option value="Petrol">Petrol</option>
                <option value="Electric">Electric</option>
                <option value="CNG">CNG</option>
              </select>
            </div>
          </div>
          <div><label class="block text-xs font-bold mb-1">Chassis Number</label><input name="veh_chassis[]" class="w-full border rounded-xl p-2.5 dark:bg-slate-900"></div><div><label class="block text-xs font-bold mb-1">Engine Number</label><input name="veh_engine[]" class="w-full border rounded-xl p-2.5 dark:bg-slate-900"></div>
        </div>
      \`;
      container.appendChild(card);
    }

    function addContactRow() {
      const container = document.getElementById('contacts-container');
      const count = container.querySelectorAll('.contact-entry-card').length;
      if (count >= 5) {
        alert('Maximum 5 emergency contacts allowed.');
        return;
      }
      const card = document.createElement('div');
      card.className = 'contact-entry-card p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3';
      card.setAttribute('data-contact-index', count);
      card.innerHTML = \`
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Priority \${count + 1} Contact</span>
          <button type="button" onclick="this.closest('.contact-entry-card').remove()" class="text-xs text-red-600 hover:text-red-700 font-bold">Remove ✕</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Name *</label>
            <input type="text" name="contact_name[]" required placeholder="Name" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Relationship</label>
            <select name="contact_relation[]" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              <option value="Spouse">Spouse</option>
              <option value="Father">Father</option>
              <option value="Mother">Mother</option>
              <option value="Brother">Brother</option>
              <option value="Sister">Sister</option>
              <option value="Son">Son</option>
              <option value="Daughter">Daughter</option>
              <option value="Friend">Friend</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Phone *</label>
            <input type="tel" name="contact_phone[]" required placeholder="10 digits" maxlength="10" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Alt / WA</label>
            <input type="tel" name="contact_wa[]" placeholder="" maxlength="10" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
        </div>
      \`;
      container.appendChild(card);
    }

    function updatePlanPricing() {
      const plan = document.getElementById('pay-plan').value;
      const amt = document.getElementById('pay-amount');
      if (plan === 'BASIC') amt.value = 499;
      if (plan === 'PREMIUM') amt.value = 999;
      if (plan === 'FAMILY') amt.value = 1499;
      if (plan === 'FLEET') amt.value = 2499;
    }

    function buildReviewSummary() {
      const box = document.getElementById('review-summary-box');
      const name = document.getElementById('cust-name').value;
      const phone = document.getElementById('cust-phone').value;
      const city = document.getElementById('cust-city').value;
      const blood = document.getElementById('med-blood').value;
      const allergies = document.getElementById('med-allergies').value || 'None';
      const plan = document.getElementById('pay-plan').value;
      const amount = document.getElementById('pay-amount').value;

      const regs = Array.from(document.querySelectorAll('input[name="veh_reg[]"]')).map(i => i.value).filter(Boolean);
      const brands = Array.from(document.querySelectorAll('input[name="veh_brand[]"]')).map(i => i.value);
      const models = Array.from(document.querySelectorAll('input[name="veh_model[]"]')).map(i => i.value);

      const contactNames = Array.from(document.querySelectorAll('input[name="contact_name[]"]')).map(i => i.value).filter(Boolean);

      let vehList = '';
      regs.forEach((r, idx) => {
        vehList += '<span class="inline-block px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold text-xs border border-amber-300 mr-2 mb-1">' + r + ' (' + (brands[idx] || '') + ' ' + (models[idx] || '') + ')</span>';
      });

      box.innerHTML = \`
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div class="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] text-red-600">Customer Identity</div>
            <div><strong>Name:</strong> \${name}</div>
            <div><strong>Mobile:</strong> +91 \${phone}</div>
            <div><strong>Location:</strong> \${city}</div>
            <div><strong>DL Number:</strong> \${document.getElementById('doc-dl-num').value || 'Not provided'}</div>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div class="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] text-red-600">Medical &amp; Plan</div>
            <div><strong>Blood Group:</strong> <span class="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold">\${blood}</span></div>
            <div><strong>Allergies:</strong> \${allergies}</div>
            <div><strong>Package:</strong> \${plan} (₹\${amount})</div>
            <div><strong>Emergency Contacts:</strong> \${contactNames.join(', ')}</div>
          </div>
          <div class="sm:col-span-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div class="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] text-red-600">Vehicles to Receive Emergency QRs (\${regs.length})</div>
            <div class="flex flex-wrap pt-1">\${vehList || 'None specified'}</div>
          </div>
        </div>
      \`;
    }

    async function submitCustomerRegistration(e) {
      e.preventDefault();
      const errBox = document.getElementById('reg-error-box');
      const submitBtn = document.getElementById('submit-reg-btn');
      errBox.classList.add('hidden');
      submitBtn.disabled = true;
      submitBtn.innerText = 'Creating Records & Generating QRs...';

      // Gather vehicle arrays
      const vehRegs = Array.from(document.querySelectorAll('input[name="veh_reg[]"]')).map(i => i.value.trim());
      const vehTypes = Array.from(document.querySelectorAll('select[name="veh_type[]"]')).map(i => i.value);
      const vehBrands = Array.from(document.querySelectorAll('input[name="veh_brand[]"]')).map(i => i.value.trim());
      const vehModels = Array.from(document.querySelectorAll('input[name="veh_model[]"]')).map(i => i.value.trim());
      const vehColours = Array.from(document.querySelectorAll('input[name="veh_colour[]"]')).map(i => i.value.trim());
      const vehYears = Array.from(document.querySelectorAll('input[name="veh_year[]"]')).map(i => parseInt(i.value || '2022', 10));
      const vehFuels = Array.from(document.querySelectorAll('select[name="veh_fuel[]"]')).map(i => i.value);
      const vehChassis = Array.from(document.querySelectorAll('input[name="veh_chassis[]"]')).map(i => i.value.trim());

      const vehicles = [];
      for (let i = 0; i < vehRegs.length; i++) {
        if (vehRegs[i]) {
          vehicles.push({
            registrationNumber: vehRegs[i],
            vehicleType: vehTypes[i] || 'Car',
            brand: vehBrands[i] || 'Unknown',
            model: vehModels[i] || 'Unknown',
            colour: vehColours[i] || 'Unknown',
            year: vehYears[i] || 2022,
            fuelType: vehFuels[i] || 'Petrol',
            chassis: vehChassis[i] || '', engine: document.querySelectorAll('input[name="veh_engine[]"]')[i]?.value.trim() || ''
          });
        }
      }

      // Gather contact arrays
      const contactNames = Array.from(document.querySelectorAll('input[name="contact_name[]"]')).map(i => i.value.trim());
      const contactRelations = Array.from(document.querySelectorAll('select[name="contact_relation[]"]')).map(i => i.value);
      const contactPhones = Array.from(document.querySelectorAll('input[name="contact_phone[]"]')).map(i => i.value.trim());
      const contactWas = Array.from(document.querySelectorAll('input[name="contact_wa[]"]')).map(i => i.value.trim());

      const contacts = [];
      for (let i = 0; i < contactNames.length; i++) {
        if (contactNames[i] && contactPhones[i]) {
          contacts.push({
            fullName: contactNames[i],
            relationship: contactRelations[i] || 'Family',
            mobileNumber: contactPhones[i],
            whatsappNumber: contactWas[i] || contactPhones[i],
            priorityOrder: i + 1
          });
        }
      }

      const payload = {
        personal: {
          fullName: document.getElementById('cust-name').value.trim(),
          guardianName: document.getElementById('cust-guardian').value.trim(),
          dob: document.getElementById('cust-dob').value,
          age: parseInt(document.getElementById('cust-age').value || '0', 10),
          gender: document.getElementById('cust-gender').value,
          mobileNumber: document.getElementById('cust-phone').value.trim(),
          altMobileNumber: document.getElementById('cust-alt-phone').value.trim(),
          whatsappNumber: document.getElementById('cust-wa').value.trim(),
          email: document.getElementById('cust-email').value.trim(),
          address: document.getElementById('cust-address').value.trim(),
          city: document.getElementById('cust-city').value.trim(),
          state: document.getElementById('cust-state').value.trim(),
          pincode: document.getElementById('cust-pincode').value.trim(),
          photoBase64: uploadedFiles['photo-preview-box'] || ''
        },
        documents: {
          dlNumber: document.getElementById('doc-dl-num').value.trim(),
          dlExpiry: document.getElementById('doc-dl-exp').value,
          dlStatus: document.getElementById('doc-dl-status').value,
          dlFrontBase64: uploadedFiles['dl-front-box'] || '',
          dlBackBase64: uploadedFiles['dl-back-box'] || '',
          rcNumber: document.getElementById('doc-rc-num').value.trim(),
          rcStatus: document.getElementById('doc-rc-status').value,
          rcFileBase64: uploadedFiles['rc-file-box'] || ''
        },
        vehicles,
        medical: {
          bloodGroup: document.getElementById('med-blood').value,
          bloodGroupStatus: document.getElementById('med-blood-status').value,
          allergies: document.getElementById('med-allergies').value.trim(),
          conditions: document.getElementById('med-conditions').value.trim(),
          medications: document.getElementById('med-medications').value.trim(),
          specialInstructions: document.getElementById('med-instructions').value.trim()
        },
        contacts,
        privacy: {
          showOwnerName: document.getElementById('priv-owner-name').checked,
          showPhoto: document.getElementById('priv-photo').checked,
          showVehicleDetails: document.getElementById('priv-vehicle').checked,
          showBloodGroup: document.getElementById('priv-blood').checked,
          showAllergies: document.getElementById('priv-medical').checked,
          showMedications: document.getElementById('priv-medical').checked,
          showMedicalConditions: document.getElementById('priv-medical').checked,
          showContacts: document.getElementById('priv-contacts').checked,
          notifyOwnerOnScan: document.getElementById('priv-notify').checked
        },
        payment: {
          planName: document.getElementById('pay-plan').value,
          amount: parseFloat(document.getElementById('pay-amount').value || '999'),
          discount: parseFloat(document.getElementById('pay-discount').value || '0'),
          status: document.getElementById('pay-status').value,
          method: document.getElementById('pay-method').value,
          transactionRef: document.getElementById('pay-ref').value.trim()
        }
      };

      try {
        const res = await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.error) {
          errBox.innerText = data.error;
          errBox.classList.remove('hidden');
          submitBtn.disabled = false;
          submitBtn.innerText = '✓ Complete Registration & Generate QR';
          return;
        }

        // Redirect to new customer profile
        window.location.href = '/customer/' + data.customerId;
      } catch (err) {
        errBox.innerText = 'Server communication failed. Please try again.';
        errBox.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerText = '✓ Complete Registration & Generate QR';
      }
    }
  </script>
  `;
}
