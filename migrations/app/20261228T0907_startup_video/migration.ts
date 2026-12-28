#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b88c0f07f57cac8315045feac5d6c1f40069d3aca75b5567e79a9377b9744eba/contract';
import startContract from '../../snapshots/b88c0f07f57cac8315045feac5d6c1f40069d3aca75b5567e79a9377b9744eba/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/cdad599e5ddbf340439c7af003bc25486bd94c036694c00cbec698f03c34556a/contract';
import endContract from '../../snapshots/cdad599e5ddbf340439c7af003bc25486bd94c036694c00cbec698f03c34556a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Startup',
        column: col('videoUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
