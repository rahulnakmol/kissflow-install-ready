# Spike results

Written Mon 14 Dec 2026, 14:04 IST. The 13:00 results checkpoint was missed while Kissflow was down. These are the results.

App: ZZ Spike. Mock: https://install-ready-sap-5124.apps.grok.bot. Install Ready is not created.

| Spike | Result | Fallback | Evidence |
|---|---|---|---|
| S1 Remote lookup `/v1/availability` | Pass. Test API 200. The live response includes `optionsSummary`. `Stock_check.extractText("$.recommendedOption", 1)` outputs `Transfer`. | None. The lookup stayed a remote lookup. Kissflow blocks Test API while a formula depends on the field, so the formula was cleared, the API retested, and the same formula saved again. | `evidence/F1.2-remote-lookup.png` |
| S2 HTTP POST `/v1/postings` | Pass. Output includes `sapDocument` `4900018001`, `replayed` false, qty 180. Kissflow does not show the status code. The journal had that transfer, then the mock was reset. | "Make an HTTP call (Custom)". The plain HTTP POST action has no raw JSON body. | `evidence/F1.3-http-post.png` |
| S3 Formula after an integration update | Pass. Production list shows Source qty 90 and Doubled 180 without opening the row. Formula remains `Source_qty * 2`. | None. The integration did not write Doubled. The connector listed no dataforms until ZZ Spike was deployed, and it reads production rows. | `evidence/F1.4-formula.png` |
| S4 Step assigned to a role | Pass. Close is assigned to Spike crew. | None. The step was not assigned to Rahul by name. | `evidence/F1.5-same-user-steps.png` |
| S4b Same login completes the next step | Pass. Rahul started the item and submitted Close from My items. | None. | `evidence/F1.5-same-user-steps.png` |
| S5 Field hidden on one step, shown on the next | Pass. Crew note is Hidden on Start and Editable on Close. The start form showed only Note. Close showed Crew note for the same user. | None. No section visibility rule. The word typed into Crew note did not save on the completed item. | `evidence/F1.6-step-fields.png` |
| S6 double-pipe or inside IF() | Pass. The Or check formula saved with no error. Evaluate returned yes for Source qty 90. | None. F3.4 uses the spec Readiness formula, not the nested fallback. | `evidence/F1.6b-formula-or.png` |

## What the build will use

- Remote lookup for availability, with the formula above.
- Custom HTTP call for the SAP post, with `X-API-Key` and `Idempotency-Key`.
- A formula on a dataform does recalculate after an integration updates the source field. Show it from the list.
- Assign process steps to roles. Rahul, the only login, can complete the later step from My items.
- Use step field permissions to hide and show fields. Do not rely on a typed value in a field that was hidden on the previous step until that is checked again on the real form.
- Use `||` inside `IF()` for Readiness.

The suggestion stays a plain rule. Nothing in these spikes labels it AI.
