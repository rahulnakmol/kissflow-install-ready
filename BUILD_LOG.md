# Build log

| Time (IST) | Task | Result | Evidence |
|---|---|---|---|
| Mon 14 Dec 09:45 | F0.1 | pass: `npm run setup` printed PASS setup; mock tests 10 pass, 0 fail | evidence/F0.1-setup.txt |
| Mon 14 Dec 09:45 | F0.2 | skipped: cloud agent, hosted mock is F0.7. No tunnel on this VM. | |
| Mon 14 Dec 10:01 | F0.7 | pass: app live, GET /health 200. Availability with the local key is 401, so F0.8 is not started. | evidence/F0.7-app.txt |
