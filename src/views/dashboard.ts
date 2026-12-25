export function renderDashboardPage(user: any): string {
  return `
  <!-- VEHICLE OWNER DASHBOARD -->
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

    <!-- Top Welcome & Status Banner -->
    <div class="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-xl relative overflow-hidden">
      <div class="absolute -right-16 -top-16 w-64 h-64 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        <div>
          <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-700/50 text-red-300 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Vehicle Owner Portal</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome, <span class="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-300">${user.full_name || 'Vehicle Owner'}</span>
          </h1>
          <p class="text-xs sm:text-sm text-slate-300 mt-1">
            Registered Mobile: <strong class="text-white">${user.mobile_number}</strong>
            ${user.is_phone_verified ? '<span class="text-emerald-400 ml-2 font-bold">✓ OTP Verified</span>' : '<span class="text-amber-400 ml-2 font-bold">⚠️ Unverified</span>'}
          </p>
        </div>

        <!-- Profile Readiness Score -->
        <div class="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 sm:w-64">
          <div class="flex items-center justify-between text-xs font-bold mb-2">
            <span class="text-slate-300">Safety Readiness</span>
            <span id="readiness-score" class="text-emerald-400 font-extrabold">95% Complete</span>
          </div>
          <div class="w-full bg-slate-700 h-2.5 rounded-full overflow-hidden">
            <div id="readiness-bar" class="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full rounded-full transition-all duration-500" style="width: 95%;"></div>
          </div>
          <div class="text-[10px] text-slate-400 mt-2">
            Emergency contacts &amp; medical alerts verified.
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Navigation Tabs -->
    <div class="flex items-center space-x-2 border-b border-slate-200 overflow-x-auto pb-2 text-sm font-semibold">
      <button onclick="switchTab('vehicles')" id="tab-btn-vehicles" class="tab-btn px-4 py-2.5 rounded-xl bg-slate-900 text-white transition flex items-center gap-2 shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>
        <span>Registered Vehicles</span>
      </button>
      <button onclick="switchTab('medical')" id="tab-btn-medical" class="tab-btn px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition flex items-center gap-2 shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
        <span>Medical Profile</span>
      </button>
      <button onclick="switchTab('contacts')" id="tab-btn-contacts" class="tab-btn px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition flex items-center gap-2 shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
        <span>Emergency Contacts</span>
      </button>
      <button onclick="switchTab('privacy')" id="tab-btn-privacy" class="tab-btn px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition flex items-center gap-2 shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
        <span>Privacy Safeguards</span>
      </button>
      <button onclick="switchTab('scans')" id="tab-btn-scans" class="tab-btn px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition flex items-center gap-2 shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <span>Scan History &amp; Alerts</span>
      </button>
    </div>

    <!-- TAB 1: VEHICLES & QR STICKERS -->
    <div id="tab-vehicles" class="tab-content space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-bold text-slate-900">Your Vehicles</h2>
          <p class="text-xs text-slate-500">Each vehicle receives its own unique, non-guessable emergency QR sticker.</p>
        </div>
        <button onclick="openAddVehicleModal()" class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-600/30 flex items-center gap-1.5 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Add New Vehicle
        </button>
      </div>

      <!-- Vehicles List Container -->
      <div id="vehicles-container" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="col-span-full text-center py-12 text-slate-400">
          <div class="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full mx-auto mb-3"></div>
          Loading registered vehicles...
        </div>
      </div>
    </div>

    <!-- TAB 2: MEDICAL PROFILE -->
    <div id="tab-medical" class="tab-content hidden space-y-6">
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-3xl space-y-6">
        <div>
          <h2 class="text-xl font-bold text-slate-900">Emergency Medical Profile</h2>
          <p class="text-xs text-slate-500 mt-1">
            This information will be displayed to first responders and emergency doctors if your vehicle is involved in an incident.
          </p>
        </div>

        <form id="medical-form" onsubmit="saveMedicalProfile(event)" class="space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Blood Group *</label>
              <select id="med-blood-group" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-red-500">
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

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Medical Record Status</label>
              <select id="med-status" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-red-500">
                <option value="self_reported">Self-Reported by Owner</option>
                <option value="verified">Verified with Medical Lab Certificate</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Critical Drug / Food Allergies</label>
            <input type="text" id="med-allergies" placeholder="e.g. Penicillin, Peanuts, Sulfa antibiotics" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:border-red-500">
            <span class="text-[11px] text-slate-500">Separate multiple allergies with commas</span>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Ongoing Chronic Conditions</label>
            <input type="text" id="med-conditions" placeholder="e.g. Asthma, Type 2 Diabetes, Hypertension" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:border-red-500">
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Current Critical Medications &amp; Storage</label>
            <input type="text" id="med-medications" placeholder="e.g. Inhaler stored in driver glove box; Insulin" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:border-red-500">
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Special Paramedic / Doctor Instructions</label>
            <textarea id="med-instructions" rows="3" placeholder="e.g. Keep patient sitting upright if breathing issues. Do not administer Penicillin." class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:border-red-500"></textarea>
          </div>

          <div class="pt-2">
            <button type="submit" class="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-md transition">
              Save Medical Profile
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- TAB 3: EMERGENCY CONTACTS -->
    <div id="tab-contacts" class="tab-content hidden space-y-6">
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-3xl space-y-6">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-bold text-slate-900">Family Emergency Contacts</h2>
            <p class="text-xs text-slate-500 mt-1">Add up to 5 family members, doctors, or colleagues.</p>
          </div>
          <button onclick="openAddContactModal()" class="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition">
            + Add Contact
          </button>
        </div>

        <div id="contacts-list-container" class="space-y-3">
          <!-- Populated dynamically via JS -->
        </div>
      </div>
    </div>

    <!-- TAB 4: PRIVACY SAFEGUARDS -->
    <div id="tab-privacy" class="tab-content hidden space-y-6">
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-3xl space-y-6">
        <div>
          <h2 class="text-xl font-bold text-slate-900">Privacy &amp; Bystander Visibility Controls</h2>
          <p class="text-xs text-slate-500 mt-1">
            Choose exactly what information is visible to bystanders scanning your vehicle's QR code.
          </p>
        </div>

        <!-- Strict Protection Guarantee -->
        <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
          <div class="font-bold flex items-center gap-1.5">
            <svg class="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
            <span>Absolute Privacy Guarantee</span>
          </div>
          <p>
            Your <strong>home address, personal email, account password, and private ownership documents</strong> are permanently blocked and NEVER exposed to any scanner under any circumstances.
          </p>
        </div>

        <form id="privacy-form" onsubmit="savePrivacySettings(event)" class="space-y-4 text-sm">
          <label class="flex items-center space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input type="checkbox" id="priv-owner-name" checked class="w-4 h-4 text-red-600 rounded">
            <div>
              <div class="font-bold text-slate-800 text-xs">Display Registered Owner Name</div>
              <div class="text-[11px] text-slate-500">If unchecked, shows as "Protected Vehicle Owner"</div>
            </div>
          </label>

          <label class="flex items-center space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input type="checkbox" id="priv-blood-group" checked class="w-4 h-4 text-red-600 rounded">
            <div>
              <div class="font-bold text-slate-800 text-xs">Display Blood Group on Emergency Screen</div>
              <div class="text-[11px] text-slate-500">Crucial for emergency transfusions in casualty wards</div>
            </div>
          </label>

          <label class="flex items-center space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input type="checkbox" id="priv-allergies" checked class="w-4 h-4 text-red-600 rounded">
            <div>
              <div class="font-bold text-slate-800 text-xs">Display Drug &amp; Food Allergies</div>
              <div class="text-[11px] text-slate-500">Prevents paramedics from administering fatal medications</div>
            </div>
          </label>

          <label class="flex items-center space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input type="checkbox" id="priv-contacts" checked class="w-4 h-4 text-red-600 rounded">
            <div>
              <div class="font-bold text-slate-800 text-xs">Display 1-Tap Calling to Emergency Family Contacts</div>
              <div class="text-[11px] text-slate-500">Allows Good Samaritans to contact your relatives</div>
            </div>
          </label>

          <label class="flex items-center space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input type="checkbox" id="priv-notify-scan" checked class="w-4 h-4 text-red-600 rounded">
            <div>
              <div class="font-bold text-slate-800 text-xs">Notify Me When My QR Sticker Is Scanned</div>
              <div class="text-[11px] text-slate-500">Logs scan event with device info &amp; approximate city</div>
            </div>
          </label>

          <div class="pt-2">
            <button type="submit" class="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition">
              Save Privacy Preferences
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- TAB 5: SCAN HISTORY & AUDIT LOGS -->
    <div id="tab-scans" class="tab-content hidden space-y-6">
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-bold text-slate-900">QR Code Scan Activity</h2>
            <p class="text-xs text-slate-500 mt-1">Real-time log of when and where your vehicle sticker was scanned.</p>
          </div>
          <span class="text-xs text-slate-400">
            * Note: A scan does not necessarily prove an accident occurred.
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-600">
            <thead class="bg-slate-50 text-slate-800 uppercase font-bold text-[10px] border-b border-slate-200">
              <tr>
                <th class="p-3">Scanned At</th>
                <th class="p-3">Vehicle</th>
                <th class="p-3">Scanner Device</th>
                <th class="p-3">Approx Location</th>
                <th class="p-3">Action Taken</th>
              </tr>
            </thead>
            <tbody id="scan-logs-tbody" class="divide-y divide-slate-100">
              <!-- Populated dynamically -->
            </tbody>
          </table>
        </div>
      </div>
    </div>

  </div>

  <!-- ADD VEHICLE MODAL -->
  <div id="add-vehicle-modal" class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl">
      <div class="flex items-center justify-between">
        <h3 class="font-extrabold text-lg text-slate-900">Register New Vehicle</h3>
        <button onclick="closeAddVehicleModal()" class="text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
      </div>

      <form id="add-vehicle-form" onsubmit="submitNewVehicle(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Vehicle Registration Number *</label>
          <input type="text" id="v-reg" placeholder="e.g. MH 02 CL 4022 or DL 01 AB 1234" required class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-bold uppercase text-slate-900 focus:outline-none focus:border-red-500">
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Vehicle Type</label>
            <select id="v-type" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-semibold text-slate-900">
              <option value="Car">Car</option>
              <option value="SUV">SUV</option>
              <option value="Motorcycle">Motorcycle / Two-Wheeler</option>
              <option value="Commercial">Commercial / Taxi</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Colour</label>
            <input type="text" id="v-colour" placeholder="e.g. Pearl White" required class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-semibold text-slate-900">
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Brand / Make</label>
            <input type="text" id="v-brand" placeholder="e.g. Honda, Hyundai, Tata" required class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-semibold text-slate-900">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Model</label>
            <input type="text" id="v-model" placeholder="e.g. City ZX, Creta, Nexon" required class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-semibold text-slate-900">
          </div>
        </div>

        <div class="pt-2">
          <button type="submit" class="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition">
            Generate Emergency QR Sticker
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ADD EMERGENCY CONTACT MODAL -->
  <div id="add-contact-modal" class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl">
      <div class="flex items-center justify-between">
        <h3 class="font-extrabold text-lg text-slate-900">Add Emergency Contact</h3>
        <button onclick="closeAddContactModal()" class="text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
      </div>

      <form id="add-contact-form" onsubmit="submitNewContact(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name *</label>
          <input type="text" id="c-name" placeholder="e.g. Priya Sharma" required class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900">
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Relationship</label>
            <select id="c-relationship" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900">
              <option value="Spouse / Partner">Spouse / Partner</option>
              <option value="Father">Father</option>
              <option value="Mother">Mother</option>
              <option value="Brother">Brother</option>
              <option value="Sister">Sister</option>
              <option value="Child">Child</option>
              <option value="Friend">Friend</option>
              <option value="Doctor">Family Doctor</option>
              <option value="Colleague">Colleague</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Priority Order</label>
            <select id="c-priority" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900">
              <option value="1">Priority 1 (First Call)</option>
              <option value="2">Priority 2</option>
              <option value="3">Priority 3</option>
              <option value="4">Priority 4</option>
              <option value="5">Priority 5</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Mobile Number *</label>
          <input type="tel" id="c-mobile" placeholder="e.g. +91 98201 12345" required class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900">
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Alternate Phone (Optional)</label>
          <input type="tel" id="c-alt" placeholder="e.g. +91 22 2845 6789" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900">
        </div>

        <div class="pt-2">
          <button type="submit" class="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition">
            Save Emergency Contact
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- PRINT-READY STICKER MODAL -->
  <div id="sticker-modal" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm hidden flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
      <div class="flex items-center justify-between no-print">
        <h3 class="font-extrabold text-base text-slate-900">Windshield Emergency QR Decal</h3>
        <button onclick="closeStickerModal()" class="text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
      </div>

      <!-- Printable Sticker Body (Styled for physical windshield decal) -->
      <div id="printable-sticker" class="bg-white border-4 border-red-600 rounded-2xl p-6 text-center space-y-4 shadow-md max-w-sm mx-auto">
        <div class="flex items-center justify-between border-b-2 border-slate-900 pb-2">
          <div class="flex items-center space-x-1.5 text-left">
            <div class="w-6 h-6 bg-red-600 rounded flex items-center justify-center text-white font-bold text-xs">
              +
            </div>
            <div>
              <div class="text-[10px] font-black text-slate-950 uppercase tracking-tight">LIFE-LINK SAFETY</div>
              <div class="text-[8px] text-slate-600 font-bold">EMERGENCY VEHICLE CONTACT</div>
            </div>
          </div>
          <span class="text-[9px] font-black bg-red-600 text-white px-2 py-0.5 rounded">
            SCAN IN ACCIDENT
          </span>
        </div>

        <div class="bg-amber-400 border border-slate-900 rounded p-1.5 text-center">
          <div class="text-[8px] font-bold text-slate-800">REPUBLIC OF INDIA / IND</div>
          <div id="sticker-reg-plate" class="plate-font text-2xl font-black text-slate-950 tracking-wider">
            MH 02 CL 4022
          </div>
        </div>

        <!-- High-Res QR Matrix -->
        <div class="p-3 bg-white border border-slate-300 rounded-xl inline-block shadow-inner">
          <img id="sticker-qr-img" src="" alt="Emergency QR Code" class="w-44 h-44 object-contain mx-auto">
        </div>

        <div>
          <div class="text-xs font-black text-red-600 uppercase tracking-wide">
            SCAN TO CONTACT FAMILY &amp; VIEW MEDICAL INFO
          </div>
          <div class="text-[9px] text-slate-600 mt-0.5">
            NO APP NEEDED • Open phone camera and point at code
          </div>
        </div>

        <div class="pt-2 border-t border-slate-200 flex items-center justify-between text-[9px] font-bold text-slate-700">
          <div>Emergency: 112 | 108</div>
          <div>www.lifelink.in</div>
        </div>
      </div>

      <!-- Sticker Actions (no-print) -->
      <div class="no-print space-y-2 pt-2">
        <div class="grid grid-cols-2 gap-3">
          <button onclick="window.print()" class="py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
            Print Sticker Decal
          </button>
          <a id="sticker-download-btn" href="#" download="lifelink-sticker.png" class="py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs text-center flex items-center justify-center gap-1.5 transition">
            Download Sticker PNG
          </a>
        </div>
        <div class="text-center text-[10px] text-slate-500">
          Print on transparent vinyl or weatherproof sticker paper and affix to bottom-left corner of front windshield.
        </div>
      </div>
    </div>
  </div>

  <!-- Client-side Dashboard Reactive Controller -->
  <script>
    let activeVehicleId = null;
    let vehiclesData = [];

    document.addEventListener('DOMContentLoaded', () => {
      loadVehicles();
    });

    function switchTab(tab) {
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.className = 'tab-btn px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition flex items-center gap-2 shrink-0';
      });
      document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));

      const activeBtn = document.getElementById('tab-btn-' + tab);
      const activeContent = document.getElementById('tab-' + tab);
      if (activeBtn) activeBtn.className = 'tab-btn px-4 py-2.5 rounded-xl bg-slate-900 text-white transition flex items-center gap-2 shrink-0';
      if (activeContent) activeContent.classList.remove('hidden');
    }

    async function loadVehicles() {
      try {
        const res = await fetch('/api/vehicles');
        const data = await res.json();
        vehiclesData = data.vehicles || [];

        const container = document.getElementById('vehicles-container');
        if (vehiclesData.length === 0) {
          container.innerHTML = \`
            <div class="col-span-full bg-white rounded-3xl p-12 text-center border border-slate-200">
              <div class="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                🚗
              </div>
              <h3 class="text-lg font-bold text-slate-900">No Vehicles Registered Yet</h3>
              <p class="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-6">
                Register your vehicle to generate its unique emergency safety QR code.
              </p>
              <button onclick="openAddVehicleModal()" class="px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-500 transition">
                + Register First Vehicle
              </button>
            </div>
          \`;
          return;
        }

        // Set active vehicle to first
        activeVehicleId = vehiclesData[0].id;
        loadVehicleDetails(activeVehicleId);

        container.innerHTML = vehiclesData.map(v => \`
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition space-y-4">
            <div class="flex items-start justify-between">
              <div>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold \${v.qr_status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                  ● \${v.qr_status === 'active' ? 'Active QR Sticker' : 'Paused / Revoked'}
                </span>
                <div class="plate-font text-3xl font-black text-slate-900 tracking-wider mt-1">
                  \${v.registration_number}
                </div>
                <div class="text-xs text-slate-500 font-medium">
                  \${v.brand} \${v.model} • \${v.colour} (\${v.vehicle_type})
                </div>
              </div>
              <div class="text-right">
                <span class="text-xs font-black text-red-600 bg-red-50 px-2.5 py-1 rounded-lg border border-red-200">
                  Blood: \${v.blood_group || 'O+'}
                </span>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 text-[11px] text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div>Contacts: <strong>\${v.contacts_count || 0} family</strong></div>
              <div>Total Scans: <strong>\${v.total_scans || 0} times</strong></div>
            </div>

            <!-- Action buttons -->
            <div class="grid grid-cols-2 gap-2 pt-2">
              <a href="/emergency/\${v.public_token}" target="_blank" class="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs text-center flex items-center justify-center gap-1 transition">
                <span>Preview Scan</span>
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
              </a>
              <button onclick="openStickerModal('\${v.registration_number}', '\${v.public_token}')" class="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs text-center flex items-center justify-center gap-1 transition">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                <span>Print Sticker</span>
              </button>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
              <button onclick="toggleQRStatus(\${v.id})" class="text-slate-500 hover:text-slate-800 font-semibold">
                \${v.qr_status === 'active' ? '⏸ Pause QR' : '▶ Reactivate QR'}
              </button>
              <button onclick="regenerateQR(\${v.id})" class="text-amber-600 hover:text-amber-700 font-semibold">
                🔄 Regenerate New QR
              </button>
            </div>
          </div>
        \`).join('');
      } catch (e) {
        console.error('Error loading vehicles:', e);
      }
    }

    async function loadVehicleDetails(vehicleId) {
      try {
        const res = await fetch('/api/vehicles/' + vehicleId);
        const data = await res.json();

        // Populate Medical Form
        if (data.emergencyProfile) {
          const ep = data.emergencyProfile;
          if (ep.blood_group) document.getElementById('med-blood-group').value = ep.blood_group;
          if (ep.blood_group_status) document.getElementById('med-status').value = ep.blood_group_status;
          document.getElementById('med-allergies').value = ep.allergies || '';
          document.getElementById('med-conditions').value = ep.conditions || '';
          document.getElementById('med-medications').value = ep.medications || '';
          document.getElementById('med-instructions').value = ep.special_instructions || '';
        }

        // Populate Privacy Form
        if (data.privacy) {
          const p = data.privacy;
          document.getElementById('priv-owner-name').checked = p.show_owner_name === 1;
          document.getElementById('priv-blood-group').checked = p.show_blood_group === 1;
          document.getElementById('priv-allergies').checked = p.show_allergies === 1;
          document.getElementById('priv-contacts').checked = p.show_contacts === 1;
          document.getElementById('priv-notify-scan').checked = p.notify_owner_on_scan === 1;
        }

        // Populate Contacts List
        const contactsContainer = document.getElementById('contacts-list-container');
        if (data.contacts && data.contacts.length > 0) {
          contactsContainer.innerHTML = data.contacts.map((c, i) => \`
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div class="text-xs font-bold text-slate-900">\${c.full_name} (\${c.relationship})</div>
                <div class="text-[11px] text-slate-500 font-mono">\${c.mobile_number}</div>
              </div>
              <div class="flex items-center space-x-2">
                <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">Priority \${c.priority_order}</span>
                <button onclick="deleteContact(\${vehicleId}, \${c.id})" class="text-xs text-red-500 hover:text-red-700 font-bold ml-2">Remove</button>
              </div>
            </div>
          \`).join('');
        } else {
          contactsContainer.innerHTML = '<div class="text-xs text-slate-400 py-3 text-center">No emergency contacts added yet.</div>';
        }

        // Populate Scan Logs
        const scanTable = document.getElementById('scan-logs-tbody');
        if (data.scans && data.scans.length > 0) {
          scanTable.innerHTML = data.scans.map(s => \`
            <tr class="hover:bg-slate-50">
              <td class="p-3 font-mono text-[11px]">\${s.scanned_at}</td>
              <td class="p-3 font-bold text-slate-800">\${data.vehicle.registration_number}</td>
              <td class="p-3 text-slate-600">\${s.user_agent.substring(0, 30)}...</td>
              <td class="p-3 text-slate-600">\${s.approximate_lat ? (s.approximate_lat.toFixed(4) + ', ' + s.approximate_lng.toFixed(4)) : (s.location_city || 'Regional')}</td>
              <td class="p-3">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">\${s.helper_action}</span>
              </td>
            </tr>
          \`).join('');
        } else {
          scanTable.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-slate-400">No scans recorded yet.</td></tr>';
        }

      } catch (e) {
        console.error('Error loading vehicle details:', e);
      }
    }

    async function saveMedicalProfile(e) {
      e.preventDefault();
      if (!activeVehicleId) return;

      const payload = {
        bloodGroup: document.getElementById('med-blood-group').value,
        bloodGroupStatus: document.getElementById('med-status').value,
        allergies: document.getElementById('med-allergies').value,
        conditions: document.getElementById('med-conditions').value,
        medications: document.getElementById('med-medications').value,
        specialInstructions: document.getElementById('med-instructions').value
      };

      try {
        const res = await fetch('/api/vehicles/' + activeVehicleId + '/emergency-profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        showToast(data.message || 'Medical profile updated!', 'success');
        loadVehicles();
      } catch (err) {
        showToast('Error saving medical profile', 'error');
      }
    }

    async function savePrivacySettings(e) {
      e.preventDefault();
      if (!activeVehicleId) return;

      const payload = {
        show_owner_name: document.getElementById('priv-owner-name').checked,
        show_blood_group: document.getElementById('priv-blood-group').checked,
        show_allergies: document.getElementById('priv-allergies').checked,
        show_contacts: document.getElementById('priv-contacts').checked,
        notify_owner_on_scan: document.getElementById('priv-notify-scan').checked
      };

      try {
        const res = await fetch('/api/vehicles/' + activeVehicleId + '/privacy', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        showToast(data.message || 'Privacy preferences updated!', 'success');
      } catch (err) {
        showToast('Error saving privacy preferences', 'error');
      }
    }

    function openAddVehicleModal() { document.getElementById('add-vehicle-modal').classList.remove('hidden'); }
    function closeAddVehicleModal() { document.getElementById('add-vehicle-modal').classList.add('hidden'); }

    async function submitNewVehicle(e) {
      e.preventDefault();
      const payload = {
        registrationNumber: document.getElementById('v-reg').value,
        vehicleType: document.getElementById('v-type').value,
        colour: document.getElementById('v-colour').value,
        brand: document.getElementById('v-brand').value,
        model: document.getElementById('v-model').value
      };

      try {
        const res = await fetch('/api/vehicles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.error) {
          alert(data.error);
          return;
        }
        showToast('Vehicle added successfully!', 'success');
        closeAddVehicleModal();
        loadVehicles();
      } catch (err) {
        alert('Error adding vehicle');
      }
    }

    function openAddContactModal() { document.getElementById('add-contact-modal').classList.remove('hidden'); }
    function closeAddContactModal() { document.getElementById('add-contact-modal').classList.add('hidden'); }

    async function submitNewContact(e) {
      e.preventDefault();
      if (!activeVehicleId) return;
      const payload = {
        fullName: document.getElementById('c-name').value,
        relationship: document.getElementById('c-relationship').value,
        priorityOrder: parseInt(document.getElementById('c-priority').value, 10),
        mobileNumber: document.getElementById('c-mobile').value,
        alternateNumber: document.getElementById('c-alt').value
      };

      try {
        const res = await fetch('/api/vehicles/' + activeVehicleId + '/contacts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        showToast('Contact added!', 'success');
        closeAddContactModal();
        loadVehicleDetails(activeVehicleId);
      } catch (err) {
        alert('Error saving contact');
      }
    }

    async function deleteContact(vehicleId, contactId) {
      if (!confirm('Remove this emergency contact?')) return;
      try {
        await fetch('/api/vehicles/' + vehicleId + '/contacts/' + contactId, { method: 'DELETE' });
        showToast('Contact removed', 'info');
        loadVehicleDetails(vehicleId);
      } catch (e) {}
    }

    async function toggleQRStatus(vehicleId) {
      try {
        const res = await fetch('/api/vehicles/' + vehicleId + '/qr/toggle', { method: 'POST' });
        const data = await res.json();
        showToast(data.message, 'info');
        loadVehicles();
      } catch (e) {}
    }

    async function regenerateQR(vehicleId) {
      if (!confirm('Regenerating this QR code will PERMANENTLY invalidate your previous physical sticker! Are you sure?')) return;
      try {
        const res = await fetch('/api/vehicles/' + vehicleId + '/qr/regenerate', { method: 'POST' });
        const data = await res.json();
        showToast(data.message, 'success');
        loadVehicles();
      } catch (e) {}
    }

    function openStickerModal(reg, token) {
      document.getElementById('sticker-reg-plate').innerText = reg;
      const scanUrl = window.location.origin + '/emergency/' + token;
      const qrApiUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=' + encodeURIComponent(scanUrl);
      document.getElementById('sticker-qr-img').src = qrApiUrl;
      document.getElementById('sticker-download-btn').href = qrApiUrl;
      document.getElementById('sticker-modal').classList.remove('hidden');
    }

    function closeStickerModal() {
      document.getElementById('sticker-modal').classList.add('hidden');
    }
  </script>
  `;
}
