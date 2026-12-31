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
<div class="form-group"><label>Key Premium (kosongkan = pakai ID premium biasa)</label><input type="text" id="formApkPremiumKey" placeholder="contoh: RAHASIA-2026" autocomplete="off"></div>
    </div></details>
    <details class="acc"><summary>📄 Changelog</summary><div class="acc-body">
<div class="form-group"><label>Changelog (satu baris per item)</label><textarea id="formApkChangelog" rows="5"></textarea></div>
    </div></details>
    <details class="acc"><summary>🔧 Control Toggle Dialog</summary><div class="acc-body">
<div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Sign Check</div><div class="modal-toggle-desc">Verifikasi signature SHA1</div></div><div class="toggle-pair" data-fkey="signCheck"><button type="button" class="toggle-btn" onclick="setFormToggle('signCheck', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setFormToggle('signCheck', true, this)">✓</button></div></div>
<div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">BTN Mode</div><div class="modal-toggle-desc">Tester bar debug</div></div><div class="toggle-pair" data-fkey="btnMode"><button type="button" class="toggle-btn" onclick="setFormToggle('btnMode', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setFormToggle('btnMode', true, this)">✓</button></div></div>
<div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Crash Log</div><div class="modal-toggle-desc">Tombol crash viewer</div></div><div class="toggle-pair" data-fkey="crashLog"><button type="button" class="toggle-btn" onclick="setFormToggle('crashLog', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setFormToggle('crashLog', true, this)">✓</button></div></div>
<div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Force Close on Update</div><div class="modal-toggle-desc">Tutup(FC) vs Tutup biasa</div></div><div class="toggle-pair" data-fkey="forceCloseOnUpdate"><button type="button" class="toggle-btn" onclick="setFormToggle('forceCloseOnUpdate', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setFormToggle('forceCloseOnUpdate', true, this)">✓</button></div></div><div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Hide Dialog</div><div class="modal-toggle-desc">Izinkan dialog disembunyikan user saat sudah versi terbaru</div></div><div class="toggle-pair" data-fkey="hideDialog"><button type="button" class="toggle-btn" onclick="setFormToggle('hideDialog', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setFormToggle('hideDialog', true, this)">✓</button></div></div>
    </div></details>
    <details class="acc"><summary>⚡ Hook System</summary><div class="acc-body">
    <div class="form-group" style="">
      <label style="color: #a855f7; display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer; user-select: none;">
        <span style="display: flex; align-items: center; gap: 8px;"><input type="checkbox" id="formApkHookEnabled" onchange="onHookToggleChange()" style="width: 18px; height: 18px; cursor: pointer; accent-color: #a855f7;"><span>⚡ AKTIFKAN HOOK SYSTEM</span></span>
        <span id="hookStatusBadge" style="font-size: 0.7rem; padding: 2px 8px; border-radius: 6px; background: rgba(100,116,139,0.2); color: #64748b; border: 1px solid rgba(100,116,139,0.4);">NONAKTIF</span>
      </label>
    </div>
    <button type="button" class="action-trigger-btn" style="width:100%;margin-bottom:10px;padding:8px;font-size:0.78rem;background:rgba(59,130,246,0.15);border-color:#3b82f6;" onclick="openHookIO('')">⇅ IMPOR / EKSPOR HOOK</button>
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
  <div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Force Close on Update</div><div class="modal-toggle-desc">Tutup(FC) vs Tutup biasa</div></div><div class="toggle-pair" data-key="forceCloseOnUpdate"><button type="button" class="toggle-btn" onclick="setToggle('forceCloseOnUpdate', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setToggle('forceCloseOnUpdate', true, this)">✓</button></div></div><div class="modal-toggle-row"><div class="modal-toggle-label"><div class="modal-toggle-title">Hide Dialog</div><div class="modal-toggle-desc">Izinkan dialog disembunyikan user saat sudah versi terbaru</div></div><div class="toggle-pair" data-key="hideDialog"><button type="button" class="toggle-btn" onclick="setToggle('hideDialog', false, this)">✗</button><button type="button" class="toggle-btn" onclick="setToggle('hideDialog', true, this)">✓</button></div></div>

  <!-- MENU HOOK BARU DI SINI -->
  </div></details>
  <details class="acc"><summary>⚡ Hook System</summary><div class="acc-body">
  <div class="modal-toggle-row" style="padding: 10px 14px; margin-bottom: 12px;">
    <div class="modal-toggle-label"><div class="modal-toggle-title" style="color:#a855f7;">Aktifkan Hook</div><div class="modal-toggle-desc">Sistem modifikasi runtime</div></div>
    <div style="flex-shrink:0;"><input type="checkbox" id="dcHookEnabled" onchange="onDcHookToggleChange()" style="width: 22px; height: 22px; cursor: pointer; accent-color: #a855f7;"></div>
  </div>
  <button type="button" class="action-trigger-btn" style="width:100%;margin-bottom:10px;padding:8px;font-size:0.78rem;background:rgba(59,130,246,0.15);border-color:#3b82f6;" onclick="openHookIO('Dc')">⇅ IMPOR / EKSPOR HOOK</button>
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
    <div class="form-group"><label>Role</label><select id="execMemberRole"><option value="EXECUTIVE">Executive</option><option value="DEVELOPER">Developer</option><option value="TRIAL">Trial (ada masa berlaku)</option></select></div>
    <div class="form-group"><label>Lama trial (hari, khusus Trial)</label><input type="number" id="execTrialDays" min="1" max="365" value="3"></div>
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
  <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom: 14px;">Kirim apks.js (aplikasi, tema, user) ke repo. Token hanya dikirim ke GitHub.</p>
  <div id="ghStoredBox" style="display:none; margin-bottom:10px; padding:10px; border:1px solid rgba(34,197,94,0.4); border-radius:10px; background:rgba(34,197,94,0.07);">
    <div id="ghStoredInfo" style="font-size:0.8rem; color:#86efac; margin-bottom:8px;"></div>
    <div class="form-group"><label>PIN / kata sandi</label><input type="password" id="ghPinUse" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <div style="display:flex; gap:8px; margin-top:6px;">
      <button type="button" onclick="ghUseNewToken()" style="flex:1; padding:8px; border-radius:8px; border:1px solid #475569; background:none; color:#cbd5e1; font-size:0.75rem; cursor:pointer;">Ganti token</button>
      <button type="button" onclick="ghForgetToken()" style="flex:1; padding:8px; border-radius:8px; border:1px solid #ef4444; background:none; color:#f87171; font-size:0.75rem; cursor:pointer;">Hapus token</button>
    </div>
  </div>
  <div id="ghNewBox">
    <div class="form-group"><label>Token Personal GitHub</label><input type="password" id="ghToken" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ghp_... / github_pat_..."></div>
    <label style="display:flex; align-items:center; gap:8px; font-size:0.8rem; color:#cbd5e1; margin:8px 0;"><input type="checkbox" id="ghRemember" onchange="document.getElementById('ghPinSetRow').style.display = this.checked ? 'block' : 'none'"> Ingat di HP ini (dienkripsi PIN, berlaku 30 hari)</label>
    <div class="form-group" id="ghPinSetRow" style="display:none;"><label>Buat PIN / kata sandi (min. 6 karakter)</label><input type="password" id="ghPinSet" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
  </div>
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
const HOOK_TYPES = [{v:'Z',label:'Z'},{v:'B',label:'B'},{v:'S',label:'S'},{v:'C',label:'C'},{v:'I',label:'I'},{v:'J',label:'J'},{v:'F',label:'F'},{v:'D',label:'D'},{v:'Ljava/lang/String;',label:'String'}];
const DEFAULT_DIALOG_CONFIG = { signCheck: true, btnMode: false, crashLog: false, forceCloseOnUpdate: true, hideDialog: false };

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
    if (!wa) { alert('No. WhatsApp wajib diisi dengan benar (contoh 08123456789).'); return; }
    
    const btn = document.querySelector('#requestModModal .download-action-btn[onclick="submitUserModRequest()"]');
    const oldText = btn.innerHTML;
    btn.innerHTML = 'Mengirim...';
    btn.disabled = true;

    const payload = {
        name: n,
        version: ver,
        playstoreUrl: p,
        features: feat,
        whatsapp: wa,
        date: new Date().toLocaleString('id-ID'),
        timestamp: Date.now()
    };

    fetch(FIREBASE_URL + "/app_requests.json", {
        method: 'POST',
        body: JSON.stringify(payload)
    }).then(res => {
        if(res.ok) {
            alert('✅ Request berhasil dikirim ke Developer!');
            closeActiveOverlays();
        } else {
            alert('❌ Gagal mengirim request.');
        }
    }).catch(err => {
        alert('❌ Error koneksi: ' + err);
    }).finally(() => {
        btn.innerHTML = oldText;
        btn.disabled = false;
    });
}

function openCardConfig(idx) { closeActiveOverlays(); document.getElementById('globalOverlay').classList.add('active'); openDialogConfigEdit(idx); }
function changePage(p) { currentPage = p; renderGridCards(); document.getElementById('mainContainer').scrollIntoView({behavior:'smooth'}); }

/* ============ DIALOG CONFIG & HOOK ============ */
function getDialogConfig(item) { if (!item || !item.dialogConfig) return {...DEFAULT_DIALOG_CONFIG}; return { signCheck: item.dialogConfig.signCheck !== false, btnMode: item.dialogConfig.btnMode === true, crashLog: item.dialogConfig.crashLog === true, forceCloseOnUpdate: item.dialogConfig.forceCloseOnUpdate !== false, hideDialog: item.dialogConfig.hideDialog === true }; }
function openDialogConfigPanel() { closeActiveOverlays(); document.getElementById('dialogConfigSearch').value = ''; renderDialogConfigList(); document.getElementById('globalOverlay').classList.add('active'); document.getElementById('dialogConfigPanelModal').classList.add('active'); }
function renderDialogConfigList() {
    const container = document.getElementById('dialogConfigList'); if (!container) return;
    const q = (document.getElementById('dialogConfigSearch').value || '').toLowerCase();
    container.innerHTML = '';
    const list = internalApksData.map((item, index) => ({item, index})).filter(x => !q || (x.item.name||'').toLowerCase().includes(q) || (x.item.packageName||'').toLowerCase().includes(q));
    if (list.length === 0) { container.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px;">Tidak ada APK ditemukan.</p>'; return; }
    list.forEach(({item, index}) => {
        const icon = item.imageUrl ? `<img src="${item.imageUrl}" onerror="this.style.display='none';this.parentElement.textContent='📱'">` : '📱';
        const row = document.createElement('div'); row.className = 'config-app-row-h'; row.setAttribute('onclick', `openDialogConfigEdit(${index})`);
        row.innerHTML = `<div class="config-app-icon">${icon}</div><div class="config-app-info"><div class="config-app-name">${item.name||'No Name'}</div><div class="config-app-meta">v${item.version||'?'} · Kode: ${item.versionCode||'?'} · ${item.packageName||'-'}</div></div><button class="config-app-settings-btn">⚙️</button>`;
        container.appendChild(row);
    });
}
function setToggle(key, value, btnEl) {
  const pair = btnEl ? btnEl.closest('.toggle-pair') : null;
  if (!pair) return;
  const btns = pair.querySelectorAll('.toggle-btn');
  if (btns.length < 2) return;
  btns[0].classList.remove('active-off','active-on');
  btns[1].classList.remove('active-off','active-on');
  // btns[0] = OFF, btns[1] = ON
  if (value) {
    btns[0].classList.add('active-off');
    btns[1].classList.add('active-on');
  } else {
    btns[0].classList.add('active-on');
    btns[1].classList.add('active-off');
  }
  pair.setAttribute('data-value', value ? 'true' : 'false');
}

function onDcHookToggleChange() {
    const en = document.getElementById('dcHookEnabled').checked;
    document.getElementById('dcHookBuilderSection').style.display = en ? 'block' : 'none';
}
function renderDcHookRows() {
    const c = document.getElementById('dcHookRowsContainer'); if (!c) return; c.innerHTML = '';
    if (dcHookRowsData.length === 0) { c.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.8rem;padding:10px;border:1px dashed rgba(255,255,255,0.1);border-radius:8px;">Belum ada hook.</div>'; return; }
    dcHookRowsData.forEach((h, i) => {
        const r = document.createElement('div'); r.style.cssText = 'background:rgba(168,85,247,0.05);border:1px solid rgba(168,85,247,0.25);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;';
        const opts = HOOK_TYPES.map(t => `<option value="${t.v}" ${h.type===t.v?'selected':''}>${t.label}</option>`).join('');
        r.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:#a855f7;font-size:0.78rem;">Hook #${i+1}</strong><button type="button" onclick="removeDcHookRow(${i})" style="background:rgba(239,68,68,0.15);border:1px solid #ef4444;color:#ef4444;padding:2px 8px;border-radius:5px;font-size:0.72rem;cursor:pointer;">🗑️</button></div>
        <input type="text" placeholder="Nama Fitur" value="${escapeHtml(h.fitur)}" oninput="updateDcHookField(${i},'fitur',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;">
        <input type="text" placeholder="Class" value="${escapeHtml(h.className)}" oninput="updateDcHookField(${i},'className',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;font-family:monospace;">
        <input type="text" placeholder="Method (isVip / isVip()Z) atau nama Field" value="${escapeHtml(h.methodName)}" oninput="updateDcHookField(${i},'methodName',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;font-family:monospace;"><select onchange="updateDcHookField(${i},'kind',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;"><option value="method" ${(h.kind||'method')==='method'?'selected':''}>Jenis: Method (override return)</option><option value="field" ${h.kind==='field'?'selected':''}>Jenis: Field (iget / sget)</option><option value="invoke" ${h.kind==='invoke'?'selected':''}>Jenis: Invoke (invoke-* + move-result)</option></select>
        <select onchange="updateDcHookField(${i},'type',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;">${opts}</select>
        <input type="text" placeholder="Default value" value="${escapeHtml(h.defaultValue)}" oninput="updateDcHookField(${i},'defaultValue',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;">`;
        c.appendChild(r);
    });
}
function addDcHookRow(d) { d = d || {}; dcHookRowsData.push({ fitur: d.fitur||'', className: d.className||'', methodName: d.methodName||'', type: d.type||'Z', kind: d.kind||'method', defaultValue: d.defaultValue!=null?String(d.defaultValue):'' }); renderDcHookRows(); }
function removeDcHookRow(i) { dcHookRowsData.splice(i,1); renderDcHookRows(); }
function updateDcHookField(i, f, v) { if (dcHookRowsData[i]) dcHookRowsData[i][f] = v; }

function openDialogConfigEdit(index) {
    const item = internalApksData[index]; if (!item) return;
    const cfg = getDialogConfig(item);
    document.getElementById('dialogConfigEditIndex').value = index;
    document.getElementById('dialogConfigAppName').textContent = item.name || 'No Name';
    document.getElementById('dialogConfigAppVersion').textContent = 'v' + (item.version || '?');
    document.getElementById('dialogConfigAppPkg').textContent = item.packageName || '-';
    const iconFrame = document.getElementById('dialogConfigAppIcon');
    iconFrame.innerHTML = item.imageUrl ? `<img src="${item.imageUrl}" onerror="this.style.display='none';this.parentElement.textContent='📱'">` : '📱';
    document.getElementById('dcName').value = item.name || ''; document.getElementById('dcPkg').value = item.packageName || ''; document.getElementById('dcVersion').value = item.version || ''; document.getElementById('dcVersionCode').value = item.versionCode != null ? item.versionCode : ''; document.getElementById('dcCategory').value = item.category || 'Aplikasi Mod'; document.getElementById('dcSize').value = item.size || ''; document.getElementById('dcAndroid').value = item.android || 'Android 5+'; document.getElementById('dcDesc').value = item.description || ''; document.getElementById('dcImage').value = item.imageUrl || ''; document.getElementById('dcShortUrl').value = item.downloadUrl || '';
    const links = item.links || {}; document.getElementById('dcArm64').value = links.Arm64 || links.arm64 || ''; document.getElementById('dcArm32').value = links.Arm32 || links.arm32 || '';
    const cl = item.changelog; document.getElementById('dcChangelog').value = Array.isArray(cl) ? cl.join('\n') : (cl || '');
    ['signCheck','btnMode','crashLog','forceCloseOnUpdate','hideDialog'].forEach(key => { const pair = document.querySelector('.toggle-pair[data-key="'+key+'"]'); if (!pair) return; setToggle(key, !!cfg[key], pair.querySelector('.toggle-btn')); });
    
    // Setup Hook in Config
    document.getElementById('dcHookEnabled').checked = !!item.hookEnabled;
    dcHookRowsData = item.hooks ? JSON.parse(JSON.stringify(item.hooks)) : [];
    dcHookGroupRowsData = Array.isArray(item.hookGroups) ? item.hookGroups.map(x => newHookGroup(x)) : [];
    renderDcHookGroupRows();
    onDcHookToggleChange();
    renderDcHookRows();

    // --- LOAD API KE INPUT INLINE ---
    const pkgKeyForVisit = (item.packageName || item.name).replace(/\./g, '_');
    const visitsEl = document.getElementById('dcVisitsInline');
    if (visitsEl) {
        visitsEl.value = apkVisits[pkgKeyForVisit] || 0;
    }
    // --------------------------------

    document.getElementById('dialogConfigPanelModal').classList.remove('active'); document.getElementById('dialogConfigEditModal').classList.add('active');
}
function saveDialogConfigSettings() {
    const index = parseInt(document.getElementById('dialogConfigEditIndex').value, 10);
    if (isNaN(index) || !internalApksData[index]) { alert('APK tidak valid'); return; }
    const item = internalApksData[index];
    
    const name = document.getElementById('dcName').value.trim(); 
    const pkg = document.getElementById('dcPkg').value.trim(); 
    const version = document.getElementById('dcVersion').value.trim(); 
    const vcRaw = document.getElementById('dcVersionCode').value.trim(); 
    const vc = vcRaw === '' ? undefined : parseInt(vcRaw, 10);
    
    if (!name || !pkg || vcRaw === '' || isNaN(vc)) { alert('Nama, packageName, versionCode wajib!'); return; }
    
    item.name = name; item.packageName = pkg; item.version = version; item.versionName = version; item.versionCode = vc;
    item.category = document.getElementById('dcCategory').value; 
    item.size = document.getElementById('dcSize').value.trim(); 
    item.android = document.getElementById('dcAndroid').value; 
    item.description = document.getElementById('dcDesc').value.trim(); 
    item.imageUrl = document.getElementById('dcImage').value.trim(); 
    item.downloadUrl = document.getElementById('dcShortUrl').value.trim();
    
    const arm64 = document.getElementById('dcArm64').value.trim(); 
    const arm32 = document.getElementById('dcArm32').value.trim();
    const clRaw = document.getElementById('dcChangelog').value.trim(); 
    item.changelog = clRaw ? clRaw.split(/\r?\n/).map(s => s.trim()).filter(Boolean) : [];
    
    const cfg = {}; 
    ['signCheck','btnMode','crashLog','forceCloseOnUpdate','hideDialog'].forEach(key => { 
        const pair = document.querySelector(`.toggle-pair[data-key="${key}"]`); 
        cfg[key] = pair && pair.getAttribute('data-value') === 'true'; 
    }); 
    item.dialogConfig = cfg;
    
    item.hookEnabled = document.getElementById('dcHookEnabled').checked;
    item.hooks = dcHookRowsData.filter(h => h.fitur && h.className && h.methodName);
    const dcg = cleanHookGroups(dcHookGroupRowsData); 
    const dcOn = item.hookEnabled;
    if (item.hooks.length === 0) delete item.hooks;
    if (dcg.length > 0) item.hookGroups = dcg; else delete item.hookGroups;
    if (!item.hooks && !item.hookGroups) delete item.hookEnabled; else item.hookEnabled = !!dcOn;

    if (arm64 || arm32) { item.links = {}; if (arm64) item.links.Arm64 = arm64; if (arm32) item.links.Arm32 = arm32; item.multiDownload = true; } else { delete item.links; delete item.multiDownload; }

    // ==========================================
    // SIMPAN API (⎙) KE FIREBASE & MEMORI LOKAL
    // ==========================================
    const visitsInput = document.getElementById('dcVisitsInline');
    if (visitsInput) {
        const newVisits = parseInt(visitsInput.value, 10) || 0;
        const pkgKeyToSave = (pkg || name).replace(/\./g, '_');
        
        // 1. Ubah angka di memori lokal agar langsung berubah saat di-render
        apkVisits[pkgKeyToSave] = newVisits;
        
        // 2. Kirim ke Firebase
        fetch(FIREBASE_URL + '/apk_visits/' + pkgKeyToSave + '.json', {
            method: 'PUT',
            body: String(newVisits)
        }).then(res => {
            if(!res.ok) console.error('Gagal sync visit ke Firebase');
        }).catch(e => console.error('Error sync visit:', e));
    }
    // ==========================================

    localStorage.setItem('mmk_local_apks', JSON.stringify(internalApksData)); 
    pushHistoryState(); 
    
    // Render ulang grid agar angka ⎙ di luar langsung terupdate
    renderGridCards(); 
    
    alert('✅ Tersimpan & API berhasil disinkronkan.'); 
    closeActiveOverlays(); 
    setTimeout(openDialogConfigPanel, 100);
}
function openReorderFromConfig() { const i = parseInt(document.getElementById('dialogConfigEditIndex').value, 10); if (!isNaN(i)) { closeActiveOverlays(); setTimeout(() => openReorderModal(i), 100); } }
function deleteApkFromConfig() { const i = parseInt(document.getElementById('dialogConfigEditIndex').value, 10); if (isNaN(i) || !internalApksData[i]) return; if (!confirm(`Hapus "${internalApksData[i].name}"?`)) return; internalApksData.splice(i, 1); localStorage.setItem('mmk_local_apks', JSON.stringify(internalApksData)); pushHistoryState(); closeActiveOverlays(); renderGridCards(); alert('Aplikasi dihapus.'); }

/* ============ USER DB & EXECUTIVE ============ */
function openAddExecutiveMemberModal() { closeActiveOverlays(); document.getElementById('execMemberId').value = ''; document.getElementById('globalOverlay').classList.add('active'); document.getElementById('addExecutiveMemberModal').classList.add('active'); }
function submitAddExecutiveMember() { const id = document.getElementById('execMemberId').value.trim(); const role = document.getElementById('execMemberRole').value; if (!id) { alert('ID wajib!'); return; } if (!/^\d{8}$/.test(id)) { alert('ID harus 8 digit angka!'); return; } const users = JSON.parse(localStorage.getItem('mmk_users') || '[]'); if (users.find(u => u.id === id)) { alert('ID sudah terdaftar!'); return; } const item = { id, role, date: new Date().toLocaleString('id-ID') }; if (role === 'TRIAL') { const days = parseInt(document.getElementById('execTrialDays').value, 10); if (!(days >= 1 && days <= 365)) { alert('Lama trial harus 1-365 hari!'); return; } item.exp = Date.now() + days * 86400000; } users.push(item); localStorage.setItem('mmk_users', JSON.stringify(users)); alert('✅ Ditambahkan.'); closeActiveOverlays(); }
function openListMemberModal() { closeActiveOverlays(); const c = document.getElementById('listMemberContainer'); const users = JSON.parse(localStorage.getItem('mmk_users') || '[]'); c.innerHTML = users.length === 0 ? '<p style="text-align:center;color:var(--text-muted);padding:20px;">Belum ada member.</p>' : ''; users.forEach(u => { const box = document.createElement('div'); box.style.cssText = 'background:rgba(168,85,247,0.05);border:1px solid rgba(168,85,247,0.3);border-radius:8px;padding:10px 12px;'; box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:#fff;font-family:monospace;">${u.id}</strong><span class="apk-badge" style="background:rgba(168,85,247,0.1);border-color:#a855f7;color:#a855f7;">${u.role}</span></div><div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px;">${u.date}${u.exp ? '<br>' + (Date.now() < u.exp ? 'Berlaku sampai ' : 'HABIS sejak ') + new Date(u.exp).toLocaleString('id-ID') : ''}</div><div style="margin-top:6px;text-align:right;"><button class="action-trigger-btn" style="padding:2px 8px;font-size:0.7rem;background:rgba(239,68,68,0.15);border-color:#ef4444;" onclick="deleteExecutiveMember('${u.id}')">Hapus</button></div>`; c.appendChild(box); }); document.getElementById('globalOverlay').classList.add('active'); document.getElementById('listMemberModal').classList.add('active'); }
function deleteExecutiveMember(id) { let users = JSON.parse(localStorage.getItem('mmk_users') || '[]'); users = users.filter(u => u.id !== id); localStorage.setItem('mmk_users', JSON.stringify(users)); openListMemberModal(); }
function exportUserDB() { closeActiveOverlays(); const tc = document.getElementById('exportTextareaContainer'); const mt = document.getElementById('exportModalMainTitle'); const users = JSON.parse(localStorage.getItem('mmk_users') || '[]'); mt.textContent = '👑 SALIN DB USER'; tc.value = 'const premiumUsers = ' + JSON.stringify(users, null, 4) + ';'; document.getElementById('globalOverlay').classList.add('active'); document.getElementById('devDatabaseExportModal').classList.add('active'); }
function importUserDB(input) { const file = input.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = function(e) { try { var fn = new Function(e.target.result + '\nreturn (typeof premiumUsers !== "undefined" ? premiumUsers : null);'); var result = fn(); if (Array.isArray(result)) { localStorage.setItem('mmk_users', JSON.stringify(result)); alert('✅ DB User diimpor: ' + result.length); closeActiveOverlays(); } else alert('❌ Tidak valid.'); } catch(err) { alert('❌ Gagal: ' + err.message); } input.value = ''; }; reader.readAsText(file); }

/* ============ APK FORM & BULK IMPORT ============ */
let formTogglesTouched = false;
function setFormToggle(key, value, btnEl) { setToggle(key, value, btnEl); formTogglesTouched = true; }
function loadFormToggles(item) { const cfg = getDialogConfig(item || null); ['signCheck','btnMode','crashLog','forceCloseOnUpdate','hideDialog'].forEach(function (k) { const pair = document.querySelector('.toggle-pair[data-fkey="' + k + '"]'); if (!pair) return; setToggle(k, !!cfg[k], pair.querySelector('.toggle-btn')); }); formTogglesTouched = false; }
function readFormToggles() { const cfg = {}; ['signCheck','btnMode','crashLog','forceCloseOnUpdate','hideDialog'].forEach(function (k) { const pair = document.querySelector('.toggle-pair[data-fkey="' + k + '"]'); cfg[k] = !!pair && pair.getAttribute('data-value') === 'true'; }); return cfg; }
function openAddApkFormModal() { closeActiveOverlays(); loadFormToggles(null); document.getElementById('formModalTitle').textContent = 'Format Edit/Tambah App'; document.getElementById('formEditIndex').value = ''; ['formApkName','formApkVersion','formApkVersionName','formApkVersionCode','formApkPackageName','formApkChangelog','formApkSize','formApkDesc','formApkImg','formApkLink','formApkLinkArm64','formApkLinkArm32','formApkPremiumKey'].forEach(id => document.getElementById(id).value = ''); loadHooksIntoForm([], false); const row = document.getElementById('existingApkSelectorRow'), sel = document.getElementById('formExistingApkSelect'); row.style.setProperty('display','flex','important'); sel.innerHTML = '<option value="">-- Buat Baru Dari Awal --</option>'; internalApksData.forEach((item, i) => { const o = document.createElement('option'); o.value = i; o.textContent = `${item.name} (${item.version})`; sel.appendChild(o); }); document.getElementById('globalOverlay').classList.add('active'); document.getElementById('devApkFormModal').classList.add('active'); }
function handleLoadExistingApkData() { const si = document.getElementById('formExistingApkSelect').value; if (si === '') return; const t = internalApksData[parseInt(si)]; if (!t) return; loadFormToggles(t); document.getElementById('formApkName').value = t.name||''; document.getElementById('formApkVersion').value = t.version||''; document.getElementById('formApkVersionName').value = t.versionName||t.version||''; document.getElementById('formApkVersionCode').value = t.versionCode!=null?t.versionCode:''; document.getElementById('formApkPackageName').value = t.packageName||''; document.getElementById('formApkChangelog').value = Array.isArray(t.changelog)?t.changelog.join('\n'):(t.changelog||''); document.getElementById('formApkCategory').value = t.category||'Aplikasi Mod'; document.getElementById('formApkSize').value = t.size||''; document.getElementById('formApkAndroid').value = t.android||'Android 5+'; document.getElementById('formApkDesc').value = t.description||''; document.getElementById('formApkImg').value = t.imageUrl||''; document.getElementById('formApkLink').value = t.downloadUrl||''; const links = t.links||{}; document.getElementById('formApkLinkArm64').value = links.Arm64||links.arm64||''; document.getElementById('formApkLinkArm32').value = links.Arm32||links.arm32||''; document.getElementById('formApkPremiumKey').value = t.premiumKey||''; loadHooksIntoForm(t.hooks||[], ((t.hooks && t.hooks.length) || (t.hookGroups && t.hookGroups.length)) && t.hookEnabled !== false, t.hookGroups); }
function openEditApkFormModal(index) { closeActiveOverlays(); const t = internalApksData[index]; if (!t) return; loadFormToggles(t); document.getElementById('formModalTitle').textContent = '✏️ SUNTING DATA APK'; document.getElementById('formEditIndex').value = index; document.getElementById('existingApkSelectorRow').style.setProperty('display','none','important'); document.getElementById('formApkName').value = t.name||''; document.getElementById('formApkVersion').value = t.version||''; document.getElementById('formApkVersionName').value = t.versionName||t.version||''; document.getElementById('formApkVersionCode').value = t.versionCode!=null?t.versionCode:''; document.getElementById('formApkPackageName').value = t.packageName||''; document.getElementById('formApkChangelog').value = Array.isArray(t.changelog)?t.changelog.join('\n'):(t.changelog||''); document.getElementById('formApkCategory').value = t.category||'Aplikasi Mod'; document.getElementById('formApkSize').value = t.size||''; document.getElementById('formApkAndroid').value = t.android||'Android 5+'; document.getElementById('formApkDesc').value = t.description||''; document.getElementById('formApkImg').value = t.imageUrl||''; document.getElementById('formApkLink').value = t.downloadUrl||''; const links = t.links||{}; document.getElementById('formApkLinkArm64').value = links.Arm64||links.arm64||''; document.getElementById('formApkLinkArm32').value = links.Arm32||links.arm32||''; document.getElementById('formApkPremiumKey').value = t.premiumKey||''; loadHooksIntoForm(t.hooks||[], ((t.hooks && t.hooks.length) || (t.hookGroups && t.hookGroups.length)) && t.hookEnabled !== false, t.hookGroups); document.getElementById('globalOverlay').classList.add('active'); document.getElementById('devApkFormModal').classList.add('active'); }
function compareApkVersions(v1, v2) { if(!v1)v1='0'; if(!v2)v2='0'; const c1 = v1.replace(/[^0-9.]/g,'').split('.').map(Number); const c2 = v2.replace(/[^0-9.]/g,'').split('.').map(Number); const len = Math.max(c1.length, c2.length); for(let i=0;i<len;i++){ const a=c1[i]||0,b=c2[i]||0; if(a>b)return 1; if(a<b)return -1; } return 0; }
function findApkClonesToRemove() { const groups = {}; internalApksData.forEach(i => { const k = (i.name||'').trim().toLowerCase(); if(!k)return; if(!groups[k])groups[k]=[]; groups[k].push(i); }); const rm = []; Object.values(groups).forEach(g => { if(g.length<2)return; let h=g[0]; g.forEach(i=>{if(compareApkVersions(i.version,h.version)>0)h=i;}); g.forEach(i=>{if(i!==h && compareApkVersions(i.version,h.version)<0)rm.push(i);}); }); return rm; }
function openClearCloneModal() { closeActiveOverlays(); pendingCloneRemovals = findApkClonesToRemove(); const c = document.getElementById('clearCloneListContainer'); c.innerHTML = ''; if (pendingCloneRemovals.length === 0) c.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:10px;">✅ Tidak ada apk duplikat.</p>'; else pendingCloneRemovals.forEach(i => { const r = document.createElement('div'); r.style.cssText = 'background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.3);border-radius:8px;padding:10px 12px;font-size:0.85rem;color:#fff;'; r.innerHTML = `> <strong>${i.name}</strong> versi <span style="color:#f59e0b;">${i.version}</span>`; c.appendChild(r); }); document.getElementById('globalOverlay').classList.add('active'); document.getElementById('clearCloneModal').classList.add('active'); }
function executeClearClone() { if (pendingCloneRemovals.length === 0) { closeActiveOverlays(); return; } internalApksData = internalApksData.filter(i => !pendingCloneRemovals.includes(i)); localStorage.setItem('mmk_local_apks', JSON.stringify(internalApksData)); pushHistoryState(); const n = pendingCloneRemovals.length; pendingCloneRemovals = []; closeActiveOverlays(); renderGridCards(); alert(`✅ Berhasil hapus ${n} apk clone.`); }
function saveApkFormSubmission() {
    const name = document.getElementById('formApkName').value.trim(); const version = document.getElementById('formApkVersion').value.trim(); const versionName = document.getElementById('formApkVersionName').value.trim() || version; const vcRaw = document.getElementById('formApkVersionCode').value.trim(); const vc = vcRaw === '' ? undefined : parseInt(vcRaw, 10); const pkg = document.getElementById('formApkPackageName').value.trim(); const clRaw = document.getElementById('formApkChangelog').value.trim(); const cl = clRaw ? clRaw.split(/\r?\n/).map(s=>s.trim()).filter(Boolean) : undefined; const cat = document.getElementById('formApkCategory').value; const size = document.getElementById('formApkSize').value.trim(); const android = document.getElementById('formApkAndroid').value; const desc = document.getElementById('formApkDesc').value.trim(); const img = document.getElementById('formApkImg').value.trim(); const dl = document.getElementById('formApkLink').value.trim(); const a64 = document.getElementById('formApkLinkArm64').value.trim(); const a32 = document.getElementById('formApkLinkArm32').value.trim(); const premKey = document.getElementById('formApkPremiumKey').value.trim(); const hookEnabled = document.getElementById('formApkHookEnabled').checked;
    let hooks = []; try { hooks = JSON.parse(document.getElementById('formApkHooks').value || '[]'); } catch(_) { hooks = []; } hooks = hooks.filter(h => h.fitur && h.className && h.methodName);
    if (!name || !dl) { alert('Nama & Link wajib!'); return; } if (!pkg) { alert('packageName wajib!'); return; } if (vcRaw === '' || isNaN(vc)) { alert('versionCode wajib!'); return; } if (hookEnabled && hooks.length === 0 && cleanHookGroups(hookGroupRowsData).length === 0) { alert('Hook aktif tapi kosong.'); return; }
    const editIdx = document.getElementById('formEditIndex').value; const payload = { name, version, versionName, versionCode: vc, packageName: pkg, category: cat, size, android, description: desc, imageUrl: img, downloadUrl: dl };
    if (cl && cl.length) payload.changelog = cl; if (a64 || a32) { payload.links = {}; if (a64) payload.links.Arm64 = a64; if (a32) payload.links.Arm32 = a32; payload.multiDownload = true; if (premKey) payload.premiumKey = premKey; } { const hg = cleanHookGroups(hookGroupRowsData); if (hooks.length > 0 || hg.length > 0) { if (hooks.length > 0) payload.hooks = hooks; if (hg.length > 0) payload.hookGroups = hg; payload.hookEnabled = !!hookEnabled; } }
    if (editIdx === '' && formTogglesTouched) payload.dialogConfig = readFormToggles();
    if (editIdx !== '') { const ex = internalApksData[parseInt(editIdx)]; if (formTogglesTouched) payload.dialogConfig = readFormToggles(); else if (ex && ex.dialogConfig) payload.dialogConfig = ex.dialogConfig; internalApksData[parseInt(editIdx)] = payload; } else { const exIdx = internalApksData.findIndex(a => a.name.trim().toLowerCase() === name.toLowerCase()); if (exIdx !== -1 && compareApkVersions(version, internalApksData[exIdx].version) > 0) internalApksData.splice(exIdx, 1); internalApksData.unshift(payload); }
    localStorage.setItem('mmk_local_apks', JSON.stringify(internalApksData)); pushHistoryState(); closeActiveOverlays(); renderGridCards();
}

/* ============ API EXPORT / IMPORT ============ */
function processImportApks(input) { const f = input.files[0]; if (!f) return; const r = new FileReader(); r.onload = e => { try { var text = e.target.result; var fn = new Function(text + '\nreturn {apks: (typeof apks !== "undefined" ? apks : null), premiumUsers: (typeof premiumUsers !== "undefined" ? premiumUsers : []), dialogTheme: (typeof dialogTheme !== "undefined" ? dialogTheme : null)};'); var result = fn(); if (Array.isArray(result.apks)) { internalApksData = result.apks; localStorage.setItem('mmk_local_apks', JSON.stringify(internalApksData)); if (Array.isArray(result.premiumUsers) && result.premiumUsers.length > 0) localStorage.setItem('mmk_users', JSON.stringify(result.premiumUsers)); if (result.dialogTheme && typeof result.dialogTheme === 'object') { currentTheme = mergeTheme(result.dialogTheme); localStorage.setItem(THEME_KEY, JSON.stringify(currentTheme)); } pushHistoryState(); renderGridCards(); alert('✅ Berhasil diimpor!'); closeActiveOverlays(); } else alert('❌ Format tidak valid.'); } catch(err) { alert('❌ Gagal: ' + err.message); } input.value = ''; }; r.readAsText(f); }
function exportCurrentApksFile(mode) { closeActiveOverlays(); const tc = document.getElementById('exportTextareaContainer'), mt = document.getElementById('exportModalMainTitle'); if (!tc) return; if (mode === 'apksOnly') { const users = JSON.parse(localStorage.getItem('mmk_users') || '[]'); mt.textContent = '💾 EXPORT FULL DATABASE'; tc.value = 'const dialogTheme = ' + JSON.stringify(currentTheme, null, 4) + ';\n\nconst premiumUsers = ' + JSON.stringify(users, null, 4) + ';\n\nconst apks = ' + JSON.stringify(internalApksData, null, 4) + ';'; } document.getElementById('globalOverlay').classList.add('active'); document.getElementById('devDatabaseExportModal').classList.add('active'); }
/* ============ PUSH KE GITHUB (token diminta setiap kali, tidak disimpan) ============ */
function ghMatchBracket(s, st) {
    let depth = 0, quote = '';
    for (let i = st; i < s.length; i++) {
        const c = s[i];
        if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
        if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
        if (c === '/' && i + 1 < s.length) {
            const d = s[i + 1];
            if (d === '/') { const nl = s.indexOf('\n', i); if (nl < 0) return -1; i = nl; continue; }
            if (d === '*') { const e = s.indexOf('*/', i + 2); if (e < 0) return -1; i = e + 1; continue; }
        }
        if (c === '{' || c === '[') depth++;
        else if (c === '}' || c === ']') { depth--; if (depth === 0) return i + 1; }
    }
    return -1;
}
function ghFindValue(text, name) {
    const re = new RegExp('(?:const|let|var)\\s+' + name + '\\s*=\\s*', 'g');
    let m;
    while ((m = re.exec(text)) !== null) {
        const st = m.index + m[0].length;
        const ch = text[st];
        if (ch !== '{' && ch !== '[') continue;
        const en = ghMatchBracket(text, st);
        if (en > 0) return [st, en];
    }
    return null;
}
// Ganti hanya nilai dialogTheme / premiumUsers / apks; bagian lain di file tetap utuh.
function ghBuildFile(oldText) {
    const users = JSON.parse(localStorage.getItem('mmk_users') || '[]');
    const vals = { dialogTheme: JSON.stringify(currentTheme, null, 4), premiumUsers: JSON.stringify(users, null, 4), apks: JSON.stringify(internalApksData, null, 4) };
    let out = oldText || '';
    const spans = [], missing = [];
    Object.keys(vals).forEach(function (n) {
        const sp = ghFindValue(out, n);
        if (sp) spans.push({ s: sp[0], e: sp[1], n: n }); else missing.push(n);
    });
    spans.sort(function (a, b) { return b.s - a.s; });
    spans.forEach(function (x) { out = out.slice(0, x.s) + vals[x.n] + out.slice(x.e); });
    if (missing.length) {
        const add = missing.map(function (n) { return 'const ' + n + ' = ' + vals[n] + ';'; }).join('\n\n');
        out = out.trim() ? out + '\n\n' + add + '\n' : add + '\n';
    }
    return out;
}
function ghB64Encode(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
}
function ghB64Decode(b64) {
    const bin = atob(String(b64).replace(/\s/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
}
function ghErrorText(status) {
    if (status === 401) return 'Token salah atau sudah kedaluwarsa (401).';
    if (status === 403) return 'Token tidak punya izin "Contents: Read and write" untuk repo ini, atau kena batas akses (403).';
    if (status === 404) return 'Repo, branch, atau file tidak ditemukan, atau token tidak punya akses ke repo ini (404).';
    if (status === 409 || status === 422) return 'Konflik versi file. Coba push sekali lagi (' + status + ').';
    return 'GitHub membalas HTTP ' + status + '.';
}
const GH_TOK_KEY = 'mmk_gh_tok', GH_FAIL_KEY = 'mmk_gh_fail', GH_TOK_DAYS = 30;
let ghUseNew = false;
function ghB64Bytes(u8) { let b = ''; for (let i = 0; i < u8.length; i++) b += String.fromCharCode(u8[i]); return btoa(b); }
function ghBytesB64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
function ghCryptoOk() { return !!(window.crypto && crypto.subtle && crypto.getRandomValues); }
function ghStoredInfo() {
    try {
        const o = JSON.parse(localStorage.getItem(GH_TOK_KEY) || 'null');
        if (!o) return null;
        if (!o.exp || Date.now() > o.exp) { localStorage.removeItem(GH_TOK_KEY); return null; }
        return o;
    } catch (e) { return null; }
}
async function ghDeriveKey(pin, salt) {
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 200000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function ghSaveToken(token, pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await ghDeriveKey(pin, salt);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(token)));
    localStorage.setItem(GH_TOK_KEY, JSON.stringify({ s: ghB64Bytes(salt), i: ghB64Bytes(iv), c: ghB64Bytes(ct), exp: Date.now() + GH_TOK_DAYS * 86400000 }));
    localStorage.removeItem(GH_FAIL_KEY);
}
async function ghLoadToken(pin) {
    const o = ghStoredInfo();
    if (!o) return null;
    try {
        const key = await ghDeriveKey(pin, ghBytesB64(o.s));
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ghBytesB64(o.i) }, key, ghBytesB64(o.c));
        return new TextDecoder().decode(pt);
    } catch (e) { return null; }
}
function ghRefreshTokenUi() {
    const o = ghStoredInfo(), useStored = !!o && !ghUseNew;
    document.getElementById('ghStoredBox').style.display = useStored ? 'block' : 'none';
    document.getElementById('ghNewBox').style.display = useStored ? 'none' : 'block';
    if (o) document.getElementById('ghStoredInfo').textContent = '🔐 Token tersimpan (dienkripsi), berlaku sampai ' + new Date(o.exp).toLocaleDateString('id-ID') + '. Masukkan PIN untuk memakainya.';
    const rem = document.getElementById('ghRemember');
    rem.disabled = !ghCryptoOk();
    if (!ghCryptoOk()) { rem.checked = false; document.getElementById('ghPinSetRow').style.display = 'none'; }
}
function ghUseNewToken() { ghUseNew = true; ghRefreshTokenUi(); }
function ghForgetToken() {
    localStorage.removeItem(GH_TOK_KEY); localStorage.removeItem(GH_FAIL_KEY);
    ghUseNew = false; ghRefreshTokenUi();
    const st = document.getElementById('ghStatus'); st.style.color = '#94a3b8'; st.textContent = 'Token tersimpan sudah dihapus dari HP ini.';
}
function openGithubPushModal() {
    closeActiveOverlays();
    let r = {};
    try { r = JSON.parse(localStorage.getItem('mmk_gh_repo') || '{}') || {}; } catch (e) { r = {}; }
    document.getElementById('ghOwner').value = r.owner || 'botl71193-debug';
    document.getElementById('ghRepo').value = r.repo || 'Modapks';
    document.getElementById('ghBranch').value = r.branch || 'main';
    document.getElementById('ghPath').value = r.path || 'apks.js';
    ['ghToken', 'ghPinSet', 'ghPinUse'].forEach(function (i) { document.getElementById(i).value = ''; });
    document.getElementById('ghRemember').checked = false;
    document.getElementById('ghPinSetRow').style.display = 'none';
    ghUseNew = false;
    ghRefreshTokenUi();
    const st = document.getElementById('ghStatus'); st.style.color = '#94a3b8'; st.textContent = '';
    document.getElementById('ghPushBtn').disabled = false;
    document.getElementById('globalOverlay').classList.add('active');
    document.getElementById('githubPushModal').classList.add('active');
}
async function doGithubPush() {
    const tokEl = document.getElementById('ghToken'), btn = document.getElementById('ghPushBtn'), st = document.getElementById('ghStatus');
    const say = function (t, color) { st.style.color = color || '#94a3b8'; st.textContent = t; };
    const wipe = function () { ['ghToken', 'ghPinSet', 'ghPinUse'].forEach(function (i) { document.getElementById(i).value = ''; }); };
    const message = (document.getElementById('ghMessage').value || '').trim() || 'Update apks.js dari web';
    const owner = document.getElementById('ghOwner').value.trim(), repo = document.getElementById('ghRepo').value.trim();
    const branch = document.getElementById('ghBranch').value.trim(), path = document.getElementById('ghPath').value.trim();
    if (!owner || !repo || !branch || !path) { say('Owner, repo, branch, dan file wajib diisi.', '#f87171'); return; }

    btn.disabled = true;
    let token = '';
    try {
        if (ghStoredInfo() && !ghUseNew) {
            const pin = document.getElementById('ghPinUse').value;
            if (!pin) { say('Masukkan PIN untuk membuka token tersimpan.', '#f87171'); return; }
            say('Membuka token...');
            token = await ghLoadToken(pin);
            if (!token) {
                const fails = (parseInt(localStorage.getItem(GH_FAIL_KEY) || '0', 10) || 0) + 1;
                if (fails >= 5) { localStorage.removeItem(GH_TOK_KEY); localStorage.removeItem(GH_FAIL_KEY); ghUseNew = false; ghRefreshTokenUi(); say('PIN salah 5 kali. Token tersimpan dihapus demi keamanan. Masukkan token baru.', '#f87171'); }
                else { localStorage.setItem(GH_FAIL_KEY, String(fails)); say('PIN salah (' + fails + '/5).', '#f87171'); }
                document.getElementById('ghPinUse').value = '';
                return;
            }
            localStorage.removeItem(GH_FAIL_KEY);
        } else {
            token = (tokEl.value || '').trim();
            if (!token) { say('Masukkan token GitHub dulu.', '#f87171'); return; }
            if (document.getElementById('ghRemember').checked) {
                const pinNew = document.getElementById('ghPinSet').value;
                if (pinNew.length < 6) { say('PIN / kata sandi minimal 6 karakter.', '#f87171'); return; }
                await ghSaveToken(token, pinNew);
            }
        }
        localStorage.setItem('mmk_gh_repo', JSON.stringify({ owner: owner, repo: repo, branch: branch, path: path })); // token polos TIDAK pernah disimpan
        wipe();

        const base = 'https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/contents/' + path.split('/').map(encodeURIComponent).join('/');
        const headers = { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28' };
        say('Mengambil apks.js dari GitHub...');
        const g = await fetch(base + '?ref=' + encodeURIComponent(branch), { headers: headers, cache: 'no-store' });
        let sha = '', oldText = '';
        if (g.status === 200) {
            const j = await g.json();
            sha = j.sha || '';
            if (j.content) oldText = ghB64Decode(j.content);
            else if (j.download_url) oldText = await (await fetch(j.download_url, { cache: 'no-store' })).text();
        } else if (g.status !== 404) {
            if (g.status === 401 && ghStoredInfo()) { localStorage.removeItem(GH_TOK_KEY); ghUseNew = false; ghRefreshTokenUi(); }
            throw new Error(ghErrorText(g.status) + (g.status === 401 ? ' Token tersimpan dihapus, masukkan token baru.' : ''));
        }
        let remoteCount = -1;
        const sp = ghFindValue(oldText, 'apks');
        if (sp) { try { remoteCount = JSON.parse(oldText.slice(sp[0], sp[1])).length; } catch (e) { remoteCount = -1; } }
        if (remoteCount > internalApksData.length && !confirm('Di GitHub ada ' + remoteCount + ' aplikasi, sedangkan di web ini ' + internalApksData.length + '. Push akan MENGHAPUS ' + (remoteCount - internalApksData.length) + ' aplikasi dari GitHub. Lanjutkan?')) {
            say('Dibatalkan.');
            return;
        }
        const newText = ghBuildFile(oldText);
        if (oldText && newText === oldText) { say('Tidak ada perubahan: isi sama dengan yang ada di GitHub.', '#fbbf24'); return; }
        say('Mengirim ke GitHub...');
        const body = { message: message, content: ghB64Encode(newText), branch: branch };
        if (sha) body.sha = sha;
        const p = await fetch(base, { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, headers), body: JSON.stringify(body) });
        if (!p.ok) throw new Error(ghErrorText(p.status));
        const res = await p.json();
        st.style.color = '#4ade80';
        st.textContent = '✅ Berhasil di-push (' + internalApksData.length + ' aplikasi). Halaman share akan diperbarui otomatis oleh Actions.';
        if (res && res.commit && /^https:\/\//.test(res.commit.html_url || '')) {
            const a = document.createElement('a');
            a.href = res.commit.html_url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '\nLihat commit';
            a.style.color = '#38bdf8';
            st.appendChild(a);
        }
        ghUseNew = false; ghRefreshTokenUi();
    } catch (e) {
        say('❌ ' + (e && e.message ? e.message : 'Gagal. Cek koneksi internet.'), '#f87171');
    } finally {
        token = '';
        btn.disabled = false;
    }
}

function copyExportedTextToClipboard() { const tc = document.getElementById('exportTextareaContainer'); if (!tc) return; tc.select(); document.execCommand('copy'); alert('📋 Disalin!'); closeActiveOverlays(); }

/* ============ REORDER ============ */
function openReorderModal(index) { closeActiveOverlays(); const a = internalApksData[index]; if (!a) return; document.getElementById('reorderCurrentIndex').value = index; document.getElementById('reorderApkNameDisplay').textContent = a.name; document.getElementById('reorderMaxPos').textContent = internalApksData.length; document.getElementById('reorderTargetPos').value = index + 1; document.getElementById('reorderTargetPos').max = internalApksData.length; document.getElementById('globalOverlay').classList.add('active'); document.getElementById('devReorderModal').classList.add('active'); }
function executeReorder() { const ci = parseInt(document.getElementById('reorderCurrentIndex').value); let tp = parseInt(document.getElementById('reorderTargetPos').value); if (isNaN(tp) || tp < 1 || tp > internalApksData.length) { alert('Posisi invalid!'); return; } const ti = tp - 1; if (ci === ti) { closeActiveOverlays(); return; } const item = internalApksData.splice(ci, 1)[0]; internalApksData.splice(ti, 0, item); localStorage.setItem('mmk_local_apks', JSON.stringify(internalApksData)); pushHistoryState(); closeActiveOverlays(); renderGridCards(); }

/* ============ UTILS & UI ============ */
function handleSidebarDisplay() { const sb = document.getElementById('sidebarMenu'), ov = document.getElementById('globalOverlay'); if (sb && ov) { sb.classList.toggle('active'); ov.classList.toggle('active'); } }
function handleSearchToggle() { const c = document.getElementById('searchPopover'); if (!c) return; c.classList.toggle('active'); if (c.classList.contains('active')) document.getElementById('searchInput').focus(); }
function syncSecurityAccessState() { const ar = localStorage.getItem('mmk_sys_role') || 'GUEST'; const badge = document.getElementById('userSignBadge'), btn = document.getElementById('authTriggerBtn'); const he = document.querySelectorAll('.hidden-exec-item'), db = document.querySelectorAll('.dev-only-block'); const ur = document.getElementById('devUndoRedoControls'), rs = document.getElementById('devRoleSwitcher'); if (rs) rs.style.display = localStorage.getItem('mmk_ever_dev') === 'true' ? 'block' : 'none'; if (ar === 'DEVELOPER') { if (badge) { badge.textContent = 'Developer Mode'; badge.className = 'sidebar-sign-text dev-badge'; } if (btn) { btn.innerHTML = '🔒 Logout'; btn.classList.add('active-control'); } he.forEach(e => e.style.setProperty('display','block','important')); db.forEach(e => e.style.setProperty('display','block','important')); if (ur) ur.style.setProperty('display','flex','important'); } else if (ar === 'EXECUTIVE') { if (badge) { badge.textContent = 'Executive Member'; badge.className = 'sidebar-sign-text exec-badge'; } if (btn) { btn.innerHTML = '🔒 Logout'; btn.classList.add('active-control'); } he.forEach(e => e.style.setProperty('display','block','important')); db.forEach(e => e.style.setProperty('display','none','important')); if (ur) ur.style.setProperty('display','none','important'); } else { if (badge) { badge.textContent = 'Guest Mode'; badge.className = 'sidebar-sign-text'; } if (btn) { btn.innerHTML = '⚙️ Sign In'; btn.classList.remove('active-control'); } he.forEach(e => e.style.setProperty('display','none','important')); db.forEach(e => e.style.setProperty('display','none','important')); if (ur) ur.style.setProperty('display','none','important'); } }
function handleAuthModalDisplay() { closeActiveOverlays(); const ar = localStorage.getItem('mmk_sys_role') || 'GUEST'; document.getElementById('globalOverlay').classList.add('active'); document.getElementById('authGateModal').classList.add('active'); if (ar !== 'GUEST') { document.getElementById('loginFormState').style.display = 'none'; document.getElementById('logoutFormState').style.display = 'block'; document.getElementById('authActiveModeText').textContent = `Status: [ ${ar} ]`; } else { document.getElementById('loginFormState').style.display = 'block'; document.getElementById('logoutFormState').style.display = 'none'; document.getElementById('devKeyInput').value = ''; } }
function processAuthVerification() { const t = document.getElementById('devKeyInput').value.trim(); if (t === TOKEN_DEVELOPER) { localStorage.setItem('mmk_sys_role','DEVELOPER'); localStorage.setItem('mmk_ever_dev','true'); alert('🔐 Developer!'); location.reload(); } else if (t === TOKEN_EXECUTIVE) { localStorage.setItem('mmk_sys_role','EXECUTIVE'); alert('🔮 Executive!'); location.reload(); } else alert('❌ Token salah!'); }
function switchRoleDirect(r) { if (localStorage.getItem('mmk_ever_dev') !== 'true') return; if (!['GUEST','EXECUTIVE','DEVELOPER'].includes(r)) return; localStorage.setItem('mmk_sys_role', r); location.reload(); }
function processAuthLogout() { localStorage.setItem('mmk_sys_role','GUEST'); alert('Keluar.'); location.reload(); }
async function copyFieldValue(id) { const e = document.getElementById(id); if (!e || !e.value) { alert('Kosong!'); return; } try { await navigator.clipboard.writeText(e.value); alert('Disalin!'); } catch(_) { e.select(); document.execCommand('copy'); alert('Disalin!'); } }
async function pasteFieldValue(id) { const e = document.getElementById(id); if (!e) return; try { e.value = await navigator.clipboard.readText(); } catch(_) { alert('Gagal tempel.'); } }
function escapeHtml(s) { return String(s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ============ FORM APK HOOK LOGIC ============ */
function onHookToggleChange() { const en = document.getElementById('formApkHookEnabled').checked; document.getElementById('hookBuilderSection').style.display = en ? 'block' : 'none'; const b = document.getElementById('hookStatusBadge'); if (en) { b.textContent = 'AKTIF'; b.style.background = 'rgba(168,85,247,0.2)'; b.style.color = '#a855f7'; b.style.borderColor = 'rgba(168,85,247,0.5)'; } else { b.textContent = 'NONAKTIF'; b.style.background = 'rgba(100,116,139,0.2)'; b.style.color = '#64748b'; b.style.borderColor = 'rgba(100,116,139,0.4)'; } }
function setHookEnabled(e) { const c = document.getElementById('formApkHookEnabled'); if (c) c.checked = !!e; onHookToggleChange(); }
function addHookRow(d) { d = d || {}; hookRowsData.push({ fitur: d.fitur||'', className: d.className||'', methodName: d.methodName||'', type: d.type||'Z', kind: d.kind||'method', defaultValue: d.defaultValue!=null?String(d.defaultValue):'' }); renderHookRows(); }
function removeHookRow(i) { hookRowsData.splice(i,1); renderHookRows(); }
function updateHookField(i, f, v) { if (hookRowsData[i]) { hookRowsData[i][f] = v; syncHookHiddenInput(); } }
function renderHookRows() { const c = document.getElementById('hookRowsContainer'); if (!c) return; c.innerHTML = ''; if (hookRowsData.length === 0) { c.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.8rem;padding:10px;border:1px dashed rgba(255,255,255,0.1);border-radius:8px;">Belum ada hook.</div>'; syncHookHiddenInput(); return; } hookRowsData.forEach((h, i) => { const r = document.createElement('div'); r.style.cssText = 'background:rgba(168,85,247,0.05);border:1px solid rgba(168,85,247,0.25);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;'; const opts = HOOK_TYPES.map(t => `<option value="${t.v}" ${h.type===t.v?'selected':''}>${t.label}</option>`).join(''); r.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:#a855f7;font-size:0.78rem;">Hook #${i+1}</strong><button type="button" onclick="removeHookRow(${i})" style="background:rgba(239,68,68,0.15);border:1px solid #ef4444;color:#ef4444;padding:2px 8px;border-radius:5px;font-size:0.72rem;cursor:pointer;">🗑️</button></div><input type="text" placeholder="Nama Fitur" value="${escapeHtml(h.fitur)}" oninput="updateHookField(${i},'fitur',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;"><input type="text" placeholder="Class" value="${escapeHtml(h.className)}" oninput="updateHookField(${i},'className',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;font-family:monospace;"><input type="text" placeholder="Method (isVip / isVip()Z) atau nama Field" value="${escapeHtml(h.methodName)}" oninput="updateHookField(${i},'methodName',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;font-family:monospace;"><select onchange="updateHookField(${i},'kind',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;"><option value="method" ${(h.kind||'method')==='method'?'selected':''}>Jenis: Method (override return)</option><option value="field" ${h.kind==='field'?'selected':''}>Jenis: Field (iget / sget)</option><option value="invoke" ${h.kind==='invoke'?'selected':''}>Jenis: Invoke (invoke-* + move-result)</option></select><select onchange="updateHookField(${i},'type',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;">${opts}</select><input type="text" placeholder="Default value" value="${escapeHtml(h.defaultValue)}" oninput="updateHookField(${i},'defaultValue',this.value)" style="background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;">`; c.appendChild(r); }); syncHookHiddenInput(); }
function syncHookHiddenInput() { const e = document.getElementById('formApkHooks'); if (e) e.value = JSON.stringify(hookRowsData); }
function loadHooksIntoForm(h, en, grp) { hookRowsData = Array.isArray(h) ? h.map(x => ({...x})) : []; renderHookRows(); hookGroupRowsData = Array.isArray(grp) ? grp.map(x => newHookGroup(x)) : []; renderHookGroupRows(); setHookEnabled(en === true); }

/* ============ HOOK GROUP (type sama -> satu kontrol, banyak class/method) ============ */
const HOOK_GROUP_EMPTY = '<div style="text-align:center;color:var(--text-muted);font-size:0.78rem;padding:8px;border:1px dashed rgba(34,197,94,0.25);border-radius:8px;">Belum ada hook group.</div>';
function newHookGroup(d) {
    d = d || {};
    const tg = (Array.isArray(d.targets) ? d.targets : []).map(t => ({ className: (t && t.className) || '', methodName: (t && t.methodName) || '' }));
    if (tg.length === 0) tg.push({ className: '', methodName: '' });
    return { fitur: d.fitur || '', type: d.type || 'Z', kind: (d.kind === 'field' || d.kind === 'invoke') ? d.kind : 'method', defaultValue: d.defaultValue != null ? String(d.defaultValue) : '', targets: tg };
}
function cleanHookGroups(arr) {
    return (Array.isArray(arr) ? arr : []).map(g => ({
        fitur: String(g.fitur || '').trim(), type: g.type || 'Z', kind: (g.kind === 'field' || g.kind === 'invoke') ? g.kind : 'method',
        defaultValue: g.defaultValue != null ? String(g.defaultValue) : '',
        targets: (Array.isArray(g.targets) ? g.targets : []).map(t => ({ className: String(t.className || '').trim(), methodName: String(t.methodName || '').trim() })).filter(t => t.className && t.methodName)
    })).filter(g => g.fitur && g.targets.length > 0);
}
function buildHookGroupCard(g, i, P) {
    const inp = 'background:#020205;border:1px solid rgba(34,197,94,0.35);border-radius:6px;padding:7px 10px;color:#fff;font-size:0.82rem;width:100%;';
    const opts = HOOK_TYPES.map(t => `<option value="${t.v}" ${g.type===t.v?'selected':''}>${t.label}</option>`).join('');
    const kinds = [['method','Method (override return)'],['field','Field (iget / sget)'],['invoke','Invoke (invoke-* + move-result)']].map(k => `<option value="${k[0]}" ${g.kind===k[0]?'selected':''}>Jenis: ${k[1]}</option>`).join('');
    const trg = g.targets.map((t, ti) => `<div style="border-top:1px solid rgba(34,197,94,0.25);padding-top:6px;display:flex;gap:6px;align-items:flex-start;"><div style="flex:1;display:flex;flex-direction:column;gap:5px;min-width:0;"><input type="text" placeholder="Class (com.app.Foo)" value="${escapeHtml(t.className)}" oninput="update${P}HookGroupTarget(${i},${ti},'className',this.value)" style="${inp}font-family:monospace;"><input type="text" placeholder="Method (isVip / isVip()Z) atau nama Field" value="${escapeHtml(t.methodName)}" oninput="update${P}HookGroupTarget(${i},${ti},'methodName',this.value)" style="${inp}font-family:monospace;"></div><button type="button" onclick="remove${P}HookGroupTarget(${i},${ti})" style="background:rgba(239,68,68,0.15);border:1px solid #ef4444;color:#ef4444;padding:4px 8px;border-radius:5px;font-size:0.72rem;cursor:pointer;">\u2715</button></div>`).join('');
    const r = document.createElement('div');
    r.style.cssText = 'background:rgba(34,197,94,0.05);border:1px solid rgba(34,197,94,0.3);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;';
    r.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:#22c55e;font-size:0.78rem;">Grup ${i+1}</strong><button type="button" onclick="remove${P}HookGroupRow(${i})" style="background:rgba(239,68,68,0.15);border:1px solid #ef4444;color:#ef4444;padding:2px 8px;border-radius:5px;font-size:0.72rem;cursor:pointer;">\u{1F5D1}\uFE0F</button></div>`
      + `<select onchange="update${P}HookGroupField(${i},'type',this.value)" style="${inp}">${opts}</select>`
      + `<select onchange="update${P}HookGroupField(${i},'kind',this.value)" style="${inp}">${kinds}</select>`
      + `<input type="text" placeholder="Nama grup (tampil di menu), mis. premium" value="${escapeHtml(g.fitur)}" oninput="update${P}HookGroupField(${i},'fitur',this.value)" style="${inp}">`
      + `<input type="text" placeholder="Default value" value="${escapeHtml(g.defaultValue)}" oninput="update${P}HookGroupField(${i},'defaultValue',this.value)" style="${inp}">`
      + trg
      + `<button type="button" onclick="add${P}HookGroupTarget(${i})" style="background:rgba(34,197,94,0.12);border:1px dashed #22c55e;color:#22c55e;padding:6px;border-radius:6px;font-size:0.74rem;cursor:pointer;">+ TAMBAH TARGET (class + method)</button>`
      + `<div style="font-size:0.7rem;color:var(--text-muted);line-height:1.4;">Semua target dalam grup ini memakai type yang sama dan dikontrol satu toggle/input di menu.</div>`;
    return r;
}
/* --- form APK --- */
function addHookGroupRow(d) { hookGroupRowsData.push(newHookGroup(d)); renderHookGroupRows(); }
function removeHookGroupRow(i) { hookGroupRowsData.splice(i, 1); renderHookGroupRows(); }
function updateHookGroupField(i, f, v) { if (hookGroupRowsData[i]) hookGroupRowsData[i][f] = v; }
function addHookGroupTarget(i) { if (hookGroupRowsData[i]) { hookGroupRowsData[i].targets.push({ className: '', methodName: '' }); renderHookGroupRows(); } }
function removeHookGroupTarget(i, t) { const g = hookGroupRowsData[i]; if (!g) return; g.targets.splice(t, 1); if (g.targets.length === 0) g.targets.push({ className: '', methodName: '' }); renderHookGroupRows(); }
function updateHookGroupTarget(i, t, f, v) { const g = hookGroupRowsData[i]; if (g && g.targets[t]) g.targets[t][f] = v; }
function renderHookGroupRows() { const c = document.getElementById('hookGroupRowsContainer'); if (!c) return; c.innerHTML = ''; if (hookGroupRowsData.length === 0) { c.innerHTML = HOOK_GROUP_EMPTY; return; } hookGroupRowsData.forEach((g, i) => c.appendChild(buildHookGroupCard(g, i, ''))); }
/* --- dialog config --- */
function addDcHookGroupRow(d) { dcHookGroupRowsData.push(newHookGroup(d)); renderDcHookGroupRows(); }
function removeDcHookGroupRow(i) { dcHookGroupRowsData.splice(i, 1); renderDcHookGroupRows(); }
function updateDcHookGroupField(i, f, v) { if (dcHookGroupRowsData[i]) dcHookGroupRowsData[i][f] = v; }
function addDcHookGroupTarget(i) { if (dcHookGroupRowsData[i]) { dcHookGroupRowsData[i].targets.push({ className: '', methodName: '' }); renderDcHookGroupRows(); } }
function removeDcHookGroupTarget(i, t) { const g = dcHookGroupRowsData[i]; if (!g) return; g.targets.splice(t, 1); if (g.targets.length === 0) g.targets.push({ className: '', methodName: '' }); renderDcHookGroupRows(); }
function updateDcHookGroupTarget(i, t, f, v) { const g = dcHookGroupRowsData[i]; if (g && g.targets[t]) g.targets[t][f] = v; }
function renderDcHookGroupRows() { const c = document.getElementById('dcHookGroupRowsContainer'); if (!c) return; c.innerHTML = ''; if (dcHookGroupRowsData.length === 0) { c.innerHTML = HOOK_GROUP_EMPTY; return; } dcHookGroupRowsData.forEach((g, i) => c.appendChild(buildHookGroupCard(g, i, 'Dc'))); }

function closeActiveOverlays() { ['sidebarMenu','authGateModal','devApkFormModal','devDatabaseExportModal','devReorderModal','requestModModal','adminRequestListModal','searchPopover','dialogConfigPanelModal','dialogConfigEditModal','clearCloneModal','globalOverlay','addExecutiveMemberModal','listMemberModal','themeEditorModal','devRequestListModal','requestStatusModal','githubPushModal'].forEach(id => { const el = document.getElementById(id); if (el) el.classList.remove('active'); }); ['ghToken','ghPinSet','ghPinUse'].forEach(function (i) { const _e = document.getElementById(i); if (_e) _e.value = ''; }); }
function applyCategoryFilter(cat) { const items = document.querySelectorAll('.apk-card'), al = document.getElementById('searchEmptyAlert'); let tm = 0; items.forEach(b => { if (cat === 'all' || b.getAttribute('data-target-cat') === cat) { b.classList.remove('hidden'); tm++; } else b.classList.add('hidden'); }); if (al) al.style.display = tm > 0 ? 'none' : 'block'; closeActiveOverlays(); }
function executeApkSearch() { const q = document.getElementById('searchInput').value.toLowerCase(); const g = document.getElementById('apkDisplayGrid'), al = document.getElementById('searchEmptyAlert'), pc = document.getElementById('loadMoreContainer'); if (q.trim() === '') { renderGridCards(); return; } if (!g) return; g.innerHTML = ''; let s = false; internalApksData.forEach((item, i) => { if ((item.name||'').toLowerCase().includes(q)) { s = true; const card = document.createElement('div'); card.className = 'apk-card'; card.setAttribute('data-target-cat', item.category); card.setAttribute('data-target-droid', item.android); card.innerHTML = `<div class="apk-top-flex"><div class="apk-icon-frame"><img src="${item.imageUrl||''}" onerror="this.style.display='none';this.parentElement.innerHTML='${getCardDefaultIcon(item)}';"></div><div class="apk-main-info"><span class="apk-title">${item.name}</span><span class="apk-version">${item.version}</span><div class="apk-badge-row">${buildBadgeRow(item)}</div></div></div><div class="apk-desc-area">${item.description||''}</div><div class="card-action-row"><a href="${item.downloadUrl||'#'}" target="_blank" onclick="incrementVisit('${(item.packageName || item.name || '').replace(/\./g, '_')}')" class="download-action-btn">Download</a><button class="share-action-btn" onclick="shareApkCard(${i})">🔗</button></div>`; g.appendChild(card); } }); if (al) al.style.display = s ? 'none' : 'block'; if (pc) pc.style.display = 'none'; }
async function shareApkCard(i) { const item = internalApksData[i]; if (!item) return; const slug = String(item.name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-+|-+$)/g, ''); const url = `${window.location.origin}${window.location.pathname.replace(/index\.html$/,'').replace(/\/?$/, '/')}share/${slug}.html`; const text = url; if (navigator.share) { try { await navigator.share({ title: item.name, text }); } catch(_) {} return; } try { await navigator.clipboard.writeText(text); alert(`🔗 Info "${item.name}" disalin!`); } catch(_) { prompt('Salin:', text); } }
function handleModderProfileModal() { alert('MMK Modder Engine\n\nLead Software Modificator\nEkosistem Aplikasi Android internal MMK Team.'); }

window.addEventListener('DOMContentLoaded', () => { initializeCatalogueEngine(); syncSecurityAccessState(); loadPublicRequestStatus(); });

// === FORCE_CLEAN_SIDEBAR ===
// Script ini berjalan otomatis untuk menghapus semua warna di sidebar
document.addEventListener('DOMContentLoaded', function() {
    setInterval(() => {
        document.querySelectorAll('.sidebar-item-btn').forEach(el => {
            el.removeAttribute('style');
        });
    }, 500);
});


function adjustDevVisits(change) {
    const input = document.getElementById('dcVisitsInline');
    if(input) {
        let val = parseInt(input.value) || 0;
        val = Math.max(0, val + change); // Tidak boleh minus
        input.value = val;
    }
}


/* ============ MULTI SHA + EDITOR ELEMEN (tempel di paling bawah scrip.js) ============ */
(function () {
  const $ = id => document.getElementById(id);
  const SHA256_AWAL = ["9F:A2:DF:FC:C2:F9:52:2C:70:17:D1:B2:03:F1:4D:5E:22:56:C0:0B:E4:26:24:CA:09:A7:7A:6C:A5:EB:BE:9E"];
  DEFAULT_THEME.allowedSha256 = DEFAULT_THEME.allowedSha256 || SHA256_AWAL.slice();
  const daftar = v => (Array.isArray(v) ? v : String(v || '').split(/[\n,;]+/)).map(s => s.trim()).filter(Boolean);
  const kotak = 'background:#020205;border:1px solid rgba(255,255,255,.15);border-radius:8px;color:#fff;padding:8px;width:100%;font-size:.75rem;';

  /* ---------- multi SHA1 / SHA256 ---------- */
  if (!$('thAllowedSha256')) $('thAllowedSha1').insertAdjacentHTML('afterend', '<textarea id="thAllowedSha256"></textarea>');
  const SHA = [['thAllowedSha1', 'SHA1', 40], ['thAllowedSha256', 'SHA256', 64]];
  SHA.forEach(([id, nama]) => {
    $(id).style.display = 'none';
    $(id).insertAdjacentHTML('afterend', `<div style="margin-top:8px;font-size:.75rem;color:#94a3b8;">Daftar ${nama}</div><div id="${id}List"></div><button type="button" id="${id}Add" class="action-trigger-btn" style="margin-top:6px;padding:6px 10px;font-size:.75rem;">+ Tambah ${nama}</button>`);
    $(id + 'Add').onclick = () => baris(id, '');
  });
  function simpanSha(id) { $(id).value = [...$(id + 'List').querySelectorAll('input')].map(i => i.value.trim()).filter(Boolean).join('\n'); }
  function baris(id, nilai) {
    const d = document.createElement('div');
    d.style.cssText = 'display:flex;gap:6px;margin-top:6px;';
    d.innerHTML = `<input type="text" style="${kotak}font-family:monospace;" placeholder="AA:BB:CC:..."><button type="button" style="${kotak}width:36px;color:#f87171;">✕</button>`;
    const inp = d.querySelector('input');
    inp.value = nilai;
    inp.oninput = () => simpanSha(id);
    d.querySelector('button').onclick = () => { d.remove(); simpanSha(id); };
    $(id + 'List').appendChild(d);
  }
  const rapikan = (teks, n) => [...new Set(daftar(teks).map(s => {
    const h = s.replace(/[^0-9a-fA-F]/g, '').toUpperCase();
    if (h.length !== n) { return ''; }
    return h.match(/../g).join(':');
  }).filter(Boolean))];

  /* ---------- editor per elemen ---------- */
  // key yang sama dengan EK_MAP di dialog app: [label, teks bisa diubah]
  const EK = {
    card:['Kartu dialog'], logo:['Logo'], title:['Judul app'], meta:['Versi / package'], closeX:['Tombol ×'], badge:['Badge status'], iconBox:['Ikon info'], btnAll:['Semua tombol'],
    m1Title:['Mode1 judul',1], m1Msg:['Mode1 pesan',1], m1Close:['Mode1 tombol tutup',1],
    m2Badge:['Mode2 badge',1], m2ClTitle:['Mode2 judul changelog',1], m2Swap:['Mode2 tombol ⇄'], m2Box:['Mode2 kotak changelog'], m2Item:['Mode2 baris changelog'], m2More:['Mode2 More',1], m2MoreApps:['Mode2 More Apps',1], m2Join:['Mode2 Join',1], m2Close:['Mode2 Tutup',1],
    m3Badge:['Mode3 badge',1], m3Banner:['Mode3 banner'], m3BannerTitle:['Mode3 judul banner',1], m3Ver:['Mode3 kotak versi'], m3ClTitle:['Mode3 judul changelog',1], m3Swap:['Mode3 tombol ⇄'], m3Box:['Mode3 kotak changelog'], m3Item:['Mode3 baris changelog'], m3More:['Mode3 More',1], m3Dl1:['Mode3 tombol update'], m3Dl2:['Mode3 update V2',1], m3Join:['Mode3 Join',1], m3Close:['Mode3 Tutup'],
    hkTitle:['Hook judul',1], hkRow:['Hook baris'], hkName:['Hook nama fitur'], hkBack:['Hook Kembali',1], hkSave:['Hook Simpan',1],
    sgTitle:['Signature judul',1], sgInfoTitle:['Signature info judul',1], sgInfoText:['Signature info teks',1], sgJoin:['Signature Join',1], sgDl:['Signature Download',1],
    pmTitle:['Premium judul',1], pmInfoTitle:['Premium info judul',1], pmInfoText:['Premium info teks',1], pmCancel:['Premium Batal',1], pmVerify:['Premium Verifikasi',1],
    crTitle:['Crash judul',1], crEmpty:['Crash kosong',1], crClose:['Crash Tutup',1], fab:['FAB dialog'], modFab:['FAB mod menu']
  };
  const umum = { '': 'card', logo: 'logo', title: 'title', meta: 'meta', pill: 'badge', 'info-icon': 'iconBox' };
  const PETA = { // class preview (tanpa "theme-prev-") -> key
    mode1: { 'info-title':'m1Title', 'info-desc':'m1Msg', btn:'m1Close' },
    mode2: { pill:'m2Badge', 'section-title':'m2ClTitle', changelog:'m2Box', 'changelog>div':'m2Item', more:'m2More', moreapp:'m2MoreApps', 'btn.hook':'btnAll', 'btn.ghost':'m2Join', 'btn.primary':'m2Close' },
    mode3: { pill:'m3Badge', banner:'m3Banner', 'banner-title':'m3BannerTitle', 'btn.primary':'m3Dl1', 'btn.gold':'m3Dl2', 'btn.hook':'btnAll', 'btn.ghost':'m3Join', 'btn.danger':'m3Close' },
    sigWarn: { title:'sgTitle', 'info-title':'sgInfoTitle', 'info-desc':'sgInfoText', 'btn.ghost':'sgJoin', 'btn.primary':'sgDl' }
  };
  const PROP = { color:'color', bg:'background', border:'border-color', size:'font-size', weight:'font-weight', radius:'border-radius', pad:'padding', opacity:'opacity' };
  const LABEL = { color:'Warna teks', bg:'Warna latar', border:'Warna garis', size:'Ukuran huruf (px)', weight:'Tebal (100-900)', radius:'Sudut (px)', pad:'Padding (px)', opacity:'Transparan (0-1)' };
  let draf = {}, pilih = 'card';

  $('themePreviewWrapper').insertAdjacentHTML('afterend', `<div id="ekPanel" style="border:1px solid rgba(251,191,36,.4);border-radius:12px;padding:10px;margin-bottom:14px;">
    <div style="font-size:.75rem;color:#fbbf24;margin-bottom:6px;">👆 Tap bagian di preview, atau pilih di sini</div>
    <select id="ekSel" style="${kotak}">${Object.keys(EK).map(k => `<option value="${k}">${EK[k][0]}</option>`).join('')}</select>
    <div id="ekForm" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;"></div></div>`);
  $('ekSel').onchange = e => pilihElemen(e.target.value);
  function ubah(prop, nilai) {
    const o = draf[pilih] || (draf[pilih] = {});
    if (nilai === '' || nilai === false) delete o[prop]; else o[prop] = nilai;
    if (!Object.keys(o).length) delete draf[pilih];
    renderThemePreview(currentPreviewState);
  }
  function pilihElemen(k) {
    pilih = k; $('ekSel').value = k;
    const f = $('ekForm'), o = draf[k] || {};
    f.innerHTML = '';
    const tambah = (label, prop, lebar) => {
      const d = document.createElement('label');
      d.style.cssText = 'font-size:.7rem;color:#94a3b8;' + (lebar ? 'grid-column:1/-1;' : '');
      d.textContent = label;
      const baris = document.createElement('div'); baris.style.cssText = 'display:flex;gap:4px;';
      const i = document.createElement('input'); i.type = 'text'; i.style.cssText = kotak; i.value = o[prop] || '';
      i.oninput = () => ubah(prop, i.value.trim() === '' ? '' : i.value);
      baris.appendChild(i);
      if (['color', 'bg', 'border'].includes(prop)) {
        const c = document.createElement('input'); c.type = 'color'; c.style.cssText = 'width:36px;height:34px;border:0;background:none;';
        if (/^#[0-9a-f]{6}$/i.test(o[prop])) c.value = o[prop];
        c.oninput = () => { i.value = c.value; ubah(prop, c.value); };
        baris.appendChild(c);
      }
      d.appendChild(baris); f.appendChild(d);
    };
    if (EK[k][1]) tambah('Teks', 'text', true);
    Object.keys(PROP).forEach(p => tambah(LABEL[p], p));
    f.insertAdjacentHTML('beforeend', `<label style="font-size:.75rem;"><input type="checkbox" id="ekHide"> Sembunyikan</label><button type="button" id="ekReset" style="${kotak}">↺ Reset elemen ini</button>`);
    $('ekHide').checked = !!o.hidden;
    $('ekHide').onchange = e => ubah('hidden', e.target.checked);
    $('ekReset').onclick = () => { delete draf[pilih]; app.contentWindow.location.reload(); pilihElemen(pilih); };
    tandai();
  }
  /* ---------- preview memakai dialog asli (preview_dialog.html) ---------- */
  const WARNA = { CARD_BG:['Latar kartu','#000000'], BOX_BG:['Latar kotak','#111827'], BOX_STROKE:['Garis','#333333'], TEXT_PRIMARY:['Teks utama','#f1f5f9'], TEXT_SECOND:['Teks kedua','#94a3b8'], TEXT_DIM:['Teks redup','#64748b'], RED:['Aksen 1','#ff0000'], BLUE:['Aksen 2','#64748b'], SUCCESS:['Sukses','#66ff66'], BTN_PRIMARY_BG:['Tombol utama','#111827'], BTN_PRIMARY_TXT:['Teks tombol utama','#ffffff'], BTN_DARK_BG:['Tombol kedua','#000000'], BTN_DARK_TXT:['Teks tombol kedua','#f1f5f9'] };
  let iqo = {};
  const frame = $('themePreviewFrame');
  const bar = document.querySelector('.preview-state-btn').parentElement;
  bar.style.flexWrap = 'wrap';
  [['premiumIdModal','Premium'], ['dlProgressModal','Progres'], ['hookPanel','Hook'], ['crashViewer','Crash'], ['iqo','Unduhan iqo']].forEach(([s, n]) => {
    bar.insertAdjacentHTML('beforeend', `<button type="button" class="preview-state-btn" data-pstate="${s}">${n}</button>`);
    bar.lastElementChild.onclick = () => changePreviewState(s);
  });
  frame.innerHTML = '<iframe id="pvApp" src="preview_dialog.html" style="width:100%;height:520px;border:0;border-radius:10px;"></iframe><div id="pvIqo" style="display:none;width:100%;"></div>';
  const app = $('pvApp');
  app.onload = () => {
    const d = app.contentDocument;
    if (!d || !app.contentWindow.EK_MAP) return;
    d.addEventListener('click', e => {
      e.preventDefault(); e.stopImmediatePropagation();
      const map = [...app.contentWindow.EK_MAP].reverse();
      for (let el = e.target; el && el.matches; el = el.parentElement) {
        const m = map.find(x => el.matches(x.s));
        if (m && EK[m.k]) { pilihElemen(m.k); return; }
      }
    }, true);
    ['m2ClBox', 'm3ClBox'].forEach(id => { const b = d.getElementById(id); if (b && !b.textContent.trim()) b.innerHTML = '<ul><li>Perbaikan bug</li><li>Tampilan baru</li></ul>'; });
    renderThemePreview(currentPreviewState);
  };
  function tandai() {
    const d = app.contentDocument, w = app.contentWindow;
    if (!d || !w.EK_MAP) return;
    d.querySelectorAll('[data-pilih]').forEach(el => { el.style.outline = ''; delete el.dataset.pilih; });
    const m = w.EK_MAP.find(x => x.k === pilih);
    if (m) d.querySelectorAll(m.s).forEach(el => { el.style.outline = '2px dashed #fbbf24'; el.dataset.pilih = 1; });
  }
  /* Dialog unduhan iqo: kunci warna HURUF_BESAR dibaca juga oleh WebTema; kunci baru sengaja camelCase. */
  const IQO_WARNA = Object.assign({ titleColor: ['Judul', '#ffc52e'] }, WARNA);
  const IQO_TEKS = { title:['Judul','Mengunduh'], btnPause:['Tombol pause','PAUSE'], btnResume:['Tombol resume','RESUME'], btnCancel:['Tombol cancel','CANCEL'], btnBackground:['Tombol background','DOWNLOAD IN BACKGROUND'], btnRetry:['Tombol retry','RETRY'], btnBrowser:['Tombol browser','BROWSER'], btnClose:['Tombol close','CLOSE'], settingsTitle:['Judul pengaturan','Pengaturan'], folderText:['Label folder','Folder simpan'], pickFolder:['Tombol folder','PILIH FOLDER'], threadText:['Label thread','Thread'], saveText:['Tombol simpan','SAVE'], closeText:['Tombol batal','BATAL'], iconUrl:['URL ikon (https)',''], layout:['Urutan layout (hapus = sembunyi)','head,threads,progress,buttons,status'] };
  const IQO_UKURAN = { cardWidth:['Lebar kartu',280,420,370], cardRadius:['Sudut kartu',0,40,17], btnRadius:['Sudut tombol',0,20,10], barHeight:['Tebal progres',3,16,7], titleSize:['Ukuran judul',11,22,15], iconSize:['Ukuran ikon',24,56,38] };
  let iqoSiap = false;
  function kirimIqo() {
    const f = $('iqoFrame');
    if (f && f.contentWindow) f.contentWindow.postMessage({ iqoTheme: iqo }, '*');
  }
  window.addEventListener('message', e => {
    const f = $('iqoFrame');
    if (f && e.source === f.contentWindow && e.data === 'iqo-ready') kirimIqo();
  });
  function ubahIqo(k, v) {
    // "}" dan tanda kutip memotong pembacaan blok iqo di aplikasi
    v = String(v).replace(/[{}"\\]/g, '');
    if (v) iqo[k] = v; else delete iqo[k];
    kirimIqo();
  }
  function gambarIqo() {
    if (!iqoSiap) {
      iqoSiap = true;
      $('pvIqo').innerHTML = '<iframe id="iqoFrame" src="iqo_dialog.html" style="width:100%;height:500px;border:0;border-radius:10px;background:#222;"></iframe><div id="iqoForm" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px;font-size:.7rem;color:#94a3b8;"></div>';
    }
    const form = $('iqoForm');
    form.innerHTML = '';
    const tambah = (k, label, attr) => {
      const l = document.createElement('label'); l.textContent = label;
      const i = document.createElement('input'); Object.assign(i, attr);
      i.style.cssText = 'display:block;width:100%;';
      i.oninput = () => ubahIqo(k, i.value);
      l.appendChild(i); form.appendChild(l);
    };
    Object.keys(IQO_WARNA).forEach(k => tambah(k, IQO_WARNA[k][0], { type: 'color', value: iqo[k] || IQO_WARNA[k][1] }));
    Object.keys(IQO_TEKS).forEach(k => tambah(k, IQO_TEKS[k][0], { type: 'text', value: iqo[k] || '', placeholder: IQO_TEKS[k][1] }));
    Object.keys(IQO_UKURAN).forEach(k => { const u = IQO_UKURAN[k]; tambah(k, u[0] + ' (px)', { type: 'range', min: u[1], max: u[2], value: parseFloat(iqo[k]) || u[3] }); });
    const r = document.createElement('button'); r.type = 'button'; r.textContent = '\u21ba Reset dialog unduhan';
    r.onclick = () => { iqo = {}; gambarIqo(); };
    form.appendChild(r);
    kirimIqo();
  }

  /* ---------- sambungkan ke fungsi lama ---------- */
  renderThemePreview = function (state) {
    const isIqo = state === 'iqo';
    app.style.display = isIqo ? 'none' : 'block';
    $('pvIqo').style.display = isIqo ? 'block' : 'none';
    $('ekPanel').style.display = isIqo ? 'none' : 'block';
    if (isIqo) { gambarIqo(); return; }
    const w = app.contentWindow;
    if (!w || !w.EK_MAP) return;
    w.DIALOG_THEME = getThemeFromFormNow();
    w.applyTheme();
    w.show(state);
    tandai();
  };
  const baca = getThemeFromFormNow;
  getThemeFromFormNow = function () {
    const t = baca();
    t.allowedSha1 = rapikan($('thAllowedSha1').value, 40);
    t.allowedSha256 = rapikan($('thAllowedSha256').value, 64);
    t.elements = JSON.parse(JSON.stringify(draf));
    t.iqo = Object.assign({}, iqo);
    return t;
  };
  const buka = openThemeEditor;
  openThemeEditor = function () {
    draf = JSON.parse(JSON.stringify(currentTheme.elements || {}));
    iqo = Object.assign({}, currentTheme.iqo || {});
    buka();
    $('thAllowedSha256').value = daftar(currentTheme.allowedSha256 || DEFAULT_THEME.allowedSha256).join('\n');
    SHA.forEach(([id]) => { $(id + 'List').innerHTML = ''; const d = daftar($(id).value); (d.length ? d : ['']).forEach(v => baris(id, v)); });
    pilihElemen('card');
  };
  const simpan = saveThemeSettings;
  saveThemeSettings = function () {
    if (currentThemeTab !== 'json') {
      const salah = SHA.filter(([id, , n]) => daftar($(id).value).length !== rapikan($(id).value, n).length);
      if (salah.length) { alert('❌ Cek lagi ' + salah.map(s => s[1]).join(' & ') + ': ada yang panjangnya salah atau dobel.'); return; }
    }
    simpan();
  };
  const tab = switchThemeTab;
  switchThemeTab = function (nama) {
    const isi = nama === 'json' ? JSON.stringify(getThemeFromFormNow(), null, 4) : null;
    tab(nama);
    if (isi) $('themeJsonTextarea').value = isi;
  };
  const reset = resetThemeDefaults;
  resetThemeDefaults = function () { const lama = currentTheme; reset(); if (currentTheme !== lama) { draf = {}; iqo = {}; } };
})();

// ===== Upload foto ke repo GitHub (folder images/) =====
(function () {
    const FIELDS = ['thLogoUrl', 'formApkImg', 'dcImage'];
    let memToken = '';

    function ask(label) {
        return new Promise(res => {
            const o = document.createElement('div');
            o.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:20px';
            o.innerHTML = '<div style="background:#0b1020;border:1px solid #3b82f6;border-radius:14px;padding:16px;width:100%;max-width:340px;color:#fff">' +
                '<div class="lbl" style="margin-bottom:8px;font-size:13px"></div>' +
                '<input type="password" autocomplete="off" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #334155;background:#020205;color:#fff">' +
                '<div style="display:flex;gap:8px;margin-top:12px"><button type="button" style="flex:1;padding:10px;border-radius:8px">Batal</button><button type="button" style="flex:1;padding:10px;border-radius:8px">OK</button></div></div>';
            o.querySelector('.lbl').textContent = label;
            const inp = o.querySelector('input'), b = o.querySelectorAll('button');
            b[0].onclick = () => { o.remove(); res(''); };
            b[1].onclick = () => { const v = inp.value.trim(); o.remove(); res(v); };
            document.body.appendChild(o); inp.focus();
        });
    }

    async function getToken() {
        if (memToken) return memToken;
        if (ghStoredInfo()) {
            const pin = await ask('PIN untuk membuka token GitHub');
            if (!pin) return '';
            const t = await ghLoadToken(pin);
            if (!t) {
                const fails = (parseInt(localStorage.getItem(GH_FAIL_KEY) || '0', 10) || 0) + 1;
                if (fails >= 5) { localStorage.removeItem(GH_TOK_KEY); localStorage.removeItem(GH_FAIL_KEY); throw new Error('PIN salah 5 kali, token tersimpan dihapus.'); }
                localStorage.setItem(GH_FAIL_KEY, String(fails));
                throw new Error('PIN salah (' + fails + '/5).');
            }
            localStorage.removeItem(GH_FAIL_KEY);
            return (memToken = t);
        }
        return (memToken = await ask('Token GitHub (tidak disimpan)'));
    }

    // kecilkan jadi maksimal 512px, format webp
    function shrink(file) {
        return new Promise((res, rej) => {
            const url = URL.createObjectURL(file), img = new Image();
            img.onload = () => {
                const s = Math.min(1, 512 / Math.max(img.width, img.height));
                const c = document.createElement('canvas');
                c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                URL.revokeObjectURL(url);
                res(c.toDataURL('image/webp', 0.9));
            };
            img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('File bukan gambar yang bisa dibaca.')); };
            img.src = url;
        });
    }

    async function upload(file) {
        let cfg = {};
        try { cfg = JSON.parse(localStorage.getItem('mmk_gh_repo') || '{}') || {}; } catch (e) { }
        if (!cfg.owner || !cfg.repo) throw new Error('Push apks.js ke GitHub sekali dulu supaya repo-nya tersimpan.');
        const data = await shrink(file);
        const token = await getToken();
        if (!token) return '';
        const ext = data.slice(11, data.indexOf(';'));
        const path = 'images/' + Date.now() + '.' + ext, branch = cfg.branch || 'main';
        const repo = encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo);
        const r = await fetch('https://api.github.com/repos/' + repo + '/contents/' + path, {
            method: 'PUT',
            headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: 'Upload foto ' + path, content: data.split(',')[1], branch: branch })
        });
        if (!r.ok) { if (r.status === 401) memToken = ''; throw new Error(ghErrorText(r.status)); }
        return 'https://raw.githubusercontent.com/' + repo + '/' + encodeURIComponent(branch) + '/' + path;
    }

    function addButton(input) {
        input.dataset.upload = '1';
        // input file asli ditaruh transparan di atas tombol, jadi tidak bergantung pada click() dari JS
        const file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*';
        file.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:200px';
        const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = '📷 Upload foto';
        btn.style.cssText = 'display:block;width:100%;padding:8px 12px;border-radius:8px;border:1px solid #3b82f6;background:#0a0f1a;color:#f1f5f9;cursor:pointer';
        const box = document.createElement('div'); box.style.cssText = 'position:relative;overflow:hidden;margin-top:6px;flex:1 0 100%';
        box.append(btn, file);
        file.onchange = async () => {
            const f = file.files[0]; file.value = '';
            if (!f) return;
            file.disabled = true; btn.textContent = 'Mengupload...';
            try {
                const url = await upload(f);
                if (url) { input.value = url; input.dispatchEvent(new Event('input', { bubbles: true })); }
            } catch (e) { alert('Upload gagal: ' + e.message); }
            file.disabled = false; btn.textContent = '📷 Upload foto';
        };
        // baris: [ link gambar ] [ preview ]  lalu tombol upload di bawahnya
        const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;align-items:stretch;flex:1 0 100%;min-width:0';
        const pv = document.createElement('button'); pv.type = 'button'; pv.title = 'Preview foto';
        pv.style.cssText = 'flex:0 0 48px;height:48px;padding:0;overflow:hidden;border-radius:8px;border:1px solid #3b82f6;background:#0a0f1a;color:#94a3b8;font-size:9px;cursor:pointer';
        const img = document.createElement('img'); img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:none';
        const none = document.createElement('span'); none.textContent = 'Preview';
        pv.append(img, none);
        img.onload = () => { img.style.display = 'block'; none.style.display = 'none'; };
        img.onerror = () => { img.style.display = 'none'; none.style.display = ''; none.textContent = img.getAttribute('src') ? 'Gagal' : 'Preview'; };
        let last = null;
        const sync = () => {
            const v = input.value.trim(); if (v === last) return; last = v;
            img.style.display = 'none'; none.style.display = ''; none.textContent = 'Preview';
            if (v) img.src = v; else img.removeAttribute('src');
        };
        input.addEventListener('input', sync); setInterval(sync, 700);
        pv.onclick = () => {
            if (img.style.display === 'none') return;
            const o = document.createElement('div');
            o.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;padding:16px';
            const big = document.createElement('img'); big.src = img.src; big.style.cssText = 'width:100%;height:100%;object-fit:contain';
            o.append(big); o.onclick = () => o.remove(); document.body.appendChild(o);
        };
        input.before(row); input.style.flex = '1'; input.style.minWidth = '0'; row.append(input, pv);
        row.after(box);
        if (row.parentElement.classList.contains('pena-upload-wrapper')) row.parentElement.style.flexWrap = 'wrap';
        sync();
    }

    function scan() { FIELDS.forEach(id => { const el = document.getElementById(id); if (el && !el.dataset.upload) addButton(el); }); }
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
    scan();
})();

/* ============ IMPOR / EKSPOR HOOK PER APK ============ */
function hookIoCtx(P) {
    const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
    if (P === 'Dc') {
        const it = internalApksData[parseInt(val('dialogConfigEditIndex'), 10)] || {};
        return { name: it.name || '', pkg: it.packageName || '', enabled: document.getElementById('dcHookEnabled').checked, hooks: dcHookRowsData, groups: dcHookGroupRowsData };
    }
    return { name: val('formApkName'), pkg: val('formApkPackageName'), enabled: document.getElementById('formApkHookEnabled').checked, hooks: hookRowsData, groups: hookGroupRowsData };
}
function hookIoType(t) {
    t = String(t || 'Z').trim();
    if (/^(string|java\.lang\.string)$/i.test(t)) return 'Ljava/lang/String;';
    return HOOK_TYPES.some(x => x.v === t) ? t : null;
}
function hookIoRow(h) {
    return { fitur: String(h.fitur || '').trim(), className: String(h.className || '').trim(), methodName: String(h.methodName || '').trim(), type: hookIoType(h.type), kind: (h.kind === 'field' || h.kind === 'invoke') ? h.kind : 'method', defaultValue: h.defaultValue != null ? String(h.defaultValue) : '' };
}
function hookIoExport(P) {
    const c = hookIoCtx(P);
    return JSON.stringify({ format: 'mmk-hooks', version: 1, name: c.name, packageName: c.pkg, hookEnabled: c.enabled,
        hooks: c.hooks.map(hookIoRow).filter(h => h.className && h.methodName), hookGroups: cleanHookGroups(c.groups) }, null, 2);
}
/* Menerima hasil ekspor, {hooks, hookGroups}, entri apks.js, atau array hook. */
function hookIoParse(text) {
    let d;
    try { d = JSON.parse(String(text).trim()); } catch (e) { throw new Error('JSON tidak valid: ' + e.message); }
    if (Array.isArray(d)) d = { hooks: d };
    if (!d || typeof d !== 'object') throw new Error('Format tidak dikenali.');
    const hooks = (Array.isArray(d.hooks) ? d.hooks : []).map((h, i) => {
        const r = hookIoRow(h || {});
        if (!r.className || !r.methodName) throw new Error('Hook #' + (i + 1) + ': className / methodName kosong.');
        if (!r.type) throw new Error('Hook #' + (i + 1) + ': type "' + h.type + '" tidak dikenal.');
        if (!r.fitur) r.fitur = r.methodName;
        return r;
    });
    const groups = (Array.isArray(d.hookGroups) ? d.hookGroups : []).map((g, i) => {
        const type = hookIoType(g && g.type);
        if (!type) throw new Error('Group #' + (i + 1) + ': type tidak dikenal.');
        const n = newHookGroup(Object.assign({}, g, { type }));
        if (!cleanHookGroups([Object.assign({ fitur: 'x' }, n, { fitur: n.fitur || 'x' })]).length) throw new Error('Group #' + (i + 1) + ': tidak ada target.');
        if (!n.fitur) n.fitur = 'Group ' + (i + 1);
        return n;
    });
    if (!hooks.length && !groups.length) throw new Error('Tidak ada hook di data ini.');
    return { hooks, groups, pkg: String(d.packageName || ''), enabled: d.hookEnabled !== false };
}
function hookIoApply(P, text, replace) {
    const d = hookIoParse(text), c = hookIoCtx(P);
    if (d.pkg && c.pkg && d.pkg !== c.pkg && !confirm('Hook ini milik ' + d.pkg + ', bukan ' + c.pkg + '. Tetap impor?')) return null;
    const key = h => h.className + '::' + h.methodName;
    let hooks = d.hooks, groups = d.groups;
    if (!replace) {
        /* gabung: class::method yang sama ditimpa data impor */
        const ada = new Set(d.hooks.map(key)), nama = new Set(d.groups.map(g => g.fitur));
        hooks = c.hooks.filter(h => !ada.has(key(h))).concat(d.hooks);
        groups = c.groups.filter(g => !nama.has(g.fitur)).concat(d.groups);
    }
    if (P === 'Dc') {
        dcHookRowsData = hooks; dcHookGroupRowsData = groups;
        document.getElementById('dcHookEnabled').checked = d.enabled;
        onDcHookToggleChange(); renderDcHookRows(); renderDcHookGroupRows();
    } else {
        hookRowsData = hooks; hookGroupRowsData = groups;
        renderHookRows(); renderHookGroupRows(); setHookEnabled(d.enabled);
    }
    return d;
}
function openHookIO(P) {
    const old = document.getElementById('hookIoModal'); if (old) old.remove();
    const c = hookIoCtx(P);
    const m = document.createElement('div');
    m.id = 'hookIoModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;padding:14px;';
    const btn = 'class="action-trigger-btn" type="button" style="flex:1;min-width:120px;padding:9px;font-size:0.78rem;"';
    m.innerHTML = `<div style="width:100%;max-width:520px;max-height:100%;overflow:auto;background:#0b0f19;border:1px solid rgba(168,85,247,0.5);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;">
        <strong style="color:#a855f7;">⇅ Impor / Ekspor Hook</strong>
        <div id="hookIoInfo" style="font-size:0.75rem;color:#94a3b8;word-break:break-all;"></div>
        <textarea id="hookIoText" spellcheck="false" placeholder="Tempel JSON hook di sini" style="width:100%;height:38vh;background:#020205;border:1px solid rgba(168,85,247,0.3);border-radius:8px;padding:8px;color:#e2e8f0;font-family:monospace;font-size:0.72rem;"></textarea>
        <div style="display:flex;gap:6px;flex-wrap:wrap;"><button ${btn} data-a="export">Ekspor</button><button ${btn} data-a="copy">Salin</button><button ${btn} data-a="download">Unduh .json</button><button ${btn} data-a="file">Pilih file</button></div>
        <label style="font-size:0.76rem;color:#cbd5e1;display:flex;gap:6px;align-items:center;"><input type="checkbox" id="hookIoReplace"> Ganti semua hook lama (kalau tidak dicentang: digabung)</label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;"><button ${btn} data-a="import">Impor</button><button ${btn} data-a="close">Tutup</button></div>
        <div id="hookIoMsg" style="font-size:0.76rem;color:#94a3b8;"></div>
        <input type="file" id="hookIoFile" accept=".json,application/json,text/plain" style="display:none;">
    </div>`;
    document.body.appendChild(m);
    const $ = id => m.querySelector('#' + id);
    const say = (t, bad) => { $('hookIoMsg').textContent = t; $('hookIoMsg').style.color = bad ? '#f87171' : '#4ade80'; };
    $('hookIoInfo').textContent = (c.name || '(tanpa nama)') + (c.pkg ? ' • ' + c.pkg : '');
    $('hookIoFile').onchange = function () {
        const f = this.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => { $('hookIoText').value = r.result; say('File dimuat. Tekan Impor.'); };
        r.readAsText(f); this.value = '';
    };
    m.onclick = e => {
        if (e.target === m) return m.remove();
        const a = e.target.dataset && e.target.dataset.a; if (!a) return;
        const t = $('hookIoText');
        if (a === 'close') return m.remove();
        if (a === 'file') return $('hookIoFile').click();
        if (a === 'export') { t.value = hookIoExport(P); return say('Hook apk ini ditampilkan di atas.'); }
        if (a === 'copy') {
            if (!t.value) t.value = hookIoExport(P);
            const gagal = () => { t.select(); say('Tidak bisa menyalin otomatis, salin manual.', true); };
            if (!navigator.clipboard) return gagal();
            return navigator.clipboard.writeText(t.value).then(() => say('Tersalin.'), gagal);
        }
        if (a === 'download') {
            const u = URL.createObjectURL(new Blob([hookIoExport(P)], { type: 'application/json' }));
            const l = document.createElement('a');
            l.href = u; l.download = 'hooks_' + (hookIoCtx(P).pkg || 'apk').replace(/[^\w.-]/g, '_') + '.json';
            document.body.appendChild(l); l.click(); l.remove();
            setTimeout(() => URL.revokeObjectURL(u), 1000);
            return say('File diunduh.');
        }
        if (a === 'import') {
            try {
                const d = hookIoApply(P, t.value, $('hookIoReplace').checked);
                if (d) say('Masuk: ' + d.hooks.length + ' hook, ' + d.groups.length + ' group. Tekan Simpan pada form apk agar tersimpan.');
            } catch (err) { say(err.message, true); }
        }
    };
}
