 # Project architecture

- Blog pages share `PostEditor` for admin and on-page editing; authorization is enforced by database policies so both entry points have identical permissions.
- Resolve permissions exclusively through user_roles; role changes use the admin-validated set_user_role RPC so profile fields cannot grant privileges.
- Keep the Airtable distribution workspace behind AdminRoute; former vendor dashboards and store routes are removed.
