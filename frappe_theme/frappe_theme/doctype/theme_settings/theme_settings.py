import frappe
from frappe.model.document import Document


class ThemeSettings(Document):
	# begin: auto-generated types
	# This code is auto-generated. Do not modify anything in this block.

	from frappe.types import DF

	bg_canvas: DF.Color | None
	bg_muted: DF.Color | None
	bg_surface: DF.Color | None
	border_default: DF.Color | None
	font_size: DF.Literal["Small", "Medium", "Large"]
	hide_form_footer: DF.Check
	hide_left_sidebar: DF.Check
	hide_right_sidebar: DF.Check
	left_sidebar_bg: DF.Color | None
	left_sidebar_main_icon_bg: DF.Color | None
	left_sidebar_sub_icons_color: DF.Color | None
	left_sidebar_subtext_color: DF.Color | None
	left_sidebar_text_color: DF.Color | None
	navbar_show_assign: DF.Check
	navbar_show_attachments: DF.Check
	navbar_show_print: DF.Check
	navbar_show_share: DF.Check
	section_header: DF.Color | None
	sidebar_active_gradient_end: DF.Color | None
	sidebar_active_gradient_start: DF.Color | None
	text_inverse: DF.Color | None
	text_muted: DF.Color | None
	text_primary: DF.Color | None
	theme_primary: DF.Color | None
	theme_primary_hover: DF.Color | None
	theme_secondary: DF.Color | None
	theme_secondary_hover: DF.Color | None
	# end: auto-generated types

	def on_update(self) -> None:
		"""Broadcast a realtime event so all open browser sessions can react immediately."""
		frappe.publish_realtime(
			"theme_settings_changed",
			{"hide_right_sidebar": 1 if self.get("hide_right_sidebar") else 0},
		)
