#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/52bc19037310afc6386daaaa3fa38648e4001df2088855e37a370bd8a1f336e8/contract';
import startContract from '../../snapshots/52bc19037310afc6386daaaa3fa38648e4001df2088855e37a370bd8a1f336e8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b88c0f07f57cac8315045feac5d6c1f40069d3aca75b5567e79a9377b9744eba/contract';
import endContract from '../../snapshots/b88c0f07f57cac8315045feac5d6c1f40069d3aca75b5567e79a9377b9744eba/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Startup',
        column: col('cofounders', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Startup',
        column: col('instagramUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
