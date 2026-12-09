-- Trigger functions are never called directly.
revoke execute on function public.seed_desk_clearances() from public, anon, authenticated;
revoke execute on function public.issue_certificate_if_cleared() from public, anon, authenticated;
revoke execute on function public.link_auth_user() from public, anon, authenticated;
-- Only signed-in students can answer a hold.
revoke execute on function public.submit_hold_response(text, text, text, int, text) from public, anon;
grant execute on function public.submit_hold_response(text, text, text, int, text) to authenticated;
