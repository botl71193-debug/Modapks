// =============== FIREBASE CONFIG ===============
const FIREBASE_URL = "https://mmkmodz-6a617-default-rtdb.firebaseio.com";
let apkVisits = {};

// Fetch data kunjungan saat aplikasi dimuat
async function fetchVisits() {
    try {
        const res = await fetch(FIREBASE_URL + "/apk_visits.json");
        const data = await res.json();
        if (data) apkVisits = data;
        renderGridCards();
    } catch (e) {
        console.log("Gagal load visits", e);
    }
}

// Fungsi menambah hitungan kunjungan
function incrementVisit(key) {
    if(!key) return;
    let current = apkVisits[key] || 0;
    apkVisits[key] = current + 1;
    
    fetch(FIREBASE_URL + `/apk_visits/${key}.json`, {
        method: 'PUT',
        body: JSON.stringify(apkVisits[key])
    }).catch(e => console.log("Gagal update visit", e));
}

const rahasiaHTML = `
<div class="navbar">
  <div class="navbar-left"><button class="menu-toggle" onclick="handleSidebarDisplay()">☰</button></div>
  <div class="logo-box"><img class="logo" src="https://diverse-aqua-iq7wghij.edgeone.app/M.png" alt="MMK"><span class="main-title">MMK | MODS</span></div>
  <div class="navbar-right">
    <div id="devUndoRedoControls" style="display: none; gap: 8px; margin-right: 15px; align-items: center;">
      <button class="dev-action-badge-btn edit-btn" style="width: 32px; height: 32px; font-weight: bold;" title="Undo" onclick="undoDeveloperAction()">←</button>
      <button class="dev-action-badge-btn edit-btn" style="width: 32px; height: 32px; font-weight: bold;" title="Redo" onclick="redoDeveloperAction()">→</button>
    </div>
    <button class="search-trigger-btn" onclick="handleSearchToggle()">🔍</button>
    <div class="search-popover" id="searchPopover"><input type="text" id="searchInput" placeholder="Cari Mod Game..." onkeyup="executeApkSearch()"></div>
  </div>
</div>

<div class="sidebar" id="sidebarMenu">
  <span class="sidebar-close" onclick="handleSidebarDisplay()">×</span>
  <div class="sidebar-brand-area">
    <img class="sidebar-community-logo" src="https://diverse-aqua-iq7wghij.edgeone.app/M.png" alt="MMK">
    <div class="sidebar-brand-title">MMK | MODS</div>
    <div id="userSignBadge" class="sidebar-sign-text">Guest Mode</div>
    <div id="userDeviceId" class="sidebar-device-id" onclick="copyDeviceId()" title="Tap untuk copy">--------</div>
  </div>
  <div class="cyber-auth-container" style="margin-bottom: 22px;"><button id="authTriggerBtn" class="cyber-auth-btn" onclick="handleAuthModalDisplay()">⚙️ Sign In</button></div>
  <div id="devRoleSwitcher" style="display:none; margin-bottom: 22px; padding: 10px; border: 1px dashed rgba(244,63,94,0.3); border-radius: 10px; background: rgba(244,63,94,0.05);">
    <div style="font-size:0.7rem; color:var(--text-muted); margin-bottom:8px; text-align:center;">Ganti Role Cepat</div>
    <div style="display:flex; gap:6px;">
      <button class="action-trigger-btn" style="flex:1; font-size:0.7rem; padding:6px 4px;" onclick="switchRoleDirect('GUEST')">Guest</button>
      <button class="action-trigger-btn" style="flex:1; font-size:0.7rem; padding:6px 4px; border-color:#a855f7; background:rgba(168,85,247,0.1);" onclick="switchRoleDirect('EXECUTIVE')">Executive</button>
      <button class="action-trigger-btn" style="flex:1; font-size:0.7rem; padding:6px 4px; border-color:var(--dev-color); background:rgba(244,63,94,0.1);" onclick="switchRoleDirect('DEVELOPER')">Developer</button>
    </div>
  </div>
  <div class="sidebar-label">𝙆𝙖𝙩𝙚𝙜𝙤𝙧𝙞 𝘼𝙥𝙡𝙞𝙠𝙖𝙨𝙞</div>
  <ul class="sidebar-menu-list">
    <li><div class="sidebar-item-btn" onclick="applyCategoryFilter('all')">𝐀𝐥𝐥 𝐀𝐩𝐩𝐬</div></li>
    <li><div class="sidebar-item-btn" onclick="applyCategoryFilter('Aplikasi Mod')">𝐀𝐩𝐥𝐢𝐤𝐚𝐬𝐢 𝐌𝐨𝐝</div></li>
    <li><div class="sidebar-item-btn" onclick="applyCategoryFilter('Games Mod')">𝐆𝐚𝐦𝐞𝐬 𝐌𝐨𝐝</div></li>
    <li><div class="sidebar-item-btn" onclick="applyCategoryFilter('Streaming')">𝐒𝐭𝐫𝐞𝐚𝐦𝐢𝐧𝐠</div></li>
    <li><div class="sidebar-item-btn" onclick="applyCategoryFilter('Music')">𝐌𝐮𝐬𝐢𝐜</div></li>
    <li><div class="sidebar-item-btn" onclick="applyCategoryFilter('Tools')">𝐓𝐨𝐨𝐥𝐬</div></li>
    <li><div class="sidebar-item-btn" onclick="applyCategoryFilter('Editor')">𝐄𝐝𝐢𝐭𝐨𝐫</div></li>
  </ul>
  <div class="sidebar-divider"></div>
  <div class="sidebar-label">Interaksi Komunitas</div>
  <ul class="sidebar-menu-list"><li><div class="sidebar-item-btn" style="border-color: #0ea5e9; background: rgba(14,165,233,0.1);" onclick="openRequestModModal()">Request Mod Aplikasi</div></li><li><div class="sidebar-item-btn" style="border-color: #0ea5e9; background: rgba(14,165,233,0.1);" onclick="shareRequestLink()">🔗 Bagikan Link Request</div></li><li><div class="sidebar-item-btn" style="border-color: #0ea5e9; background: rgba(14,165,233,0.1);" onclick="openRequestStatusModal()">📋 Status Request</div></li></ul>
  
  <div class="sidebar-divider dev-only-block"></div>
  <div class="sidebar-label dev-only-block" style="color: var(--dev-color);">Dev Full Database Tool</div>
  <ul class="sidebar-menu-list dev-only-block">
    <li><div class="sidebar-item-btn" style="border-color: #0ea5e9; background: rgba(14,165,233,0.1);" onclick="openDevRequestListModal()">📬 Daftar Request Mod</div></li>
    <li><div class="sidebar-item-btn" style="border-color: #fbbf24; background: rgba(251,191,36,0.1);" onclick="openThemeEditor()">🎨 Dialog Theme</div></li>
    <li><div class="sidebar-item-btn" style="border-color: #3b82f6; background: rgba(59,130,246,0.12);" onclick="openDialogConfigPanel()">⚙️ Configuration Dialog</div></li>
    <li><div class="sidebar-item-btn" style="border-color: rgba(244,63,94,0.3); background: rgba(244,63,94,0.05);" onclick="exportCurrentApksFile('apksOnly')">💾 Ekspor apks.js</div></li>
    <li><div class="sidebar-item-btn" style="border-color: rgba(34,197,94,0.5); background: rgba(34,197,94,0.1);" onclick="openGithubPushModal()">⬆️ Push ke GitHub</div></li>
    <li><div class="sidebar-item-btn" style="border-color: rgba(244,63,94,0.3); background: rgba(244,63,94,0.05);" onclick="document.getElementById('importApksFile').click()">📥 Impor apks.js</div></li>
    <li style="margin-top: 10px;"><div class="sidebar-item-btn" style="border-color: #a855f7; background: rgba(168,85,247,0.1);" onclick="openAddExecutiveMemberModal()">👑 Add Executive Member</div></li>
    <li><div class="sidebar-item-btn" style="border-color: #a855f7; background: rgba(168,85,247,0.1);" onclick="openListMemberModal()">📋 List Member</div></li>
    <li><div class="sidebar-item-btn" style="border-color: #eab308; background: rgba(234,179,8,0.1);" onclick="exportUserDB()">📤 Ekspor DB User</div></li>
    <li><div class="sidebar-item-btn" style="border-color: #eab308; background: rgba(234,179,8,0.1);" onclick="document.getElementById('importUserDBFile').click()">📥 Impor DB User</div></li>
    <li style="margin-top: 10px;"><div class="sidebar-item-btn" style="border-color: #f59e0b; background: rgba(245,158,11,0.1);" onclick="openClearCloneModal()">🧹 Clear Clone</div></li>
  </ul>
  <input type="file" id="importApksFile" accept=".js" style="display:none" onchange="processImportApks(this)">
  <input type="file" id="importUserDBFile" accept=".js,.json" style="display:none" onchange="importUserDB(this)">
  <div class="sidebar-divider"></div>
  <div class="sidebar-label">𝕁𝕆𝕀ℕ 𝕄𝕐 ℂ𝕆𝕄𝕄𝕌ℕ𝕀𝕋𝕐</div>
  <ul class="sidebar-menu-list">
    <li><a class="sidebar-item-btn" href="https://chat.whatsapp.com/LDzlBOXR3I12Rb79oy5TFJ" target="_blank">MrKhenz - Official</a></li>
    <li><a class="sidebar-item-btn" href="https://whatsapp.com/channel/0029Vb7vQrL1yT22MFrBrR42" target="_blank">MMK | Saluran 1</a></li>
    <li><a class="sidebar-item-btn" href="https://whatsapp.com/channel/0029Vb7i2omLNSa3VM8Chc1A" target="_blank">MMK | Saluran 2</a></li>
  </ul>
</div>

<div class="overlay-mask" id="globalOverlay" onclick="closeActiveOverlays()"></div>

<div class="modal-box" id="authGateModal">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom: 10px; color:#fff;">🛡️ SIGN IN</h3>
  <div id="loginFormState"><input type="password" id="devKeyInput" style="background:#020205; border:1px solid var(--border); border-radius:8px; padding:12px; color:#fff; width:100%; margin-bottom:15px; text-align:center; letter-spacing:4px; outline:none;" placeholder=" ✎﹏﹏﹏﹏﹏﹏﹏﹏﹏﹏ "><button class="download-action-btn" onclick="processAuthVerification()">VERIFIKASI AKSES</button></div>
  <div id="logoutFormState" style="display:none; text-align:center;"><p id="authActiveModeText" style="color:var(--accent); margin-bottom:20px; font-size:0.9rem; font-weight:bold;"></p><button class="download-action-btn" style="background:#ef4444" onclick="processAuthLogout()">LOGOUT</button></div>
</div>

<div class="modal-box dev-panel-modal" id="devRequestListModal" style="max-height:85vh;overflow-y:auto;">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom: 15px; color:#fff; font-size: 1.15rem; border-bottom: 1px solid rgba(14,165,233,0.3); padding-bottom: 10px;">📬 Daftar Request Mod (Server)</h3>
  <div id="devRequestListContainer" style="display:flex;flex-direction:column;gap:8px;"></div>
  <div class="form-btn-row" style="margin-top: 15px;"><button class="download-action-btn" style="background:#334155;" onclick="closeActiveOverlays()">TUTUP</button></div>
</div>

<div class="modal-box dev-panel-modal" id="themeEditorModal" style="max-height:92vh;overflow-y:auto;width:95%;max-width:600px;">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom:14px;color:#fbbf24;font-size:1.15rem;border-bottom:1px solid rgba(251,191,36,0.3);padding-bottom:10px;">🎨 Dialog Theme Editor</h3>
  
  <div id="themePreviewWrapper" style="background:#000;border-radius:12px;padding:10px;margin-bottom:14px;max-height:420px;overflow-y:auto;">
    <div style="display:flex;gap:4px;margin-bottom:10px;position:sticky;top:0;background:#000;padding-bottom:8px;z-index:5;">
      <button class="preview-state-btn active" data-pstate="mode1" onclick="changePreviewState('mode1')">Mode 1</button>
      <button class="preview-state-btn" data-pstate="mode2" onclick="changePreviewState('mode2')">Mode 2</button>
      <button class="preview-state-btn" data-pstate="mode3" onclick="changePreviewState('mode3')">Mode 3</button>
      <button class="preview-state-btn" data-pstate="sigWarn" onclick="changePreviewState('sigWarn')">SigWarn</button>
    </div>
    <div id="themePreviewFrame" style="display:flex;justify-content:center;"></div>
  </div>
  
  <div class="theme-tab-bar">
    <button id="tabSimple" class="active" onclick="switchThemeTab('simple')">📝 Simpel</button>
    <button id="tabStrings" onclick="switchThemeTab('strings')">🔤 Strings</button>
    <button id="tabJson" onclick="switchThemeTab('json')">🔧 Advance</button>
  </div>

  <div id="themeSimpleTab">
    <div class="theme-section-title">🎨 Branding</div>
    <div class="form-group" style="margin-bottom:10px;"><label>App Title</label><input type="text" id="thAppTitle" oninput="renderThemePreview(currentPreviewState)" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Logo URL</label><input type="text" id="thLogoUrl" oninput="renderThemePreview(currentPreviewState)" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div>
    <div class="theme-section-title">🔗 Links</div>
    <div class="form-group" style="margin-bottom:10px;"><label>Join Channel URL</label><input type="text" id="thJoinUrl" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Download Official URL</label><input type="text" id="thDownloadUrl" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div>
    <div class="theme-section-title">🔤 Fonts</div>
    <div class="form-group" style="margin-bottom:10px;"><label>Font Family (Main)</label><input type="text" id="thFontMain" placeholder="Inter" oninput="renderThemePreview(currentPreviewState)" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Google Fonts URL</label><input type="text" id="thGoogleFontsUrl" placeholder="https://fonts.googleapis.com/css2?..." style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;font-size:0.75rem;"></div>
    
    <div class="theme-section-title">🎨 Warna Dasar & Teks</div>
    <div class="form-group" style="margin-bottom:10px;"><label>Background Utama</label><div class="color-input-row"><input type="color" id="thColorBg"><input type="text" id="thColorBgText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Background Card / Box</label><div class="color-input-row"><input type="color" id="thColorCard"><input type="text" id="thColorCardText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Card 2 (Elemen Kecil)</label><div class="color-input-row"><input type="color" id="thColorCard2"><input type="text" id="thColorCard2Text" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Surface (Elemen Dalam)</label><div class="color-input-row"><input type="color" id="thColorSurface"><input type="text" id="thColorSurfaceText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    
    <div class="theme-section-title">📝 Teks & Garis (Border)</div>
    <div class="form-group" style="margin-bottom:10px;"><label>Teks Utama (Putih)</label><div class="color-input-row"><input type="color" id="thColorText"><input type="text" id="thColorTextText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Teks Redup (Dim)</label><div class="color-input-row"><input type="color" id="thColorTextDim"><input type="text" id="thColorTextDimText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Teks Muted (Abu)</label><div class="color-input-row"><input type="color" id="thColorTextMuted"><input type="text" id="thColorTextMutedText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Garis / Border Biasa</label><div class="color-input-row"><input type="color" id="thColorBorder"><input type="text" id="thColorBorderText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Garis / Border Tebal</label><div class="color-input-row"><input type="color" id="thColorBorderStrong"><input type="text" id="thColorBorderStrongText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>

    <div class="theme-section-title">✨ Warna Aksen (Tombol & Ikon)</div>
    <div class="form-group" style="margin-bottom:10px;"><label>Accent (Primary)</label><div class="color-input-row"><input type="color" id="thColorAccent"><input type="text" id="thColorAccentText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Accent 2 (Gelap)</label><div class="color-input-row"><input type="color" id="thColorAccent2"><input type="text" id="thColorAccent2Text" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Danger (Merah)</label><div class="color-input-row"><input type="color" id="thColorDanger"><input type="text" id="thColorDangerText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Success (Hijau)</label><div class="color-input-row"><input type="color" id="thColorSuccess"><input type="text" id="thColorSuccessText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Warning (Kuning)</label><div class="color-input-row"><input type="color" id="thColorWarning"><input type="text" id="thColorWarningText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Hook (Ungu)</label><div class="color-input-row"><input type="color" id="thColorHook"><input type="text" id="thColorHookText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Gold (Premium)</label><div class="color-input-row"><input type="color" id="thColorGold"><input type="text" id="thColorGoldText" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div></div>
<div style="margin:14px 0 8px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
    <div style="font-size:0.75rem;color:#fbbf24;font-weight:700;margin-bottom:8px;">📐 Layout & Size</div>
    <div class="layout-sliders">
      <div class="layout-row">
        <label>Card max-width</label>
        <input type="range" class="layout-range" data-target="thCardMaxWidth" data-unit="px" min="280" max="520" step="4" value="400">
        <div class="layout-val"><input type="number" id="thCardMaxWidth" value="400" min="280" max="520" step="1"><span>px</span></div>
      </div>
      <div class="layout-row">
        <label>Card radius</label>
        <input type="range" class="layout-range" data-target="thCardRadius" data-unit="px" min="0" max="40" step="1" value="24">
        <div class="layout-val"><input type="number" id="thCardRadius" value="24" min="0" max="40" step="1"><span>px</span></div>
      </div>
      <div class="layout-row">
        <label>Card padding</label>
        <input type="range" class="layout-range" data-target="thCardPadding" data-unit="px" min="8" max="32" step="1" value="16">
        <div class="layout-val"><input type="number" id="thCardPadding" value="16" min="8" max="32" step="1"><span>px</span></div>
      </div>
      <div class="layout-row">
        <label>Logo size</label>
        <input type="range" class="layout-range" data-target="thLogoSize" data-unit="px" min="32" max="96" step="2" value="52">
        <div class="layout-val"><input type="number" id="thLogoSize" value="52" min="32" max="96" step="1"><span>px</span></div>
      </div>
      <div class="layout-row">
        <label>Title size</label>
        <input type="range" class="layout-range" data-target="thTitleSize" data-unit="px" min="11" max="22" step="1" value="15">
        <div class="layout-val"><input type="number" id="thTitleSize" value="15" min="11" max="22" step="1"><span>px</span></div>
      </div>
      <div class="layout-row">
        <label>Meta size</label>
        <input type="range" class="layout-range" data-target="thMetaSize" data-unit="px" min="9" max="16" step="1" value="11">
        <div class="layout-val"><input type="number" id="thMetaSize" value="11" min="9" max="16" step="1"><span>px</span></div>
      </div>
      <div class="layout-row">
        <label>Body size</label>
        <input type="range" class="layout-range" data-target="thBodySize" data-unit="px" min="10" max="18" step="1" value="13">
        <div class="layout-val"><input type="number" id="thBodySize" value="13" min="10" max="18" step="1"><span>px</span></div>
      </div>
      <div class="layout-row">
        <label>Btn radius</label>
        <input type="range" class="layout-range" data-target="thBtnRadius" data-unit="px" min="0" max="24" step="1" value="12">
        <div class="layout-val"><input type="number" id="thBtnRadius" value="12" min="0" max="24" step="1"><span>px</span></div>
      </div>
      <div class="layout-row">
        <label>Gap buttons</label>
        <input type="range" class="layout-range" data-target="thGapButtons" data-unit="px" min="0" max="20" step="1" value="8">
        <div class="layout-val"><input type="number" id="thGapButtons" value="8" min="0" max="20" step="1"><span>px</span></div>
      </div>
      <div class="layout-row">
        <label>Margin card</label>
        <input type="range" class="layout-range" data-target="thMarginCard" data-unit="px" min="0" max="24" step="1" value="0">
        <div class="layout-val"><input type="number" id="thMarginCard" value="0" min="0" max="24" step="1"><span>px</span></div>
      </div>
    </div>
    <div style="font-size:0.75rem;color:#f43f5e;font-weight:700;margin:12px 0 8px;">🔐 Signature Check (SHA1)</div>
    <label style="display:block;font-size:0.72rem;color:#94a3b8;">Daftar SHA1 resmi (satu per baris atau dipisah koma). Dialog membandingkan SHA APK dengan daftar ini. Jika berbeda → Sign Warn.</label>
    <textarea id="thAllowedSha1" rows="3" style="width:100%;margin-top:6px;background:#020205;border:1px solid rgba(255,255,255,0.12);border-radius:8px;color:#fff;padding:10px;font-family:monospace;font-size:0.75rem;" placeholder="31:E6:C9:12:45:C2:AD:8A:DD:15:E3:82:FE:D2:12:42:55:40:4E:1E"></textarea>
    <label style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:0.8rem;"><input type="checkbox" id="thSignCheckGlobal" checked> Aktifkan sign-check global (dialogTheme)</label>
  </div>

  </div>

  <div id="themeStringsTab" style="display:none;">
    <div class="theme-section-title">🔤 Global Display</div>
    <div class="form-group" style="margin-bottom:10px;"><label>Font Display</label><input type="text" id="thFontDisplay" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"></div>
    <div class="form-group" style="margin-bottom:10px;"><label>Font Mono</label><input type="text" id="thFontMono" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"></div>

    <details style="margin-top:12px;background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:8px;padding:10px;">
      <summary style="cursor:pointer;font-weight:700;color:#3b82f6;font-size:0.85rem;">📝 Mode 1 & 2 Strings</summary>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
        
  
<div class="form-group"><label>Loading Text</label><input type="text" id="thTxt_loadingText" class="txt-input"></div>
        <div class="form-group"><label>Mode 1 Title</label><input type="text" id="thTxt_mode1Title" class="txt-input"></div>
        <div class="form-group"><label>Mode 1 Message</label><input type="text" id="thTxt_mode1Message" class="txt-input"></div>
        <div class="form-group"><label>Mode 1 Close Btn</label><input type="text" id="thTxt_mode1CloseBtn" class="txt-input"></div>
        <div class="form-group"><label>Mode 2 Status</label><input type="text" id="thTxt_mode2Status" class="txt-input"></div>
        <div class="form-group"><label>Mode 2 Changelog Title</label><input type="text" id="thTxt_mode2ChangelogTitle" class="txt-input"></div>
        <div class="form-group"><label>Mode 2 More Apps</label><input type="text" id="thTxt_mode2MoreApps" class="txt-input"></div>
        <div class="form-group"><label>Mode 2 More Btn</label><input type="text" id="thTxt_mode2MoreBtn" class="txt-input"></div>
        <div class="form-group"><label>Mode 2 Less Btn</label><input type="text" id="thTxt_mode2LessBtn" class="txt-input"></div>
        <div class="form-group"><label>Mode 2 Hook Btn</label><input type="text" id="thTxt_mode2HookBtn" class="txt-input"></div>
        <div class="form-group"><label>Mode 2 Join Btn</label><input type="text" id="thTxt_mode2JoinBtn" class="txt-input"></div>
        <div class="form-group"><label>Mode 2 Close Btn</label><input type="text" id="thTxt_mode2CloseBtn" class="txt-input"></div>
      </div>
    </details>

    <details style="margin-top:8px;background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:8px;padding:10px;">
      <summary style="cursor:pointer;font-weight:700;color:#f43f5e;font-size:0.85rem;">📝 Mode 3 Strings</summary>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
        <div class="form-group"><label>Status</label><input type="text" id="thTxt_mode3Status" class="txt-input"></div>
        <div class="form-group"><label>Banner Title</label><input type="text" id="thTxt_mode3BannerTitle" class="txt-input"></div>
        <div class="form-group"><label>Banner Msg</label><input type="text" id="thTxt_mode3BannerMsg" class="txt-input"></div>
        <div class="form-group"><label>Changelog Title</label><input type="text" id="thTxt_mode3ChangelogTitle" class="txt-input"></div>
        <div class="form-group"><label>Update Btn</label><input type="text" id="thTxt_mode3UpdateBtn" class="txt-input"></div>
        <div class="form-group"><label>Update V2 Btn</label><input type="text" id="thTxt_mode3UpdateV2Btn" class="txt-input"></div>
        <div class="form-group"><label>More Apps</label><input type="text" id="thTxt_mode3MoreApps" class="txt-input"></div>
        <div class="form-group"><label>Hook Btn</label><input type="text" id="thTxt_mode3HookBtn" class="txt-input"></div>
        <div class="form-group"><label>Join Btn</label><input type="text" id="thTxt_mode3JoinBtn" class="txt-input"></div>
        <div class="form-group"><label>Close FC Btn</label><input type="text" id="thTxt_mode3CloseFCBtn" class="txt-input"></div>
        <div class="form-group"><label>Close Btn</label><input type="text" id="thTxt_mode3CloseBtn" class="txt-input"></div>
      </div>
    </details>

    <details style="margin-top:8px;background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:8px;padding:10px;">
      <summary style="cursor:pointer;font-weight:700;color:#eab308;font-size:0.85rem;">📝 Security & Premium Strings</summary>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
        <div class="form-group"><label>SigWarn Title</label><input type="text" id="thTxt_sigWarnTitle" class="txt-input"></div>
        <div class="form-group"><label>SigWarn Subtitle</label><input type="text" id="thTxt_sigWarnSubtitle" class="txt-input"></div>
        <div class="form-group"><label>SigWarn Status</label><input type="text" id="thTxt_sigWarnStatus" class="txt-input"></div>
        <div class="form-group"><label>SigWarn Info Title</label><input type="text" id="thTxt_sigWarnInfoTitle" class="txt-input"></div>
        <div class="form-group"><label>SigWarn Info Text</label><textarea id="thTxt_sigWarnInfoText" rows="2" class="txt-input"></textarea></div>
        <div class="form-group"><label>SigWarn List 1</label><input type="text" id="thTxt_sigWarnList1" class="txt-input"></div>
        <div class="form-group"><label>SigWarn List 2</label><input type="text" id="thTxt_sigWarnList2" class="txt-input"></div>
        <div class="form-group"><label>SigWarn List 3</label><input type="text" id="thTxt_sigWarnList3" class="txt-input"></div>
        <div class="form-group"><label>SigWarn Join Btn</label><input type="text" id="thTxt_sigWarnJoinBtn" class="txt-input"></div>
        <div class="form-group"><label>SigWarn Download Btn</label><input type="text" id="thTxt_sigWarnDownloadBtn" class="txt-input"></div>
        <div class="form-group"><label>Premium Title</label><input type="text" id="thTxt_premiumTitle" class="txt-input"></div>
        <div class="form-group"><label>Premium Subtitle</label><input type="text" id="thTxt_premiumSubtitle" class="txt-input"></div>
        <div class="form-group"><label>Premium Status</label><input type="text" id="thTxt_premiumStatus" class="txt-input"></div>
        <div class="form-group"><label>Premium Info Title</label><input type="text" id="thTxt_premiumInfoTitle" class="txt-input"></div>
        <div class="form-group"><label>Premium Info Text</label><textarea id="thTxt_premiumInfoText" rows="2" class="txt-input"></textarea></div>
        <div class="form-group"><label>Premium Placeholder</label><input type="text" id="thTxt_premiumPlaceholder" class="txt-input"></div>
        <div class="form-group"><label>Premium Cancel Btn</label><input type="text" id="thTxt_premiumCancelBtn" class="txt-input"></div>
        <div class="form-group"><label>Premium Verify Btn</label><input type="text" id="thTxt_premiumVerifyBtn" class="txt-input"></div>
      </div>
    </details>

    <details style="margin-top:8px;background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:8px;padding:10px;">
      <summary style="cursor:pointer;font-weight:700;color:#a855f7;font-size:0.85rem;">📝 Hook & Crash Strings</summary>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
        <div class="form-group"><label>Hook Title</label><input type="text" id="thTxt_hookTitle" class="txt-input"></div>
        <div class="form-group"><label>Hook Status</label><input type="text" id="thTxt_hookStatus" class="txt-input"></div>
        <div class="form-group"><label>Hook Empty Title</label><input type="text" id="thTxt_hookEmptyTitle" class="txt-input"></div>
        <div class="form-group"><label>Hook Empty Text</label><input type="text" id="thTxt_hookEmptyText" class="txt-input"></div>
        <div class="form-group"><label>Hook Back Btn</label><input type="text" id="thTxt_hookBackBtn" class="txt-input"></div>
        <div class="form-group"><label>Hook Save Btn</label><input type="text" id="thTxt_hookSaveBtn" class="txt-input"></div>
        <div class="form-group"><label>Crash Title</label><input type="text" id="thTxt_crashTitle" class="txt-input"></div>
        <div class="form-group"><label>Crash File Count</label><input type="text" id="thTxt_crashFileCount" class="txt-input"></div>
        <div class="form-group"><label>Crash Empty Title</label><input type="text" id="thTxt_crashEmptyTitle" class="txt-input"></div>
        <div class="form-group"><label>Crash Empty Text</label><input type="text" id="thTxt_crashEmptyText" class="txt-input"></div>
        <div class="form-group"><label>Crash Back Btn</label><input type="text" id="thTxt_crashBackBtn" class="txt-input"></div>
        <div class="form-group"><label>Crash Copy Btn</label><input type="text" id="thTxt_crashCopyBtn" class="txt-input"></div>
        <div class="form-group"><label>Crash Clear Btn</label><input type="text" id="thTxt_crashClearBtn" class="txt-input"></div>
        <div class="form-group"><label>Crash Close Btn</label><input type="text" id="thTxt_crashCloseBtn" class="txt-input"></div>
        <div class="form-group"><label>Crash View Btn</label><input type="text" id="thTxt_crashViewBtn" class="txt-input"></div>
        <div class="form-group"><label>Crash Status</label><input type="text" id="thTxt_crashStatus" class="txt-input"></div>
      </div>
    </details>
  </div>

  <div id="themeJsonTab" style="display:none;">
    <p style="font-size:0.75rem;color:var(--text-muted);margin-bottom:10px;line-height:1.5;">Edit JSON lengkap. Gunakan <code style="background:rgba(0,0,0,0.5);padding:2px 6px;border-radius:4px;">{version}</code> untuk placeholder versi APK.</p>
    <textarea id="themeJsonTextarea" rows="20" style="width:100%;font-family:'Courier New',monospace;font-size:0.72rem;color:#67e8f9;background:#010208;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px;line-height:1.4;"></textarea>
    <button class="download-action-btn" style="margin-top:10px;background:#fbbf24;" onclick="resetThemeDefaults()">↺ Reset ke Default</button>
  </div>
  
  <div class="form-btn-row" style="margin-top:20px;">
    <button class="download-action-btn" style="background:#334155;" onclick="closeActiveOverlays()">BATAL</button>
    <button class="download-action-btn" style="background:#fbbf24;" onclick="saveThemeSettings()">💾 SIMPAN</button>
  </div>
</div>

<div class="modal-box dev-panel-modal" id="devApkFormModal">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 id="formModalTitle" style="margin-bottom: 15px; color:#fff; font-size: 1.15rem; border-bottom: 1px solid rgba(244,63,94,0.2); padding-bottom: 10px;">➕</h3>
  <input type="hidden" id="formEditIndex" value="">
  <div class="form-mobile-vertical-stack acc-stack">
    <details class="acc" open><summary>📝 Info Dasar</summary><div class="acc-body">
<div class="form-group" id="existingApkSelectorRow"><label style="color: var(--accent);">Salin Dari APK Yang Sudah Ada</label><select id="formExistingApkSelect" onchange="handleLoadExistingApkData()"><option value="">-- Buat Baru Dari Awal --</option></select></div>
<div class="form-group"><label>Nama APK</label><input type="text" id="formApkName"></div>
<div class="form-group"><label>packageName</label><input type="text" id="formApkPackageName" placeholder="com.example.app"></div>
<div class="acc-row"><div class="form-group"><label>Versi (tampil)</label><input type="text" id="formApkVersion" placeholder="2.5.4"></div><div class="form-group"><label>versionCode</label><input type="number" id="formApkVersionCode" min="1" placeholder="25302"></div></div>
<div class="form-group"><label>versionName</label><input type="text" id="formApkVersionName" placeholder="2.5.4 (opsional)"></div>
<div class="acc-row"><div class="form-group"><label>Kategori</label><select id="formApkCategory"><option value="Aplikasi Mod">Aplikasi Mod</option><option value="Games Mod">Games Mod</option><option value="Streaming">Streaming</option><option value="Music">Music</option><option value="Tools">Tools</option><option value="Editor">Editor</option></select></div><div class="form-group"><label>Ukuran Size</label><input type="text" id="formApkSize"></div></div>
<div class="form-group"><label>Sistem Android</label><select id="formApkAndroid"><option value="Android 5+">Android 5+</option><option value="Android 6+">Android 6+</option><option value="Android 7+">Android 7+</option><option value="Android 8+">Android 8+</option><option value="Android 9+">Android 9+</option><option value="Android 10+">Android 10+</option><option value="Android 11+">Android 11+</option><option value="Android 12+">Android 12+</option><option value="Android 13+">Android 13+</option><option value="Android 14+">Android 14+</option><option value="Android 15+">Android 15+</option></select></div>
<div class="form-group"><label>Deskripsi Fitur</label><textarea id="formApkDesc" rows="3"></textarea></div>
<div class="form-group"><label>URL Gambar / Ikon APK</label><div class="pena-upload-wrapper"><input type="text" id="formApkImg" placeholder="https://..."><button class="action-trigger-btn" style="background: rgba(14,165,233,0.15); border-color: #0ea5e9;" onclick="copyFieldValue('formApkImg')">📄 COPY</button><button class="action-trigger-btn" onclick="pasteFieldValue('formApkImg')">📋 PASTE</button></div></div>
    </div></details>
    <details class="acc"><summary>🔗 Link Download</summary><div class="acc-body">
<div class="form-group"><label>URL Download Shorturl (Update V1)</label><div class="pena-upload-wrapper"><input type="text" id="formApkLink" placeholder="https://adssafelink/..."><button class="action-trigger-btn" style="background: rgba(14,165,233,0.15); border-color: #0ea5e9;" onclick="copyFieldValue('formApkLink')">📄 COPY</button><button class="action-trigger-btn" style="background: rgba(168,85,247,0.15); border-color: #a855f7;" onclick="pasteFieldValue('formApkLink')">📋 PASTE</button></div></div>
<div class="form-group"><label>Link Arm64 (direct/premium)</label><input type="text" id="formApkLinkArm64"></div>
<div class="form-group"><label>Link Arm32 (direct/premium)</label><input type="text" id="formApkLinkArm32"></div>
    </div></details>
    <details class="acc"><summary>📄 Changelog</summary><div class="acc-body">
<div class="form-group"><label>Changelog (satu baris per item)</label><textarea id="formApkChangelog" rows="5"></textarea></div>
    </div></details>
    <details class="acc"><summary>🔧 Control Toggle Dialog</summary><div class="acc-body">
<div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Sign Check</div><div class="modal-toggle-desc">Verifikasi signature SHA1</div></div><div class="toggle-pair" data-fkey="signCheck"><button type="button" class="toggle-btn" onclick="setFormToggle('signCheck', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setFormToggle('signCheck', true, this)">✓</button></div></div>
<div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">BTN Mode</div><div class="modal-toggle-desc">Tester bar debug</div></div><div class="toggle-pair" data-fkey="btnMode"><button type="button" class="toggle-btn" onclick="setFormToggle('btnMode', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setFormToggle('btnMode', true, this)">✓</button></div></div>
<div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Crash Log</div><div class="modal-toggle-desc">Tombol crash viewer</div></div><div class="toggle-pair" data-fkey="crashLog"><button type="button" class="toggle-btn" onclick="setFormToggle('crashLog', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setFormToggle('crashLog', true, this)">✓</button></div></div>
<div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Force Close on Update</div><div class="modal-toggle-desc">Tutup(FC) vs Tutup biasa</div></div><div class="toggle-pair" data-fkey="forceCloseOnUpdate"><button type="button" class="toggle-btn" onclick="setFormToggle('forceCloseOnUpdate', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setFormToggle('forceCloseOnUpdate', true, this)">✓</button></div></div>
    </div></details>
    <details class="acc"><summary>⚡ Hook System</summary><div class="acc-body">
    <div class="form-group" style="">
      <label style="color: #a855f7; display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer; user-select: none;">
        <span style="display: flex; align-items: center; gap: 8px;"><input type="checkbox" id="formApkHookEnabled" onchange="onHookToggleChange()" style="width: 18px; height: 18px; cursor: pointer; accent-color: #a855f7;"><span>⚡ AKTIFKAN HOOK SYSTEM</span></span>
        <span id="hookStatusBadge" style="font-size: 0.7rem; padding: 2px 8px; border-radius: 6px; background: rgba(100,116,139,0.2); color: #64748b; border: 1px solid rgba(100,116,139,0.4);">NONAKTIF</span>
      </label>
    </div>
    <div id="hookBuilderSection" style="display: none;">
      <div class="form-group">
        <div style="display: flex; justify-content: flex-end; gap: 6px; margin-bottom: 6px;"><button type="button" class="action-trigger-btn" style="padding: 4px 10px; font-size: 0.72rem; background: rgba(168,85,247,0.15); border-color: #a855f7;" onclick="addHookRow()">+ TAMBAH HOOK</button><button type="button" class="action-trigger-btn" style="padding: 4px 10px; font-size: 0.72rem; background: rgba(34,197,94,0.15); border-color: #22c55e;" onclick="addHookGroupRow()">+ ADD HOOK GROUP</button></div>
        <div id="hookRowsContainer" style="display: flex; flex-direction: column; gap: 8px;"></div>
        <div id="hookGroupRowsContainer" style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px;"></div>
        <input type="hidden" id="formApkHooks" value="[]">
      </div>
    </div>

    </div></details>
  </div>
  <div class="form-btn-row"><button class="download-action-btn" style="background:#334155;" onclick="closeActiveOverlays()">CANCEL</button><button class="download-action-btn" style="background:var(--dev-color);" onclick="saveApkFormSubmission()">UPLOAD</button></div>
</div>

<div class="modal-box dev-panel-modal" id="dialogConfigPanelModal" style="max-height:90vh;overflow-y:auto;width:95%;max-width:680px;">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom:14px;color:#fff;font-size:1.15rem;border-bottom:1px solid rgba(59,130,246,0.3);padding-bottom:10px;">⚙️ Configuration Dialog</h3>
  <div class="form-group" style="margin-bottom:14px;"><input type="text" id="dialogConfigSearch" placeholder="🔍 Cari APK..." oninput="renderDialogConfigList()" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"></div>
  <div id="dialogConfigList" style="display:flex;flex-direction:column;gap:10px;"></div>
</div>

<div class="modal-box dev-panel-modal" id="dialogConfigEditModal" style="max-height:92vh;overflow-y:auto;width:95%;max-width:560px;">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <input type="hidden" id="dialogConfigEditIndex" value="">
  <h3 style="margin-bottom:14px;color:#fff;font-size:1.15rem;border-bottom:1px solid rgba(59,130,246,0.3);padding-bottom:10px;">⚙️ Edit APK</h3>
  
  <div class="header stagger" style="margin-bottom:16px;">
    <div class="apk-icon-frame" id="dialogConfigAppIcon" style="border-color:#3b82f6;"></div>
    <div class="apk-main-info"><span class="apk-title" id="dialogConfigAppName">-</span><span class="apk-version" id="dialogConfigAppVersion">-</span><div class="apk-badge-row" style="display:flex; justify-content:space-between; align-items:center; width:100%;">
            <span class="apk-badge" style="color:#3b82f6;border-color:rgba(59,130,246,0.3);background:rgba(59,130,246,0.08);" id="dialogConfigAppPkg">-</span>
            <!-- KONTROL API INLINE -->
            <div class="dev-visit-control">
                <button type="button" onclick="adjustDevVisits(-1)">&lt;</button>
                <input type="number" id="dcVisitsInline" value="0">
                <span>⎙</span>
                <button type="button" onclick="adjustDevVisits(1)">&gt;</button>
            </div>
        </div></div>
  </div>

  <details class="acc" open><summary>📝 Info Dasar</summary><div class="acc-body">
  <div class="form-group" style="margin-bottom:10px;"><label>Nama APK</label><input type="text" id="dcName" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"></div>
  <div class="form-group" style="margin-bottom:10px;"><label>packageName</label><input type="text" id="dcPkg" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div>
  <div style="display:flex;gap:8px;margin-bottom:10px;"><div class="form-group" style="flex:1;"><label>Versi</label><input type="text" id="dcVersion" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"></div><div class="form-group" style="flex:1;"><label>versionCode</label><input type="number" id="dcVersionCode" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"></div></div>
  <div style="display:flex;gap:8px;margin-bottom:10px;"><div class="form-group" style="flex:1;"><label>Kategori</label><select id="dcCategory" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"><option value="Aplikasi Mod">Aplikasi Mod</option><option value="Games Mod">Games Mod</option><option value="Streaming">Streaming</option><option value="Music">Music</option><option value="Tools">Tools</option><option value="Editor">Editor</option></select></div><div class="form-group" style="flex:1;"><label>Size</label><input type="text" id="dcSize" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;" placeholder="48 MB"></div></div>
  <div class="form-group" style="margin-bottom:10px;"><label>Sistem Android</label><select id="dcAndroid" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;"><option value="Android 5+">Android 5+</option><option value="Android 6+">Android 6+</option><option value="Android 7+">Android 7+</option><option value="Android 8+">Android 8+</option><option value="Android 9+">Android 9+</option><option value="Android 10+">Android 10+</option><option value="Android 11+">Android 11+</option><option value="Android 12+">Android 12+</option><option value="Android 13+">Android 13+</option><option value="Android 14+">Android 14+</option><option value="Android 15+">Android 15+</option></select></div>
  <div class="form-group" style="margin-bottom:10px;"><label>Deskripsi</label><textarea id="dcDesc" rows="2" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:inherit;"></textarea></div>
  <div class="form-group" style="margin-bottom:10px;"><label>URL Gambar</label><input type="text" id="dcImage" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div>
  
  </div></details>
  <details class="acc"><summary>🔗 Link Download</summary><div class="acc-body">
  <div class="form-group" style="margin-bottom:10px;"><label>🔄 Update V1 (Shorturl)</label><input type="text" id="dcShortUrl" placeholder="https://adssafelink/..." style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div>
  <div class="form-group" style="margin-bottom:10px;"><label>👑 Update V2 Direct Arm64</label><input type="text" id="dcArm64" style="background:#020205;border:1px solid rgba(234,179,8,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div>
  <div class="form-group" style="margin-bottom:10px;"><label>👑 Update V2 Direct Arm32</label><input type="text" id="dcArm32" style="background:#020205;border:1px solid rgba(234,179,8,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:monospace;"></div>
  
  </div></details>
  <details class="acc"><summary>📄 Changelog</summary><div class="acc-body">
  <div class="form-group" style="margin-bottom:10px;"><textarea id="dcChangelog" rows="4" style="background:#020205;border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:10px 12px;color:#fff;font-family:inherit;"></textarea></div>
  
  </div></details>
  <details class="acc"><summary>🔧 Control Toggle Dialog</summary><div class="acc-body">
  <div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Sign Check</div><div class="modal-toggle-desc">Verifikasi signature SHA1</div></div><div class="toggle-pair" data-key="signCheck"><button type="button" class="toggle-btn" onclick="setToggle('signCheck', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setToggle('signCheck', true, this)">✓</button></div></div>
  <div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">BTN Mode</div><div class="modal-toggle-desc">Tester bar debug</div></div><div class="toggle-pair" data-key="btnMode"><button type="button" class="toggle-btn" onclick="setToggle('btnMode', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setToggle('btnMode', true, this)">✓</button></div></div>
  <div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Crash Log</div><div class="modal-toggle-desc">Tombol crash viewer</div></div><div class="toggle-pair" data-key="crashLog"><button type="button" class="toggle-btn" onclick="setToggle('crashLog', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setToggle('crashLog', true, this)">✓</button></div></div>
  <div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Force Close on Update</div><div class="modal-toggle-desc">Tutup(FC) vs Tutup biasa</div></div><div class="toggle-pair" data-key="forceCloseOnUpdate"><button type="button" class="toggle-btn" onclick="setToggle('forceCloseOnUpdate', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setToggle('forceCloseOnUpdate', true, this)">✓</button></div></div>

  <!-- MENU HOOK BARU DI SINI -->
  </div></details>
  <details class="acc"><summary>⚡ Hook System</summary><div class="acc-body">
  <div class="modal-toggle-row" style="padding: 10px 14px; margin-bottom: 12px;">
    <div class="modal-toggle-label"><div class="modal-toggle-title" style="color:#a855f7;">Aktifkan Hook</div><div class="modal-toggle-desc">Sistem modifikasi runtime</div></div>
    <div style="flex-shrink:0;"><input type="checkbox" id="dcHookEnabled" onchange="onDcHookToggleChange()" style="width: 22px; height: 22px; cursor: pointer; accent-color: #a855f7;"></div>
  </div>
  <div id="dcHookBuilderSection" style="display: none; margin-bottom: 15px;">
    <div class="form-group">
      <div style="display: flex; justify-content: flex-end; gap: 6px; margin-bottom: 6px;"><button type="button" class="action-trigger-btn" style="padding: 4px 10px; font-size: 0.72rem; background: rgba(168,85,247,0.15); border-color: #a855f7;" onclick="addDcHookRow()">+ TAMBAH HOOK</button><button type="button" class="action-trigger-btn" style="padding: 4px 10px; font-size: 0.72rem; background: rgba(34,197,94,0.15); border-color: #22c55e;" onclick="addDcHookGroupRow()">+ ADD HOOK GROUP</button></div>
      <div id="dcHookRowsContainer" style="display: flex; flex-direction: column; gap: 8px;"></div>
      <div id="dcHookGroupRowsContainer" style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px;"></div>
    </div>
  </div>

  </div></details>
  <details class="acc"><summary>🛠️ Aksi</summary><div class="acc-body">
  <div style="display:flex;flex-direction:column;gap:8px;"><button class="download-action-btn" style="background:#0ea5e9;" onclick="openReorderFromConfig()">🔀 Pindah Urutan</button><button class="download-action-btn" style="background:var(--danger);" onclick="deleteApkFromConfig()">🗑️ Hapus APK</button></div>
  </div></details>
  <div class="form-btn-row" style="margin-top:20px;"><button class="download-action-btn" style="background:#334155;" onclick="closeActiveOverlays()">BATAL</button><button class="download-action-btn" style="background:var(--accent);" onclick="saveDialogConfigSettings()">💾 SIMPAN SEMUA</button></div>
</div>

<div class="modal-box dev-panel-modal" id="addExecutiveMemberModal">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom: 15px; color:#fff; font-size: 1.15rem; border-bottom: 1px solid rgba(168,85,247,0.3); padding-bottom: 10px;">👑 Add Executive Member</h3>
  <div class="form-mobile-vertical-stack">
    <div class="form-group"><label>User ID / HWID (8 digit)</label><input type="text" id="execMemberId" placeholder="contoh: 48293716" maxlength="8"><button type="button" class="action-trigger-btn" style="margin-top:6px;padding:6px 10px;font-size:0.75rem;background:rgba(14,165,233,0.15);border-color:#0ea5e9;" onclick="fillMyDeviceId()">🆔 Pakai Device ID Saya</button></div>
    <div class="form-group"><label>Role</label><select id="execMemberRole"><option value="EXECUTIVE">Executive</option><option value="DEVELOPER">Developer</option></select></div>
  </div>
  <div class="form-btn-row" style="margin-top: 15px;"><button class="download-action-btn" style="background:#334155;" onclick="closeActiveOverlays()">BATAL</button><button class="download-action-btn" style="background:var(--exec-color);" onclick="submitAddExecutiveMember()">TAMBAH</button></div>
</div>

<div class="modal-box dev-panel-modal" id="listMemberModal" style="max-height:85vh;overflow-y:auto;">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom: 15px; color:#fff; font-size: 1.15rem; border-bottom: 1px solid rgba(168,85,247,0.3); padding-bottom: 10px;">📋 Daftar Member</h3>
  <div id="listMemberContainer" style="display:flex;flex-direction:column;gap:8px;"></div>
</div>

<div class="modal-box dev-panel-modal" id="requestStatusModal" style="max-height:85vh;overflow-y:auto;">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom: 10px; color:#fff; font-size: 1.15rem; border-bottom: 1px solid rgba(14,165,233,0.2); padding-bottom: 10px;">📋 STATUS REQUEST</h3>
  <div id="requestStatusList" style="display:flex;flex-direction:column;gap:8px;"></div>
</div>

<div class="modal-box dev-panel-modal" id="requestModModal">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom: 10px; color:#fff; font-size: 1.15rem; border-bottom: 1px solid rgba(14,165,233,0.2); padding-bottom: 10px;">💡 FORMULIR REQUEST MOD</h3>
  <div class="form-mobile-vertical-stack"><div class="form-group"><label>Nama Aplikasi / Game *</label><input type="text" id="reqAppName"></div><div class="form-group"><label>Versi</label><input type="text" id="reqAppVersion"></div><div class="form-group"><label>Link Play Store *</label><input type="text" id="reqAppPlaystore"></div><div class="form-group"><label>Keterangan Fitur</label><textarea id="reqAppFeatures" rows="3"></textarea></div><div class="form-group"><label>No. WhatsApp * (wajib)</label><input type="tel" id="reqAppWa" placeholder="08xxxxxxxxxx"></div></div>
  <div class="form-btn-row" style="margin-top: 15px;"><button class="download-action-btn" style="background:#334155;" onclick="closeActiveOverlays()">BATAL</button><button class="download-action-btn" style="background:#0ea5e9;" onclick="submitUserModRequest()">KIRIM REQUEST 🚀</button></div>
</div>

<div class="modal-box dev-panel-modal" id="devReorderModal">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom: 15px; color:#fff; font-size: 1.15rem; border-bottom: 1px solid rgba(14,165,233,0.2); padding-bottom: 10px;">🔄 PINDAH POSISI APK</h3>
  <input type="hidden" id="reorderCurrentIndex" value="">
  <p id="reorderApkNameDisplay" style="color:var(--accent); margin-bottom:15px; font-weight:bold; font-size:1.1rem; text-align:center;"></p>
  <div class="form-group"><label>Pindah ke Nomor Urut Berapa? (1 - <span id="reorderMaxPos"></span>)</label><input type="number" id="reorderTargetPos" min="1" style="text-align:center; font-weight:bold; font-size:1.2rem;"></div>
  <div class="form-btn-row"><button class="download-action-btn" style="background:#334155;" onclick="closeActiveOverlays()">BATAL</button><button class="download-action-btn" style="background:#0ea5e9;" onclick="executeReorder()">PINDAHKAN 🚀</button></div>
</div>

<div class="modal-box dev-panel-modal" id="devDatabaseExportModal">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 id="exportModalMainTitle" style="margin-bottom: 5px; color:#fff;">📂 SALIN DATABASE</h3>
  <p id="exportModalSubDescription" style="font-size:0.8rem; color:var(--text-muted); margin-bottom: 15px;">Salin seluruh teks kode di bawah ini.</p>
  <div class="form-group"><textarea id="exportTextareaContainer" rows="12" style="font-family:'Courier New',monospace; font-size:0.78rem; color:#67e8f9; background:#010208;" readonly onclick="this.select()"></textarea></div>
  <button class="download-action-btn" style="background:var(--accent);" onclick="copyExportedTextToClipboard()">📋 KLIK SALIN SEMUA KODE</button>
</div>

<div class="modal-box dev-panel-modal" id="githubPushModal">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom: 5px; color:#fff;">⬆️ PUSH KE GITHUB</h3>
  <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom: 14px;">Kirim apks.js (aplikasi, tema, user) ke repo. Token tidak disimpan: masukkan setiap kali push.</p>
  <div class="form-group"><label>Token Personal GitHub</label><input type="password" id="ghToken" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ghp_... / github_pat_..."></div>
  <div class="form-group"><label>Pesan commit</label><input type="text" id="ghMessage" value="Update apks.js dari web"></div>
  <details style="margin-bottom: 8px;"><summary style="cursor:pointer; color:var(--text-dim); font-size:0.8rem; padding:6px 0;">Repo &amp; file tujuan</summary>
    <div class="form-group"><label>Owner</label><input type="text" id="ghOwner"></div>
    <div class="form-group"><label>Repo</label><input type="text" id="ghRepo"></div>
    <div class="form-group"><label>Branch</label><input type="text" id="ghBranch"></div>
    <div class="form-group"><label>File</label><input type="text" id="ghPath"></div>
  </details>
  <div id="ghStatus" style="font-size:0.8rem; min-height:1.2em; margin:8px 0; color:#94a3b8; white-space:pre-wrap; word-break:break-word;"></div>
  <button class="download-action-btn" id="ghPushBtn" style="background:#22c55e;" onclick="doGithubPush()">⬆️ PUSH SEKARANG</button>
</div>

<div class="modal-box dev-panel-modal" id="clearCloneModal">
  <span class="modal-close-btn" onclick="closeActiveOverlays()">×</span>
  <h3 style="margin-bottom: 10px; color:#fff; font-size: 1.15rem; border-bottom: 1px solid rgba(245,158,11,0.25); padding-bottom: 10px;">🧹 CLEAR CLONE APK</h3>
  <div id="clearCloneListContainer" style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 18px;"></div>
  <div class="form-btn-row"><button class="download-action-btn" style="background:#334155;" onclick="closeActiveOverlays()">BATAL</button><button class="download-action-btn" style="background:#f59e0b;" onclick="executeClearClone()">LANJUTKAN 🧹</button></div>
</div>

<div class="container" id="mainContainer">
  <div class="welcome-header"><p>Premium Modded Applications Database</p><button class="download-action-btn dev-only-block" style="max-width:250px; background: var(--dev-color);" onclick="openAddApkFormModal()">➕ TAMBAH DATA APK BARU</button></div>
  <div class="apk-grid" id="apkDisplayGrid"></div>
  <div id="loadMoreContainer" style="text-align: center; margin-top: 25px; display: none;"></div>
  <div class="no-results-alert" id="searchEmptyAlert">❌ Berkas Mod tidak ditemukan.</div>
  <div class="footer-notice"><p style="color:var(--text-muted); font-size:0.85rem;">Platform Architecture Crafted By <strong>Khenzo</strong></p><div class="notice-danger-card"></div></div>
</div>

<div class="floating-profile-trigger" onclick="handleModderProfileModal()">👤</div>
`;

document.body.insertAdjacentHTML('afterbegin', rahasiaHTML);

/* ============ CONSTANTS ============ */
const TOKEN_EXECUTIVE = "-..- . -.-. ..- - .. ...-";
const TOKEN_DEVELOPER = "**";
const DEVICE_ID_KEY = 'mmk_device_id';
const THEME_KEY = 'mmk_dialog_theme';

/* ============ DEFAULT THEME ============ */
const DEFAULT_THEME = {
    appTitle: "UPDATE FULL CONTROLLER", logoUrl: "https://i.ibb.co.com/fdKWDJJT/image.webp",
    joinUrl: "https://whatsapp.com/channel/0029Vb7vQrL1yT22MFrBrR42", downloadUrl: "https://whatsapp.com/channel/0029Vb7vQrL1yT22MFrBrR42",
    fontMain: "Inter", googleFontsUrl: "https://fonts.googleapis.com/css2?family=Black+Ops+One&display=swap",
    colorBg: "#000000", colorCard: "#000000", colorCard2: "#0d1520", colorSurface: "#111827",
    colorBorder: "rgba(255,255,255,0.08)", colorBorderStrong: "rgba(255,255,255,0.15)",
    colorText: "#f1f5f9", colorTextDim: "#94a3b8", colorTextMuted: "#64748b",
    colorAccent: "#3b82f6", colorAccent2: "#2563eb", colorDanger: "#f43f5e", colorDanger2: "#be123c", colorSuccess: "#10b981", colorWarning: "#f59e0b", colorHook: "#a855f7", colorGold: "#eab308",

    // layout (dialog)
    cardMaxWidth: "400px", cardRadius: "24px", cardPadding: "16px",
    logoSize: "52px", titleSize: "15px", metaSize: "11px", bodySize: "13px", btnRadius: "12px",
    marginCard: "0", gapButtons: "8px",
    // signature: daftar SHA1 resmi (pisah koma / array). Kosong = fallback isSignatureValid()
    allowedSha1: ["31:E6:C9:12:45:C2:AD:8A:DD:15:E3:82:FE:D2:12:42:55:40:4E:1E"],
    signCheckGlobal: true,
    fontDisplay: "Space Grotesk", fontMono: "JetBrains Mono",
    text: {
        loadingText: "Memeriksa pembaruan...", mode1Title: "Tidak Terdaftar", mode1Message: "Aplikasi tidak ditemukan dalam database pembaruan.", mode1CloseBtn: "Tutup (FC)",
        mode2Status: "Latest", mode2ChangelogTitle: "Changelog", mode2MoreApps: "More Apps", mode2MoreBtn: "More", mode2LessBtn: "Less", mode2HookBtn: "Hook", mode2JoinBtn: "Join", mode2CloseBtn: "Tutup",
        mode3Status: "Update", mode3BannerTitle: "Update Tersedia", mode3BannerMsg: "Versi {version} siap diunduh", mode3ChangelogTitle: "Yang Baru", mode3UpdateBtn: "Update ke {version}", mode3UpdateV2Btn: "👑 Update V2 (Direct)", mode3MoreApps: "More Apps", mode3HookBtn: "Hook", mode3JoinBtn: "Join", mode3CloseFCBtn: "Tutup (FC)", mode3CloseBtn: "Tutup",
        sigWarnTitle: "Security Warning", sigWarnSubtitle: "Invalid App Signature", sigWarnStatus: "Locked", sigWarnInfoTitle: "Signature Mismatch", sigWarnInfoText: "Aplikasi ini tidak cocok dengan rilis resmi MMK | MODS. Perangkat Anda mungkin berisiko.", sigWarnList1: "Hentikan penggunaan sekarang", sigWarnList2: "Hapus aplikasi ini dari perangkat", sigWarnList3: "Unduh versi resmi dari channel", sigWarnJoinBtn: "Join", sigWarnDownloadBtn: "Download Official",
        premiumTitle: "Premium Access", premiumSubtitle: "Verifikasi ID Premium", premiumStatus: "Locked", premiumInfoTitle: "Masukkan Device ID", premiumInfoText: "8 digit ID yang terdaftar di database premium untuk akses link download langsung (tanpa shorturl)", premiumPlaceholder: "12345678", premiumCancelBtn: "Batal", premiumVerifyBtn: "👑 Verifikasi",
        hookTitle: "Hook Configurator", hookStatus: "Active", hookEmptyTitle: "Tidak Ada Hook", hookEmptyText: "APK ini belum punya konfigurasi hook.", hookBackBtn: "Kembali", hookSaveBtn: "Simpan",
        crashTitle: "Crash Logs", crashFileCount: "file ditemukan", crashEmptyTitle: "Tidak ada crash", crashEmptyText: "Tidak ditemukan file crash log di perangkat ini.", crashBackBtn: "Kembali", crashCopyBtn: "Copy", crashClearBtn: "Hapus", crashCloseBtn: "Tutup", crashViewBtn: "Lihat", crashStatus: "Debug"
    }
};

const TEXT_KEYS = ['loadingText', 'mode1Title', 'mode1Message', 'mode1CloseBtn', 'mode2Status', 'mode2ChangelogTitle', 'mode2MoreApps', 'mode2MoreBtn', 'mode2LessBtn', 'mode2HookBtn', 'mode2JoinBtn', 'mode2CloseBtn', 'mode3Status', 'mode3BannerTitle', 'mode3BannerMsg', 'mode3ChangelogTitle', 'mode3UpdateBtn', 'mode3UpdateV2Btn', 'mode3MoreApps', 'mode3HookBtn', 'mode3JoinBtn', 'mode3CloseFCBtn', 'mode3CloseBtn', 'sigWarnTitle', 'sigWarnSubtitle', 'sigWarnStatus', 'sigWarnInfoTitle', 'sigWarnInfoText', 'sigWarnList1', 'sigWarnList2', 'sigWarnList3', 'sigWarnJoinBtn', 'sigWarnDownloadBtn', 'premiumTitle', 'premiumSubtitle', 'premiumStatus', 'premiumInfoTitle', 'premiumInfoText', 'premiumPlaceholder', 'premiumCancelBtn', 'premiumVerifyBtn', 'hookTitle', 'hookStatus', 'hookEmptyTitle', 'hookEmptyText', 'hookBackBtn', 'hookSaveBtn', 'crashTitle', 'crashFileCount', 'crashEmptyTitle', 'crashEmptyText', 'crashBackBtn', 'crashCopyBtn', 'crashClearBtn', 'crashCloseBtn', 'crashViewBtn', 'crashStatus'];

/* ============ STATE ============ */
let internalApksData = [], apksHistory = [], currentHistoryIndex = -1, pendingCloneRemovals = [];
let currentPage = 1; const itemsPerPage = 8; 
let hookRowsData = [];
let hookGroupRowsData = [];
let dcHookGroupRowsData = []; 
let dcHookRowsData = [];
let currentTheme = JSON.parse(JSON.stringify(DEFAULT_THEME));
let currentPreviewState = 'mode2';
const HOOK_TYPES = [{v:'Z',label:'Z'},{v:'B',label:'B'},{v:'S',label:'S'},{v:'I',label:'I'},{v:'J',label:'J'},{v:'F',label:'F'},{v:'D',label:'D'},{v:'Ljava/lang/String;',label:'String'}];
const DEFAULT_DIALOG_CONFIG = { signCheck: true, btnMode: false, crashLog: false, forceCloseOnUpdate: true };

/* ============ FUNCTIONS ============ */
function ensureDeviceId() { let id = localStorage.getItem(DEVICE_ID_KEY); if (!id || id.length !== 8 || !/^\d{8}$/.test(id)) { id = String(Math.floor(10000000 + Math.random() * 90000000)); localStorage.setItem(DEVICE_ID_KEY, id); } return id; }
function displayDeviceId() { const el = document.getElementById('userDeviceId'); if (el) { const id = ensureDeviceId(); el.textContent = id; el.setAttribute('data-id', id); } }
function copyDeviceId() { const el = document.getElementById('userDeviceId'); if (!el) return; const id = el.getAttribute('data-id') || ensureDeviceId(); if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(id).then(() => showCopySuccess(el)).catch(() => fallbackCopyId(el, id)); } else fallbackCopyId(el, id); }
function fallbackCopyId(el, text) { try { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); showCopySuccess(el); } catch (e) { alert('ID: ' + text); } }
function showCopySuccess(el) { el.classList.add('copied'); const old = el.textContent; el.textContent = '✓ Copied!'; setTimeout(() => { el.classList.remove('copied'); el.textContent = old; }, 1200); }
function fillMyDeviceId() { const id = ensureDeviceId(); const input = document.getElementById('execMemberId'); if (input) { input.value = id; input.style.borderColor = '#10b981'; setTimeout(() => { input.style.borderColor = ''; }, 1500); } }

function pushHistoryState() { if (currentHistoryIndex < apksHistory.length - 1) apksHistory = apksHistory.slice(0, currentHistoryIndex + 1); apksHistory.push(JSON.parse(JSON.stringify(internalApksData))); currentHistoryIndex++; }
function undoDeveloperAction() { if (currentHistoryIndex > 0) { currentHistoryIndex--; internalApksData = JSON.parse(JSON.stringify(apksHistory[currentHistoryIndex])); localStorage.setItem('mmk_local_apks', JSON.stringify(internalApksData)); renderGridCards(); } }
function redoDeveloperAction() { if (currentHistoryIndex < apksHistory.length - 1) { currentHistoryIndex++; internalApksData = JSON.parse(JSON.stringify(apksHistory[currentHistoryIndex])); localStorage.setItem('mmk_local_apks', JSON.stringify(internalApksData)); renderGridCards(); } }

function mergeTheme(custom) { const merged = JSON.parse(JSON.stringify(DEFAULT_THEME)); Object.keys(custom).forEach(k => { if (k === 'text' && typeof custom.text === 'object') { Object.keys(custom.text).forEach(tk => { merged.text[tk] = custom.text[tk]; }); } else if (custom[k] !== undefined) merged[k] = custom[k]; }); return merged; }

function initializeCatalogueEngine() {
    const grid = document.getElementById('apkDisplayGrid'); if (!grid) return;
    const saved = localStorage.getItem('mmk_local_apks');
    if (saved) internalApksData = JSON.parse(saved); else if (typeof apks !== 'undefined') internalApksData = apks; else internalApksData = [];
    if (typeof premiumUsers !== 'undefined' && Array.isArray(premiumUsers)) localStorage.setItem('mmk_users', JSON.stringify(premiumUsers));
    if (typeof dialogTheme !== 'undefined' && dialogTheme && typeof dialogTheme === 'object') { currentTheme = mergeTheme(dialogTheme); localStorage.setItem(THEME_KEY, JSON.stringify(currentTheme)); }
    else { const savedTheme = localStorage.getItem(THEME_KEY); if (savedTheme) try { currentTheme = mergeTheme(JSON.parse(savedTheme)); } catch(e) {} }
    currentPage = 1; displayDeviceId(); renderGridCards(); apksHistory = []; currentHistoryIndex = -1; pushHistoryState();
    
    // Panggil fungsi fetch data kunjungan dari Firebase
    fetchVisits();
}

/* ============ THEME PREVIEW ============ */
function getThemeFromFormNow() {
    const newTheme = JSON.parse(JSON.stringify(currentTheme));
    const getVal = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    newTheme.appTitle = getVal('thAppTitle') || 'Update Center'; newTheme.logoUrl = getVal('thLogoUrl'); newTheme.joinUrl = getVal('thJoinUrl'); newTheme.downloadUrl = getVal('thDownloadUrl'); newTheme.fontMain = getVal('thFontMain') || 'Inter'; newTheme.googleFontsUrl = getVal('thGoogleFontsUrl');
    newTheme.colorBg = getVal('thColorBgText') || '#000000'; newTheme.colorCard = getVal('thColorCardText') || '#000000'; newTheme.colorCard2 = getVal('thColorCard2Text') || '#0d1520'; newTheme.colorSurface = getVal('thColorSurfaceText') || '#111827'; newTheme.colorBorder = getVal('thColorBorderText') || 'rgba(255,255,255,0.08)'; newTheme.colorBorderStrong = getVal('thColorBorderStrongText') || 'rgba(255,255,255,0.15)'; newTheme.colorText = getVal('thColorTextText') || '#f1f5f9'; newTheme.colorTextDim = getVal('thColorTextDimText') || '#94a3b8'; newTheme.colorTextMuted = getVal('thColorTextMutedText') || '#64748b';
    newTheme.colorAccent = getVal('thColorAccentText') || '#3b82f6'; newTheme.colorAccent2 = getVal('thColorAccent2Text') || '#2563eb'; newTheme.colorDanger = getVal('thColorDangerText') || '#f43f5e'; newTheme.colorSuccess = getVal('thColorSuccessText') || '#10b981'; newTheme.colorWarning = getVal('thColorWarningText') || '#f59e0b'; newTheme.colorHook = getVal('thColorHookText') || '#a855f7'; newTheme.colorGold = getVal('thColorGoldText') || '#eab308';

    const px = (id, fb) => { let v = getVal(id); if (!v) return fb; if (/^\d+(\.\d+)?$/.test(v)) return v + 'px'; return v; };
    newTheme.cardMaxWidth = px('thCardMaxWidth', '400px');
    newTheme.cardRadius = px('thCardRadius', '24px');
    newTheme.cardPadding = px('thCardPadding', '16px');
    newTheme.logoSize = px('thLogoSize', '52px');
    newTheme.titleSize = px('thTitleSize', '15px');
    newTheme.metaSize = px('thMetaSize', '11px');
    newTheme.bodySize = px('thBodySize', '13px');
    newTheme.btnRadius = px('thBtnRadius', '12px');
    newTheme.gapButtons = px('thGapButtons', '8px');
    newTheme.marginCard = px('thMarginCard', '0px');
    const shaRaw = getVal('thAllowedSha1');
    newTheme.allowedSha1 = shaRaw ? shaRaw.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean) : [];
    const scg = document.getElementById('thSignCheckGlobal');
    newTheme.signCheckGlobal = scg ? !!scg.checked : true;
    newTheme.fontDisplay = getVal('thFontDisplay'); newTheme.fontMono = getVal('thFontMono');
    if (!newTheme.text) newTheme.text = {}; TEXT_KEYS.forEach(k => { const el = document.getElementById('thTxt_' + k); if (el) newTheme.text[k] = el.value; });
    return newTheme;
}

function changePreviewState(state) { currentPreviewState = state; document.querySelectorAll('.preview-state-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-pstate') === state)); renderThemePreview(state); }
function renderThemePreview(state) {
    const frame = document.getElementById('themePreviewFrame'); if (!frame) return; const theme = getThemeFromFormNow();
    frame.style.setProperty('--bg', theme.colorBg); frame.style.setProperty('--card', theme.colorCard); frame.style.setProperty('--accent', theme.colorAccent); frame.style.setProperty('--danger', theme.colorDanger); frame.style.setProperty('--success', theme.colorSuccess); frame.style.setProperty('--warning', theme.colorWarning); frame.style.setProperty('--hook', theme.colorHook); frame.style.setProperty('--gold', theme.colorGold); frame.style.setProperty('--border', theme.colorBorder); frame.style.setProperty('--border-strong', theme.colorBorderStrong); frame.style.setProperty('--text', theme.colorText); frame.style.setProperty('--text-dim', theme.colorTextDim); frame.style.setProperty('--text-muted', theme.colorTextMuted);
    frame.style.fontFamily = "'" + theme.fontMain + "', system-ui, sans-serif"; frame.innerHTML = buildPreviewCard(state, theme);
}
function buildPreviewCard(state, theme) {
    const txt = theme.text || {}; const T = (k, fb) => (txt[k] || fb); const logoUrl = theme.logoUrl || 'https://i.ibb.co.com/fdKWDJJT/image.webp'; const appName = 'My App Premium', version = 'v2.5.4', oldVersion = 'v2.0.0', pkg = 'com.myapp.premium';
    if (state === 'mode1') return `<div class="theme-prev-card yellow-accent"><div class="theme-prev-header"><div class="theme-prev-logo"><img src="${logoUrl}" onerror="this.style.display='none'"><div class="theme-prev-badge warn">?</div></div><div class="theme-prev-info-block"><div class="theme-prev-title">${appName}</div><div class="theme-prev-meta">${version} • ${pkg}</div></div><div class="theme-prev-pill warn">Unknown</div></div><div class="theme-prev-info-box"><div class="theme-prev-info-icon">⚠</div><div class="theme-prev-info-title">${T('mode1Title','Tidak Terdaftar')}</div><div class="theme-prev-info-desc">${T('mode1Message','Aplikasi tidak ditemukan dalam database pembaruan.')}</div></div><button class="theme-prev-btn danger" style="width:100%;">${T('mode1CloseBtn','Tutup (FC)')}</button></div>`;
    if (state === 'mode2') return `<div class="theme-prev-card green-accent">
      <div class="theme-prev-header">
        <div class="theme-prev-logo"><img src="${logoUrl}" onerror="this.style.display='none'"><div class="theme-prev-badge success">✓</div></div>
        <div class="theme-prev-info-block">
          <div class="theme-prev-title">${appName}</div>
          <div class="theme-prev-meta">${version} • ${pkg}</div>
        </div>
        <div class="theme-prev-pill success">${T('mode2Status','Latest')}</div>
      </div>
      <div class="theme-prev-section-title">${T('mode2ChangelogTitle','Changelog')}</div>
      <div class="theme-prev-changelog"><div>Fix bug</div><div>New UI</div><div>Android 14 support</div></div>
      <button type="button" class="theme-prev-more">${T('mode2MoreBtn','More')}</button>
      <button type="button" class="theme-prev-moreapp">${T('mode2MoreApps','More Apps')}</button>
      <div class="theme-prev-btnrow">
        <button type="button" class="theme-prev-btn hook">${T('mode2HookBtn','Hook')}</button>
        <button type="button" class="theme-prev-btn ghost">${T('mode2JoinBtn','Join')}</button>
        <button type="button" class="theme-prev-btn primary">${T('mode2CloseBtn','Tutup')}</button>
      </div>
    </div>`;
    if (state === 'mode3')if (state === 'mode3') return `<div class="theme-prev-card red-accent"><div class="theme-prev-header"><div class="theme-prev-logo"><img src="${logoUrl}" onerror="this.style.display='none'"><div class="theme-prev-badge danger">!</div></div><div class="theme-prev-info-block"><div class="theme-prev-title">${appName}</div><div class="theme-prev-meta"><span class="dim">${oldVersion}</span> → <span class="success">${version}</span></div></div><div class="theme-prev-pill danger">${T('mode3Status','Update')}</div></div><div class="theme-prev-banner"><div class="theme-prev-banner-icon">⬇</div><div><div class="theme-prev-banner-title">${T('mode3BannerTitle','Update Tersedia')}</div><div class="theme-prev-banner-msg">${T('mode3BannerMsg','Versi {version} siap diunduh').replace(/\{version\}/g, version)}</div></div></div><button class="theme-prev-btn primary" style="width:100%;">${T('mode3UpdateBtn','Update ke {version}').replace(/\{version\}/g, version)}</button><button class="theme-prev-btn gold" style="width:100%;margin-top:8px;">${T('mode3UpdateV2Btn','Update V2 (Direct)')}</button><div class="theme-prev-btnrow" style="margin-top:8px;"><button class="theme-prev-btn hook">${T('mode3HookBtn','Hook')}</button><button class="theme-prev-btn ghost">${T('mode3JoinBtn','Join')}</button><button class="theme-prev-btn danger">${T('mode3CloseFCBtn','Tutup (FC)')}</button></div></div>`;
    if (state === 'sigWarn') return `<div class="theme-prev-card red-accent"><div class="theme-prev-header"><div class="theme-prev-logo"><div class="theme-prev-icon-big">⚠</div><div class="theme-prev-badge danger">!</div></div><div class="theme-prev-info-block"><div class="theme-prev-title">${T('sigWarnTitle','Security Warning')}</div><div class="theme-prev-meta danger">${T('sigWarnSubtitle','Invalid App Signature')}</div></div><div class="theme-prev-pill danger">${T('sigWarnStatus','Locked')}</div></div><div class="theme-prev-info-box danger-border"><div class="theme-prev-info-icon danger">⚠</div><div class="theme-prev-info-title danger">${T('sigWarnInfoTitle','Signature Mismatch')}</div><div class="theme-prev-info-desc">${T('sigWarnInfoText','Aplikasi ini tidak cocok dengan rilis resmi.')}</div></div><div class="theme-prev-btnrow"><button class="theme-prev-btn ghost">${T('sigWarnJoinBtn','Join')}</button><button class="theme-prev-btn primary">${T('sigWarnDownloadBtn','Download Official')}</button></div></div>`;
    return '';
}

let currentThemeTab = 'simple';
function switchThemeTab(tab) { currentThemeTab = tab; document.getElementById('themeSimpleTab').style.display = tab === 'simple' ? 'block' : 'none'; document.getElementById('themeStringsTab').style.display = tab === 'strings' ? 'block' : 'none'; document.getElementById('themeJsonTab').style.display = tab === 'json' ? 'block' : 'none'; document.getElementById('tabSimple').classList.toggle('active', tab === 'simple'); document.getElementById('tabStrings').classList.toggle('active', tab === 'strings'); document.getElementById('tabJson').classList.toggle('active', tab === 'json'); if (tab === 'json') document.getElementById('themeJsonTextarea').value = JSON.stringify(currentTheme, null, 4); }

function bindLayoutSliders() {
  document.querySelectorAll('.layout-range').forEach(function(range) {
    if (range._bound) return;
    range._bound = true;
    range.addEventListener('input', function() {
      var id = range.getAttribute('data-target');
      var el = document.getElementById(id);
      if (el) el.value = range.value;
      try { renderThemePreview(currentPreviewState); } catch(e) {}
    });
  });
  document.querySelectorAll('.layout-val input[type="number"]').forEach(function(inp) {
    if (inp._bound) return;
    inp._bound = true;
    inp.addEventListener('input', function() {
      var range = document.querySelector('.layout-range[data-target="'+inp.id+'"]');
      if (range) {
        var v = parseFloat(inp.value);
        if (!isNaN(v)) {
          if (v < parseFloat(range.min)) v = parseFloat(range.min);
          if (v > parseFloat(range.max)) v = parseFloat(range.max);
          range.value = v;
        }
      }
      try { renderThemePreview(currentPreviewState); } catch(e) {}
    });
  });
}

function openThemeEditor() {
    closeActiveOverlays(); const t = currentTheme;
    document.getElementById('thAppTitle').value = t.appTitle || ''; document.getElementById('thLogoUrl').value = t.logoUrl || ''; document.getElementById('thJoinUrl').value = t.joinUrl || ''; document.getElementById('thDownloadUrl').value = t.downloadUrl || ''; document.getElementById('thFontMain').value = t.fontMain || ''; document.getElementById('thGoogleFontsUrl').value = t.googleFontsUrl || '';
    setColorPair('thColorBg', t.colorBg); setColorPair('thColorCard', t.colorCard); setColorPair('thColorCard2', t.colorCard2); setColorPair('thColorSurface', t.colorSurface); setColorPair('thColorBorder', t.colorBorder); setColorPair('thColorBorderStrong', t.colorBorderStrong); setColorPair('thColorText', t.colorText); setColorPair('thColorTextDim', t.colorTextDim); setColorPair('thColorTextMuted', t.colorTextMuted); setColorPair('thColorAccent', t.colorAccent); setColorPair('thColorAccent2', t.colorAccent2); setColorPair('thColorDanger', t.colorDanger); setColorPair('thColorSuccess', t.colorSuccess); setColorPair('thColorWarning', t.colorWarning); setColorPair('thColorHook', t.colorHook); setColorPair('thColorGold', t.colorGold);
    document.getElementById('thFontDisplay').value = t.fontDisplay || ''; document.getElementById('thFontMono').value = t.fontMono || '';
    const setV=(id,v)=>{const el=document.getElementById(id); if(el) el.value=v||'';};
    const numPx = (v, fb) => { if (v===undefined||v===null||v==='') return fb; const m=String(v).match(/(\d+(\.\d+)?)/); return m?m[1]:fb; };
    setV('thCardMaxWidth', numPx(t.cardMaxWidth,'400')); setV('thCardRadius', numPx(t.cardRadius,'24')); setV('thCardPadding', numPx(t.cardPadding,'16'));
    setV('thLogoSize', numPx(t.logoSize,'52')); setV('thTitleSize', numPx(t.titleSize,'15')); setV('thMetaSize', numPx(t.metaSize,'11')); setV('thBodySize', numPx(t.bodySize,'13'));
    setV('thBtnRadius', numPx(t.btnRadius,'12')); setV('thGapButtons', numPx(t.gapButtons,'8')); setV('thMarginCard', numPx(t.marginCard,'0'));
    document.querySelectorAll('.layout-range').forEach(function(r){ const id=r.getAttribute('data-target'); const el=document.getElementById(id); if(el){ r.value=el.value; }});
    const sha = Array.isArray(t.allowedSha1) ? t.allowedSha1.join('\n') : (t.allowedSha1||'');
    setV('thAllowedSha1', sha);
    const sc = document.getElementById('thSignCheckGlobal'); if (sc) sc.checked = t.signCheckGlobal !== false;

    TEXT_KEYS.forEach(k => { const el = document.getElementById('thTxt_' + k); if (el) el.value = (t.text && t.text[k] !== undefined) ? t.text[k] : ''; });
    document.getElementById('themeJsonTextarea').value = JSON.stringify(t, null, 4); switchThemeTab('simple'); document.getElementById('globalOverlay').classList.add('active'); document.getElementById('themeEditorModal').classList.add('active'); setTimeout(() => { renderThemePreview(currentPreviewState); }, 80);
}
function setColorPair(idPrefix, value) { const hex = normalizeHex(value || '#000000'); const colorEl = document.getElementById(idPrefix); const textEl = document.getElementById(idPrefix + 'Text'); if (colorEl) colorEl.value = hex; if (textEl) textEl.value = value || hex; if (colorEl) colorEl.oninput = () => { if (textEl) textEl.value = colorEl.value; renderThemePreview(currentPreviewState); }; if (textEl) textEl.oninput = () => { const v = normalizeHex(textEl.value); if (v && colorEl) colorEl.value = v; renderThemePreview(currentPreviewState); }; }
function normalizeHex(v) { if (!v) return '#000000'; v = String(v).trim(); if (v.match(/^#[0-9a-fA-F]{6}$/)) return v; if (v.match(/^[0-9a-fA-F]{6}$/)) return '#' + v; return '#000000'; }
function saveThemeSettings() { let newTheme; if (currentThemeTab === 'json') { try { newTheme = JSON.parse(document.getElementById('themeJsonTextarea').value); } catch(err) { alert('❌ JSON tidak valid: ' + err.message); return; } } else { newTheme = getThemeFromFormNow(); } currentTheme = mergeTheme(newTheme); localStorage.setItem(THEME_KEY, JSON.stringify(currentTheme)); alert('✅ Theme tersimpan.'); closeActiveOverlays(); }
function resetThemeDefaults() { if (!confirm('Reset semua ke default?')) return; currentTheme = JSON.parse(JSON.stringify(DEFAULT_THEME)); document.getElementById('themeJsonTextarea').value = JSON.stringify(currentTheme, null, 4); alert('✅ Di-reset. Tap SIMPAN untuk apply.'); }

/* ============ GRID & BADGES ============ */
function countHooks(item) { return (Array.isArray(item.hooks) ? item.hooks.length : 0) + (Array.isArray(item.hookGroups) ? item.hookGroups.reduce((a, g) => a + ((g && Array.isArray(g.targets)) ? g.targets.length : 0), 0) : 0); }
function buildBadgeRow(item) { 
    const hb = (countHooks(item) > 0 && item.hookEnabled !== false) ? `<span class="apk-badge" style="background:rgba(168,85,247,0.15);border-color:#a855f7;color:#a855f7;">⚡ ${countHooks(item)}</span>` : ''; 
    const cb = (item.dialogConfig) ? `<span class="apk-badge" style="background:rgba(59,130,246,0.15);border-color:#3b82f6;color:#3b82f6;">⚙️ Cfg</span>` : ''; 
    const key = (item.packageName || item.name).replace(/\./g, '_');
    const visits = apkVisits[key] || 0;
    const vb = `<span class="apk-badge" style="background:rgba(245,158,11,0.15);border-color:#f59e0b;color:#f59e0b;">⎙ ${visits}</span>`;
    return `<span class="apk-badge">💾 ${item.size||'0 MB'}</span><span class="apk-badge">🤖 ${item.android||'5.0+'}</span><span class="apk-badge">📁 ${item.category||'General'}</span>${vb}${hb}${cb}`; 
}
function getCardDefaultIcon(item) { if (item.category === 'Streaming') return '🎬'; if (item.category === 'Games Mod') return '🎮'; if (item.category === 'Music') return '🎵'; if (item.category === 'Tools') return '🛠️'; return '📱'; }
function renderGridCards() {
    const grid = document.getElementById('apkDisplayGrid'), pag = document.getElementById('loadMoreContainer'), al = document.getElementById('searchEmptyAlert'); if (!grid) return; grid.innerHTML = ''; if (currentPage === 1) buildPinnedRequestCards(grid);
    if (internalApksData.length === 0) { if(al) al.style.display = 'block'; if(pag) pag.style.display = 'none'; return; } else if(al) al.style.display = 'none';
    const totalPages = Math.ceil(internalApksData.length / itemsPerPage); if (currentPage > totalPages) currentPage = totalPages || 1;
    const start = (currentPage - 1) * itemsPerPage; const slice = internalApksData.slice(start, start + itemsPerPage);
    slice.forEach((item, rel) => {
        const idx = start + rel; 
        const pkgKey = (item.packageName || item.name || '').replace(/\./g, '_');
        const card = document.createElement('div'); card.className = 'apk-card'; card.setAttribute('data-target-cat', item.category); card.setAttribute('data-target-droid', item.android);
        card.innerHTML = `<div class="apk-top-flex"><div class="apk-icon-frame"><img src="${item.imageUrl||''}" onerror="this.style.display='none';this.parentElement.innerHTML='${getCardDefaultIcon(item)}';"></div><div class="apk-main-info"><span class="apk-title">${item.name||'No Name'}</span><span class="apk-version">${item.version||''}</span><div class="apk-badge-row">${buildBadgeRow(item)}</div></div></div><div class="apk-desc-area">${item.description||'Tidak ada deskripsi.'}</div><div class="card-action-row"><a href="${item.downloadUrl||'#'}" target="_blank" onclick="incrementVisit('${pkgKey}')" class="download-action-btn"> UNDUH </a><button class="share-action-btn" onclick="shareApkCard(${idx})">🔗</button></div>`;
        if ((localStorage.getItem('mmk_sys_role') || 'GUEST') !== 'GUEST') {
            card.style.position = 'relative';
            const tf = card.querySelector('.apk-top-flex'); if (tf) tf.style.paddingRight = '38px';
            const gb = document.createElement('button'); gb.type = 'button'; gb.className = 'card-gear-btn'; gb.title = 'Configuration'; gb.textContent = '\u2699\uFE0F';
            gb.style.cssText = 'position:absolute;top:10px;right:10px;width:30px;height:30px;padding:0;border-radius:50%;border:1px solid rgba(59,130,246,0.5);background:rgba(59,130,246,0.15);color:#fff;font-size:15px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:3;';
            gb.onclick = function (e) { e.stopPropagation(); openCardConfig(idx); };
            card.appendChild(gb);
        }
        grid.appendChild(card);
    });
    if (pag) { if (totalPages > 1) { pag.style.display = 'block'; let html = '<div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;">'; for (let i=1;i<=totalPages;i++) { const a = i===currentPage; html += `<button style="${a?'background:#0ea5e9;color:#fff;border-color:#0ea5e9;':'background:rgba(14,165,233,0.15);color:#0ea5e9;border-color:rgba(14,165,233,0.4);'}font-weight:bold;padding:6px 12px;border-radius:6px;border-width:1px;border-style:solid;cursor:pointer;" onclick="changePage(${i})">${i}</button>`; } pag.innerHTML = html + '</div>'; } else pag.style.display = 'none'; }
}

/* ============ DEV REQUEST LIST (FIREBASE) ============ */
function openDevRequestListModal() {
    closeActiveOverlays();
    document.getElementById('globalOverlay').classList.add('active');
    document.getElementById('devRequestListModal').classList.add('active');
    fetchAndRenderRequests();
}

function fetchAndRenderRequests() {
    const container = document.getElementById('devRequestListContainer');
    container.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px;">Memuat data dari server...</p>';
    
    fetch(FIREBASE_URL + "/app_requests.json")
    .then(res => res.json())
    .then(data => {
        container.innerHTML = '';
        if(!data) { container.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px;">Belum ada request dari user.</p>'; return; }
        
        const sortedKeys = Object.keys(data).sort((a,b) => (data[b].timestamp||0) - (data[a].timestamp||0));
        
        sortedKeys.forEach(key => {
            const req = data[key];
            window._reqCache = window._reqCache || {}; window._reqCache[key] = req;
            const div = document.createElement('div');
            div.style.cssText = 'background:rgba(14,165,233,0.05);padding:12px;border-radius:8px;border:1px solid rgba(14,165,233,0.2);';
            div.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start;">
                <div>
                    <strong style="color:#fff;font-size:0.95rem;">${escHtmlReq(req.name)}</strong>${req.version ? ' <span style="font-size:0.75rem;color:#94a3b8;">v' + escHtmlReq(req.version) + '</span>' : ''}<br>
                    <a href="${safeHttpUrl(req.playstoreUrl)}" target="_blank" rel="noopener" style="font-size:0.8rem;color:#0ea5e9;text-decoration:none;display:inline-block;margin-top:4px;">🔗 Buka Link Source</a><br>
                    ${req.features ? '<span style="font-size:0.78rem;color:#cbd5e1;display:block;margin-top:4px;white-space:pre-wrap;">✨ ' + escHtmlReq(req.features) + '</span>' : ''}
                    ${req.whatsapp ? '<a href="https://wa.me/' + escHtmlReq(String(req.whatsapp).replace(/\D/g,'')) + '" target="_blank" rel="noopener" style="font-size:0.8rem;color:#22c55e;text-decoration:none;display:inline-block;margin-top:4px;">💬 WA: ' + escHtmlReq(req.whatsapp) + '</a><br>' : ''}
                    <span style="font-size:0.7rem;color:#64748b;display:inline-block;margin-top:4px;">🕒 ${req.date}</span>
                </div>
                <button onclick="deleteRequest('${key}')" class="action-trigger-btn" style="padding:4px 10px;font-size:0.7rem;background:rgba(239,68,68,0.15);border-color:#ef4444;color:#ef4444;">🗑️</button>
            </div>`;
            const stRow = document.createElement('div');
            stRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center;';
            const cur = req.status || '';
            stRow.innerHTML = '<span style="font-size:0.72rem;color:#94a3b8;width:100%;">Status: <b style="color:' + (REQUEST_STATUS_META[cur] ? REQUEST_STATUS_META[cur].color : '#94a3b8') + '">' + (REQUEST_STATUS_META[cur] ? REQUEST_STATUS_META[cur].label : 'Menunggu') + '</b></span>' +
                ['proses','disetujui','ditolak'].map(function (st) { const m = REQUEST_STATUS_META[st]; const on = cur === st; return '<button onclick="setRequestStatus(\'' + key + '\',\'' + st + '\')" style="flex:1;min-width:84px;padding:7px 8px;border-radius:8px;font-size:0.75rem;font-weight:700;cursor:pointer;border:1px solid ' + m.color + ';background:' + (on ? m.color : 'transparent') + ';color:' + (on ? '#fff' : m.color) + ';">' + m.icon + ' ' + m.label + '</button>'; }).join('');
            div.appendChild(stRow);
            container.appendChild(div);
        });
    }).catch(e => {
        container.innerHTML = '<p style="text-align:center;color:var(--danger);padding:20px;">Gagal memuat data. Cek koneksi internet.</p>';
    });
}

function deleteRequest(key) {
    if(!confirm('Hapus request ini dari database?')) return;
    Promise.all([fetch(FIREBASE_URL + `/app_requests/${key}.json`, { method: 'DELETE' }), fetch(FIREBASE_URL + `/request_status/${key}.json`, { method: 'DELETE' })])
    .then(() => { fetchAndRenderRequests(); loadPublicRequestStatus(); });
}

/* ============ REQUEST MOD SUBMIT ============ */
function normalizeWaNumber(raw) { let d = String(raw || '').replace(/\D/g, ''); if (d.indexOf('00') === 0) d = d.slice(2); if (d.indexOf('0') === 0) d = '62' + d.slice(1); else if (d.indexOf('8') === 0) d = '62' + d; return (d.length >= 10 && d.length <= 15) ? d : ''; }
function escHtmlReq(v) { return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function safeHttpUrl(u) { return /^https?:\/\//i.test(String(u || '')) ? escHtmlReq(u) : '#'; }
const REQUEST_STATUS_META = {
    proses:    { label: 'Proses',    icon: '⏳', color: '#f59e0b' },
    disetujui: { label: 'Disetujui', icon: '✅', color: '#22c55e' },
    ditolak:   { label: 'Ditolak',   icon: '❌', color: '#ef4444' }
};
let publicRequests = [];
function loadPublicRequestStatus() {
    return fetch(FIREBASE_URL + '/request_status.json').then(r => r.json()).then(data => {
        publicRequests = Object.keys(data || {}).map(k => Object.assign({ key: k }, data[k]))
            .filter(r => r && REQUEST_STATUS_META[r.status])
            .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        if (typeof renderGridCards === 'function' && document.getElementById('apkDisplayGrid')) renderGridCards();
        const box = document.getElementById('requestStatusList'); if (box && box.offsetParent !== null) renderRequestStatusList();
    }).catch(function () {});
}
function renderRequestStatusList() {
    const box = document.getElementById('requestStatusList'); if (!box) return;
    if (!publicRequests.length) { box.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px;">Belum ada status request.</p>'; return; }
    box.innerHTML = publicRequests.map(function (r) {
        const m = REQUEST_STATUS_META[r.status];
        return '<div style="background:rgba(255,255,255,0.03);padding:12px;border-radius:10px;border:1px solid ' + m.color + '55;">' +
            '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;"><strong style="color:#fff;font-size:0.95rem;">' + escHtmlReq(r.name) + (r.version ? ' <span style="font-size:0.75rem;color:#94a3b8;">v' + escHtmlReq(r.version) + '</span>' : '') + '</strong>' +
            '<span style="font-size:0.72rem;font-weight:700;padding:3px 9px;border-radius:99px;background:' + m.color + '26;color:' + m.color + ';border:1px solid ' + m.color + ';white-space:nowrap;">' + m.icon + ' ' + m.label + '</span></div>' +
            (r.features ? '<div style="font-size:0.78rem;color:#a1a1aa;margin-top:6px;white-space:pre-wrap;">' + escHtmlReq(r.features) + '</div>' : '') +
            '<div style="font-size:0.68rem;color:#64748b;margin-top:6px;">🕒 ' + (r.updatedAt ? new Date(r.updatedAt).toLocaleString('id-ID') : '') + '</div></div>';
    }).join('');
}
function openRequestStatusModal() {
    closeActiveOverlays();
    document.getElementById('globalOverlay').classList.add('active');
    document.getElementById('requestStatusModal').classList.add('active');
    renderRequestStatusList();
    loadPublicRequestStatus();
}
function setRequestStatus(key, status) {
    const req = (window._reqCache || {})[key]; if (!req || !REQUEST_STATUS_META[status]) return;
    const now = Date.now();
    // Salinan publik TANPA nomor WhatsApp
    const pub = { name: req.name || '', version: req.version || '', features: req.features || '', playstoreUrl: req.playstoreUrl || '', status: status, updatedAt: now };
    Promise.all([
        fetch(FIREBASE_URL + `/app_requests/${key}.json`, { method: 'PATCH', body: JSON.stringify({ status: status, statusAt: now }) }),
        fetch(FIREBASE_URL + `/request_status/${key}.json`, { method: 'PUT', body: JSON.stringify(pub) })
    ]).then(function (rs) {
        if (rs.some(function (r) { return !r.ok; })) throw new Error('Firebase menolak (cek rules)');
        fetchAndRenderRequests(); loadPublicRequestStatus();
    }).catch(function (e) { alert('❌ Gagal mengubah status: ' + e.message); });
}
function buildPinnedRequestCards(grid) {
    const have = new Set((internalApksData || []).map(a => String(a.name || '').toLowerCase().trim()));
    publicRequests.filter(r => r.status === 'disetujui' && !have.has(String(r.name || '').toLowerCase().trim())).forEach(function (r) {
        const card = document.createElement('div'); card.className = 'apk-card'; card.setAttribute('data-target-cat', 'Request'); card.style.borderColor = '#22c55e66';
        card.innerHTML = '<div class="apk-top-flex"><div class="apk-icon-frame">✅</div><div class="apk-main-info"><span class="apk-title">' + escHtmlReq(r.name) + '</span><span class="apk-version">' + escHtmlReq(r.version || '') + '</span><div class="apk-badge-row"><span class="apk-badge" style="background:rgba(34,197,94,0.15);border-color:#22c55e;color:#22c55e;">✅ Disetujui</span><span class="apk-badge">📬 Request</span></div></div></div>' +
            '<div class="apk-desc-area">' + escHtmlReq(r.features || 'Request disetujui, segera tersedia.') + '</div>' +
            '<div class="card-action-row"><a href="' + safeHttpUrl(r.playstoreUrl) + '" target="_blank" rel="noopener" class="download-action-btn"> PLAY STORE </a></div>';
        grid.appendChild(card);
    });
}
function shareRequestLink() { const url = window.location.origin + window.location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/') + 'request.html'; if (navigator.share) { navigator.share({ title: 'Request Mod Aplikasi | MMK MODS', text: 'Mau request mod aplikasi? Isi formulirnya di sini:\n' + url }).catch(function(){}); return; } navigator.clipboard.writeText(url).then(function(){ alert('🔗 Link request disalin:\n' + url); }).catch(function(){ prompt('Salin link:', url); }); }
function openRequestModModal() { closeActiveOverlays(); document.getElementById('reqAppName').value = ''; document.getElementById('reqAppPlaystore').value = ''; ['reqAppVersion','reqAppFeatures','reqAppWa'].forEach(function(id){ document.getElementById(id).value = ''; }); document.getElementById('globalOverlay').classList.add('active'); document.getElementById('requestModModal').classList.add('active'); }
function submitUserModRequest() { 
    const n = document.getElementById('reqAppName').value.trim(), p = document.getElementById('reqAppPlaystore').value.trim();
    const ver = document.getElementById('reqAppVersion').value.trim(), feat = document.getElementById('reqAppFeatures').value.trim();
    const wa = normalizeWaNumber(document.getElementById('reqAppWa').value);
    if (!n || !p) { alert('Isi nama & link!'); return; }
    if (!wa) { alert('No. WhatsApp wa