#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/52bc19037310afc6386daaaa3fa38648e4001df2088855e37a370bd8a1f336e8/contract';
import endContract from '../../snapshots/52bc19037310afc6386daaaa3fa38648e4001df2088855e37a370bd8a1f336e8/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a25b568d808cd4c803da014b0dc128756eb2604d9591f9ae501306789b7b1c3f/contract';
import startContract from '../../snapshots/a25b568d808cd4c803da014b0dc128756eb2604d9591f9ae501306789b7b1c3f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Startup',
        column: col('appStoreUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Startup',
        column: col('playStoreUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
