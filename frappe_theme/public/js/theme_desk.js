(function () {

	// ─── SETTINGS ─────────────────────────────────────────────────────────────
	// Loaded once from the server, cached locally for the page lifetime.

	let _settings = null;        // null = not yet loaded
	let _loading  = false;
	const _queue  = [];          // callbacks waiting for first load

	function getSettings() {
		return _settings || {};
	}

	function loadSettings(callback) {
		// Already loaded — call immediately
		if (_settings !== null) {
			if (callback) callback(_settings);
			return;
		}

		// Queue the callback; if a request is in-flight, just wait
		if (callback) _queue.push(callback);
		if (_loading) return;
		_loading = true;

		const finish = (data) => {
			_settings = data;
			_loading  = false;
			_queue.splice(0).forEach(fn => fn(_settings));
		};

		frappe.call({
			method: "frappe.client.get",
			args: { doctype: "Theme Settings", name: "Theme Settings" },
		}).then(r  => finish(r?.message || {}))
		  .catch(() => finish({}));
	}

	function reloadSettings(callback) {
		_settings = null;
		_loading  = false;
		loadSettings(callback);
	}

	function themeColor(key, fallback) {
		const raw = getSettings()[key];
		if (raw != null && String(raw).trim() !== "") return String(raw).trim();
		return (fallback === null || fallback === undefined) ? null : fallback;
	}

	// ─── SIDEBAR CSS ──────────────────────────────────────────────────────────
	// Inject CSS for the left sidebar using current settings.
	// Uses hard-coded defaults so the sidebar looks branded even before
	// settings are fetched from the server.

	const STYLE_SIDEBAR = "frappe-theme-sidebar";
	const STYLE_ICONS   = "frappe-theme-icons";

	function injectSidebarCSS() {
		const bg         = themeColor("left_sidebar_bg",            "#1D2B48");
		const iconBg     = themeColor("left_sidebar_main_icon_bg",  "#334155");
		const text       = themeColor("left_sidebar_text_color",    "#E2E8F0");
		const subtext    = themeColor("left_sidebar_subtext_color", "#CBD5E1");
		const inverse    = themeColor("text_inverse",               "#FFFFFF");
		const primary    = themeColor("theme_primary",              "#22C1C3");
		const secondary  = themeColor("theme_secondary",            "#1E90FF");
		const primHover  = themeColor("theme_primary_hover",        "#2AD2D4");
		const secHover   = themeColor("theme_secondary_hover",      "#299EFF");
		const gradStart  = themeColor("sidebar_active_gradient_start", primary);
		const gradEnd    = themeColor("sidebar_active_gradient_end",   secondary);

		const canvasRule  = themeColor("bg_canvas", null)
			&& `.layout-main-section{background-color:${themeColor("bg_canvas",null)}!important;}`;
		const mutedRule   = themeColor("text_muted", null)
			&& `.body-sidebar .standard-sidebar-item .text-muted{color:${themeColor("text_muted",null)}!important;}`;
		const borderRule  = themeColor("border_default", null)
			&& `.body-sidebar{border-color:${themeColor("border_default",null)}!important;}`;

		let el = document.getElementById(STYLE_SIDEBAR);
		if (!el) {
			el = document.createElement("style");
			el.id = STYLE_SIDEBAR;
			document.head.appendChild(el);
		}

		el.textContent = `
			:root{
				--ft-primary:${primary};
				--ft-secondary:${secondary};
				--ft-bg-surface:${themeColor("bg_surface","transparent")};
				--ft-bg-muted:${themeColor("bg_muted","transparent")};
				--ft-text-primary:${themeColor("text_primary","inherit")};
				--ft-section-header:${themeColor("section_header",primary)};
			}
			.body-sidebar{background-color:${bg}!important;}
			.body-sidebar .standard-sidebar-item{border-radius:10px!important;margin:2px 6px!important;transition:background .18s,transform .18s,box-shadow .18s!important;}
			.body-sidebar .sidebar-header{background-color:${bg}!important;color:${inverse}!important;}
			.body-sidebar .header-title{color:${inverse}!important;font-weight:600!important;}
			.body-sidebar .header-subtitle{color:${subtext}!important;}
			.body-sidebar .icon-container{background-color:${iconBg}!important;}
			.body-sidebar .standard-sidebar-item .item-anchor{color:${text}!important;border-radius:8px!important;}
			.body-sidebar .standard-sidebar-item .sidebar-item-label{color:${text}!important;}
			.body-sidebar .standard-sidebar-item:hover{background:linear-gradient(135deg,rgba(34,193,195,.22),rgba(30,144,255,.24))!important;box-shadow:0 4px 14px rgba(15,23,42,.22)!important;transform:translateY(-1px)!important;}
			.body-sidebar .standard-sidebar-item:hover .sidebar-item-label,
			.body-sidebar .standard-sidebar-item:hover .item-anchor{color:${inverse}!important;}
			.body-sidebar .standard-sidebar-item.active-sidebar{background:linear-gradient(135deg,${gradStart},${gradEnd})!important;box-shadow:0 6px 16px rgba(30,144,255,.28)!important;transform:translateY(-1px)!important;}
			.body-sidebar .standard-sidebar-item.active-sidebar .sidebar-item-label{color:${inverse}!important;font-weight:600!important;}
			.body-sidebar .collapse-sidebar-link{color:${subtext}!important;display:flex!important;align-items:center!important;gap:8px!important;padding:8px 10px!important;border-radius:8px!important;}
			.body-sidebar .collapse-sidebar-link:hover{color:#000!important;background:rgba(100,116,139,.2)!important;}
			.body-sidebar .body-sidebar-bottom{border-top:1px solid rgba(148,163,184,.22)!important;background-color:${bg}!important;padding:10px 8px 12px!important;}
			.body-sidebar .bottom-edit-controls .discard-button{color:${text}!important;border-color:#64748B!important;background:${iconBg}!important;}
			.body-sidebar .bottom-edit-controls .discard-button:hover{color:${inverse}!important;border-color:#94A3B8!important;background:#475569!important;}
			.body-sidebar .bottom-edit-controls .save-sidebar,
			.body-sidebar .bottom-edit-controls .btn-primary{color:${inverse}!important;background:linear-gradient(135deg,${primary},${secondary})!important;box-shadow:0 6px 16px rgba(30,144,255,.24)!important;}
			.body-sidebar .bottom-edit-controls .save-sidebar:hover,
			.body-sidebar .bottom-edit-controls .btn-primary:hover{background:linear-gradient(135deg,${primHover},${secHover})!important;box-shadow:0 8px 18px rgba(30,144,255,.32)!important;transform:translateY(-1px)!important;}
			.body-sidebar .dropdown-navbar-user .nav-link{border-radius:10px!important;color:${text}!important;}
			.body-sidebar .dropdown-navbar-user .nav-link:hover,
			.body-sidebar .dropdown-navbar-user.show .nav-link{background:rgba(100,116,139,.2)!important;color:${inverse}!important;}
			.body-sidebar .dropdown-navbar-user .avatar-name-email .text-truncate{color:${text}!important;}
			.body-sidebar .dropdown-navbar-user .avatar-name-email .text-secondary{color:#94A3B8!important;}
			.body-sidebar .dropdown-navbar-user .dropdown-menu{background:#243552!important;border:1px solid ${iconBg}!important;border-radius:10px!important;box-shadow:0 10px 24px rgba(15,23,42,.35)!important;}
			.body-sidebar .dropdown-navbar-user .dropdown-item{color:${text}!important;}
			.body-sidebar .dropdown-navbar-user .dropdown-item:hover{color:${inverse}!important;background:linear-gradient(135deg,rgba(34,193,195,.2),rgba(30,144,255,.22))!important;}
			.container>.row:first-child{background-color:${primary}!important;}
			${canvasRule || ""}
			${mutedRule  || ""}
			${borderRule || ""}
		`;
	}

	function injectIconCSS() {
		const color = themeColor("left_sidebar_sub_icons_color",
			themeColor("theme_primary", "#22C1C3"));

		let el = document.getElementById(STYLE_ICONS);
		if (!el) {
			el = document.createElement("style");
			el.id = STYLE_ICONS;
			document.head.appendChild(el);
		}

		el.textContent = `
			.body-sidebar .icon,.body-sidebar .es-icon,.body-sidebar svg,
			.body-sidebar .sidebar-item-icon,.body-sidebar .sidebar-item-icon svg,
			.body-sidebar .collapse-sidebar-link svg,.body-sidebar .header-logo svg{color:${color}!important;}
			.layout-side-section.right .form-sidebar .icon,
			.layout-side-section.right .form-sidebar svg,
			.layout-side-section.right .form-sidebar .icon-btn,
			.layout-side-section.right .form-sidebar .btn.btn-link{color:${color}!important;}
		`;
	}

	// ─── FONT SIZE ────────────────────────────────────────────────────────────

	const FONT_SIZE_MAP = { Small: "16px", Medium: "20px", Large: "24px" };
	const STYLE_FONT    = "frappe-theme-font-size";

	function injectFontSizeCSS() {
		const size = getSettings().font_size;
		const px   = FONT_SIZE_MAP[size] || null;

		let el = document.getElementById(STYLE_FONT);
		if (!el) {
			el = document.createElement("style");
			el.id = STYLE_FONT;
			document.head.appendChild(el);
		}
		el.textContent = px ? `html,body{font-size:${px}!important;}` : "";
	}

	// ─── LAYOUT HIDE HELPERS ─────────────────────────────────────────────────

	function makeStyleToggle(id, rule) {
		return function (hide) {
			let el = document.getElementById(id);
			if (!el) {
				el = document.createElement("style");
				el.id = id;
				document.head.appendChild(el);
			}
			el.textContent = hide ? rule : "";
		};
	}

	const setLeftSidebarCSS  = makeStyleToggle(
		"frappe-theme-left-sidebar",
		".body-sidebar,.body-sidebar-placeholder{display:none!important;}"
	);

	const setRightSidebarCSS = makeStyleToggle(
		"frappe-theme-right-sidebar",
		".layout-side-section.right{display:none!important;}"
	);

	const setFormFooterCSS = makeStyleToggle(
		"frappe-theme-form-footer",
		".form-footer{display:none!important;}"
	);

	function applyLayoutToggles() {
		// Apply cached values immediately (no flash), then confirm from server
		const s = getSettings();
		if (s.hide_left_sidebar)  setLeftSidebarCSS(true);
		if (s.hide_right_sidebar) setRightSidebarCSS(true);
		if (s.hide_form_footer)   setFormFooterCSS(true);

		frappe.call({
			method: "frappe.client.get_value",
			args: {
				doctype: "Theme Settings",
				fieldname: ["hide_left_sidebar", "hide_right_sidebar", "hide_form_footer"],
			},
		}).then(function (r) {
			const msg = r?.message || {};
			setLeftSidebarCSS(!!(msg.hide_left_sidebar));
			setRightSidebarCSS(!!(msg.hide_right_sidebar));
			setFormFooterCSS(!!(msg.hide_form_footer));
		}).catch(function () {});
	}

	// ─── SETUP ────────────────────────────────────────────────────────────────

	function setup() {
		// 1. Load settings then apply sidebar CSS and right-sidebar state
		loadSettings(function () {
			injectSidebarCSS();
			injectIconCSS();
			injectFontSizeCSS();
			applyLayoutToggles();
		});

		// 2. Reload sidebar icons after form render
		if (frappe.ui && frappe.ui.form && frappe.ui.form.Form) {
			var proto = frappe.ui.form.Form.prototype;
			var _origRender = proto.render;
			if (_origRender && !proto._ft_render_patched) {
				proto._ft_render_patched = true;
				proto.render = function () {
					var result = _origRender.apply(this, arguments);
					setTimeout(injectIconCSS, 100);
					return result;
				};
			}
		}

		// 3. When Theme Settings are saved → reload sidebar CSS live
		frappe.realtime.on("doc_update", function (data) {
			if (data.doctype !== "Theme Settings") return;
			reloadSettings(function () {
				injectSidebarCSS();
				injectIconCSS();
				injectFontSizeCSS();
				applyLayoutToggles();
			});
		});

		// 4. Re-apply right-sidebar hide on route changes
		$(document).on("page-change app-route-change", applyLayoutToggles);
		if (frappe.router && frappe.router.on) {
			frappe.router.on("change", applyLayoutToggles);
		}
		frappe.after_ajax(applyLayoutToggles);
	}

	// ─── BOOT ─────────────────────────────────────────────────────────────────
	// Inject sidebar CSS immediately with defaults (no flash while settings load)
	injectSidebarCSS();
	injectIconCSS();

	// Full setup after the app is ready
	if (typeof jQuery !== "undefined") {
		jQuery(document).on("app_ready", setup);
	} else {
		document.addEventListener("DOMContentLoaded", function trySetup() {
			if (typeof jQuery !== "undefined") {
				jQuery(document).on("app_ready", setup);
			} else {
				setTimeout(trySetup, 50);
			}
		});
	}

})();
