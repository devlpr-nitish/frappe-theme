(function () {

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

		// Title area (breadcrumbs + page title bar) — all text/icon nodes
		const tp = themeColor("text_primary", null);
		const titleAreaRule = tp && `
			.flex.title-area .navbar-breadcrumbs a,
			.flex.title-area .navbar-breadcrumbs li.disabled a,
			.flex.title-area .title-text,
			.flex.title-area .title-text-form,
			.flex.title-area .worksapce-breadcrumb,
			.flex.title-area .indicator-pill,
			.flex.title-area .indicator-pill span,
			.flex.title-area .more-button,
			.flex.title-area .more-button svg,
			.flex.title-area .navbar-breadcrumbs svg,
			.flex.title-area svg{color:${tp}!important;fill:${tp}!important;}
		`;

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
			${canvasRule    || ""}
			${mutedRule     || ""}
			${borderRule    || ""}
			${titleAreaRule || ""}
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

	const setSearchBarCSS = makeStyleToggle(
		"frappe-theme-search-bar",
		".desktop-search-wrapper,.navbar-search-bar{display:none!important;}"
	);

	function applySidebarBranding() {
		const s       = getSettings();
		const logoUrl = (s.left_sidebar_app_logo || "").trim();

		$(".sidebar-item-icon .header-logo").each(function () {
			const $wrap        = $(this);
			const $existingImg = $wrap.find("img:not(.ft-logo)");

			if (logoUrl) {
				if ($existingImg.length) {
					// Case 1: already an <img> (app with an image logo) — swap src
					$existingImg.attr("src", logoUrl);
				} else {
					// Case 2: SVG icon-container — hide it, inject <img class="ft-logo">
					$wrap.find(".icon-container").hide();
					let $ftImg = $wrap.find("img.ft-logo");
					if (!$ftImg.length) {
						$ftImg = $("<img>")
							.addClass("ft-logo")
							.css({ width: "32px", height: "32px", objectFit: "contain" });
						$wrap.prepend($ftImg);
					}
					$ftImg.attr("src", logoUrl).show();
				}
			} else {
				// Logo cleared — restore icon-container and remove injected img
				$wrap.find(".icon-container").show();
				$wrap.find("img.ft-logo").remove();
			}
		});

		// Title text
		if ((s.left_sidebar_app_title || "").trim()) {
			$(".sidebar-item-label.header-title").text(s.left_sidebar_app_title.trim());
		}

		// Subtitle text
		if ((s.left_sidebar_app_subtitle || "").trim()) {
			$(".sidebar-item-label.header-subtitle").text(s.left_sidebar_app_subtitle.trim());
		}
	}

	function applyLayoutToggles() {
		// Apply cached values immediately (no flash), then confirm from server
		const s = getSettings();
		if (s.hide_left_sidebar)  setLeftSidebarCSS(true);
		if (s.hide_right_sidebar) setRightSidebarCSS(true);
		if (s.hide_form_footer)   setFormFooterCSS(true);
		if (s.hide_search_bar)    setSearchBarCSS(true);

		frappe.call({
			method: "frappe.client.get_value",
			args: {
				doctype: "Theme Settings",
				fieldname: ["hide_left_sidebar", "hide_right_sidebar", "hide_form_footer", "hide_search_bar"],
			},
		}).then(function (r) {
			const msg = r?.message || {};
			setLeftSidebarCSS(!!(msg.hide_left_sidebar));
			setRightSidebarCSS(!!(msg.hide_right_sidebar));
			setFormFooterCSS(!!(msg.hide_form_footer));
			setSearchBarCSS(!!(msg.hide_search_bar));
		}).catch(function () {});
	}

	var _searchKeyBlockerInstalled = false;

	function installSearchKeyBlocker() {
		if (_searchKeyBlockerInstalled) return;
		_searchKeyBlockerInstalled = true;

		window.addEventListener("keydown", function (e) {
			const s = getSettings();
			if (!s.hide_search_bar) return;

			const key  = (e.key || "").toLowerCase();
			const ctrl = e.ctrlKey || e.metaKey; // Ctrl on Win/Linux, Cmd on Mac
			if (ctrl && (key === "k" || key === "g")) {
				e.stopImmediatePropagation();
				e.stopPropagation();
				e.preventDefault();
			}
		}, true /* capture phase */);
	}

	// ─── SETUP ────────────────────────────────────────────────────────────────

	function setup() {
		// 1. Load settings then apply sidebar CSS and right-sidebar state
		loadSettings(function () {
			injectSidebarCSS();
			injectIconCSS();
			injectFontSizeCSS();
			applyLayoutToggles();
			applySidebarBranding();
			// Re-run after a short delay to catch any late sidebar renders
			setTimeout(applySidebarBranding, 300);
		});

		// 2. Install Ctrl+K / Ctrl+G blocker immediately (before settings load so
		//    there is no gap window — getSettings() reads the cached value live).
		installSearchKeyBlocker();

		// 3. Reload sidebar icons after form render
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

		// 4. When Theme Settings are saved → apply layout toggles instantly from the
		//    event payload (no AJAX), then reload sidebar colors in the background.
		frappe.realtime.on("theme_settings_changed", function (data) {
			// Merge toggle values into the cache immediately so getSettings() is
			// up-to-date for the keyboard blocker and any other live readers.
			if (_settings) {
				Object.assign(_settings, data);
			} else {
				_settings = Object.assign({}, data);
			}

			// Apply layout toggles instantly — data came straight from the server
			// via WebSocket, so no extra AJAX call is needed here.
			setLeftSidebarCSS(!!(data.hide_left_sidebar));
			setRightSidebarCSS(!!(data.hide_right_sidebar));
			setFormFooterCSS(!!(data.hide_form_footer));
			setSearchBarCSS(!!(data.hide_search_bar));

			// Apply sidebar branding instantly from the merged cache.
			applySidebarBranding();

			// Reload full settings in the background so sidebar colors stay fresh.
			reloadSettings(function () {
				injectSidebarCSS();
				injectIconCSS();
				injectFontSizeCSS();
				applyLayoutToggles(); // final confirm from server values
			});
		});

		// 5. Re-apply layout toggles and custom logo on route changes
		$(document).on("page-change app-route-change", function () {
			applyLayoutToggles();
			applySidebarBranding();
		});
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
