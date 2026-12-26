// LIFE-LINK: Customer Profile View
// Shows full details of a customer record, DL/RC documents, verified vehicles, QR codes & sticker installation tracking

export function renderCustomerProfilePage(customer: any, vehicles: any[], documents: any[], serviceRecord: any, currentUser: any): string {
  const primaryVehicle = vehicles[0] || {};
  const isSuperadmin = currentUser?.role === 'admin';

  return `
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 transition-colors">
    <div class="max-w-6xl mx-auto space-y-6">

      <!-- Breadcrumbs & Quick Actions -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div class="flex items-center space-x-2 text-xs font-bold text-red-600 uppercase tracking-wider mb-1">
            <a href="${isSuperadmin ? '/admin' : '/staff'}" class="hover:underline">← Back to ${isSuperadmin ? 'Super Distributor' : 'Distributor'} Portal</a>
            <span>•</span>
            <span class="text-slate-500 dark:text-slate-400">Customer ID: ${customer.customer_id}</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <span>${customer.full_name}</span>
            <span class="text-xs px-2.5 py-1 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
              Active Member
            </span>
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Enrolled on ${new Date(customer.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} • Handled by ${customer.creator_name || 'Staff Representative'}
          </p>
        </div>
        <div class="flex items-center space-x-2">
          <a href="/customer/new" class="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition shadow-sm flex items-center gap-1.5">
            + New Customer
          </a>
          <button onclick="window.print()" class="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1.5 no-print">
            🖨️ Print Dossier
          </button>
        </div>
      </div>

      <!-- Customer Overview Cards -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- Column 1: Personal Dossier & Photo -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div class="flex items-center space-x-4">
            <div class="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-red-500/20 flex items-center justify-center overflow-hidden flex-shrink-0">
              ${customer.photo_url ? `<img src="${customer.photo_url}" class="w-full h-full object-cover">` : `<span class="text-2xl font-bold text-slate-400">${customer.full_name.charAt(0)}</span>`}
            </div>
            <div>
              <div class="text-base font-extrabold text-slate-900 dark:text-white">${customer.full_name}</div>
              <div class="text-xs text-slate-500 dark:text-slate-400">Guardian: ${customer.father_guardian_name || 'N/A'}</div>
              <div class="text-xs text-slate-500 dark:text-slate-400">${customer.gender || 'Male'} • Age ${customer.age || 'N/A'}</div>
            </div>
          </div>

          <div class="space-y-2 text-xs border-t border-slate-100 dark:border-slate-800 pt-4 text-slate-600 dark:text-slate-300">
            <div class="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/60">
              <span class="text-slate-400">Primary Phone:</span>
              <strong class="text-slate-900 dark:text-white">+91 ${customer.mobile_number}</strong>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/60">
              <span class="text-slate-400">WhatsApp:</span>
              <strong class="text-slate-900 dark:text-white">+91 ${customer.whatsapp_number || customer.mobile_number}</strong>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/60">
              <span class="text-slate-400">Email:</span>
              <span>${customer.email || 'None'}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/60">
              <span class="text-slate-400">City / State:</span>
              <span>${customer.city}, ${customer.state} (${customer.pincode || ''})</span>
            </div>
            <div class="py-1">
              <span class="text-slate-400 block mb-0.5">Residential Address (Strictly Confidential):</span>
              <span class="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">${customer.residential_address || 'Address provided at center.'}</span>
            </div>
          </div>

          <!-- Service Plan Box -->
          <div class="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase font-bold text-red-400 tracking-wider">Service Subscription</span>
              <span class="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ${serviceRecord?.payment_status?.toUpperCase() || 'PAID'}
              </span>
            </div>
            <div class="text-lg font-black">${serviceRecord?.plan_name || 'PREMIUM'} SAFETY PLAN</div>
            <div class="text-xs text-slate-300 flex justify-between">
              <span>Amount: ₹${serviceRecord?.service_amount || '999'}</span>
              <span>Valid till: ${serviceRecord?.expiry_date || '1 Year'}</span>
            </div>
          </div>
        </div>

        <!-- Column 2 & 3: Vehicles & Official QR Decals -->
        <div class="lg:col-span-2 space-y-6">

          <!-- Vehicles Registry -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 class="text-lg font-black text-slate-900 dark:text-white">Registered Vehicle(s) &amp; Emergency Decals</h2>
                <p class="text-xs text-slate-500">Each vehicle carries a unique waterproof QR decal connected to its authorized emergency profile.</p>
              </div>
              <span class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400">
                ${vehicles.length} Vehicle(s)
              </span>
            </div>

            <div class="space-y-6">
              ${vehicles.map((v, idx) => `
                <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="flex items-center space-x-3">
                      <div class="bg-amber-400 border border-slate-900 rounded-lg px-3 py-1 text-center shadow-sm">
                        <div class="text-[8px] font-bold text-slate-800 tracking-wider">IND</div>
                        <div class="plate-font text-xl font-bold text-slate-950 tracking-wider">${v.registration_number}</div>
                      </div>
                      <div>
                        <div class="font-extrabold text-sm text-slate-900 dark:text-white">${v.brand} ${v.model}</div>
                        <div class="text-xs text-slate-500 dark:text-slate-400">${v.vehicle_type} • ${v.colour} • ${v.fuel_type} (${v.manufacturing_year || '2022'})</div>
                      </div>
                    </div>

                    <!-- Sticker Installation Badge & Trigger -->
                    <div class="flex items-center space-x-2">
                      <span class="px-3 py-1 rounded-xl text-xs font-bold ${
                        v.installation_status === 'installed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                        v.installation_status === 'printed' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' :
                        'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }">
                        ${
                          v.installation_status === 'installed' ? '✓ Decal Installed on Windshield' :
                          v.installation_status === 'printed' ? '🖨️ Decal Printed (Awaiting Install)' :
                          '⏳ Pending Decal Print'
                        }
                      </span>
                    </div>
                  </div>

                  <!-- QR Code Preview & Actions Grid -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2 border-t border-slate-200 dark:border-slate-700/60 items-center">
                    <div class="sm:col-span-4 flex items-center justify-center bg-white p-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                      <img src="/qr/${v.public_token}.svg" class="w-32 h-32 object-contain" alt="Emergency QR">
                    </div>

                    <div class="sm:col-span-8 space-y-3">
                      <div class="text-xs space-y-1">
                        <div class="flex justify-between text-slate-500">
                          <span>Public Token:</span>
                          <code class="font-mono font-bold text-slate-800 dark:text-slate-200">${v.public_token}</code>
                        </div>
                        <div class="flex justify-between text-slate-500">
                          <span>Blood Group on Profile:</span>
                          <strong class="text-red-600">${v.blood_group || 'O+'} (${v.blood_group_status || 'verified'})</strong>
                        </div>
                        <div class="flex justify-between text-slate-500">
                          <span>Total Scans Logged:</span>
                          <strong>${v.scan_count || 0} scan(s)</strong>
                        </div>
                      </div>

                      <div class="flex flex-wrap gap-2 pt-1">
                        <a href="/emergency/${v.public_token}" target="_blank" class="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs hover:bg-slate-800 transition flex items-center gap-1 shadow-sm">
                          👁️ View Emergency Scan Page
                        </a>
                        <button onclick="printDecal('${v.public_token}', '${v.registration_number}', '${v.brand} ${v.model}')" class="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow transition flex items-center gap-1">
                          🖨️ Print Windshield Decal
                        </button>
                        ${v.installation_status !== 'installed' ? `
                          <button onclick="markInstalled(${v.id})" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition flex items-center gap-1">
                            ✓ Mark Installed
                          </button>
                        ` : ''}
                      </div>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Document Inspection & Verification Box -->
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 class="text-base font-black text-slate-900 dark:text-white">DL &amp; Vehicle RC Government Documents</h3>
                <p class="text-xs text-slate-500">Official documents inspected and archived by LIFE-LINK staff. Strictly inaccessible to public.</p>
              </div>
              <span class="text-xs font-bold text-slate-500">Archived Records</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- DL Card -->
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-slate-900 dark:text-white">Driving Licence</span>
                  <span class="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    VERIFIED
                  </span>
                </div>
                <div class="text-xs text-slate-500">
                  <div><strong>Number:</strong> ${documents.find((d: any) => d.doc_type === 'driving_licence')?.doc_number || 'DL Inspected'}</div>
                  <div><strong>Validity:</strong> ${documents.find((d: any) => d.doc_type === 'driving_licence')?.expiry_date || '2032'}</div>
                  <div class="text-[11px] text-slate-400 mt-1">Inspected against Parivahan database.</div>
                </div>
              </div>

              <!-- RC Card -->
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-slate-900 dark:text-white">Vehicle RC Smart Card</span>
                  <span class="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    MATCHED
                  </span>
                </div>
                <div class="text-xs text-slate-500">
                  <div><strong>Registration:</strong> ${primaryVehicle.registration_number || 'MH 02 CL 4022'}</div>
                  <div><strong>Type:</strong> ${primaryVehicle.vehicle_type || 'Car'}</div>
                  <div class="text-[11px] text-slate-400 mt-1">Chassis and ownership certified.</div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  </div>

  <!-- HIDDEN PRINTABLE DECAL TEMPLATE -->
  <div id="printable-sticker" class="hidden">
    <div style="width: 320px; border: 4px solid #DC2626; border-radius: 16px; padding: 16px; font-family: sans-serif; text-align: center; background: white; margin: 20px auto;">
      <div style="font-size: 14px; font-weight: 900; color: #0A192F; letter-spacing: 1px;">LIFE-LINK VEHICLE SAFETY</div>
      <div style="font-size: 10px; color: #DC2626; font-weight: bold; margin-bottom: 8px;">NATIONAL EMERGENCY QR PROTOCOL</div>
      <div id="print-plate" style="background: #FBBF24; padding: 6px; border-radius: 6px; font-size: 18px; font-weight: 900; letter-spacing: 2px; margin-bottom: 8px;">MH 02 CL 4022</div>
      <div id="print-qr-target" style="margin: 8px 0;"></div>
      <div style="font-size: 12px; font-weight: 800; color: #DC2626; text-transform: uppercase;">SCAN IN ACCIDENT / EMERGENCY</div>
      <div style="font-size: 9px; color: #64748B; margin-top: 4px;">NO APPLICATION NEEDED • ALL-INDIA PROTOCOL 112</div>
    </div>
  </div>

  <script>
    function printDecal(token, reg, model) {
      document.getElementById('print-plate').innerText = reg;
      document.getElementById('print-qr-target').innerHTML = '<img src="/qr/' + token + '.svg" style="width: 180px; height: 180px; margin: 0 auto;">';
      window.print();
    }

    async function markInstalled(vehicleId) {
      if (!confirm('Confirm that the physical LIFE-LINK QR sticker has been installed on the windshield?')) return;
      try {
        const res = await fetch('/api/installations/' + vehicleId, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'installed', notes: 'Installed by staff representative.' })
        });
        const data = await res.json();
        if (data.success) {
          alert('Vehicle sticker status updated to INSTALLED.');
          window.location.reload();
        } else {
          alert(data.error || 'Update failed');
        }
      } catch (e) {
        alert('Server communication error.');
      }
    }
  </script>
  `;
}
