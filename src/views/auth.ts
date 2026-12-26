// LIFE-LINK: Authentication Portal for Staff & Super Distributor
// Organization employees only (Customers do not log in)

export function renderLoginPage(resetPage=false): string {
  return `
  <!-- STAFF & ADMIN SIGN IN -->
  <div class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors">
    <div class="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
      
      <!-- Brand & Header -->
      <div class="text-center space-y-2">
        <div class="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-md shadow-red-500/20">
          <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
        </div>
        <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight">${resetPage?"Password reset":"Distributor &amp; Super Distributor Sign In"}</h2>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Official LIFE-LINK Operations Portal. Vehicle records and safety stickers are managed exclusively by authorized personnel.
        </p>
      </div>

      <!-- Quick Demo Access Buttons -->
      <div id="demo-accounts" class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
        <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">
          One-Click Demo Test Accounts
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" onclick="fillDemo('9999999999', 'admin123')" class="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-red-500 hover:text-red-600 transition shadow-sm text-center">
            🛡️ Super Distributor<br><span class="text-[10px] font-mono text-slate-400">9999999999</span>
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


        <section class="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-3" aria-labelledby="verification-title">
          <div class="flex items-center gap-2">
            <svg class="w-5 h-5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 2 4 6v6c0 5 4 9 8 10 4-1 8-5 8-10V6l-8-4Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>
            <div><h3 id="verification-title" class="text-sm font-bold">Human verification</h3><p class="text-xs text-slate-500 dark:text-slate-400">Enter the four digits shown.</p></div>
          </div>
          <div class="flex items-center gap-2">
            <div class="flex-1 min-w-0 rounded-lg bg-slate-50 border border-slate-200 min-h-[56px] flex justify-center items-center overflow-hidden"><img id="captcha-image" width="208" height="66" class="w-full max-w-[208px] h-auto" alt="Four-digit verification image" hidden><span id="captcha-placeholder" class="text-xs text-slate-500">Loading code...</span></div>
            <button type="button" id="captcha-refresh" onclick="loadCaptcha()" aria-label="Refresh verification code" title="Get a new code" class="shrink-0 w-12 h-12 rounded-xl border border-slate-300 dark:border-slate-600 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"><svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M20 11a8 8 0 1 0-2.2 5.5M20 4v7h-7"/></svg></button>
          </div>
          <label class="block text-xs font-bold" for="captcha-answer">Verification code</label>
          <input id="captcha-answer" name="captchaAnswer" inputmode="numeric" autocomplete="off" pattern="[0-9]{4}" maxlength="4" placeholder="4-digit code" required class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-base font-semibold tracking-widest">
          <p id="captcha-status" class="text-xs text-slate-500" role="status" aria-live="polite"></p>
        </section>

        <div id="login-error" class="hidden p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-xs font-medium"></div>

        <button type="submit" id="login-btn" disabled class="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-md shadow-red-600/30 transition">
          Sign In to Portal
        </button>
      </form>

      <button id="forgot-toggle" type="button" onclick="location.href='/password-reset'" class="w-full text-center text-sm font-bold text-red-600 dark:text-red-400 hover:underline">Forgot password?</button>
      <form id="forgot-form" class="hidden rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3" onsubmit="forgotPassword(event)">
        <h3 class="font-black">Request a password reset</h3>
        <p class="text-sm text-slate-500">Enter your registered email address or mobile number. A verified Super Distributor or system owner will handle the request.</p>
        <label class="block text-sm font-bold">Registered email or mobile<input required maxlength="254" name="identifier" autocomplete="username" class="mt-1 w-full border border-slate-300 rounded-xl p-3 bg-slate-50 dark:bg-slate-800"></label>
        <button class="w-full py-3 bg-red-600 text-white rounded-xl font-bold text-sm">Request reset</button>
        <p id="forgot-status" role="status" class="text-sm"></p>
        <button type="button" onclick="closeForgot()" class="text-sm font-bold text-red-600">Back to sign in</button>
      </form>
      <form id="reset-form" class="hidden rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3" onsubmit="finishPasswordReset(event)">
        <h3 class="font-black text-lg">Set a new password</h3><p id="reset-identity" class="text-sm font-bold">Validating secure link…</p><p class="text-sm text-slate-500">This secure link is valid once, for 30 minutes. Your username remains unchanged.</p>
        <label class="block text-sm font-bold">New password (12+ characters)<input required name="password" type="password" minlength="12" maxlength="128" autocomplete="new-password" class="w-full border rounded-xl bg-slate-50 dark:bg-slate-800 p-3 mt-1"></label>
        <label class="block text-sm font-bold">Confirm new password<input required name="confirm" type="password" minlength="12" maxlength="128" autocomplete="new-password" class="w-full border rounded-xl bg-slate-50 dark:bg-slate-800 p-3 mt-1"></label>
        <div class="flex flex-wrap items-center gap-3"><button type="button" onclick="generateNewPassword()" class="rounded-lg border border-slate-300 p-2 text-sm font-bold">Generate strong password</button><label class="text-sm"><input type="checkbox" onchange="showNewPassword(this.checked)"> Show password</label></div>
        <button class="w-full bg-red-600 py-3 rounded-xl font-bold text-white">Update password</button><p id="reset-status" role="status" class="text-sm"></p>
        <button type="button" onclick="cancelReset()" class="text-sm text-red-600 font-bold">Back to sign in</button>
      </form>

      <!-- Customer Notice Box -->
      <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed text-center">
        <strong>Are you a Vehicle Owner / Customer?</strong><br>
        LIFE-LINK is managed on your behalf. To get a sticker or update your emergency profile, contact our support desk or <a href="/#contact" onclick="openEnquiryModal(); return false;" class="text-red-600 dark:text-red-400 font-bold hover:underline">Submit an Enquiry</a>.
      </div>

    </div>
  </div>

  <script>
    let passwordResetToken='';
    function openForgot(){document.getElementById('login-form').classList.add('hidden');document.getElementById('forgot-toggle').classList.add('hidden');document.getElementById('forgot-form').classList.remove('hidden');}
    function closeForgot(){if(location.pathname==='/password-reset'){location.href='/login';return;}document.getElementById('forgot-form').classList.add('hidden');document.getElementById('login-form').classList.remove('hidden');document.getElementById('forgot-toggle').classList.remove('hidden');loadCaptcha();}
    function showNewPassword(show){document.querySelectorAll('#reset-form input[name="password"],#reset-form input[name="confirm"]').forEach(el=>el.type=show?'text':'password');}
    function generateNewPassword(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%_-';const bytes=crypto.getRandomValues(new Uint8Array(20));const password=Array.from(bytes,b=>chars[b%chars.length]).join('');document.querySelectorAll('#reset-form input[name="password"],#reset-form input[name="confirm"]').forEach(el=>el.value=password);document.getElementById('reset-status').textContent='Strong password generated. Show it briefly or let your password manager save it.';}
    function cancelReset(){passwordResetToken='';document.getElementById('reset-form').reset();showNewPassword(false);document.getElementById('reset-form').classList.add('hidden');closeForgot();}
    async function forgotPassword(e){e.preventDefault();const status=document.getElementById('forgot-status'),button=e.target.querySelector('button[type="submit"]')||e.target.querySelector('button');button.disabled=true;try{const res=await fetch('/api/auth/forgot-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identifier:new FormData(e.target).get('identifier')})});const data=await res.json();status.textContent=data.message||data.error;}catch{status.textContent='Unable to connect. Try again later.'}finally{button.disabled=false;}}
    async function finishPasswordReset(e){e.preventDefault();const fd=new FormData(e.target),status=document.getElementById('reset-status'),button=e.target.querySelector('button');if(fd.get('password')!==fd.get('confirm')){status.textContent='Passwords do not match.';return;}button.disabled=true;try{const res=await fetch('/api/auth/reset-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:passwordResetToken,password:fd.get('password')})});const d=await res.json();if(!res.ok){status.textContent=d.error||'Reset failed';return;}passwordResetToken='';alert(d.message+' Username (mobile): '+d.username);location.href='/login';}catch{status.textContent='Unable to connect.'}finally{button.disabled=false;}}
    if(location.pathname==='/password-reset'){openForgot();document.getElementById('demo-accounts').classList.add('hidden');}
    const resetFragment=new URLSearchParams(location.hash.slice(1)).get('reset');if(resetFragment&&/^[a-f0-9]{64}$/.test(resetFragment)){passwordResetToken=resetFragment;history.replaceState(null,'',location.pathname);document.getElementById('login-form').classList.add('hidden');document.getElementById('forgot-toggle').classList.add('hidden');document.getElementById('forgot-form').classList.add('hidden');document.getElementById('demo-accounts').classList.add('hidden');document.getElementById('reset-form').classList.remove('hidden');fetch('/api/auth/reset-identity',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:passwordResetToken})}).then(async r=>{const d=await r.json();document.getElementById('reset-identity').textContent=r.ok?'Account: '+d.name+' · Username (mobile): '+d.username:d.error;}).catch(()=>{document.getElementById('reset-identity').textContent='Unable to verify link.'});}

    let captchaToken='',captchaLoading=false,captchaExpires=0;
    async function loadCaptcha(){if(captchaLoading)return;captchaLoading=true;captchaToken='';const btn=document.getElementById('login-btn'),input=document.getElementById('captcha-answer'),img=document.getElementById('captcha-image'),placeholder=document.getElementById('captcha-placeholder'),status=document.getElementById('captcha-status'),refresh=document.getElementById('captcha-refresh');btn.disabled=true;refresh.disabled=true;input.value='';img.hidden=true;placeholder.hidden=false;placeholder.textContent='Loading code...';status.textContent='';try{const r=await fetch('/api/auth/captcha',{cache:'no-store'}),d=await r.json();if(!r.ok||!d.token||!d.image)throw Error(d.error||'Could not load verification.');captchaToken=d.token;captchaExpires=d.expires;img.src=d.image;img.hidden=false;placeholder.hidden=true;btn.disabled=false;}catch(e){placeholder.textContent='Code unavailable';status.textContent=e.message||'Refresh to try again.';}finally{captchaLoading=false;refresh.disabled=false;}}
    document.getElementById('captcha-answer').addEventListener('input',e=>{e.target.value=e.target.value.replace(/[^0-9]/g,'').slice(0,4)});
    if(!document.getElementById('login-form').classList.contains('hidden'))loadCaptcha();

    function fillDemo(phone, pass) {
      document.getElementById('login-phone').value = phone;
      document.getElementById('login-password').value = pass;
    }

    async function handleLogin(e) {
      e.preventDefault();
      const phone = document.getElementById('login-phone').value.trim();
      const password = document.getElementById('login-password').value;
      const captchaAnswer=document.getElementById('captcha-answer').value;
      if(!captchaToken||captchaExpires<=Date.now()){await loadCaptcha();document.getElementById('captcha-status').textContent='Enter the refreshed code.';return;}
      const errBox = document.getElementById('login-error');
      const btn = document.getElementById('login-btn');

      errBox.classList.add('hidden');
      btn.disabled = true;
      btn.innerText = 'Verifying Credentials...';

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobileNumber: phone, password, captchaToken, captchaAnswer })
        });
        const data = await res.json();

        if (data.error) {
          errBox.innerText = data.error;
          errBox.classList.remove('hidden');
          btn.innerText = 'Sign In to Portal';
          await loadCaptcha();document.getElementById('captcha-answer').focus();
          return;
        }

        // Direct user based on role
        if (['admin','manager'].includes(data.user?.role)) {
          window.location.href = '/admin';
        } else {
          window.location.href = '/staff';
        }
      } catch (err) {
        errBox.innerText = 'Unable to connect to server. Please try again.';
        errBox.classList.remove('hidden');
        btn.innerText = 'Sign In to Portal';
        await loadCaptcha();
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
