// LIFE-LINK: Super Distributor Master Operations Center
// Comprehensive organization management for Super Distributor

export function renderAdminPage(): string {
  return `
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 transition-colors">
    <div class="max-w-7xl mx-auto space-y-6">

      <!-- Admin Top Banner -->
      <div class="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-950 border border-red-800/80 text-red-300 text-xs font-bold uppercase tracking-wider mb-2">
            <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span>Super Distributor Headquarters</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            LIFE-LINK National Operations Platform
          </h1>
          <p class="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
            Organization-Managed Emergency Vehicle QR Safety Protocol. Control customer records, document verification, staff permissions, decal print pipeline, and emergency scans.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <a href="/customer/new" class="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-md shadow-red-600/40 transition flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>
            <span>+ Register Customer</span>
          </a>
          <button onclick="openStaffModal()" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition flex items-center gap-1.5">
            <span>+ Add Staff Member</span>
          </button>
          <a href="/emergency/LL-DEMO-MH02-SAFE" target="_blank" class="px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 transition">
            Test Live Scan
          </a>
        </div>
      </div>

      <!-- Executive KPI Counters Grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div class="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Customers</div>
          <div id="adm-stat-customers" class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">...</div>
          <div class="text-[10px] text-emerald-600 font-semibold">● Managed Records</div>
        </div>

        <div class="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Vehicles</div>
          <div id="adm-stat-vehicles" class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">...</div>
          <div class="text-[10px] text-blue-600 font-semibold">Registered Fleet</div>
        </div>

        <div class="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active QRs</div>
          <div id="adm-stat-qrs" class="text-2xl sm:text-3xl font-black text-emerald-600">...</div>
          <div class="text-[10px] text-slate-400">Security tokens</div>
        </div>

        <div class="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Decals Installed</div>
          <div id="adm-stat-installed" class="text-2xl sm:text-3xl font-black text-emerald-600">...</div>
          <div class="text-[10px] text-slate-400">On windshields</div>
        </div>

        <div class="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pending Install</div>
          <div id="adm-stat-pending" class="text-2xl sm:text-3xl font-black text-amber-500">...</div>
          <div class="text-[10px] text-amber-600 font-semibold">Queue pipeline</div>
        </div>

        <div class="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Scans</div>
          <div id="adm-stat-scans" class="text-2xl sm:text-3xl font-black text-red-600">...</div>
          <div class="text-[10px] text-red-600 font-semibold">Emergency hits</div>
        </div>
      </div>

      <!-- Super Distributor Master Navigation Tabs -->
      <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div class="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold overflow-x-auto">
          <button onclick="switchAdminTab('customers')" id="adm-nav-customers" class="adm-tab px-5 py-4 text-red-600 border-b-2 border-red-600 flex items-center gap-1.5 whitespace-nowrap">
            <span>Customer Registry</span>
            <span id="badge-cust-count" class="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px]">0</span>
          </button>
          <button onclick="switchAdminTab('vehicles')" id="adm-nav-vehicles" class="adm-tab px-5 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 whitespace-nowrap">
            <span>All Vehicles &amp; Decals</span>
          </button>
          <button onclick="switchAdminTab('installations')" id="adm-nav-installations" class="adm-tab px-5 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 whitespace-nowrap">
            <span>Sticker Pipeline</span>
          </button>
          <button onclick="switchAdminTab('staff')" id="adm-nav-staff" class="adm-tab px-5 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 whitespace-nowrap">
            <span>Staff / Sub-Users</span>
            <span id="badge-staff-count" class="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px]">0</span>
          </button>
          <button onclick="switchAdminTab('scans')" id="adm-nav-scans" class="adm-tab px-5 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 whitespace-nowrap">
            <span>Emergency Scans</span>
          </button>
          <button onclick="switchAdminTab('enquiries')" id="adm-nav-enquiries" class="adm-tab px-5 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 whitespace-nowrap">
            <span>Customer Inquiries</span>
            <span id="badge-enquiry-count" class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">0</span>
          </button>
          <button onclick="switchAdminTab('audit')" id="adm-nav-audit" class="adm-tab px-5 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 whitespace-nowrap">
            <span>Audit Trail</span>
          </button>
        </div>

        <!-- 1. CUSTOMERS TAB -->
        <div id="adm-pane-customers" class="adm-pane p-6 space-y-4">
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div class="relative w-full sm:w-80">
              <input type="text" id="adm-cust-search" oninput="filterAdminCustomers()" placeholder="Search by customer ID, name, mobile, city..." class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 pl-9 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
              <svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>
            <a href="/customer/new" class="text-xs font-bold text-red-600 hover:text-red-700">+ Add New Customer</a>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Customer ID</th>
                  <th class="py-3 px-4">Full Name</th>
                  <th class="py-3 px-4">Mobile</th>
                  <th class="py-3 px-4">City</th>
                  <th class="py-3 px-4">Vehicles</th>
                  <th class="py-3 px-4">DL Status</th>
                  <th class="py-3 px-4">Registered By</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="adm-customers-tbody" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr><td colspan="8" class="text-center py-8 text-slate-400">Loading customers...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 2. ALL VEHICLES TAB -->
        <div id="adm-pane-vehicles" class="adm-pane hidden p-6 space-y-4">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Vehicle ID</th>
                  <th class="py-3 px-4">Registration Plate</th>
                  <th class="py-3 px-4">Make &amp; Model</th>
                  <th class="py-3 px-4">Customer Owner</th>
                  <th class="py-3 px-4">QR Token</th>
                  <th class="py-3 px-4">Sticker Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="adm-vehicles-tbody" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr><td colspan="7" class="text-center py-8 text-slate-400">Loading vehicles...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 3. STICKER PIPELINE TAB -->
        <div id="adm-pane-installations" class="adm-pane hidden p-6 space-y-4">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Plate</th>
                  <th class="py-3 px-4">Vehicle</th>
                  <th class="py-3 px-4">Customer</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4">Printed</th>
                  <th class="py-3 px-4">Installed</th>
                  <th class="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody id="adm-installations-tbody" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr><td colspan="7" class="text-center py-8 text-slate-400">Loading pipeline...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 4. STAFF / SUB-USERS TAB -->
        <div id="adm-pane-staff" class="adm-pane hidden p-6 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-extrabold text-base text-slate-900 dark:text-white">Sub-User &amp; Staff Permissions</h3>
              <p class="text-xs text-slate-500">Manage field officers, registration staff, and their granular permissions.</p>
            </div>
            <button onclick="openStaffModal()" class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow transition">
              + Create Staff User
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Staff Name</th>
                  <th class="py-3 px-4">Mobile</th>
                  <th class="py-3 px-4">Email</th>
                  <th class="py-3 px-4">Permissions Granted</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="adm-staff-tbody" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr><td colspan="6" class="text-center py-8 text-slate-400">Loading staff members...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 5. EMERGENCY SCANS TAB -->
        <div id="adm-pane-scans" class="adm-pane hidden p-6 space-y-4">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Timestamp</th>
                  <th class="py-3 px-4">Vehicle Plate</th>
                  <th class="py-3 px-4">Helper Action</th>
                  <th class="py-3 px-4">Location</th>
                  <th class="py-3 px-4">Scanner IP / Device</th>
                </tr>
              </thead>
              <tbody id="adm-scans-tbody" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr><td colspan="5" class="text-center py-8 text-slate-400">Loading scans...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 6. CUSTOMER ENQUIRIES TAB -->
        <div id="adm-pane-enquiries" class="adm-pane hidden p-6 space-y-4">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Timestamp</th>
                  <th class="py-3 px-4">Name</th>
                  <th class="py-3 px-4">Mobile</th>
                  <th class="py-3 px-4">City</th>
                  <th class="py-3 px-4">Vehicle Type</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody id="adm-enquiries-tbody" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr><td colspan="7" class="text-center py-8 text-slate-400">Loading inquiries...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 7. AUDIT TRAIL TAB -->
        <div id="adm-pane-audit" class="adm-pane hidden p-6 space-y-4">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] font-extrabold text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">Timestamp</th>
                  <th class="py-3 px-4">User</th>
                  <th class="py-3 px-4">Action</th>
                  <th class="py-3 px-4">Entity Type</th>
                  <th class="py-3 px-4">Details</th>
                </tr>
              </thead>
              <tbody id="adm-audit-tbody" class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr><td colspan="5" class="text-center py-8 text-slate-400">Loading audit trail...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  </div>

  <!-- ADD STAFF MODAL -->
  <div id="staff-modal" class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm hidden flex items-center justify-center p-4">
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl">
      <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 class="font-extrabold text-lg text-slate-900 dark:text-white">Create Sub-User / Staff Member</h3>
          <p class="text-xs text-slate-500">Authorize an employee to onboard customers and install stickers.</p>
        </div>
        <button onclick="closeStaffModal()" class="text-slate-400 hover:text-slate-600 text-lg">✕</button>
      </div>

      <form onsubmit="handleCreateStaff(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase mb-1">Full Name *</label>
          <input type="text" id="staff-new-name" required placeholder="e.g. Ramesh Chandra" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase mb-1">Mobile *</label>
            <input type="tel" id="staff-new-phone" required maxlength="10" placeholder="9876543213" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase mb-1">Password *</label>
            <input type="password" id="staff-new-pass" required placeholder="staff123" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase mb-1">Email</label>
          <input type="email" id="staff-new-email" placeholder="ramesh@lifelink.in" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase mb-2">Granular Role Permissions</label>
          <div class="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
            <label class="flex items-center space-x-2"><input type="checkbox" name="staff_perm" value="add_customer" checked class="rounded text-red-600"> <span>Add Customer</span></label>
            <label class="flex items-center space-x-2"><input type="checkbox" name="staff_perm" value="edit_customer" checked class="rounded text-red-600"> <span>Edit Customer</span></label>
            <label class="flex items-center space-x-2"><input type="checkbox" name="staff_perm" value="upload_docs" checked class="rounded text-red-600"> <span>Upload DL/RC</span></label>
            <label class="flex items-center space-x-2"><input type="checkbox" name="staff_perm" value="print_sticker" checked class="rounded text-red-600"> <span>Print Decals</span></label>
            <label class="flex items-center space-x-2"><input type="checkbox" name="staff_perm" value="mark_installed" checked class="rounded text-red-600"> <span>Mark Installed</span></label>
            <label class="flex items-center space-x-2"><input type="checkbox" name="staff_perm" value="view_scans" checked class="rounded text-red-600"> <span>View Scans</span></label>
          </div>
        </div>

        <div id="staff-modal-err" class="hidden text-xs text-red-600 font-bold"></div>

        <button type="submit" class="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition">
          Create &amp; Authorize Staff Account
        </button>
      </form>
    </div>
  </div>

  <script>
    let adminData = null;

    async function loadAdminData() {
      try {
        const res = await fetch('/api/admin/master-data');
        const data = await res.json();
        adminData = data;

        // KPI Counters
        document.getElementById('adm-stat-customers').innerText = data.stats.totalCustomers || 0;
        document.getElementById('adm-stat-vehicles').innerText = data.stats.totalVehicles || 0;
        document.getElementById('adm-stat-qrs').innerText = data.stats.activeQRs || 0;
        document.getElementById('adm-stat-installed').innerText = data.stats.installedStickers || 0;
        document.getElementById('adm-stat-pending').innerText = data.stats.pendingStickers || 0;
        document.getElementById('adm-stat-scans').innerText = data.stats.totalScans || 0;

        document.getElementById('badge-cust-count').innerText = data.customers?.length || 0;
        document.getElementById('badge-staff-count').innerText = data.staff?.length || 0;
        document.getElementById('badge-enquiry-count').innerText = data.enquiries?.length || 0;

        renderAdminCustomers(data.customers || []);
        renderAdminVehicles(data.vehicles || []);
        renderAdminInstallations(data.installations || []);
        renderAdminStaff(data.staff || []);
        renderAdminScans(data.scans || []);
        renderAdminEnquiries(data.enquiries || []);
        renderAdminAudit(data.audit || []);
      } catch (err) {
        console.error('Failed to load admin data:', err);
      }
    }

    function renderAdminCustomers(list) {
      const tbody = document.getElementById('adm-customers-tbody');
      if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center py-6 text-slate-400">No customers registered yet.</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(c => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">\${c.customer_id}</td>
          <td class="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
            \${c.photo_url ? '<img src="' + c.photo_url + '" class="w-6 h-6 rounded-full object-cover">' : '<span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-500">' + c.full_name.charAt(0) + '</span>'}
            <span>\${c.full_name}</span>
          </td>
          <td class="py-3 px-4">+91 \${c.mobile_number}</td>
          <td class="py-3 px-4">\${c.city || 'Mumbai'}</td>
          <td class="py-3 px-4"><span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">\${c.vehicle_count || 1}</span></td>
          <td class="py-3 px-4"><span class="px-2 py-0.5 rounded text-[10px] font-bold \${c.dl_verified === 1 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">\${c.dl_verified === 1 ? 'VERIFIED' : 'PENDING'}</span></td>
          <td class="py-3 px-4 text-slate-400">\${c.creator_name || 'Superadmin'}</td>
          <td class="py-3 px-4 text-right">
            <a href="/customer/\${c.id}" class="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold hover:bg-slate-800 transition">View →</a>
          </td>
        </tr>
      \`).join('');
    }

    function renderAdminVehicles(list) {
      const tbody = document.getElementById('adm-vehicles-tbody');
      tbody.innerHTML = list.map(v => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 font-mono">\${v.vehicle_id}</td>
          <td class="py-3 px-4 font-mono font-bold uppercase text-slate-900 dark:text-white">\${v.registration_number}</td>
          <td class="py-3 px-4">\${v.brand} \${v.model} (\${v.colour})</td>
          <td class="py-3 px-4 font-semibold">\${v.customer_name}</td>
          <td class="py-3 px-4 font-mono text-[11px] text-slate-500">\${v.public_token}</td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${v.installation_status === 'installed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              \${(v.installation_status || 'pending').toUpperCase()}
            </span>
          </td>
          <td class="py-3 px-4 text-right space-x-1">
            <a href="/emergency/\${v.public_token}" target="_blank" class="px-2.5 py-1 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-[10px]">Scan Page</a>
            <button onclick="adminRevokeQR(\${v.qr_id})" class="px-2.5 py-1 rounded bg-red-100 text-red-700 font-bold text-[10px] hover:bg-red-200">Revoke</button>
          </td>
        </tr>
      \`).join('');
    }

    function renderAdminInstallations(list) {
      const tbody = document.getElementById('adm-installations-tbody');
      tbody.innerHTML = list.map(item => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white uppercase">\${item.registration_number}</td>
          <td class="py-3 px-4">\${item.brand} \${item.model}</td>
          <td class="py-3 px-4">\${item.owner_name}</td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${item.status === 'installed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              \${item.status.toUpperCase()}
            </span>
          </td>
          <td class="py-3 px-4 text-slate-400">\${item.printed_at ? new Date(item.printed_at).toLocaleDateString('en-IN') : '-'}</td>
          <td class="py-3 px-4 text-slate-400">\${item.installed_at ? new Date(item.installed_at).toLocaleDateString('en-IN') : '-'}</td>
          <td class="py-3 px-4 text-right">
            \${item.status !== 'installed' ? \`
              <button onclick="adminUpdateInstall(\${item.vehicle_id}, 'installed')" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold text-[10px]">Mark Installed</button>
            \` : '<span class="text-emerald-600 font-bold">Installed ✓</span>'}
          </td>
        </tr>
      \`).join('');
    }

    function renderAdminStaff(list) {
      const tbody = document.getElementById('adm-staff-tbody');
      tbody.innerHTML = list.map(s => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 font-bold text-slate-900 dark:text-white">\${s.full_name}</td>
          <td class="py-3 px-4 font-mono">+91 \${s.mobile_number}</td>
          <td class="py-3 px-4">\${s.email || '-'}</td>
          <td class="py-3 px-4">
            <span class="text-[10px] text-slate-500 font-mono">\${s.permissions || 'Standard'}</span>
          </td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${s.is_active === 1 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
              \${s.is_active === 1 ? 'ACTIVE' : 'DEACTIVATED'}
            </span>
          </td>
          <td class="py-3 px-4 text-right">
            <button onclick="toggleStaffActive(\${s.id}, \${s.is_active})" class="px-2.5 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[10px]">
              \${s.is_active === 1 ? 'Deactivate' : 'Activate'}
            </button>
          </td>
        </tr>
      \`).join('');
    }

    function renderAdminScans(list) {
      const tbody = document.getElementById('adm-scans-tbody');
      tbody.innerHTML = list.map(s => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 font-mono">\${new Date(s.scanned_at).toLocaleString('en-IN')}</td>
          <td class="py-3 px-4 font-mono font-bold uppercase text-slate-900 dark:text-white">\${s.registration_number || 'DEMO'}</td>
          <td class="py-3 px-4 font-semibold text-red-600">\${s.helper_action}</td>
          <td class="py-3 px-4">\${s.location_city || 'Mumbai, MH'}</td>
          <td class="py-3 px-4 text-slate-400 text-[11px] font-mono">\${s.ip_hash || '127.0.0.1'}</td>
        </tr>
      \`).join('');
    }

    function renderAdminEnquiries(list) {
      const tbody = document.getElementById('adm-enquiries-tbody');
      if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center py-6 text-slate-400">No public inquiries yet.</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(e => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 text-slate-400">\${new Date(e.created_at).toLocaleDateString('en-IN')}</td>
          <td class="py-3 px-4 font-bold text-slate-900 dark:text-white">\${e.full_name}</td>
          <td class="py-3 px-4 font-mono">+91 \${e.mobile_number}</td>
          <td class="py-3 px-4">\${e.city || 'Mumbai'}</td>
          <td class="py-3 px-4">\${e.vehicle_type || 'Car'}</td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${e.status === 'converted' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              \${e.status.toUpperCase()}
            </span>
          </td>
          <td class="py-3 px-4 text-right">
            <a href="/customer/new?name=\${encodeURIComponent(e.full_name)}&phone=\${e.mobile_number}" class="px-2.5 py-1 rounded bg-red-600 text-white font-bold text-[10px]">
              Convert to Customer →
            </a>
          </td>
        </tr>
      \`).join('');
    }

    function renderAdminAudit(list) {
      const tbody = document.getElementById('adm-audit-tbody');
      tbody.innerHTML = list.map(a => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 text-slate-400">\${new Date(a.created_at).toLocaleString('en-IN')}</td>
          <td class="py-3 px-4 font-semibold text-slate-900 dark:text-white">\${a.user_name || 'System'}</td>
          <td class="py-3 px-4 font-bold text-red-600">\${a.action}</td>
          <td class="py-3 px-4 font-mono text-[11px]">\${a.entity_type} #\${a.entity_id || ''}</td>
          <td class="py-3 px-4 text-slate-500 text-[11px]">\${a.details || ''}</td>
        </tr>
      \`).join('');
    }

    function switchAdminTab(tabId) {
      document.querySelectorAll('.adm-tab').forEach(b => {
        b.className = 'adm-tab px-5 py-4 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 whitespace-nowrap';
      });
      document.querySelectorAll('.adm-pane').forEach(p => p.classList.add('hidden'));

      const btn = document.getElementById('adm-nav-' + tabId);
      const pane = document.getElementById('adm-pane-' + tabId);
      if (btn) btn.className = 'adm-tab px-5 py-4 text-red-600 border-b-2 border-red-600 flex items-center gap-1.5 whitespace-nowrap';
      if (pane) pane.classList.remove('hidden');
    }

    function openStaffModal() {
      document.getElementById('staff-modal').classList.remove('hidden');
    }
    function closeStaffModal() {
      document.getElementById('staff-modal').classList.add('hidden');
    }

    async function handleCreateStaff(e) {
      e.preventDefault();
      const perms = Array.from(document.querySelectorAll('input[name="staff_perm"]:checked')).map(i => i.value);
      const payload = {
        fullName: document.getElementById('staff-new-name').value.trim(),
        mobileNumber: document.getElementById('staff-new-phone').value.trim(),
        password: document.getElementById('staff-new-pass').value.trim(),
        email: document.getElementById('staff-new-email').value.trim(),
        permissions: perms
      };

      try {
        const res = await fetch('/api/admin/staff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          alert('Staff member created successfully!');
          closeStaffModal();
          loadAdminData();
        } else {
          document.getElementById('staff-modal-err').innerText = data.error || 'Failed';
          document.getElementById('staff-modal-err').classList.remove('hidden');
        }
      } catch (err) {
        alert('Server communication error');
      }
    }

    async function toggleStaffActive(staffId, currentActive) {
      if (!confirm('Change active status for this staff member?')) return;
      try {
        const res = await fetch('/api/admin/staff/' + staffId + '/toggle', { method: 'POST' });
        const data = await res.json();
        if (data.success) loadAdminData();
      } catch (e) {
        alert('Action failed');
      }
    }

    async function adminRevokeQR(qrId) {
      if (!confirm('Permanently revoke this QR token? The physical sticker will immediately cease to load emergency data.')) return;
      try {
        const res = await fetch('/api/admin/qr-codes/' + qrId + '/revoke', { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          alert('QR code revoked.');
          loadAdminData();
        }
      } catch (e) {
        alert('Action failed');
      }
    }

    async function adminUpdateInstall(vehicleId, status) {
      try {
        const res = await fetch('/api/installations/' + vehicleId, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        });
        const data = await res.json();
        if (data.success) loadAdminData();
      } catch (e) {
        alert('Action failed');
      }
    }

    window.addEventListener('DOMContentLoaded', loadAdminData);
  </script>
  `;
}
