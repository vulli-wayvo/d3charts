/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import type { DBRow, NewRow, Row, StringKeyof } from '@/lib/core/common/ds/types/filter';
import logger from '@/lib/core/server/logger';
import { parseISO } from 'date-fns';
import type { PoolClient } from 'pg';
import { ulid } from 'ulidx';
import type { QueryResult } from './ds_types';
import { hasAccess } from './hasAccess';
import { getErrorMessage, UserError } from '@/lib/core/common/error';
import type { Attribute } from '@/lib/core/common/ds/types/Attribute';
import { queryDataSource } from './queryDataSource';
import type { Audit } from '@/lib/common/ds/types/core/Audit';
import { DataSources } from '../../../server/ds/defs';
import type { Session } from 'next-auth';

export async function postDataSource<T extends object>(
  client: PoolClient,
  session: Session,
  ds: DataSource<T>,
  rows: Row<T>[],
): Promise<QueryResult<T>> {
  if (!rows?.length) {
    throw new Error(`No rows to post for data source ${ds.id}`);
  }

  const start = Date.now();

  // Validate before post
  const { collect, result } = await validateBeforePost(client, session, ds, rows);
  if (result) {
    return result;
  }

  if (!collect) {
    throw new Error('Both collect and result cannot be None!');
  }

  // Group by and post
  const collect3 = await groupByAndPost(client, session, ds, collect);

  // Update record status
  for (const row of collect3) {
    // @ts-expect-error row._status can be I
    if (row._status === 'I' || row._status === 'U') {
      row._status = 'Q';
    }
  }

  // let sql: string | undefined;
  // let params: Values | undefined;
  // if (collect3.length > 0) {
  //   sql = collect3[0].sql;
  //   params = collect3[0].params;
  // }
  const elapsed = Date.now() - start;
  return { rows: collect3, elapsed };
}

async function validateBeforePost<T extends object>(
  _client: PoolClient,
  _session: Session,
  _ds: DataSource<T>,
  rows: Row<T>[],
): Promise<{ collect?: Row<T>[]; result?: QueryResult<T> }> {
  return { collect: rows };
}

async function groupByAndPost<T extends object>(
  client: PoolClient,
  session: Session,
  ds: DataSource<T>,
  rows: Row<T>[],
): Promise<DBRow<T>[]> {
  const deletedRows: DBRow<T>[] = [];
  const insertedRows: NewRow<T>[] = [];
  const updatedRows: DBRow<T>[] = [];
  const collect: DBRow<T>[] = [];

  for (const row of rows) {
    switch (row._status) {
      case 'D':
        if (!(await hasAccess(ds, session, 'Delete'))) {
          throw new Error(`Access denied! Delete denied for data source ${ds.id}`);
        }
        deletedRows.push(row);
        break;
      case 'I':
        if (!(await hasAccess(ds, session, 'Insert'))) {
          throw new Error(`Access denied! Insert denied for data source ${ds.id}`);
        }
        insertedRows.push(row);
        break;
      case 'U':
        if (!(await hasAccess(ds, session, 'Update'))) {
          throw new Error(`Access denied! Update denied for data source ${ds.id}`);
        }
        updatedRows.push(row);
        break;
      default:
        throw new Error(`Invalid record status '${row._status}' passed to post!`);
    }
  }

  if (insertedRows.length > 0) {
    const inserted = await insertMany(client, session, ds, insertedRows);
    collect.push(...inserted);
  }
  if (updatedRows.length > 0) {
    const updated = await updateMany(client, session, ds, updatedRows);
    collect.push(...updated);
  }
  if (deletedRows.length > 0) {
    const deleted = await deleteMany(client, session, ds, deletedRows);
    collect.push(...deleted);
  }

  return collect;
}

async function insertMany<T extends object>(
  client: PoolClient,
  session: Session,
  ds: DataSource<T>,
  insertedRows: NewRow<T>[],
): Promise<DBRow<T>[]> {
  if (ds.readOnly) {
    throw new Error('Data source is read only!');
  }
  let rows: DBRow<T>[] = insertedRows as unknown as DBRow<T>[];

  await populateDefaultValues(client, session, ds, rows);

  if (ds.beforeInsert) {
    const { rows: insertedRows, skipDML } = await ds.beforeInsert({
      rows,
      session,
      client,
    });
    if (skipDML) {
      return insertedRows.map((row) => ({
        ...row,
        _status: 'Q',
      }));
    }
    rows = insertedRows;
  }

  if (ds.type === 'Table') {
    const returningColumns: string[] = [];
    const insertColumns: string[] = [];

    for (const attr of ds.attributes) {
      const column = attr.column;
      if (column == null || attr.calculated || (!attr.insert && !attr.select)) {
        continue;
      }
      if (attr.auto || !attr.insert) {
        returningColumns.push(column);
        continue;
      }
      if (column === column.toLowerCase()) {
        insertColumns.push(column);
      } else {
        insertColumns.push(`"${column}"`);
      }
    }

    const params: unknown[] = [];
    let counter = 0;
    const binds: string[] = [];
    for (const row of rows) {
      const rowBinds: string[] = [];
      for (const attr of ds.attributes) {
        if (attr.column == null || attr.calculated || attr.auto || !attr.insert) {
          continue;
        }
        rowBinds.push(`\$${++counter}`);
        let val: unknown = row[attr.code];
        if (attr.type === 'Date' && val != null) {
          if (typeof val === 'string') {
            try {
              val = parseISO(val);
            } catch (error) {
              logger.error('Failed to parse date string:', val, error);
              throw new UserError(`Failed to parse date string: ${val}`);
            }
          } else if (!(val instanceof Date)) {
            logger.error('Expected a string or Date object, received:', typeof val);
            throw new UserError(`Expected a string or Date object, received: ${typeof val}`);
          }
        }
        if (val != null && attr.type === 'JSON') {
          val = JSON.stringify(val);
        }
        params.push(val);
      }
      binds.push(`(${rowBinds.join(', ')})`);
    }
    let sql = `INSERT INTO ${ds.schema ? `${ds.schema}.` : ''}${ds.tableName} (${insertColumns.join(', ')}) VALUES ${binds.join(', ')}`;
    if (returningColumns.length > 0) {
      sql += ` RETURNING ${returningColumns.join(', ')}`;
    }
    let result: QueryResult<T>;
    try {
      if (params.length > 32767) {
        throw new Error('Params length is greater than 32767!');
      }
      result = await client.query<DBRow<T>>(sql, params);
    } catch (e) {
      logger.error(getErrorMessage(e));
      logger.error('sql: ', sql);
      if (params.length < 20) {
        logger.error(`params: ${JSON.stringify(params)}`);
      } else {
        logger.error(`params: ${JSON.stringify(params.slice(0, 20))}...${params.length - 20} more`);
      }
      throw e;
    }

    const len = rows.length;
    let returnRows: DBRow<T>[] = [];
    for (let i = 0; i < len; i++) {
      const row = rows[i] as unknown as DBRow<T>;
      row._status = 'Q';
      const resultRow = result.rows[i];
      for (const attr of ds.attributes) {
        const column = attr.column;
        if (!attr.auto || column == null) {
          continue;
        }
        // @ts-expect-error column is valid in resultRow
        row[attr.code] = resultRow[column];
      }
      returnRows.push(row);
    }

    if (ds.afterInsert) {
      returnRows = await ds.afterInsert({ rows: returnRows, session, client });
    }

    return returnRows;
  }

  throw new Error(`Unsupported data source type! ${ds.type}`);
}

async function updateMany<T extends object>(
  client: PoolClient,
  session: Session,
  ds: DataSource<T>,
  _updatedRows: DBRow<T>[],
): Promise<DBRow<T>[]> {
  let localUpdatedRows = _updatedRows;
  if (ds.readOnly) {
    throw new Error('Data source is read only!');
  }
  await prepareForUpdate(client, session, ds, localUpdatedRows);
  if (ds.beforeUpdate) {
    const { rows, skipDML } = await ds.beforeUpdate({ rows: localUpdatedRows, session, client });
    if (skipDML) {
      return rows;
    }
    localUpdatedRows = rows;
  }
  populateWHOColumnsForUpdate(session, ds, localUpdatedRows);
  if (ds.type === 'Table') {
    const whereClause: string[] = [];
    const setClause: string[] = [];
    const updateColumns: string[] = [];

    for (const attr of ds.attributes) {
      const column = attr.column;
      if (column == null || attr.calculated) {
        continue;
      }
      if (attr.primary) {
        if (column === column.toLowerCase()) {
          whereClause.push(`t.${column} = v.${column}`);
        } else {
          whereClause.push(`t."${column}" = v."${column}"`);
        }
      } else if (!attr.update) {
        continue;
      } else {
        if (column === column.toLowerCase()) {
          setClause.push(`${column} = v.${column}`);
        } else {
          setClause.push(`"${column}" = v."${column}"`);
        }
      }
      if (column === column.toLowerCase()) {
        updateColumns.push(column);
      } else {
        updateColumns.push(`"${column}"`);
      }
    }

    if (whereClause.length === 0) {
      throw new UserError(`No primary attributes found for update in data source ${ds.id}`);
    }

    const params: unknown[] = [];
    let counter = 0;
    const binds: string[] = [];
    for (const row of localUpdatedRows) {
      const rowBinds: string[] = [];
      for (const attr of ds.attributes) {
        if (attr.column == null || attr.calculated || !attr.update) {
          continue;
        }
        let typeCast = '';
        if (attr.type === 'Date') {
          if (attr.excludeTime) {
            typeCast = '::DATE';
          } else {
            typeCast = '::TIMESTAMPTZ';
          }
        } else if (attr.type === 'Time') {
          typeCast = '::TIME';
        } else if (attr.type === 'Number') {
          if (attr.allowDecimals) {
            typeCast = '::numeric';
          } else {
            typeCast = '::integer';
          }
        } else if (attr.type === 'Boolean') {
          typeCast = '::boolean';
        } else if (attr.type === 'JSON') {
          typeCast = '::jsonb';
        }
        rowBinds.push(`\$${++counter}${typeCast}`);
        let val: unknown = row[attr.code];
        if (attr.type === 'Date' && val != null) {
          if (typeof val === 'string') {
            try {
              val = parseISO(val);
            } catch (error) {
              logger.error('Failed to parse date string:', val, error);
              throw new UserError(`Failed to parse date string: ${val}`);
            }
          } else if (!(val instanceof Date)) {
            logger.error('Expected a string or Date object, received:', typeof val);
            throw new UserError(`Expected a string or Date object, received: ${typeof val}`);
          }
        }
        if (val != null && attr.type === 'JSON') {
          val = JSON.stringify(val);
        }
        params.push(val);
      }
      binds.push(`(${rowBinds.join(', ')})`);
    }
    const sql = `UPDATE ${ds.schema ? `${ds.schema}.` : ''}${ds.tableName} AS t
      SET ${setClause.join(', ')}
      FROM (VALUES ${binds.join(', ')}) AS v(${updateColumns.join(', ')})
      WHERE ${whereClause.join(' AND ')}`;

    /* TODO
      WITH input_data AS (
  SELECT * FROM jsonb_to_recordset($1::jsonb) AS (
    created_by          INTEGER,
    creation_date       TIMESTAMPTZ,
    filters             JSONB,
    funding_ex          JSONB,
    impact_buy          TEXT,
    item_cost_type      JSONB,
    item_retail_type    JSONB,
    item_sell_type      JSONB,
    last_update_date    TIMESTAMPTZ,
    last_updated_by     INTEGER,
    margin              TEXT,
    order_in_dt_ex      JSONB,
    plan_id             TEXT,
    reflect_end_dt_ex   JSONB,
    reflect_rate_ex     JSONB,
    reflect_start_dt_ex JSONB,
    rule_id             INTEGER,
    type                TEXT,
    vendor_end_dt_ex    JSONB,
    vendor_rate_ex      JSONB,
    vendor_start_dt_ex  JSONB
  )
)
UPDATE plan_def_rules AS t
SET 
  created_by           = i.created_by,
  creation_date        = i.creation_date,
  filters              = i.filters,
  funding_ex           = i.funding_ex,
  impact_buy           = i.impact_buy,
  item_cost_type       = i.item_cost_type,
  item_retail_type     = i.item_retail_type,
  item_sell_type       = i.item_sell_type,
  last_update_date     = i.last_update_date,
  last_updated_by      = i.last_updated_by,
  margin               = i.margin,
  order_in_dt_ex       = i.order_in_dt_ex,
  plan_id              = i.plan_id,
  reflect_end_dt_ex    = i.reflect_end_dt_ex,
  reflect_rate_ex      = i.reflect_rate_ex,
  reflect_start_dt_ex  = i.reflect_start_dt_ex,
  type                 = i.type,
  vendor_end_dt_ex     = i.vendor_end_dt_ex,
  vendor_rate_ex       = i.vendor_rate_ex,
  vendor_start_dt_ex   = i.vendor_start_dt_ex
FROM input_data i
WHERE t.rule_id = i.rule_id;

      */

    try {
      await client.query<DBRow<T>>(sql, params);
    } catch (e) {
      logger.error(getErrorMessage(e));
      logger.error('sql: ', sql);
      logger.error(`params: ${JSON.stringify(params)}`);
      throw e;
    }

    if (ds.afterUpdate) {
      localUpdatedRows = await ds.afterUpdate({ rows: localUpdatedRows, session, client });
    }

    return localUpdatedRows;
  }

  throw new Error(`Unsupported data source type! ${ds.type}`);
}

async function deleteMany<T extends object>(
  client: PoolClient,
  session: Session,
  ds: DataSource<T>,
  _deletedRows: DBRow<T>[],
): Promise<DBRow<T>[]> {
  let localDeletedRows = _deletedRows;
  if (ds.readOnly) {
    throw new Error('Data source is read only!');
  }
  if (ds.beforeDelete) {
    localDeletedRows = await ds.beforeDelete({ rows: localDeletedRows, session, client });
  }

  if (ds.type === 'Table') {
    const pkColumns: string[] = [];

    for (const attr of ds.attributes) {
      const column = attr.column;
      if (column == null || !attr.primary) {
        continue;
      }
      if (column === column.toLowerCase()) {
        pkColumns.push(column);
      } else {
        pkColumns.push(`"${column}"`);
      }
    }

    const params: unknown[] = [];
    let counter = 0;
    const binds: string[] = [];
    for (const row of localDeletedRows) {
      const rowBinds: string[] = [];
      for (const attr of ds.attributes) {
        const column = attr.column;
        if (column == null || !attr.primary) {
          continue;
        }
        rowBinds.push(`\$${++counter}`);
        params.push(row[attr.code]);
      }
      binds.push(`(${rowBinds.join(', ')})`);
    }
    const sql = `DELETE FROM ${ds.schema ? `${ds.schema}.` : ''}${ds.tableName} 
      WHERE (${pkColumns.join(', ')})
      IN (${binds.join(', ')})`;
    try {
      await client.query<DBRow<T>>(sql, params);
    } catch (e) {
      logger.error(getErrorMessage(e));
      logger.error('sql: ', sql);
      logger.error(`params: ${JSON.stringify(params)}`);
      throw e;
    }
    // console.log('multi delete results', result);
    if (ds.afterDelete) {
      localDeletedRows = await ds.afterDelete({ rows: localDeletedRows, session, client });
    }
    return localDeletedRows;
  }

  throw new Error(`Unsupported data source type! ${ds.type}`);
}

async function populateDefaultValues<T extends object>(
  _client: PoolClient,
  session: Session,
  ds: DataSource<T>,
  rows: DBRow<T>[],
) {
  for (const row of rows) {
    for (const attr of ds.attributes) {
      if (['createdAt', 'updatedAt', 'lastUpdateDate', 'creationDate'].includes(attr.code)) {
        // @ts-expect-error row[attr.code] is valid
        row[attr.code] = new Date().toISOString();
      } else if (['createdBy', 'updatedBy', 'lastUpdatedBy'].includes(attr.code)) {
        if (attr.type === 'Number') {
          if (session.user.userId == null) {
            throw new UserError('User ID is required to populate createdBy or updatedBy attribute!');
          }
          // @ts-expect-error row[attr.code] is valid
          row[attr.code] = session.user.userId;
        } else {
          // @ts-expect-error row[attr.code] is valid
          row[attr.code] = session.user.userName;
        }
      } else if (attr.defaultValue) {
        const defaultValue = attr.defaultValue.toUpperCase();
        const hasValue = row[attr.code] != null;
        switch (defaultValue) {
          case 'UUID':
          case 'ULID':
            if (!hasValue) {
              // @ts-expect-error row[attr.code] is valid
              row[attr.code] = ulid();
            }
            break;
          case 'SYSDATE':
          case 'CURRENT_TIMESTAMP':
          case 'CURRENT_DATE':
            if (!hasValue) {
              // @ts-expect-error row[attr.code] is valid
              row[attr.code] = new Date().toISOString();
            }
            break;
          case 'USER':
          case 'USER_NAME':
            // @ts-expect-error row[attr.code] is valid
            row[attr.code] = session.user.userName;
            break;
          case 'USER_ID':
            // @ts-expect-error row[attr.code] is valid
            row[attr.code] = session.user.userId;
            break;
          default:
            if (!hasValue) {
              switch (attr.type) {
                case 'Boolean':
                  // @ts-expect-error row[attr.code] is valid
                  row[attr.code] = defaultValue !== 'FALSE';
                  break;
                case 'Number':
                  // @ts-expect-error row[attr.code] is valid
                  row[attr.code] = Number(attr.defaultValue);
                  break;
                case 'JSON':
                  row[attr.code] = JSON.parse(attr.defaultValue);
                  break;
                default:
                  // @ts-expect-error row[attr.code] is valid
                  row[attr.code] = attr.defaultValue;
              }
            }
        }
      }
      if (!attr.optional && !attr.auto && row[attr.code] == null) {
        throw new Error(`Missing value for mandatory attribute ${ds.id}.${attr.name}!`);
      }
    }
  }
}

function validateRowForUpdateOrDelete<T extends object>(ds: DataSource<T>, row: DBRow<T>, a: Attribute<T>) {
  if ((a.update && !a.optional) || a.primary) {
    if (row[a.code] == null) {
      throw new Error(`Missing value for mandatory attribute ${ds.id}.${a.name}!`);
    }
  }
}

async function prepareForUpdate<T extends object>(
  client: PoolClient,
  session: Session,
  ds: DataSource<T>,
  rows: DBRow<T>[],
) {
  const readOnlyColumns: StringKeyof<T>[] = [];
  const pkAttributes: Attribute<T>[] = [];
  const auditAttributes: Attribute<T>[] = [];
  for (const attr of ds.attributes) {
    if (attr.primary) {
      pkAttributes.push(attr);
    }
    if (!attr.update && !attr.primary) {
      readOnlyColumns.push(attr.code);
    }
    if (attr.audit && attr.update) {
      auditAttributes.push(attr);
    }
  }
  const updatedByAttr = ds.attributes.find((a) => a.code === 'updatedBy' || a.code === 'lastUpdatedBy');
  const updatedAtAttr = ds.attributes.find((a) => a.code === 'updatedAt' || a.code === 'lastUpdateDate');
  if (!updatedByAttr || !updatedAtAttr) {
    throw new UserError(`Data source ${ds.id} has no updatedBy or updatedAt attribute!`);
  }
  for (const row of rows) {
    for (const attr of ds.attributes) {
      validateRowForUpdateOrDelete(ds, row, attr);
    }
    if (!ds.skipQueryForUpdate) {
      const data: Partial<T> = {};
      const pkValue: string[] = [];
      for (const attr of pkAttributes) {
        data[attr.code] = row[attr.code];
        const value = row[attr.code];
        if (value == null) {
          throw new UserError(`Primary key attribute ${ds.id}.${attr.name} cannot be null!`);
        }
        pkValue.push(typeof value === 'string' ? value : String(value));
      }
      const result = await queryDataSource(client, session, ds, { data });
      if (result.rows.length === 0) {
        throw new UserError(`Record not found for update in data source ${ds.id}!`);
      }
      if (result.rows.length > 1) {
        throw new UserError(
          `Multiple records found for update in data source ${ds.id} matching primary key values ${JSON.stringify(data)}!`,
        );
      }
      const dbRow = result.rows[0];
      let dbUpdatedAt = dbRow[updatedAtAttr.code];
      if (dbUpdatedAt == null) {
        throw new UserError(`Record has no updatedAt attribute in data source ${ds.id}!`);
      }
      if (dbUpdatedAt instanceof Date) {
        // @ts-expect-error string ok
        dbUpdatedAt = dbUpdatedAt.toISOString();
      }
      let updatedAt = row[updatedAtAttr.code];
      if (updatedAt instanceof Date) {
        // @ts-expect-error string ok
        updatedAt = updatedAt.toISOString();
      }
      const dbUpdatedBy = dbRow[updatedByAttr.code];
      if (dbUpdatedAt !== updatedAt) {
        throw new UserError(
          `Record has been updated by ${dbUpdatedBy} since it was read! Last updated at ${dbUpdatedAt}! You read it at ${updatedAt}!`,
        );
      }
      for (const code of readOnlyColumns) {
        row[code] = dbRow[code];
      }
      const auditRows: NewRow<Audit>[] = [];
      for (const attr of auditAttributes) {
        let oldValue = dbRow[attr.code];
        if (attr.type === 'Date' && oldValue instanceof Date) {
          // @ts-expect-error oldValue is valid
          oldValue = oldValue.toISOString();
        }
        const newValue = row[attr.code];
        if (oldValue === newValue) {
          continue;
        }
        const auditRow: NewRow<Audit> = {
          datasourceId: ds.id,
          pkValue: pkValue.join(':'),
          attributeCode: attr.code,
          valueType: attr.type,
          updatedAt: new Date().toISOString(),
          updatedBy: session.user.userName,
          _status: 'I',
        };
        if (oldValue != null) {
          switch (attr.type) {
            case 'Number':
              if (typeof oldValue === 'number') {
                auditRow.oldDoubleValue = oldValue;
                auditRow.valueType = 'Number';
              } else {
                throw new UserError(
                  `Invalid value ${oldValue} of type ${typeof oldValue} for attribute ${ds.id}.${attr.name}!`,
                );
              }
              break;
            case 'Date':
              if (typeof oldValue === 'string') {
                auditRow.oldDatetimeValue = oldValue;
                auditRow.valueType = 'Date';
              } else {
                throw new UserError(
                  `Invalid value ${oldValue} of type ${typeof oldValue} for attribute ${ds.id}.${attr.name}!`,
                );
              }
              break;
            default: {
              const stringValue = typeof oldValue === 'string' ? oldValue : String(oldValue);
              if (stringValue.length > 512) {
                auditRow.oldClobValue = stringValue;
                auditRow.valueType = 'CLOB';
              } else {
                auditRow.oldStringValue = stringValue;
                auditRow.valueType = 'String';
              }
              break;
            }
          }
        }
        if (newValue != null) {
          switch (attr.type) {
            case 'Number':
              if (typeof newValue === 'number') {
                auditRow.newDoubleValue = newValue;
                auditRow.valueType = 'Number';
              } else {
                throw new UserError(
                  `Invalid value ${newValue} of type ${typeof newValue} for attribute ${ds.id}.${attr.name}!`,
                );
              }
              break;
            case 'Date':
              if (typeof newValue === 'string') {
                auditRow.newDatetimeValue = newValue;
                auditRow.valueType = 'Date';
              } else if (newValue instanceof Date) {
                auditRow.newDatetimeValue = newValue.toISOString();
                auditRow.valueType = 'Date';
              } else {
                throw new UserError(
                  `Invalid value ${newValue} of type ${typeof newValue} for attribute ${ds.id}.${attr.name}!`,
                );
              }
              break;
            default: {
              const stringValue = typeof newValue === 'string' ? newValue : String(newValue);
              if (stringValue.length > 512) {
                auditRow.newClobValue = stringValue;
                auditRow.valueType = 'CLOB';
              } else {
                auditRow.newStringValue = stringValue;
                auditRow.valueType = 'String';
              }
              break;
            }
          }
        }
        auditRows.push(auditRow);
      }
      await postDataSource(client, session, DataSources.Audit, auditRows);
    }
  }
}

function populateWHOColumnsForUpdate<T extends object>(session: Session, ds: DataSource<T>, rows: DBRow<T>[]) {
  const updatedByAttr = ds.attributes.find((a) => a.code === 'updatedBy' || a.code === 'lastUpdatedBy');
  const updatedAtAttr = ds.attributes.find((a) => a.code === 'updatedAt' || a.code === 'lastUpdateDate');
  if (!updatedByAttr || !updatedAtAttr) {
    throw new UserError(`Data source ${ds.id} has no updatedBy or updatedAt attribute!`);
  }
  for (const row of rows) {
    if (updatedByAttr?.type === 'Number') {
      if (session.user.userId == null) {
        throw new UserError('User ID is required to populate updatedBy attribute!');
      }
      // @ts-expect-error row[attr.code] is valid
      row[updatedByAttr.code] = session.user.userId;
    } else {
      // @ts-expect-error row[attr.code] is valid
      row[updatedByAttr.code] = session.user.userName;
    }
    if (updatedAtAttr) {
      // @ts-expect-error row[attr.code] is valid
      row[updatedAtAttr.code] = new Date().toISOString();
    }
  }
}
// async function validateOne<T extends object>(
//   client: PoolClient,
//   session: Session,
//   ds: DataSource<T>,
//   validateRow: Row<T>,
// ): Promise<Row<T>> {
//   if (ds.validateOne) {
//     return ds.validateOne(validateRow, session, client);
//   }
//   return validateRow;
// }
