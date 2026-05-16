(function () {
	// Adds sidebar action buttons (Print, Assign To, Attachments, Tags, Share)
	// into the top bar of every form when the right sidebar is hidden.

	// ─── SETTINGS ─────────────────────────────────────────────────────────────

	let _settings = null;
	let _loading  = false;
	const _queue  = [];

	function loadSettings(callback) {
		if (_settings !== null) {
			if (callback) callback(_settings);
			return;
		}
		if (callback) _queue.push(callback);
		if (_loading) return;
		_loading = true;

		frappe.call({
			method: "frappe.client.get",
			args: { doctype: "Theme Settings", name: "Theme Settings" },
		}).then(function (r) {
			_settings = r?.message || {};
			_loading  = false;
			_queue.splice(0).forEach(function (fn) { fn(_settings); });
		}).catch(function () {
			_settings = {};
			_loading  = false;
			_queue.splice(0).forEach(function (fn) { fn(_settings); });
		});
	}

	function reloadSettings(callback) {
		_settings = null;
		_loading  = false;
		loadSettings(callback);
	}

	// ─── BUTTON DEFINITIONS ───────────────────────────────────────────────────
	// Each entry maps a Theme Settings checkbox to a label and the action
	// that should run when the user clicks the button in the form top bar.

	var BUTTONS = [
		{
			key:    "navbar_show_print",
			label:  "Print",
			action: function (frm) { frm.print_doc(); },
		},
		{
			key:    "navbar_show_assign",
			label:  "Assign To",
			action: function (frm) { frm.assign_to.add(); },
		},
		{
			key:    "navbar_show_attachments",
			label:  "Attachments",
			action: function (frm) { frm.attachments.new_attachment(); },
		},
		{
			key:    "navbar_show_share",
			label:  "Share",
			action: function (frm) { frm.shared.show(); },
		},
	];

	// ─── INJECT ───────────────────────────────────────────────────────────────

	function addButtonsToForm(frm) {
		if (!frm || !frm.doc || frm.doc.__islocal) return;

		loadSettings(function (s) {
			if (!s.hide_right_sidebar) return;

			BUTTONS.forEach(function (btn) {
				if (s[btn.key] != 1) return;
				// add_custom_button deduplicates by label — safe to call on
				// every refresh without creating duplicate buttons.
				frm.add_custom_button(__(btn.label), function () {
					btn.action(frm);
				});
			});
		});
	}

	// ─── HOOKS ────────────────────────────────────────────────────────────────

	function setup() {
		// — Primary hook —
		// "form-refresh" fires inside frappe.run_serially after the toolbar
		// is cleared. setTimeout(0) is a macrotask that waits for the entire
		// run_serially chain (including client-script refresh events) to
		// finish before we add our buttons.
		$(document).on("form-refresh", function (_, frm) {
			setTimeout(function () { addButtonsToForm(frm); }, 0);
		});

		// — Safety hook —
		// Some doctypes call frm.clear_custom_buttons() explicitly inside
		// their client scripts. We patch the prototype once so that whenever
		// this happens our buttons are immediately re-added.
		if (frappe.ui && frappe.ui.form && frappe.ui.form.Form) {
			var proto = frappe.ui.form.Form.prototype;
			if (proto.clear_custom_buttons && !proto._ft_form_btn_patched) {
				proto._ft_form_btn_patched = true;
				var _orig = proto.clear_custom_buttons;
				proto.clear_custom_buttons = function () {
					var result = _orig.apply(this, arguments);
					var self = this;
					setTimeout(function () { addButtonsToForm(self); }, 0);
					return result;
				};
			}
		}

		// — Live reload —
		// When the user saves Theme Settings, reload settings and re-inject
		// buttons into whatever form is currently open.
		frappe.realtime.on("doc_update", function (data) {
			if (data.doctype !== "Theme Settings") return;
			reloadSettings(function () {
				if (typeof cur_frm !== "undefined" && cur_frm) {
					cur_frm.clear_custom_buttons();
				}
			});
		});

		// — Already on a form —
		// Handle the case where the user landed directly on a form URL and
		// the form finished rendering before app_ready fired.
		if (typeof cur_frm !== "undefined" && cur_frm) {
			addButtonsToForm(cur_frm);
		}
	}

	// ─── BOOT ─────────────────────────────────────────────────────────────────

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
