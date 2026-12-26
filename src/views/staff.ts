// LIFE-LINK: Sub-User / Distributor Portal
// For authorized field staff and registration officers

export function renderStaffPage(staffUser: any): string {
  return `
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 transition-colors">
    <div class="max-w-7xl mx-auto space-y-6">

      <!-- Header & Staff Identification -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div class="flex items-center space-x-2 text-xs font-bold text-red-600 uppercase tracking-wider mb-1">
            <span>LIFE-LINK Operations</span>
            <span>•</span>
            <span class="text-slate-500 dark:text-slate-400">Sub-User Distributor Portal</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <span>Welcome, ${staffUser.full_name || staffUser.name}</span>
            <span class="text-xs px-2.5 py-1 rounded-full font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
              Field Staff
            </span>
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Officer Mobile: +91 ${staffUser.mobile_number || staffUser.phone} • Authorized for customer onboarding, document verification, and physical sticker installation.
          </p>
        </div>

        <div class="flex items-center space-x-3">
          <a href="/customer/new" class="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-md shadow-red-600/30 transition flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>
            <span>+ Register Customer</span>
          </a>
          <button onclick="refreshStaffData()" class="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition shadow-sm" title="Refresh Data">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
          </button>
        </div>
      </div>

      <!-- KPI Metrics Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Registered Customers</div>
          <div id="stat-customers" class="text-3xl font-black text-slate-900 dark:text-white">...</div>
          <div class="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
            <span>● Official verified records</span>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Vehicles Protected</div>
          <div id="stat-vehicles" class="text-3xl font-black text-slate-900 dark:text-white">...</div>
          <div class="text-[10px] text-blue-600 font-semibold">Active QR security tokens</div>
        </div>

        <div class="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Decals Installed</div>
          <div id="stat-installed" class="text-3xl font-black text-emerald-600">...</div>
          <div class="text-[10px] text-slate-400">Physically placed on windshields</div>
        </div>

        <div class="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pending Installation</div>
          <div id="stat-pending" class="text-3xl font-black text-amber-500">...</div>
          <div class="text-[10px] text-amber-600 font-semibold">Awaiting printing / physical install</div>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div class="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold overflow-x-auto">
          <button onclick="switchTab('customers')" id="tab-btn-customers" class="staff-tab px-6 py-4 text-red-600 border-b-2 border-red-600 flex items-center gap-2">
            <span>Customer Registry</span>
            <span id="tab-badge-customers" class="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px]">0</span>
          </button>
          <button onclick="switchTab('installations')" id="tab-btn-installations" class="staff-tab px-6 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-2">
            <span>Sticker Installation Queue</span>
            <span id="tab-badge-installations" class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">0</span>
          </button>
          <button onclick="switchTab('scans')" id="tab-btn-scans" class="staff-tab px-6 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-2">
            <span>Recent Emergency Scans</span>
          </button>
        </div>

        <!-- TAB 1: CUSTOMERS TABLE -->
        <div id="tab-content-customers" class="tab-pane p-6 space-y-4">
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div class="relative w-full sm:w-80">
              <input type="text" id="cust-search" oninput="filterCustomerTable()" placeholder="Search by name, ID, mobile, or vehicle..." class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 pl-9 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              <svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>
            <a href="/customer/new" class="text-xs font-bold text-red-600 hover:text-red-700">+ Add New Customer Record</a>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Customer ID</th>
                  <th class="py-3 px-4">Full Name</th>
                  <th class="py-3 px-4">Phone Number</th>
                  <th class="py-3 px-4">City</th>
                  <th class="py-3 px-4">Vehicles</th>
                  <th class="py-3 px-4">DL Status</th>
                  <th class="py-3 px-4">Enrolled Date</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="customers-table-body" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td colspan="8" class="text-center py-8 text-slate-400">Loading customers...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- TAB 2: STICKER INSTALLATION QUEUE -->
        <div id="tab-content-installations" class="tab-pane hidden p-6 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-extrabold text-base text-slate-900 dark:text-white">Physical Sticker Installation Protocol</h3>
              <p class="text-xs text-slate-500">Track vinyl decal printing, technician assignment, and on-windshield placement.</p>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Plate Number</th>
                  <th class="py-3 px-4">Vehicle Model</th>
                  <th class="py-3 px-4">Owner Name</th>
                  <th class="py-3 px-4">Installation Status</th>
                  <th class="py-3 px-4">Printed On</th>
                  <th class="py-3 px-4">Installed On</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="installations-table-body" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td colspan="7" class="text-center py-8 text-slate-400">Loading installation queue...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- TAB 3: RECENT SCANS -->
        <div id="tab-content-scans" class="tab-pane hidden p-6 space-y-4">
          <div>
            <h3 class="font-extrabold text-base text-slate-900 dark:text-white">Emergency Scans Log</h3>
            <p class="text-xs text-slate-500">Real-time log of roadside scans triggered by bystanders or police.</p>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Timestamp</th>
                  <th class="py-3 px-4">Vehicle Plate</th>
                  <th class="py-3 px-4">Helper Action</th>
                  <th class="py-3 px-4">Location</th>
                  <th class="py-3 px-4">Device</th>
                </tr>
              </thead>
              <tbody id="scans-table-body" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td colspan="5" class="text-center py-8 text-slate-400">Loading scan logs...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  </div>

  <script>
    let allCustomers = [];
    let allInstallations = [];

    async function loadStaffData() {
      try {
        const res = await fetch('/api/staff/overview');
        const data = await res.json();

        // Update Stats
        document.getElementById('stat-customers').innerText = data.stats.totalCustomers || 0;
        document.getElementById('stat-vehicles').innerText = data.stats.totalVehicles || 0;
        document.getElementById('stat-installed').innerText = data.stats.installedStickers || 0;
        document.getElementById('stat-pending').innerText = data.stats.pendingStickers || 0;

        document.getElementById('tab-badge-customers').innerText = data.customers.length;
        document.getElementById('tab-badge-installations').innerText = data.installations.length;

        allCustomers = data.customers;
        allInstallations = data.installations;

        renderCustomersTable(allCustomers);
        renderInstallationsTable(allInstallations);
        renderScansTable(data.scans || []);
      } catch (err) {
        console.error('Failed to load staff data:', err);
      }
    }

    function renderCustomersTable(customers) {
      const tbody = document.getElementById('customers-table-body');
      if (!customers || customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center py-8 text-slate-400">No customers registered yet. <a href="/customer/new" class="text-red-600 font-bold">Register first customer</a></td></tr>';
        return;
      }
      tbody.innerHTML = customers.map(c => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">\${c.customer_id}</td>
          <td class="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
            \${c.photo_url ? '<img src="' + c.photo_url + '" class="w-6 h-6 rounded-full object-cover">' : '<span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-500">' + c.full_name.charAt(0) + '</span>'}
            <span>\${c.full_name}</span>
          </td>
          <td class="py-3 px-4">+91 \${c.mobile_number}</td>
          <td class="py-3 px-4">\${c.city || 'Mumbai'}</td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-[11px]">
              \${c.vehicle_count || 1} Vehicle(s)
            </span>
          </td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${c.dl_verified === 1 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              \${c.dl_verified === 1 ? 'VERIFIED' : 'PENDING'}
            </span>
          </td>
          <td class="py-3 px-4 text-slate-400">\${new Date(c.created_at).toLocaleDateString('en-IN')}</td>
          <td class="py-3 px-4 text-right">
            <a href="/customer/\${c.id}" class="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold hover:bg-slate-800 transition">
              View Profile →
            </a>
          </td>
        </tr>
      \`).join('');
    }

    function renderInstallationsTable(installations) {
      const tbody = document.getElementById('installations-table-body');
      if (!installations || installations.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8 text-slate-400">No installation tasks in queue.</td></tr>';
        return;
      }
      tbody.innerHTML = installations.map(item => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 font-bold text-slate-900 dark:text-white uppercase font-mono">\${item.registration_number}</td>
          <td class="py-3 px-4">\${item.brand} \${item.model}</td>
          <td class="py-3 px-4">\${item.owner_name}</td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${
              item.status === 'installed' ? 'bg-emerald-100 text-emerald-800' :
              item.status === 'printed' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
            }">
              \${item.status.toUpperCase().replace('_', ' ')}
            </span>
          </td>
          <td class="py-3 px-4 text-slate-400">\${item.printed_at ? new Date(item.printed_at).toLocaleDateString('en-IN') : '-'}</td>
          <td class="py-3 px-4 text-slate-400">\${item.installed_at ? new Date(item.installed_at).toLocaleDateString('en-IN') : '-'}</td>
          <td class="py-3 px-4 text-right space-x-1">
            \${item.status !== 'installed' ? \`
              <button onclick="updateStickerStatus(\${item.vehicle_id}, 'installed')" class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]">
                Mark Installed
              </button>
            \` : ''}
            <a href="/customer/\${item.customer_id}" class="px-2.5 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[10px]">
              Profile
            </a>
          </td>
        </tr>
      \`).join('');
    }

    function renderScansTable(scans) {
      const tbody = document.getElementById('scans-table-body');
      if (!scans || scans.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-slate-400">No emergency scans recorded yet.</td></tr>';
        return;
      }
      tbody.innerHTML = scans.map(s => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 font-mono">\${new Date(s.scanned_at).toLocaleString('en-IN')}</td>
          <td class="py-3 px-4 font-bold text-slate-900 dark:text-white uppercase font-mono">\${s.registration_number || 'MH 02 CL 4022'}</td>
          <td class="py-3 px-4 font-semibold text-red-600">\${s.helper_action || 'viewed'}</td>
          <td class="py-3 px-4">\${s.location_city || 'Mumbai, MH'}</td>
          <td class="py-3 px-4 text-slate-400 text-[11px] truncate max-w-xs">\${s.user_agent || 'Smartphone'}</td>
        </tr>
      \`).join('');
    }

    function switchTab(tabId) {
      document.querySelectorAll('.staff-tab').forEach(b => {
        b.className = 'staff-tab px-6 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-2';
      });
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));

      const activeBtn = document.getElementById('tab-btn-' + tabId);
      const activePane = document.getElementById('tab-content-' + tabId);
      if (activeBtn) activeBtn.className = 'staff-tab px-6 py-4 text-red-600 border-b-2 border-red-600 flex items-center gap-2';
      if (activePane) activePane.classList.remove('hidden');
    }

    function filterCustomerTable() {
      const q = document.getElementById('cust-search').value.toLowerCase();
      const filtered = allCustomers.filter(c => 
        (c.customer_id && c.customer_id.toLowerCase().includes(q)) ||
        (c.full_name && c.full_name.toLowerCase().includes(q)) ||
        (c.mobile_number && c.mobile_number.includes(q)) ||
        (c.city && c.city.toLowerCase().includes(q))
      );
      renderCustomersTable(filtered);
    }

    async function updateStickerStatus(vehicleId, newStatus) {
      if (!confirm('Confirm marking sticker as ' + newStatus.toUpperCase() + '?')) return;
      try {
        const res = await fetch('/api/installations/' + vehicleId, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus })
        });
        const data = await res.json();
        if (data.success) {
          alert('Status updated.');
          loadStaffData();
        }
      } catch (e) {
        alert('Server communication error');
      }
    }

    function refreshStaffData() {
      loadStaffData();
    }

    window.addEventListener('DOMContentLoaded', loadStaffData);
  </script>
  `;
}
