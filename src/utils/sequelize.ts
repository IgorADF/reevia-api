import { WhereOptions } from 'sequelize';
import { Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';

export async function createTx(sequelize: Sequelize | undefined | null) {
  if (sequelize) {
    return sequelize.transaction();
  }

  return undefined;
}

export async function commitTx(transaction: Transaction | undefined | null) {
  if (transaction) {
    await transaction.commit();
  }
}

export async function rollbackTx(transaction: Transaction | undefined | null) {
  if (transaction) {
    await transaction.rollback();
  }
}

export function filterArrayWithWhereObj<T>(
  array: T[],
  where?: WhereOptions,
): T[] {
  if (!where) {
    return array;
  }

  let filteredArray: T[] = structuredClone(array);

  const allKeys: Array<string | symbol> = [
    ...Object.keys(where),
    ...Object.getOwnPropertySymbols(where),
  ];

  for (const key of allKeys) {
    const value = (where as { [key: string | symbol]: unknown })[key];
    filteredArray = filteredArray.filter((e) => e[key as keyof T] === value);
  }

  return filteredArray;
}
