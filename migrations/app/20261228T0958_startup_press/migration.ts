#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/0cfe058757fa573069e772124b9dfc4e3265cd7a2a299ca10ac885d9bb929bda/contract';
import startContract from '../../snapshots/0cfe058757fa573069e772124b9dfc4e3265cd7a2a299ca10ac885d9bb929bda/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e1279892abda5efa1dc812b0e6a761c67ba5b1d863ee8da41f6ec87fea6b155d/contract';
import endContract from '../../snapshots/e1279892abda5efa1dc812b0e6a761c67ba5b1d863ee8da41f6ec87fea6b155d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Startup',
        column: col('press', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
