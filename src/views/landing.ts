// LIFE-LINK: Public Landing Page
// Organization-Managed Emergency Vehicle QR Safety Platform

export function renderLandingPage(): string {
  return `
  <!-- HERO SECTION -->
  <section class="relative overflow-hidden bg-white dark:bg-slate-950 text-slate-900 dark:text-white pt-12 pb-20 md:pt-20 md:pb-28 transition-colors">
    <!-- Subtle gradient backdrop -->
    <div class="absolute inset-0 bg-gradient-to-b from-red-50/50 via-transparent to-transparent dark:from-red-950/20 dark:via-transparent dark:to-transparent pointer-events-none"></div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <!-- Hero Text -->
        <div class="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div class="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-red-100 dark:bg-red-950/80 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-xs font-bold uppercase tracking-wider">
            <span class="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
            <span>Organization-Managed Vehicle Safety Protocol</span>
          </div>

          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            One Scan. One Life. <br class="hidden sm:inline">
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-rose-600 to-amber-500">
              One Connection.
            </span>
          </h1>

          <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-normal max-w-2xl mx-auto lg:mx-0 leading-relaxed">
            LIFE-LINK equips vehicles across India with verified waterproof emergency QR decals. In an accident, bystanders, police, and paramedics instantly access verified blood group and 1-tap family contact buttons — without installing any app.
          </p>

          <!-- CTAs -->
          <div class="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <button onclick="openEnquiryModal()" class="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-extrabold bg-red-600 hover:bg-red-500 text-white shadow-xl shadow-red-600/30 hover:shadow-red-600/50 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>
              <span>Get Safety Sticker for Your Vehicle</span>
            </button>
            <a href="/emergency/LL-DEMO-MH02-SAFE" class="w-full sm:w-auto px-6 py-4 rounded-2xl text-base font-bold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-red-500 transition flex items-center justify-center gap-2 shadow-sm">
              <span class="relative flex h-2.5 w-2.5">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600"></span>
              </span>
              <span>Test Live Emergency Scan</span>
            </a>
          </div>

          <!-- Quick Test Demos Bar -->
          <div class="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div class="flex flex-wrap items-center justify-center lg:justify-start gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span class="font-bold text-slate-700 dark:text-slate-300">Live Demonstrations:</span>
              <a href="/emergency/LL-DEMO-MH02-SAFE" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-red-600 dark:text-red-400 border border-slate-200 dark:border-slate-700 hover:border-red-400 font-semibold transition flex items-center gap-1.5">
                🚗 Car Scan (MH 02 CL 4022)
              </a>
              <a href="/emergency/LL-DEMO-DL01-SAFE" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-red-400 font-semibold transition flex items-center gap-1.5">
                🚙 SUV Scan (DL 01 AB 1234)
              </a>
              <a href="/login" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:text-red-600 font-semibold transition">
                Staff / Admin Portal →
              </a>
            </div>
          </div>

          <!-- Trust Badges -->
          <div class="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 dark:text-slate-400">
            <div class="flex items-center space-x-1.5">
              <span class="text-emerald-600 font-bold">✓</span>
              <span>No App Required</span>
            </div>
            <div class="flex items-center space-x-1.5">
              <span class="text-emerald-600 font-bold">✓</span>
              <span>Zero Login for Helpers</span>
            </div>
            <div class="flex items-center space-x-1.5">
              <span class="text-emerald-600 font-bold">✓</span>
              <span>DPDP Privacy Redacted</span>
            </div>
            <div class="flex items-center space-x-1.5">
              <span class="text-emerald-600 font-bold">✓</span>
              <span>Staff Verified DL/RC</span>
            </div>
          </div>
        </div>

        <!-- Hero Graphic: Windshield Sticker Preview -->
        <div class="lg:col-span-5">
          <div class="relative mx-auto max-w-sm sm:max-w-md">
            <!-- Simulated Windshield Decal Card -->
            <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 text-slate-900 dark:text-white border-4 border-red-600 relative overflow-hidden">
              <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <div class="flex items-center space-x-2">
                  <div class="w-8 h-8 bg-red-600 rounded-xl flex items-center justify-center text-white font-black text-sm shadow">
                    +
                  </div>
                  <div>
                    <h3 class="font-black text-xs tracking-tight text-slate-900 dark:text-white">LIFE-LINK VEHICLE SAFETY</h3>
                    <p class="text-[9px] text-slate-500 font-semibold uppercase">National Emergency QR Protocol</p>
                  </div>
                </div>
                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                  SCAN IN ACCIDENT
                </span>
              </div>

              <!-- Indian Vehicle License Plate Badge -->
              <div class="bg-amber-400 border-2 border-slate-900 rounded-xl p-2.5 text-center mb-4 shadow-sm">
                <div class="text-[9px] font-bold text-slate-800 tracking-wider">REPUBLIC OF INDIA / IND 🇮🇳</div>
                <div class="plate-font text-3xl font-black text-slate-950 tracking-widest">MH 02 CL 4022</div>
                <div class="text-[9px] font-semibold text-slate-800">HONDA CITY ZX • PEARL WHITE</div>
              </div>

              <!-- Interactive QR Code Visualizer -->
              <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col items-center">
                <div class="relative p-2 bg-white rounded-xl shadow-sm border border-slate-200">
                  <img src="/qr/LL-DEMO-MH02-SAFE.svg" 
                       alt="Emergency Safety QR Code" 
                       class="w-36 h-36 object-contain rounded">
                  <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div class="w-7 h-7 rounded-full bg-white shadow border-2 border-red-600 flex items-center justify-center text-red-600 font-black text-xs">
                      +
                    </div>
                  </div>
                </div>
                <div class="text-center mt-3">
                  <div class="text-xs font-black tracking-wide text-red-600 uppercase">
                    SCAN TO REACH FAMILY &amp; MEDICAL INFO
                  </div>
                  <div class="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Works on any smartphone camera • No app download required
                  </div>
                </div>
              </div>

              <!-- Sticker Footer Details -->
              <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                <div class="flex items-center space-x-1">
                  <span class="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                  <span class="font-bold text-red-600">Blood Group O+ (Verified)</span>
                </div>
                <div>Emergency: <strong>112</strong> / <strong>108</strong></div>
              </div>

              <div class="mt-4">
                <a href="/emergency/LL-DEMO-MH02-SAFE" class="block w-full text-center py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 font-bold text-xs transition shadow-sm">
                  Simulate Camera Scan on This Vehicle →
                </a>
              </div>
            </div>

            <div class="mt-4 text-center">
              <span class="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
                <svg class="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                Sticker placed on bottom-left corner of car windshield
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 4-STEP ORGANIZATION-MANAGED PROCESS -->
  <section id="how-it-works" class="py-20 bg-slate-50 dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800 transition-colors">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-3xl mx-auto mb-16">
        <h2 class="text-xs font-bold text-red-600 tracking-wider uppercase mb-2">Organization-Managed Service</h2>
        <p class="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">How LIFE-LINK Operates</p>
        <p class="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Customers do not need to configure complex dashboards. Our dedicated organization manages registration, verification, decal printing, and physical windshield installation.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Step 1 -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 group hover:border-red-400 transition">
          <div class="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 font-black text-lg flex items-center justify-center group-hover:scale-110 transition-transform">
            01
          </div>
          <h3 class="text-base font-bold text-slate-900 dark:text-white">Customer Submits Details</h3>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            The vehicle owner provides vehicle specs, medical history, blood group, family contact numbers, and photo to LIFE-LINK.
          </p>
        </div>

        <!-- Step 2 -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 group hover:border-red-400 transition">
          <div class="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 font-black text-lg flex items-center justify-center group-hover:scale-110 transition-transform">
            02
          </div>
          <h3 class="text-base font-bold text-slate-900 dark:text-white">DL/RC Verification &amp; QR</h3>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Authorized LIFE-LINK staff verify Driving Licence and Vehicle RC against Parivahan standards and encode a secure, non-guessable QR token.
          </p>
        </div>

        <!-- Step 3 -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 group hover:border-red-400 transition">
          <div class="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 font-black text-lg flex items-center justify-center group-hover:scale-110 transition-transform">
            03
          </div>
          <h3 class="text-base font-bold text-slate-900 dark:text-white">Professional Decal Install</h3>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Our organization prints a high-durability, weatherproof vinyl decal and our field specialist physically installs it on the windshield.
          </p>
        </div>

        <!-- Step 4 -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 group hover:border-red-400 transition">
          <div class="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 font-black text-lg flex items-center justify-center group-hover:scale-110 transition-transform">
            04
          </div>
          <h3 class="text-base font-bold text-slate-900 dark:text-white">Instant Accident Rescue</h3>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            If an accident occurs, any bystander scans the decal with their phone camera. Emergency contacts and blood group load instantly without login.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- REAL-WORLD SHOWCASE (USER UPLOADED ASSETS) -->
  <section class="py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-3xl mx-auto mb-16">
        <h2 class="text-xs font-bold text-red-600 tracking-wider uppercase mb-2">Real-World Operational Protocol</h2>
        <p class="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">Built for Real Indian Roads &amp; Golden Hour Response</p>
        <p class="mt-3 text-sm text-slate-600 dark:text-slate-400">
          In a high-stress accident scene, every second counts. Helpers don't have time to download apps or create accounts.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Placement Showcase -->
        <div class="bg-slate-50 dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
          <div class="h-60 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 relative">
            <img src="/assets/showcase/sticker_placement_arrow.png" alt="Windshield QR Sticker Placement" class="w-full h-full object-cover">
            <div class="absolute bottom-2 left-2 px-2.5 py-1 bg-black/80 backdrop-blur rounded-lg text-[10px] font-bold text-white">
              Windshield Placement
            </div>
          </div>
          <h4 class="text-base font-bold text-slate-900 dark:text-white">Optimal Corner Placement</h4>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Placed on the front windshield corner. Scannable through tinted glass even if vehicle doors are jammed or locked after collision.
          </p>
        </div>

        <!-- No App Needed Showcase -->
        <div class="bg-slate-50 dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
          <div class="h-60 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 relative">
            <img src="/assets/showcase/scanning_no_app_needed.jpg" alt="No App Needed Smartphone Scan" class="w-full h-full object-cover">
            <div class="absolute bottom-2 left-2 px-2.5 py-1 bg-emerald-950/90 border border-emerald-600/50 rounded-lg text-[10px] font-bold text-emerald-300">
              Zero App Download Required
            </div>
          </div>
          <h4 class="text-base font-bold text-slate-900 dark:text-white">Universal Camera Scan</h4>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            iPhone Camera, Google Lens, Samsung Camera, or WhatsApp scanner immediately opens the authorized emergency profile.
          </p>
        </div>

        <!-- Radar & Emergency Locator Showcase -->
        <div class="bg-slate-50 dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
          <div class="h-60 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 relative">
            <img src="/assets/showcase/nearby_ambulance_radar.jpg" alt="Nearby Hospitals and Ambulance Locator" class="w-full h-full object-cover">
            <div class="absolute bottom-2 left-2 px-2.5 py-1 bg-red-950/90 border border-red-600/50 rounded-lg text-[10px] font-bold text-red-300">
              GPS Emergency Radar
            </div>
          </div>
          <h4 class="text-base font-bold text-slate-900 dark:text-white">Nearby Trauma Care &amp; 108</h4>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Helper smartphone detects incident location to list the nearest 24/7 hospitals, driving distance, and emergency contact numbers.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- PRIVACY & SECURITY SECTION -->
  <section id="privacy" class="py-20 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 transition-colors">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-6 space-y-6">
          <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <span>Security &amp; DPDP Compliance</span>
          </div>

          <h2 class="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Emergency Accessibility Without Sacrificing Owner Privacy
          </h2>

          <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Random strangers scanning your vehicle should <strong>never</strong> see your home address or private identity papers. LIFE-LINK implements strict cryptographic redaction:
          </p>

          <div class="space-y-3">
            <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/80 shadow-sm flex items-start space-x-3">
              <span class="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0">✓</span>
              <div>
                <h4 class="font-bold text-xs text-slate-900 dark:text-white">Tier 1: Authorized Emergency Information</h4>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Blood group, allergies, medications, and 1-tap family contact buttons.</p>
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-red-200 dark:border-red-800/80 shadow-sm flex items-start space-x-3">
              <span class="w-7 h-7 rounded-lg bg-red-100 text-red-700 flex items-center justify-center font-bold text-xs shrink-0">✕</span>
              <div>
                <h4 class="font-bold text-xs text-slate-900 dark:text-white">Tier 2: Protected Confidential Records (Permanently Hidden)</h4>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Residential address, Driving Licence scans, RC smart card, and email are never shown on public QR scans.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 class="font-extrabold text-base text-slate-900 dark:text-white">LIFE-LINK Security Architecture</h3>
          <div class="space-y-3 text-xs">
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-slate-600 dark:text-slate-300 font-semibold">QR Code Identifiers</span>
              <span class="font-bold text-emerald-600 font-mono">256-bit Cryptographic Token</span>
            </div>
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-slate-600 dark:text-slate-300 font-semibold">Rate Limiting &amp; Anti-Scraping</span>
              <span class="font-bold text-emerald-600">IP Bucket Defense (Active)</span>
            </div>
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-slate-600 dark:text-slate-300 font-semibold">Stolen / Disputed Sticker Safety</span>
              <span class="font-bold text-red-600">Immediate 1-Click Revocation</span>
            </div>
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-slate-600 dark:text-slate-300 font-semibold">Public Helper Account Required</span>
              <span class="font-bold text-emerald-600">No Account / Zero Login</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- PRICING SECTION -->
  <section id="pricing" class="py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-3xl mx-auto mb-16">
        <h2 class="text-xs font-bold text-red-600 tracking-wider uppercase mb-2">Service Packages</h2>
        <p class="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">Complete Protection for Every Vehicle</p>
        <p class="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Our service fee covers document verification, high-durability decal sticker fabrication, on-site installation, and 24/7 cloud emergency hosting.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        <!-- Basic Plan -->
        <div class="bg-slate-50 dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
          <div>
            <h4 class="font-bold text-slate-900 dark:text-white text-base">BASIC ANNUAL</h4>
            <p class="text-xs text-slate-500 mt-1">1 Vehicle • Essential Coverage</p>
            <div class="my-4">
              <span class="text-3xl font-black text-slate-900 dark:text-white">₹499</span>
              <span class="text-xs text-slate-500"> / year</span>
            </div>
            <ul class="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <li class="flex items-center gap-2">✓ 1 Vehicle Registration</li>
              <li class="flex items-center gap-2">✓ Waterproof QR Decal Sticker</li>
              <li class="flex items-center gap-2">✓ Up to 2 Emergency Contacts</li>
              <li class="flex items-center gap-2">✓ Emergency Blood Group Card</li>
              <li class="flex items-center gap-2">✓ 112 / 108 Emergency Dialers</li>
            </ul>
          </div>
          <button onclick="openEnquiryModal('Basic Annual')" class="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition">
            Request Service
          </button>
        </div>

        <!-- Premium Plan -->
        <div class="bg-gradient-to-b from-white to-red-50/30 dark:from-slate-900 dark:to-red-950/20 rounded-3xl p-6 border-2 border-red-600 shadow-xl flex flex-col justify-between space-y-6 relative">
          <div class="absolute -top-3 right-6 bg-red-600 text-white text-[10px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
            Most Popular
          </div>
          <div>
            <h4 class="font-black text-slate-900 dark:text-white text-base">PREMIUM SAFETY</h4>
            <p class="text-xs text-red-600 dark:text-red-400 mt-1">1 Vehicle • Complete Protection</p>
            <div class="my-4">
              <span class="text-3xl font-black text-slate-900 dark:text-white">₹999</span>
              <span class="text-xs text-slate-500"> / year</span>
            </div>
            <ul class="space-y-2.5 text-xs text-slate-700 dark:text-slate-200 font-medium">
              <li class="flex items-center gap-2">✓ DL &amp; RC Verification by Staff</li>
              <li class="flex items-center gap-2">✓ High-Durability Vinyl Decal Included</li>
              <li class="flex items-center gap-2">✓ Professional Windshield Installation</li>
              <li class="flex items-center gap-2">✓ Up to 5 Family Contacts (Call + WhatsApp)</li>
              <li class="flex items-center gap-2">✓ Critical Allergies &amp; Paramedic Guidance</li>
              <li class="flex items-center gap-2">✓ Real-time Scan Notifications</li>
            </ul>
          </div>
          <button onclick="openEnquiryModal('Premium Safety')" class="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-md shadow-red-600/30 transition">
            Get Premium Safety Sticker
          </button>
        </div>

        <!-- Family Multi-Vehicle -->
        <div class="bg-slate-50 dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
          <div>
            <h4 class="font-bold text-slate-900 dark:text-white text-base">FAMILY MULTI-VEHICLE</h4>
            <p class="text-xs text-slate-500 mt-1">Up to 3 Vehicles (Cars &amp; Bikes)</p>
            <div class="my-4">
              <span class="text-3xl font-black text-slate-900 dark:text-white">₹1,499</span>
              <span class="text-xs text-slate-500"> / year</span>
            </div>
            <ul class="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <li class="flex items-center gap-2">✓ Up to 3 Vehicles Included</li>
              <li class="flex items-center gap-2">✓ Individual Decals for Each Vehicle</li>
              <li class="flex items-center gap-2">✓ Separate Medical Profiles per Vehicle</li>
              <li class="flex items-center gap-2">✓ Unified Family Emergency Notifications</li>
              <li class="flex items-center gap-2">✓ Free Decal Replacement if Damaged</li>
            </ul>
          </div>
          <button onclick="openEnquiryModal('Family Multi-Vehicle')" class="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition">
            Request Family Package
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- EMERGENCY HOTLINE NOTICE -->
  <section class="py-10 bg-slate-900 text-white">
    <div class="max-w-4xl mx-auto px-4 text-center space-y-2">
      <div class="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-red-950 text-red-300 text-xs font-bold uppercase">
        <span>Emergency Service Disclaimer</span>
      </div>
      <p class="text-xs text-slate-400 leading-relaxed max-w-2xl mx-auto">
        LIFE-LINK provides rapid roadside information exchange. It does not replace official national emergency response services. In an accident, always dial <strong>112</strong> (All India Emergency) or <strong>108</strong> (Ambulance).
      </p>
    </div>
  </section>
  `;
}
