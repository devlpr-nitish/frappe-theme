
(function () {

	// ─── SETTINGS ─────────────────────────────────────────────────────────────

	var _settings = null;
	var _loading  = false;
	var _queue    = [];

	function loadSettings(callback) {
		if (_settings !== null) {
			if (callback) callback(_settings);
			return;
		}
		if (callback) _queue.push(callback);
		if (_loading) return;
		_loading = true;

		frappe.call({
			method: "frappe.client.get_value",
			args: {
				doctype: "Theme Settings",
				fieldname: "hide_search_bar",
			},
		}).then(function (r) {
			_settings = (r && r.message) ? r.message : {};
			_loading  = false;
			_queue.splice(0).forEach(function (fn) { fn(_settings); });
		}).catch(function () {
			_settings = {};
			_loading  = false;
			_queue.splice(0).forEach(function (fn) { fn(_settings); });
		});
	}

	// ─── DESKTOP PAGE PROTOTYPE PATCH ─────────────────────────────────────────
	// Overrides DesktopPage.prototype.setup_awesomebar so the search bar is
	// never initialised when hide_search_bar is enabled.
	// NOTE: Keyboard shortcut blocking (Ctrl+K / Ctrl+G) lives in theme_desk.js
	//       which loads via app_include_js on every desk page — that guarantees
	//       the blocker is active regardless of the user's entry route.

	var _origSetupAwesomebar = null;

	function patchDesktopProto() {
		if (typeof DesktopPage === "undefined") return false;
		if (DesktopPage.prototype._ft_search_patched) return true;

		_origSetupAwesomebar = DesktopPage.prototype.setup_awesomebar;
		DesktopPage.prototype._ft_search_patched = true;

		DesktopPage.prototype.setup_awesomebar = function () {
			var self = this;

			// Set flag immediately so Frappe won't retry before the async
			// settings call returns.
			self.awesomebar_setup = true;

			loadSettings(function (s) {
				if (s.hide_search_bar) {
					// Do not initialise the awesomebar; keep wrapper hidden.
					$(".desktop-search-wrapper").hide();
				} else {
					// Restore and delegate to the original implementation.
					$(".desktop-search-wrapper").show();
					self.awesomebar_setup = false;
					if (_origSetupAwesomebar) {
						_origSetupAwesomebar.call(self);
					}
				}
			});
		};

		return true;
	}

	// ─── APPLY HELPERS ────────────────────────────────────────────────────────

	function applyHide() {
		$(".desktop-search-wrapper").hide();
	}

	function applyShow() {
		$(".desktop-search-wrapper").show();
	}

	// ─── SETUP ────────────────────────────────────────────────────────────────

	function setup() {
		// Attempt prototype patch; DesktopPage might be defined by now.
		if (!patchDesktopProto()) {
			(function tryPatch() {
				if (!patchDesktopProto()) setTimeout(tryPatch, 50);
			})();
		}

		// Apply hide/show based on current settings.
		loadSettings(function (s) {
			if (s.hide_search_bar) applyHide();
		});

		// React to live Theme Settings saves.
		// theme_settings_changed carries the toggle values directly in its payload,
		// so we can apply changes instantly without an extra AJAX round-trip.
		frappe.realtime.on("theme_settings_changed", function (data) {
			// Merge into local cache so loadSettings callbacks stay consistent.
			_settings = Object.assign(_settings || {}, data);

			if (data.hide_search_bar) {
				applyHide();
			} else {
				applyShow();
			}
		});

		// Re-apply on every route change.
		$(document).on("page-change app-route-change", function () {
			loadSettings(function (s) {
				if (s.hide_search_bar) applyHide();
			});
		});
	}

	// ─── BOOT ─────────────────────────────────────────────────────────────────
	patchDesktopProto();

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
