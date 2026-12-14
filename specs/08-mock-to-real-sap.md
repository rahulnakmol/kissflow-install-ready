# From mock to real SAP

## 7. From mock to real SAP

| Mock route | Likely SAP S/4HANA service | Owner of the truth |
|---|---|---|
| `GET /v1/availability` | `API_MATERIAL_STOCK_SRV` | SAP MM |
| `STOCK_TRANSFER`, `GOODS_ISSUE` | `API_MATERIAL_DOCUMENT_SRV` | SAP MM |
| `PURCHASE_REQ` | `API_PURCHASEREQ_PROCESS_SRV` | SAP MM |
| `QUALITY_NOTIFICATION` | Confirm with the SAP QM team | SAP QM |
| Job dates and quantities | `API_PRODUCTION_ORDER_2_SRV` where production drives supply | SAP PP |

These names are from general SAP knowledge and must be confirmed against the customer's release. Kissflow lists an S/4HANA connector. An older ECC system would need a gateway or middleware in between.

