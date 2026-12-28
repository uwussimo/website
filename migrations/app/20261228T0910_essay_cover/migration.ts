#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0cfe058757fa573069e772124b9dfc4e3265cd7a2a299ca10ac885d9bb929bda/contract';
import endContract from '../../snapshots/0cfe058757fa573069e772124b9dfc4e3265cd7a2a299ca10ac885d9bb929bda/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cdad599e5ddbf340439c7af003bc25486bd94c036694c00cbec698f03c34556a/contract';
import startContract from '../../snapshots/cdad599e5ddbf340439c7af003bc25486bd94c036694c00cbec698f03c34556a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Essay',
        column: col('coverId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
