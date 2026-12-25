import type { EmergencyAccessResult } from '../services/emergency.ts';

export function renderEmergencyScanPage(result: EmergencyAccessResult, publicToken: string): string {
  if (result.status !== 'valid' || !result.data) {
    return `
    <div class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col justify-center items-center p-6 text-center transition-colors">
      <div class="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-2xl">
        <div class="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/60 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
          ✕
        </div>
        <h1 class="text-2xl font-black text-slate-900 dark:text-white mb-2">
          ${result.status === 'revoked' ? 'Sticker Revoked' : result.status === 'deactivated' ? 'Sticker Paused' : 'QR Not Found'}
        </h1>
        <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          ${result.message || 'The emergency information for this vehicle QR code is not accessible.'}
        </p>

        <div class="p-4 bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 text-left mb-6 space-y-2">
          <div class="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">In Case of Real Accident:</div>
          <div class="text-xs text-slate-600 dark:text-slate-300">Call India Emergency Services directly:</div>
          <div class="grid grid-cols-2 gap-3 pt-2">
            <a href="tel:112" class="p-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold text-center text-sm shadow">
              Dial 112
            </a>
            <a href="tel:108" class="p-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold text-center text-sm shadow">
              Dial 108
            </a>
          </div>
        </div>

        <a href="/" class="inline-block text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition">
          ← Back to LIFE-LINK Home
        </a>
      </div>
    </div>
    `;
  }

  const { vehicle, owner, medical, contacts, emergencyHotlines } = result.data;
  const isSelfReported = medical.bloodGroupStatus === 'self_reported';

  return `
  <!-- EMERGENCY SCAN PAGE (Zero Login / Light Default with Dark Mode Toggle) -->
  <div class="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col pb-24 transition-colors">

    <!-- URGENT EMERGENCY HOTLINE BAR (STICKY TOP) -->
    <div class="sticky top-0 z-50 bg-gradient-to-r from-red-700 via-red-600 to-rose-700 text-white px-4 py-2.5 shadow-xl border-b border-red-500/50">
      <div class="max-w-xl mx-auto flex items-center justify-between gap-2">
        <div class="flex items-center space-x-2">
          <span class="relative flex h-3 w-3 shrink-0">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-90"></span>
            <span class="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
          </span>
          <div>
            <span class="text-xs font-black uppercase tracking-wider">EMERGENCY ASSISTANCE</span>
            <span class="text-[10px] block text-red-100 -mt-0.5">Accident Scene Portal</span>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <a href="tel:${emergencyHotlines.nationalEmergency}" class="bg-white hover:bg-slate-100 text-red-700 px-2.5 py-1.5 rounded-lg text-xs font-black tracking-wide shadow flex items-center gap-1 active:scale-95 transition">
            <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 4V3z"/></svg>
            DIAL 112
          </a>
          <a href="tel:${emergencyHotlines.nationalAmbulance}" class="bg-amber-400 hover:bg-amber-300 text-slate-900 px-2.5 py-1.5 rounded-lg text-xs font-black tracking-wide shadow flex items-center gap-1 active:scale-95 transition">
            108
          </a>
          <button onclick="toggleTheme()" title="Toggle Light / Dark Mode" class="p-1.5 rounded-lg bg-red-800/70 hover:bg-red-900 text-white border border-red-400/30 transition flex items-center justify-center">
            <svg class="w-4 h-4 hidden dark:block text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            <svg class="w-4 h-4 block dark:hidden text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-xl w-full mx-auto px-4 py-5 space-y-5">

      <!-- SECTION 1: VEHICLE & EMERGENCY IDENTIFICATION -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-lg relative overflow-hidden">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-red-600/30">
              +
            </div>
            <div>
              <div class="text-xs font-black text-slate-900 dark:text-white tracking-tight">LIFE-LINK VEHICLE SAFETY</div>
              <div class="text-[10px] text-slate-500 dark:text-slate-400">Authorized Emergency Profile</div>
            </div>
          </div>
          <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            ● Active Safety QR
          </span>
        </div>

        <!-- License Plate Styled Banner -->
        <div class="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 border-2 border-slate-900 rounded-2xl p-4 text-center shadow-md mb-4">
          <div class="flex items-center justify-between px-2 mb-1">
            <span class="text-[10px] font-extrabold text-slate-800 tracking-wider">IND</span>
            <span class="text-[9px] font-bold text-slate-700 tracking-wider">BHARAT / INDIA VEHICLE REG</span>
            <span class="text-[10px] font-extrabold text-slate-800">🇮🇳</span>
          </div>
          <div class="plate-font text-4xl sm:text-5xl font-black text-slate-950 tracking-[3px] py-1 drop-shadow-sm select-all">
            ${vehicle.registrationNumber}
          </div>
          <div class="text-xs font-bold text-slate-900 uppercase tracking-wide">
            ${vehicle.brand} ${vehicle.model} • ${vehicle.colour} (${vehicle.vehicleType})
          </div>
        </div>

        <!-- Registered Owner Details (Strict Privacy Controlled - No Address / DL / RC) -->
        <div class="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          <div class="flex items-center space-x-3">
            ${owner.photoUrl ? `
              <img src="${owner.photoUrl}" alt="${owner.displayName}" class="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm">
            ` : ''}
            <div>
              <span class="text-slate-500 dark:text-slate-400 text-[11px] block">Vehicle Registered Owner</span>
              <span class="text-sm font-bold text-slate-900 dark:text-white">${owner.displayName}</span>
            </div>
          </div>
          <div class="text-right">
            <span class="text-slate-500 dark:text-slate-400 text-[11px] block">Organization Status</span>
            <span class="inline-flex items-center gap-1 font-bold ${owner.verified ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}">
              <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
              ${owner.verified ? 'Verified Record' : 'Standard'}
            </span>
          </div>
        </div>
      </div>

      <!-- SECTION 2: CRITICAL MEDICAL INFORMATION -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border-2 border-red-500/80 dark:border-red-600/70 shadow-lg relative">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center space-x-2">
            <span class="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
            <h2 class="text-xs font-black uppercase tracking-wider text-red-600 dark:text-red-400">Critical Medical Profile</h2>
          </div>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${isSelfReported ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'}">
            ${isSelfReported ? 'Self-Reported by Owner' : 'Verified Medical Record'}
          </span>
        </div>

        <!-- Huge Blood Group Callout Card -->
        <div class="bg-gradient-to-br from-red-600 via-red-700 to-rose-800 rounded-2xl p-5 text-white shadow-lg flex items-center justify-between mb-4">
          <div>
            <div class="text-[11px] font-black uppercase tracking-widest text-red-200">Patient Blood Group</div>
            <div class="text-4xl sm:text-5xl font-black tracking-tight mt-0.5 drop-shadow">
              ${medical.bloodGroup}
            </div>
            <div class="text-[10px] text-red-100 mt-1">
              ${isSelfReported ? '⚠️ Confirm with quick crossmatch in hospital' : '✓ Verified blood group certificate'}
            </div>
          </div>
          <div class="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex flex-col items-center justify-center text-center p-2">
            <span class="text-2xl">🩸</span>
            <span class="text-[9px] font-bold uppercase tracking-wider text-white mt-1">EMERGENCY</span>
          </div>
        </div>

        <!-- Allergies Alert -->
        <div class="mb-3">
          <div class="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
            <span class="text-amber-500 text-sm">⚠️</span>
            <span>Known Allergies &amp; Drug Sensitivities:</span>
          </div>
          ${medical.allergies.length > 0 ? `
            <div class="flex flex-wrap gap-2">
              ${medical.allergies.map(a => `
                <span class="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-500/40 text-xs font-bold flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  ${a}
                </span>
              `).join('')}
            </div>
          ` : `
            <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
              No critical drug allergies reported.
            </div>
          `}
        </div>

        <!-- Medical Conditions & Medications -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3 text-xs">
          <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <div class="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
              <span class="text-blue-500">●</span> Existing Conditions:
            </div>
            <div class="text-slate-600 dark:text-slate-300 font-medium">
              ${medical.conditions.length > 0 ? medical.conditions.join(', ') : 'None reported'}
            </div>
          </div>
          <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <div class="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
              <span class="text-emerald-500">●</span> Current Medications:
            </div>
            <div class="text-slate-600 dark:text-slate-300 font-medium">
              ${medical.medications.length > 0 ? medical.medications.join(', ') : 'None reported'}
            </div>
          </div>
        </div>

        ${medical.specialInstructions ? `
          <div class="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-xs mb-3">
            <div class="font-bold text-red-700 dark:text-red-300 mb-1 flex items-center gap-1.5">
              <span>🩺</span>
              <span>Paramedic &amp; First Responder Instructions:</span>
            </div>
            <p class="text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              "${medical.specialInstructions}"
            </p>
          </div>
        ` : ''}

        <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
          <strong class="text-slate-700 dark:text-slate-300">Disclaimer:</strong> ${medical.disclaimer}
        </div>
      </div>

      <!-- SECTION 3: EMERGENCY CONTACTS (LARGE 1-TAP CALL & WHATSAPP) -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-lg">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-300">Family Emergency Contacts</h2>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">Tap to call or send instant WhatsApp alert</p>
          </div>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            ${contacts.length} Contact${contacts.length !== 1 ? 's' : ''}
          </span>
        </div>

        ${contacts.length > 0 ? `
          <div class="space-y-3">
            ${contacts.map((c, i) => `
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 space-y-3">
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-2.5">
                    <div class="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-600/20 text-red-600 dark:text-red-400 font-black text-sm flex items-center justify-center border border-red-200 dark:border-red-500/30">
                      ${i + 1}
                    </div>
                    <div>
                      <div class="text-sm font-bold text-slate-900 dark:text-white">${c.name}</div>
                      <div class="text-xs text-red-600 dark:text-red-400 font-semibold">${c.relationship}</div>
                    </div>
                  </div>
                  <div class="text-xs font-mono text-slate-500 dark:text-slate-400">
                    ${c.mobileNumber}
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2 pt-1">
                  <a href="tel:${c.mobileNumber.replace(/[^0-9+]/g, '')}" 
                     onclick="logHelperAction('${publicToken}', 'called_contact', '${c.name}')"
                     class="py-3 px-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-red-600/20 active:scale-95 transition">
                    <svg class="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 4V3z"/></svg>
                    <span>CALL FAMILY</span>
                  </a>

                  <a href="https://wa.me/${c.mobileNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`EMERGENCY: I am assisting with vehicle ${vehicle.registrationNumber} (${vehicle.brand} ${vehicle.model}). Please call me back or check on this accident immediately.`)}" 
                     target="_blank"
                     onclick="logHelperAction('${publicToken}', 'whatsapp_contact', '${c.name}')"
                     class="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition">
                    <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
                    <span>WHATSAPP</span>
                  </a>
                </div>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            No visible emergency contacts authorized for public display.
          </div>
        `}
      </div>

      <!-- SECTION 4: SHARE ACCIDENT LOCATION (GPS GEOLOCATION & RADAR) -->
      <div id="location-section" class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-200 dark:border-blue-500/30">
              📍
            </div>
            <div>
              <h2 class="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">Incident Location &amp; Sharing</h2>
              <p class="text-[10px] text-slate-500 dark:text-slate-400">Share your exact GPS coordinates with family &amp; responders</p>
            </div>
          </div>
          <span id="gps-status-badge" class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            GPS Idle
          </span>
        </div>

        <div id="gps-result-box" class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="text-xs font-bold text-slate-700 dark:text-slate-300">Helper's GPS Position:</div>
            <button id="detect-gps-btn" onclick="detectAccidentLocation('${publicToken}')" class="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              <span>SHARE ACCIDENT LOCATION</span>
            </button>
          </div>

          <div id="gps-coords-text" class="text-xs font-mono text-slate-500 dark:text-slate-400">
            Click "Share Accident Location" above to capture coordinates and find closest hospitals.
          </div>

          <div id="emergency-map-container" class="h-44 w-full rounded-xl bg-slate-900 border border-slate-700 relative overflow-hidden flex items-center justify-center">
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div class="w-40 h-40 rounded-full border border-red-500/20 flex items-center justify-center">
                <div class="w-24 h-24 rounded-full border border-red-500/30 flex items-center justify-center">
                  <div class="w-12 h-12 rounded-full border border-red-500/50 flex items-center justify-center">
                    <div class="w-3 h-3 rounded-full bg-red-600 pulsing-beacon"></div>
                  </div>
                </div>
              </div>
              <div class="absolute inset-0 radar-sweep pointer-events-none"></div>
            </div>
            <div id="map-label" class="relative z-10 text-center text-xs text-slate-400 p-4">
              <div class="font-bold text-slate-200">Incident Radar Active</div>
              <div class="text-[10px] mt-0.5">Searching for nearest trauma care facilities within 15 km</div>
            </div>
          </div>

          <div id="gps-actions" class="hidden grid grid-cols-2 gap-2 pt-1">
            <a id="gmaps-direct-link" href="#" target="_blank" class="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold text-center flex items-center justify-center gap-1.5 border border-slate-700 transition">
              <span>Open in Google Maps</span>
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
            </a>
            <a id="wa-broadcast-link" href="#" target="_blank" class="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold text-center flex items-center justify-center gap-1.5 transition">
              <span>Send GPS to Family</span>
            </a>
          </div>

          <div class="text-[10px] text-slate-500 leading-tight">
            * Note: This reflects the smartphone helper's detected location. Please confirm road landmark if needed.
          </div>
        </div>
      </div>

      <!-- SECTION 5: NEARBY HOSPITALS & TRAUMA CENTRES -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-sm border border-amber-200 dark:border-amber-500/30">
              🏥
            </div>
            <div>
              <h2 class="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">Nearby Hospitals &amp; Trauma Care</h2>
              <p class="text-[10px] text-slate-500 dark:text-slate-400">Sorted by proximity to incident location</p>
            </div>
          </div>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            24x7 Emergency
          </span>
        </div>

        <div id="hospitals-list" class="space-y-3">
          <div class="text-center py-6 text-xs text-slate-400">
            <div class="animate-spin w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full mx-auto mb-2"></div>
            Loading nearby hospitals...
          </div>
        </div>
      </div>

      <!-- SECTION 6: AMBULANCE SERVICES -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-600/20 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-sm border border-red-200 dark:border-red-500/30">
              🚑
            </div>
            <div>
              <h2 class="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">Ambulance Services</h2>
              <p class="text-[10px] text-slate-500 dark:text-slate-400">Direct telephone call to emergency dispatchers</p>
            </div>
          </div>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Verified Directory
          </span>
        </div>

        <div id="ambulances-list" class="space-y-2.5">
          <div class="text-center py-4 text-xs text-slate-400">
            Loading verified ambulance fleets...
          </div>
        </div>
      </div>

      <!-- SECTION 7: NATIONAL EMERGENCY RESPONSE (INDIA) -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-3">
        <div class="text-xs font-black uppercase tracking-wider text-red-600 dark:text-red-400">
          Government Emergency Numbers (India)
        </div>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          Toll-free emergency numbers accessible from any mobile operator without network balance:
        </p>

        <div class="grid grid-cols-3 gap-2.5 pt-1">
          <a href="tel:112" class="p-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-center shadow-lg active:scale-95 transition">
            <div class="text-lg">112</div>
            <div class="text-[9px] uppercase tracking-wider text-red-100">National Emergency</div>
          </a>
          <a href="tel:108" class="p-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-center shadow-lg active:scale-95 transition">
            <div class="text-lg">108</div>
            <div class="text-[9px] uppercase tracking-wider text-amber-950">State Ambulance</div>
          </a>
          <a href="tel:100" class="p-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-center shadow-lg active:scale-95 transition">
            <div class="text-lg">100</div>
            <div class="text-[9px] uppercase tracking-wider text-blue-100">Police Control</div>
          </a>
        </div>
      </div>

      <!-- REPORT ABUSE / MISUSE LINK -->
      <div class="text-center pt-2">
        <button onclick="openAbuseModal('${publicToken}')" class="text-[11px] text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition underline">
          Report Incorrect Sticker / False Vehicle Information
        </button>
      </div>

    </div>

    <!-- REPORT ABUSE MODAL -->
    <div id="abuse-modal" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm hidden flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 text-slate-800 dark:text-slate-200 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="font-bold text-sm text-slate-900 dark:text-white">Report Misuse / Issue</h3>
          <button onclick="closeAbuseModal()" class="text-slate-400 hover:text-slate-700 dark:hover:text-white font-bold text-lg">✕</button>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          If this QR sticker belongs to a different vehicle or displays misleading emergency information, let our moderation team know.
        </p>
        <textarea id="abuse-reason" rows="3" class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500" placeholder="Please describe the issue..."></textarea>
        <button onclick="submitAbuseReport('${publicToken}')" class="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs transition">
          Submit Report
        </button>
      </div>
    </div>

  </div>

  <!-- Client-side script for GPS Geolocation, Hospital Search & Logging -->
  <script>
    let detectedCoords = null;

    document.addEventListener('DOMContentLoaded', () => {
      fetchNearbyHospitals();
      fetchAmbulanceServices();
    });

    function detectAccidentLocation(token) {
      const statusBadge = document.getElementById('gps-status-badge');
      const coordsText = document.getElementById('gps-coords-text');
      const btn = document.getElementById('detect-gps-btn');

      if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser.');
        return;
      }

      statusBadge.innerText = 'Detecting GPS...';
      statusBadge.className = 'px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      btn.disabled = true;
      btn.innerText = 'Acquiring GPS...';

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const accuracy = Math.round(position.coords.accuracy || 15);
          detectedCoords = { lat, lng };

          statusBadge.innerText = 'GPS Located';
          statusBadge.className = 'px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
          btn.innerText = 'Location Acquired';
          btn.className = 'px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow';

          coordsText.innerHTML = '<strong>Coordinates:</strong> ' + lat.toFixed(5) + '°, ' + lng.toFixed(5) + '° (±' + accuracy + 'm accuracy)';

          const mapBox = document.getElementById('emergency-map-container');
          mapBox.innerHTML = \`
            <div class="w-full h-full relative bg-slate-950 flex flex-col items-center justify-center p-4 text-center">
              <div class="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white text-lg pulsing-beacon mb-2">
                📍
              </div>
              <div class="text-xs font-bold text-white">Accident Coordinates Locked</div>
              <div class="text-[10px] font-mono text-emerald-400 mt-0.5">\${lat.toFixed(5)}, \${lng.toFixed(5)}</div>
              <div class="text-[10px] text-slate-400 mt-1">Hospitals recalculated within driving radius</div>
            </div>
          \`;

          const actions = document.getElementById('gps-actions');
          actions.classList.remove('hidden');
          document.getElementById('gmaps-direct-link').href = 'https://www.google.com/maps?q=' + lat + ',' + lng;

          try {
            const firstContact = ${contacts.length > 0 ? JSON.stringify(contacts[0].mobileNumber) : '""'};
            const res = await fetch('/api/emergency/share-location', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ publicToken: token, lat, lng, contactPhone: firstContact })
            });
            const data = await res.json();
            if (data.whatsAppLink) {
              document.getElementById('wa-broadcast-link').href = data.whatsAppLink;
            }
          } catch (e) {
            console.error('Error logging location:', e);
          }

          fetchNearbyHospitals(lat, lng);
        },
        (error) => {
          console.warn('Geolocation error:', error);
          statusBadge.innerText = 'Permission Denied';
          statusBadge.className = 'px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300';
          btn.disabled = false;
          btn.innerText = 'Retry Location';
          coordsText.innerText = 'Location permission was denied. Defaulting to regional healthcare centers.';
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }

    async function fetchNearbyHospitals(lat, lng) {
      const container = document.getElementById('hospitals-list');
      try {
        let url = '/api/emergency/nearby-hospitals';
        if (lat && lng) url += '?lat=' + lat + '&lng=' + lng;

        const res = await fetch(url);
        const data = await res.json();

        if (!data.hospitals || data.hospitals.length === 0) {
          container.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">No hospital listings found.</div>';
          return;
        }

        container.innerHTML = data.hospitals.map((h) => \`
          <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div class="flex items-start justify-between">
              <div>
                <div class="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>\${h.name}</span>
                  \${h.has24x7 ? '<span class="px-1.5 py-0.2 rounded text-[9px] font-black bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400 border border-red-200 dark:border-red-800">24x7</span>' : ''}
                </div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">\${h.type} • \${h.address}, \${h.city}</div>
              </div>
              <div class="text-right shrink-0">
                <span class="text-xs font-black text-amber-600 dark:text-amber-400">\${h.distanceKm} km</span>
                <span class="text-[10px] text-slate-400 block">~\${h.etdMinutes}m drive</span>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-1">
              <a href="tel:\${h.emergencyPhone.replace(/[^0-9]/g, '')}" class="py-2 px-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-[11px] text-center flex items-center justify-center gap-1 transition">
                <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 4V3z"/></svg>
                <span>CALL CASUALTY</span>
              </a>
              <a href="\${h.directionsUrl}" target="_blank" class="py-2 px-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-[11px] text-center flex items-center justify-center gap-1 transition">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/></svg>
                <span>DIRECTIONS</span>
              </a>
            </div>
          </div>
        \`).join('');
      } catch (e) {
        container.innerHTML = '<div class="text-xs text-red-500 text-center py-4">Error loading hospitals.</div>';
      }
    }

    async function fetchAmbulanceServices() {
      const container = document.getElementById('ambulances-list');
      try {
        const res = await fetch('/api/emergency/ambulances');
        const data = await res.json();
        container.innerHTML = data.ambulances.map(a => \`
          <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <div class="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <span>\${a.name}</span>
                <span class="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold">✓ Verified</span>
              </div>
              <div class="text-[10px] text-slate-500 dark:text-slate-400">\${a.serviceType} • \${a.city}</div>
            </div>
            <a href="\${a.callUrl}" class="py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition shrink-0">
              CALL \${a.phoneNumber}
            </a>
          </div>
        \`).join('');
      } catch (e) {
        container.innerHTML = '<div class="text-xs text-red-500 text-center py-2">Error loading ambulances.</div>';
      }
    }

    async function logHelperAction(token, action, details) {
      try {
        await fetch('/api/emergency/share-location', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ publicToken: token, action: action + ':' + details })
        });
      } catch (e) {}
    }

    function openAbuseModal() {
      document.getElementById('abuse-modal').classList.remove('hidden');
    }
    function closeAbuseModal() {
      document.getElementById('abuse-modal').classList.add('hidden');
    }
    async function submitAbuseReport(token) {
      const reason = document.getElementById('abuse-reason').value;
      if (!reason) { alert('Please provide details.'); return; }
      try {
        await fetch('/api/emergency/report-abuse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ publicToken: token, reason })
        });
        alert('Thank you. Your report has been submitted to LIFE-LINK administrators.');
        closeAbuseModal();
      } catch (e) {
        alert('Error submitting report.');
      }
    }
  </script>
  `;
}
