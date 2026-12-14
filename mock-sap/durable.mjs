// One JSON row, read and written inside a transaction, so restarts and a second instance
// keep the journal, stock and idempotency keys. Response shapes stay in sap-mock.mjs.
import { memoryStore, seedState } from "./sap-mock.mjs";
import { withState } from "./db.mjs";

const seedJson = JSON.stringify(seedState());

export function durableStore() {
  return {
    transaction(fn) {
      return withState(async (db) => {
        await db.query(
          "insert into mock_state (id, state) values (1, $1::jsonb) on conflict (id) do nothing",
          [seedJson],
        );
        const rows = await db.query("select state from mock_state where id = 1 for update");
        const raw = rows[0]?.state;
        const state = typeof raw === "string" ? JSON.parse(raw) : raw;
        const mem = memoryStore(state);
        const result = await fn(mem);
        await db.query("update mock_state set state = $1::jsonb where id = 1", [JSON.stringify(mem.snapshot())]);
        return result;
      });
    },
  };
}
