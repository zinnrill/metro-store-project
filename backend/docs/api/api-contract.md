# API contract v3 — endpoint draft
Base /api/v1. Bearer Sanctum proposed. Response {success:true,message:"OK",data:...}; errors {success:false,message,errors?}. 401 unauthenticated, 403 forbidden, 404 inaccessible/missing, 409 state conflict, 422 validation, 429 throttled. IDs strings; whole IDR nonnegative integer (proposed), UTC ISO8601. List pagination page/per_page default20 max100; search q,type,category_id. Participant/owner checks apply. No client-supplied actor ID. Upload multipart. OAuth redirect/callback are browser flows; exchange uses single-use code. Detailed field schemas and examples pending review.

| Access | Method | Path | Request fields |
|---|---|---|---|
| public | GET | /health | — |
| public | POST | /auth/register | name,email,password,password_confirmation |
| public | POST | /auth/login | email,password,device_name? |
| public | POST | /auth/forgot-password | email |
| public | POST | /auth/reset-password | email,token,password,password_confirmation |
| public | GET | /auth/oauth/{provider}/redirect | — |
| public | GET | /auth/oauth/{provider}/callback | — |
| public | POST | /auth/oauth/exchange | code,device_name? |
| account | POST | /auth/logout | — |
| account | GET | /me | — |
| account | PATCH | /me | — |
| account | POST | /auth/email/verification-notification | — |
| account | POST | /auth/email/verify | code |
| account | POST | /auth/oauth/{provider}/link | — |
| account | DELETE | /auth/oauth/{provider}/link | — |
| account | POST | /me/deactivate | — |
| account | GET | /faculties | — |
| account | GET | /study-programs | — |
| account | GET | /organizations | — |
| account | PUT | /me/student-profile | nim,study_program_id,admission_year?,bio? |
| account | POST | /me/avatar | image |
| account | PUT | /me/privacy | privacy_settings |
| account | PUT | /me/organizations | organization_ids |
| account | PUT | /me/experiences | experiences |
| account | POST | /me/terms-acceptances | version |
| account | POST | /me/verifications | ktm |
| account | GET | /me/verifications | — |
| account | GET | /categories | — |
| account | GET | /listings | — |
| account | GET | /listings/{id} | — |
| verified | GET | /search | — |
| verified | POST | /listings | category_id,title,description,price,condition?,service_terms?,is_negotiable? |
| verified | PATCH | /listings/{id} | — |
| verified | DELETE | /listings/{id} | — |
| verified | POST | /listings/{id}/images | image |
| verified | DELETE | /listings/{id}/images/{imageId} | — |
| verified | GET | /me/saved-listings | — |
| verified | PUT | /me/saved-listings/{id} | — |
| verified | DELETE | /me/saved-listings/{id} | — |
| verified | GET | /need-requests | — |
| verified | GET | /need-requests/{id} | — |
| verified | POST | /need-requests | category_id,title,description,budget?,deadline_at,service_type?,duration?,needed_at? |
| verified | PATCH | /need-requests/{id} | — |
| verified | DELETE | /need-requests/{id} | — |
| verified | POST | /need-requests/{id}/images | image |
| verified | DELETE | /need-requests/{id}/images/{imageId} | — |
| verified | GET | /conversations | — |
| verified | POST | /conversations | listing_id? XOR need_request_id? |
| verified | GET | /conversations/{id}/messages | — |
| verified | POST | /conversations/{id}/messages | message_type,body?,image? |
| verified | PUT | /conversations/{id}/read | — |
| verified | POST | /conversations/{id}/offers | amount |
| verified | POST | /offers/{id}/respond | action,amount? |
| verified | GET | /campus-locations | — |
| verified | POST | /conversations/{id}/cod-schedules | campus_location_id? XOR custom_location?,scheduled_at,note? |
| verified | POST | /cod-schedules/{id}/respond | action |
| verified | GET | /deals | — |
| verified | GET | /deals/{id} | — |
| verified | POST | /deals/{id}/confirm | — |
| verified | GET | /calendar | — |
| verified | POST | /reports | reported_user_id? XOR listing_id? XOR need_request_id?,reason |
| verified | POST | /broadcasting/auth | — |
| account | GET | /notifications | — |
| account | GET | /notifications/unread-count | — |
| account | PUT | /notifications/{id}/read | — |
| account | PUT | /notifications/read-all | — |
| account | PUT | /device-tokens | token,platform |
| account | DELETE | /device-tokens/{id} | — |
| admin | GET | /admin/verifications | — |
| admin | GET | /admin/verifications/{id} | — |
| admin | POST | /admin/verifications/{id}/review | status,rejection_reason? |
| admin | GET | /admin/reports | — |
| admin | POST | /admin/reports/{id}/review | status |
| admin | POST | /admin/moderation | target_type,target_id,action,reason |
| admin | GET | /admin/moderation-logs | — |
