// LIFE-LINK: Authentication Portal for Staff & Super Admin
// Organization employees only (Customers do not log in)

export function renderLoginPage(): string {
  return `
  <!-- STAFF & ADMIN SIGN IN -->
  <div class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors">
    <div class="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
      
      <!-- Brand & Header -->
      <div class="text-center space-y-2">
        <div class="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-md shadow-red-500/20">
          <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
        </div>
        <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Staff &amp; Admin Sign In</h2>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Official LIFE-LINK Operations Portal. Vehicle records and safety stickers are managed exclusively by authorized personnel.
        </p>
      </div>

      <!-- Quick Demo Access Buttons -->
      <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
        <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">
          One-Click Demo Test Accounts
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" onclick="fillDemo('9999999999', 'admin123')" class="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-red-500 hover:text-red-600 transition shadow-sm text-center">
            🛡️ Super Admin<br><span class="text-[10px] font-mono text-slate-400">9999999999</span>
          </button>
          <button type="button" onclick="fillDemo('9876543211', 'staff123')" class="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 transition shadow-sm text-center">
            📋 Field Staff<br><span class="text-[10px] font-mono text-slate-400">9876543211</span>
          </button>
        </div>
      </div>

      <!-- Login Form -->
      <form id="login-form" onsubmit="handleLogin(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Officer Mobile Number</label>
          <div class="relative">
            <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-400">+91</span>
            <input type="tel" id="login-phone" placeholder="9999999999" required maxlength="10" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-3 pl-11 pr-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Account Password</label>
          <input type="password" id="login-password" placeholder="••••••••" required class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-red-500">
        </div>

        <div id="login-error" class="hidden p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-xs font-medium"></div>

        <button type="submit" id="login-btn" class="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-md shadow-red-600/30 transition">
          Sign In to Portal
        </button>
      </form>

      <!-- Customer Notice Box -->
      <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed text-center">
        <strong>Are you a Vehicle Owner / Customer?</strong><br>
        LIFE-LINK is managed on your behalf. To get a sticker or update your emergency profile, contact our support desk or <a href="/#contact" onclick="openEnquiryModal(); return false;" class="text-red-600 dark:text-red-400 font-bold hover:underline">Submit an Enquiry</a>.
      </div>

    </div>
  </div>

  <script>
    function fillDemo(phone, pass) {
      document.getElementById('login-phone').value = phone;
      document.getElementById('login-password').value = pass;
    }

    async function handleLogin(e) {
      e.preventDefault();
      const phone = document.getElementById('login-phone').value.trim();
      const password = document.getElementById('login-password').value;
      const errBox = document.getElementById('login-error');
      const btn = document.getElementById('login-btn');

      errBox.classList.add('hidden');
      btn.disabled = true;
      btn.innerText = 'Verifying Credentials...';

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobileNumber: phone, password })
        });
        const data = await res.json();

        if (data.error) {
          errBox.innerText = data.error;
          errBox.classList.remove('hidden');
          btn.disabled = false;
          btn.innerText = 'Sign In to Portal';
          return;
        }

        // Direct user based on role
        if (data.user?.role === 'admin') {
          window.location.href = '/admin';
        } else {
          window.location.href = '/staff';
        }
      } catch (err) {
        errBox.innerText = 'Unable to connect to server. Please try again.';
        errBox.classList.remove('hidden');
        btn.disabled = false;
        btn.innerText = 'Sign In to Portal';
      }
    }
  </script>
  `;
}

export function renderRegisterPage(): string {
  // Customers do not self-register; redirect to login or show notice
  return `
  <div class="min-h-[70vh] flex items-center justify-center p-6 text-center">
    <div class="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
      <div class="w-12 h-12 bg-amber-100 dark:bg-amber-950 text-amber-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-bold">ℹ️</div>
      <h2 class="text-xl font-black text-slate-900 dark:text-white">Organization-Managed Platform</h2>
      <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        Customers do not self-register online. All vehicle profiles and emergency QR stickers are registered and installed by verified LIFE-LINK personnel.
      </p>
      <div class="pt-2 flex flex-col gap-2">
        <button onclick="openEnquiryModal()" class="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow transition">
          Request LIFE-LINK Safety Sticker
        </button>
        <a href="/login" class="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
          Staff / Admin Sign In
        </a>
      </div>
    </div>
  </div>
  `;
}
