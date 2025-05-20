/* Copyright (c) 2024-present Wayvo Corp. */

import type { DBType } from '@/lib/core/common/ds/types/DBType';
import type { DataSource, TableDataSource } from '@/lib/core/common/ds/types/DataSource';
import type { TF, YN } from '@/lib/core/common/ds/types/YN';
import {
  isBooleanType,
  isDateType,
  isNumberType,
  isStringType,
  isTFType,
  isYNType,
  unwrapFilter,
  type UnwrappedFilter,
} from '@/lib/core/common/ds/types/attribute-utils';
import {
  type Aggregate,
  type AllOperators,
  type BooleanFilterOperators,
  type DateFilterOperators,
  type FilterEntry,
  isBooleanFilterOperator,
  isDateFilterOperator,
  isMultiDateFilterOperator,
  isMultiNumberFilterOperator,
  isMultiStringFilterOperator,
  isNumberFilterOperator,
  isStringFilterOperator,
  isYNFilterOperator,
  type MultiDateFilterOperators,
  type MultiNumberFilterOperators,
  type MultiStringFilterOperators,
  type NestedFilter,
  type NumberFilterOperators,
  type Query,
  type StringFilterOperators,
  type StringKeyof,
  type TFFilterOperators,
  type TreeOptions,
  type YNFilterOperators,
} from '@/lib/core/common/ds/types/filter';
import { keys } from '@/lib/core/common/isEmpty';
import logger from '@/lib/core/server/logger';
import { addDays, isValid } from 'date-fns';
import type { Attribute } from '../../common/ds/types/Attribute';

function getAttribute<T extends object>(ds: DataSource<T>, attr: StringKeyof<T>): Attribute<T> | undefined {
  return ds.attributes.find((a) => a.code === attr);
}

function getPKAttributes<T extends object>(ds: DataSource<T>): Attribute<T>[] {
  return ds.attributes.filter((a) => a.primary);
}

export enum DateExtraTypes {
  DayOfMonth = 'DayOfMonth',
  DayOfWeek = 'DayOfWeek',
  DayOfYear = 'DayOfYear',
  Month = 'Month',
  Quarter = 'Quarter',
  Year = 'Year',
}

function isNestedFilter<T>(filter: FilterEntry<T>): filter is NestedFilter<T> {
  return 'allof' in filter || 'anyof' in filter || 'noneof' in filter;
}

function quoteColumnName<T extends object>(attr: Attribute<T>, columnQuoteChar: string, _dbType: DBType): string {
  if (!attr.column) {
    throw new Error('Column name is missing');
  }
  if (attr.calculated) {
    return attr.column;
  } else {
    return `x.${columnQuoteChar}${attr.column}${columnQuoteChar}`;
  }
}

export class QueryBuilder<T extends object> {
  private dbType: DBType;
  private dataSource: TableDataSource<T>;
  private fetchDistinct: boolean;
  private fromClause: string[];
  private fullSql: string | null;
  private fullCountSql: string | null;
  private groupByClause: string[];
  private havingClause: string[];
  private limit: number;
  private offset: number;
  private orderBy: string[];
  private params: unknown[];
  private countParams: unknown[];
  private countOnly: boolean;
  private selectAttributes: Attribute<T>[];
  private selectClause: string[];
  skipPagination: boolean;
  private whereClause: string[];
  private aliasQuoteChar: string;
  private columnQuoteChar: string;
  private selectedRefAliases: string[];
  private treeOptions?: TreeOptions<T>;
  private parentRow?: T & { level: number; path: string[]; hasChildren: boolean };

  constructor(dataSource: DataSource<T>, dbType: DBType = 'Postgres') {
    this.dbType = dbType;
    if (dataSource.type !== 'Table') {
      throw new Error('Cannot create QueryBuilder for non-table data source');
    }
    this.dataSource = dataSource;
    this.fetchDistinct = false;
    this.fromClause = [];
    this.fullSql = null;
    this.fullCountSql = null;
    this.groupByClause = [];
    this.havingClause = [];
    this.limit = 20;
    this.offset = 0;
    this.orderBy = [];
    this.params = [];
    this.countParams = [];
    this.selectAttributes = [];
    this.selectClause = [];
    this.skipPagination = false;
    this.whereClause = [];
    this.aliasQuoteChar = this.getAliasQuoteChar(dbType);
    this.columnQuoteChar = this.getColumnQuoteChar(dbType);
    this.selectedRefAliases = [];
    this.countOnly = false;
  }

  private getAliasQuoteChar(dbType: DBType): string {
    switch (dbType) {
      case 'MySQL':
        return '`';
      case 'Postgres':
      case 'Oracle':
        return '"';
      default:
        return "'";
    }
  }

  private getColumnQuoteChar(dbType: DBType): string {
    switch (dbType) {
      case 'MySQL':
        return '`';
      case 'Postgres':
      case 'Oracle':
        return '"';
      default:
        return '';
    }
  }

  private build(): string {
    let query = '';
    if (this.treeOptions && !this.treeOptions.lazyLoad) {
      const recursiveSQL: string[] = [];
      const childAttribute = getAttribute(this.dataSource, this.treeOptions.childAttribute);
      if (!childAttribute) {
        throw new Error(`Child attribute ${this.treeOptions.childAttribute} not found`);
      }
      const parentAttribute = getAttribute(this.dataSource, this.treeOptions.parentAttribute);
      if (!parentAttribute) {
        throw new Error(`Parent attribute ${this.treeOptions.parentAttribute} not found`);
      }
      recursiveSQL.push('WITH RECURSIVE tree AS (\n');
      recursiveSQL.push(`SELECT 0 AS level,`);
      recursiveSQL.push(`ARRAY[`);
      this.appendColumnName(childAttribute, recursiveSQL, this.columnQuoteChar);
      recursiveSQL.push(`::text] AS path,`);
      recursiveSQL.push(
        `EXISTS (SELECT 1 FROM ${this.dataSource.schema ? `${this.dataSource.schema}.` : ''}"${this.dataSource.tableName}" AS child\n WHERE `,
      );
      this.appendColumnName(parentAttribute, recursiveSQL, this.columnQuoteChar, 'child');
      recursiveSQL.push(` = `);
      this.appendColumnName(childAttribute, recursiveSQL, this.columnQuoteChar);
      recursiveSQL.push(`) AS ${this.aliasQuoteChar}hasChildren${this.aliasQuoteChar},\n`);
      recursiveSQL.push(this.selectClause.join(''));
      recursiveSQL.push(`\nFROM ${this.fromClause.join('')}\n`);
      recursiveSQL.push('WHERE ');
      this.appendColumnName(parentAttribute, recursiveSQL, this.columnQuoteChar);
      recursiveSQL.push(' IS NULL');
      if (this.whereClause.length) {
        recursiveSQL.push(` AND (${this.whereClause.join('')})`);
      }
      recursiveSQL.push('\nUNION ALL\n');
      recursiveSQL.push('SELECT t.level + 1 AS level,');
      recursiveSQL.push(`t.path || `);
      this.appendColumnName(childAttribute, recursiveSQL, this.columnQuoteChar);
      recursiveSQL.push(`::text AS path,`);
      recursiveSQL.push(
        `EXISTS (SELECT 1 FROM ${this.dataSource.schema ? `${this.dataSource.schema}.` : ''}"${this.dataSource.tableName}" AS child\n WHERE `,
      );
      this.appendColumnName(parentAttribute, recursiveSQL, this.columnQuoteChar, 'child');
      recursiveSQL.push(` = `);
      this.appendColumnName(childAttribute, recursiveSQL, this.columnQuoteChar);
      recursiveSQL.push(`) AS ${this.aliasQuoteChar}hasChildren${this.aliasQuoteChar},\n`);
      recursiveSQL.push(this.selectClause.join(''));
      recursiveSQL.push(`\nFROM ${this.fromClause.join('')}\n`);
      recursiveSQL.push('JOIN tree t ON ');
      this.appendColumnName(parentAttribute, recursiveSQL, this.columnQuoteChar);
      recursiveSQL.push(` = t.${this.columnQuoteChar}${this.treeOptions.childAttribute}${this.columnQuoteChar}`);
      if (this.whereClause.length) {
        recursiveSQL.push(`\nWHERE ${this.whereClause.join('')}`);
      }
      recursiveSQL.push('\n)');
      recursiveSQL.push(`\nSELECT * FROM tree`);
      recursiveSQL.push('\nORDER BY path');
      query = recursiveSQL.join('');
    } else {
      query = 'SELECT ';
      if (this.fetchDistinct) {
        query += 'DISTINCT ';
      }
      let childAttribute: Attribute<T> | undefined;
      let parentAttribute: Attribute<T> | undefined;
      if (this.treeOptions?.lazyLoad) {
        childAttribute = getAttribute(this.dataSource, this.treeOptions.childAttribute);
        if (!childAttribute) {
          throw new Error(`Child attribute ${this.treeOptions.childAttribute} not found`);
        }
        parentAttribute = getAttribute(this.dataSource, this.treeOptions.parentAttribute);
        if (!parentAttribute) {
          throw new Error(`Parent attribute ${this.treeOptions.parentAttribute} not found`);
        }
        const recursiveSQL: string[] = [];
        if (this.parentRow) {
          recursiveSQL.push(`${this.parentRow.level + 1} AS level,`);
        } else {
          recursiveSQL.push(`0 AS level,`);
        }
        recursiveSQL.push(
          ` EXISTS (SELECT 1 FROM ${this.dataSource.schema ? `${this.dataSource.schema}.` : ''}"${this.dataSource.tableName}" AS child\n WHERE `,
        );
        this.appendColumnName(parentAttribute, recursiveSQL, this.columnQuoteChar, 'child');
        recursiveSQL.push(` = `);
        this.appendColumnName(childAttribute, recursiveSQL, this.columnQuoteChar);
        recursiveSQL.push(`) AS ${this.aliasQuoteChar}hasChildren${this.aliasQuoteChar},\n`);
        query += recursiveSQL.join('');
      }
      query += `${this.selectClause.join('')} FROM ${this.fromClause.join('')}`;
      if (this.whereClause.length) {
        query += this.treeOptions?.lazyLoad
          ? ` WHERE (${this.whereClause.join('')})`
          : ` WHERE ${this.whereClause.join('')}`;
        if (this.treeOptions?.lazyLoad) {
          const recursiveSQL: string[] = [' AND '];
          if (!parentAttribute) {
            throw new Error(`Parent attribute ${this.treeOptions.parentAttribute} not found`);
          }
          this.appendColumnName(parentAttribute, recursiveSQL, this.columnQuoteChar);
          if (this.parentRow) {
            recursiveSQL.push(` = $${this.params.length + 1}`);
            this.params.push(this.parentRow[this.treeOptions.childAttribute]);
          } else {
            recursiveSQL.push(` IS NULL`);
          }
          query += recursiveSQL.join('');
        }
      }
      if (this.groupByClause.length) {
        query += ` GROUP BY ${this.groupByClause.join('')}`;
      }
      if (this.havingClause.length) {
        query += ` HAVING ${this.havingClause.join('')}`;
      }
      if (this.orderBy.length) {
        query += ` ORDER BY ${this.orderBy.join('')}`;
      }
    }
    if (!this.skipPagination) {
      switch (this.dbType) {
        case 'SQLServer':
          if (!this.orderBy.length) {
            if (this.groupByClause.length) {
              query += ' ORDER BY 1';
            } else {
              const pk = getPKAttributes(this.dataSource);
              if (pk.length) {
                const orderBy = pk
                  .map((a) => `${quoteColumnName(a, this.columnQuoteChar, this.dbType)} ASC`)
                  .join(', ');
                query += ` ORDER BY ${orderBy}`;
              }
            }
          }
          query += ` OFFSET @P${this.params.length + 1} ROWS FETCH ${
            this.offset === 0 ? 'FIRST' : 'NEXT'
          } @P${this.params.length + 2} ROWS ONLY`;
          this.params.push(this.offset);
          this.params.push(this.limit);
          break;
        case 'Oracle':
          if (!this.orderBy.length) {
            if (this.groupByClause.length) {
              query += ' ORDER BY 1';
            } else {
              const pk = getPKAttributes(this.dataSource);
              if (pk.length) {
                const orderBy = pk
                  .map((a) => `${quoteColumnName(a, this.columnQuoteChar, this.dbType)} ASC`)
                  .join(', ');
                query += ` ORDER BY ${orderBy}`;
              }
            }
          }
          query += ` OFFSET :${this.params.length + 1} ROWS FETCH ${
            this.offset === 0 ? 'FIRST' : 'NEXT'
          } :${this.params.length + 2} ROWS ONLY`;
          this.params.push(this.offset);
          this.params.push(this.limit);
          break;
        case 'Postgres':
          query += ` LIMIT $${this.params.length + 1} OFFSET $${this.params.length + 2}`;
          this.params.push(this.limit);
          this.params.push(this.offset);
          break;
        default:
          query += ' LIMIT ? OFFSET ?';
          this.params.push(this.limit);
          this.params.push(this.offset);
      }
    }
    return query;
  }

  private buildForCount(): string {
    let query = 'SELECT count(1)';
    query += ` FROM ${this.fromClause.join('')}`;
    if (this.whereClause.length) {
      query += ` WHERE ${this.whereClause.join('')}`;
    }
    if (this.groupByClause.length) {
      query += ` GROUP BY ${this.groupByClause.join('')}`;
    }
    if (this.havingClause.length) {
      query += ` HAVING ${this.havingClause.join('')}`;
    }
    // PostgreSQL-specific issue: omit ORDER BY in count queries
    // if (this.orderBy.length) {
    //     query += ` ORDER BY ${this.orderBy.join(", ")}`;
    // }
    this.countParams = [...this.params];
    if (!this.skipPagination && !this.countOnly) {
      this.countParams = this.countParams.slice(0, -2);
    }
    return query;
  }

  public getQuery(): string {
    if (!this.fullSql) {
      this.fullSql = this.build();
    }
    if (this.fullSql) {
      return this.fullSql;
    } else {
      throw new Error('fullSql is None');
    }
  }

  public getCountQuery(): string {
    if (!this.fullCountSql) {
      this.fullCountSql = this.buildForCount();
    }
    if (this.fullCountSql) {
      return this.fullCountSql;
    } else {
      throw new Error('full_count_sql is None');
    }
  }

  public getParams(): unknown[] {
    return this.params;
  }

  public getCountParams(): unknown[] {
    return this.countParams;
  }

  public applyQuery(query: Query<T>) {
    if (this.dataSource.type !== 'Table') {
      throw new Error('Cannot apply query to non-table data source');
    }
    this.selectClause = [];
    this.whereClause = [];
    this.orderBy = [];
    this.groupByClause = [];
    this.havingClause = [];
    this.fromClause = [];
    this.params = [];
    this.fullSql = null;
    this.fullCountSql = null;
    this.selectAttributes = [];
    this.selectedRefAliases = [];
    this.fetchDistinct = false;
    this.skipPagination = false;
    this.countParams = [];
    this.countOnly = query.countOnly ?? false;
    this.parentRow = query.parentRow;
    if (query.treeOptions) {
      if (query.groupBy || query.aggregate || query.fetchDistinct) {
        throw new Error('Cannot specify both treeOptions and groupBy or aggregate or fetchDistinct');
      }
      this.treeOptions = query.treeOptions;
    }

    if (query.fullSQL != null) {
      this.fullSql = query.fullSQL;
      this.params = query.whereClauseParamList ?? [];
      return;
    }

    if (query.projection != null) {
      if (query.select != null) {
        throw new Error('Cannot specify both projection and select');
      }
      const select: StringKeyof<T>[] = [];
      Object.entries(query.projection).forEach(([key, value]) => {
        if (value === 1) {
          select.push(key as StringKeyof<T>);
        } else {
          throw new Error(`Projection with value '${value}' is not supported! Use 1 instead.`);
        }
      });
      query.select = select;
    }

    if (query.select != null && query.select.length > 0) {
      query.select.forEach((attr) => {
        const attribute = getAttribute(this.dataSource, attr);
        if (!attribute) {
          throw new Error(`Attribute not found for key: ${attr}`);
        }
        if (attribute.select && attribute.column) {
          this.selectAttributes.push(attribute);
          if (this.selectClause.length > 0) {
            this.selectClause.push(', ');
          }
          this.appendColumnNameToSelectClause(attribute);
          this.selectAttributes.push(attribute);
        }
      });
    }

    if (this.selectClause.length === 0 && !query.aggregate?.length && !query.groupBy?.length) {
      for (const attr of this.dataSource.attributes) {
        if (!attr.select || attr.type === 'Binary' || !attr.column) {
          continue;
        }
        if (this.selectClause.length > 0) {
          this.selectClause.push(', ');
        }
        this.appendColumnNameToSelectClause(attr);
        this.selectAttributes.push(attr);
      }
    }

    if (query.subSQL != null) {
      this.fromClause.push(`(${query.subSQL}) AS x`);
      if (query.subSQLParamList != null) {
        this.params.push(...query.subSQLParamList);
      }
    } else {
      if (this.dbType === 'Postgres') {
        this.fromClause.push(
          `${this.dataSource.schema ? `${this.dataSource.schema}.` : ''}"${this.dataSource.tableName}" AS x`,
        );
      } else {
        this.fromClause.push(`${this.dataSource.tableName} x`);
      }
    }
    let whereClause = query.whereClause;
    whereClause = whereClause?.trim();
    if (whereClause != null && whereClause.length > 0) {
      this.appendAnd();
      whereClause = this.parseSql(whereClause, false);
      this.whereClause.push(`(${whereClause})`);
      if (query.whereClauseParamList != null && query.whereClauseParamList.length > 0) {
        this.params.push(...query.whereClauseParamList);
      }
    }

    if (query.filter && query.filter.length > 0) {
      this.appendAnd();
      this.addCombinerToWhereClause({ allof: query.filter });
    }

    let hasGroupBy = false;
    if (query.aggregate?.length || query.groupBy?.length) {
      if (query.select != null) {
        throw new Error('Cannot specify both groupBy/aggregate and select');
      }
      hasGroupBy = true;
      this.selectClause = [];
      this.groupByClause = [];
    }

    if (query.groupBy?.length) {
      query.groupBy.forEach((attr) => {
        const attribute = getAttribute(this.dataSource, attr);
        if (!attribute) {
          throw new Error(`Attribute not found for key: ${attr}`);
        }
        if (!attribute.select) {
          throw new Error(`Attribute ${attribute.code} is not allowed in groupBy`);
        }
        this.selectAttributes.push(attribute);
        if (this.selectClause.length > 0) {
          this.selectClause.push(', ');
        }
        this.appendColumnNameToSelectClause(attribute);
        this.appendColumnNameToGroupByClause(attribute);
      });
    }

    if (query.aggregate?.length) {
      query.aggregate.forEach((agg) => {
        const attr = getAttribute<T>(this.dataSource, agg.code);
        if (!attr) {
          throw new Error(`Attribute not found for key: ${agg.code}`);
        }
        if (!attr.select) {
          throw new Error(`Attribute ${attr.code} is not allowed in groupBy`);
        }
        if (this.selectClause.length > 0) {
          this.selectClause.push(', ');
        }
        this.selectAttributes.push(attr);
        this.appendAggregateFunctionToSelectClause(attr, agg);
      });
    }

    if (query.data != null) {
      Object.entries(query.data).forEach(([key, value]) => {
        this.appendToWhereClause(key as StringKeyof<T>, value);
      });
    }

    if (query.sort != null) {
      if (query.orderBy) {
        throw new Error('You cannot provide both sort and orderBy. Use only one.');
      }

      let orderBy = '';

      // @ts-expect-error sort values are number
      const sortList = Object.entries<number>(query.sort);

      if (sortList.length > 1) {
        // Sort attributes by their sort values in ascending order of absolute values
        sortList.sort(([, a], [, b]) => Math.abs(a as number) - Math.abs(b as number));
      }

      let primaryKeys = getPKAttributes(this.dataSource);

      for (const [attr, flag] of sortList) {
        const attribute = getAttribute(this.dataSource, attr as StringKeyof<T>);
        if (!attribute) {
          throw new Error(`Attribute not found for key: ${attr}`);
        }
        if (attribute.type === 'JSON') {
          throw new Error('JSON type attributes are not supported for sorting.');
        }

        if (orderBy) {
          orderBy += ', ';
        }
        orderBy += `#${attr}#`;

        if (isStringType(attribute.type) && this.dbType === 'Postgres' && this.dataSource.id.startsWith('WvPatch')) {
          // Handle Postgres-specific ordering with cast for string attributes
          orderBy += '::TEXT::BYTEA';
        }

        orderBy += flag < 0 ? ' DESC' : ' ASC';

        // Remove the primary key attribute if it is already sorted
        primaryKeys = primaryKeys.filter((pk) => pk.code !== attr);
      }

      if (!hasGroupBy && query.fetchDistinct !== true) {
        for (const pk of primaryKeys) {
          if (orderBy) {
            orderBy += ', ';
          }
          orderBy += `#${pk.code}# ASC`;
        }
      }

      query.orderBy = orderBy;
    }

    if (query.orderBy != null) {
      this.appendOrderByClause(query.orderBy);
    }

    if (this.selectedRefAliases.length > 0) {
      for (const alias of this.selectedRefAliases) {
        const attr = this.dataSource.attributes.find(
          (a) => a.type === 'Reference' && a.refAlias && a.refAlias === alias,
        );
        if (attr?.refTableName && attr.refWhereClause) {
          this.fromClause.push(` LEFT JOIN ${attr.refTableName} AS ${alias} ON (${attr.refWhereClause})`);
        }
      }
    }

    if (query.fetchDistinct === true) {
      this.fetchDistinct = true;
    }

    this.offset = query.offset ?? 0;
    this.limit = Math.min(query.limit ?? 20, 100000);
  }

  private appendOrderByClause(orderBy: string): void {
    if (orderBy.trim().length > 0) {
      this.orderBy.push(this.parseSql(orderBy, true));
    }
  }

  private appendDateValueToWhereClause(attribute: Attribute<T>, value: unknown): void {
    if (value === null || value === undefined) {
      return;
    }

    let dateValue: Date;
    if (value instanceof Date) {
      dateValue = value;
    } else if (typeof value === 'string') {
      dateValue = new Date(value);
      if (Number.isNaN(dateValue.getTime())) {
        throw new Error(
          `Invalid Request: Expected a valid date string for attribute "${attribute.name}", but found "${value}"`,
        );
      }
    } else if (value instanceof Uint8Array) {
      const decodedValue = new TextDecoder().decode(value);
      dateValue = new Date(decodedValue);
      if (Number.isNaN(dateValue.getTime())) {
        throw new Error(
          `Invalid Request: Expected a valid date string for attribute "${attribute.name}", but found "${decodedValue}"`,
        );
      }
    } else {
      throw new Error(`Invalid Request: Expected a date value for attribute "${attribute.name}", but found "${value}"`);
    }

    this.appendAnd();
    this.appendColumnNameToWhereClause(attribute);
    this.whereClause.push(' = ');
    this.whereClause.push(this.bindVar(this.params.length + 1));
    this.params.push(dateValue);
  }

  private appendNumberValueToWhereClause(attribute: Attribute<T>, value: unknown): void {
    if (value === null || value === undefined) {
      return;
    }

    let numericValue: number;
    if (typeof value === 'number') {
      numericValue = value;
    } else {
      throw new Error(
        `Invalid Request: Expected a number value for attribute "${attribute.name}", but found "${value}" of type ${typeof value}`,
      );
    }
    this.appendAnd();
    this.appendColumnNameToWhereClause(attribute);
    this.whereClause.push(' = ');
    this.whereClause.push(this.bindVar(this.params.length + 1));
    this.params.push(numericValue);
  }

  private appendBooleanValueToWhereClause(attribute: Attribute<T>, value: unknown): void {
    if (value === null || value === undefined) {
      return;
    }

    let booleanValue: boolean;
    if (typeof value === 'boolean') {
      booleanValue = value;
    } else {
      throw new Error(
        `Invalid Request: Expected a boolean value for attribute "${attribute.name}", but found "${value}"`,
      );
    }
    this.appendAnd();
    this.appendColumnNameToWhereClause(attribute);
    this.whereClause.push(' = ');
    this.whereClause.push(this.bindVar(this.params.length + 1));
    this.params.push(booleanValue);
  }

  private appendStringValueToWhereClause(attribute: Attribute<T>, value: unknown): void {
    if (value === null || value === undefined) {
      return;
    }

    let stringValue: string;
    if (typeof value === 'string' || value instanceof String) {
      stringValue = value as string;
    } else if (value instanceof Uint8Array) {
      stringValue = new TextDecoder().decode(value);
    } else {
      throw new Error(
        `Invalid Request: Expected a string value for attribute "${attribute.name}", but found "${value}"`,
      );
    }

    this.appendAnd();

    // if (attribute.noUppercaseSearch) {
    this.appendColumnNameToWhereClause(attribute);
    // } else {
    //   this.appendSqlUpperToWhereClause(attribute);
    //   stringValue = stringValue.toUpperCase();
    // }

    if (stringValue.includes('%')) {
      if (this.dbType === 'Postgres' && attribute.type === 'JSON') {
        this.whereClause.push('::text');
      }
      this.whereClause.push(' LIKE ');
    } else {
      this.whereClause.push(' = ');
    }

    this.whereClause.push(this.bindVar(this.params.length + 1));

    if (attribute.type.startsWith('Enum:')) {
      if (this.dbType === 'Postgres') {
        this.whereClause.push('::');
        this.whereClause.push(attribute.type.substring(5));
      }
    }

    this.params.push(stringValue);
  }

  private appendToWhereClause(key: StringKeyof<T>, value: unknown): void {
    const attribute = getAttribute<T>(this.dataSource, key);
    if (!attribute) {
      throw new Error(`Attribute not found for key: ${key}`);
    }
    if (!attribute.query) {
      return;
    }

    switch (attribute.type) {
      case 'Date':
        this.appendDateValueToWhereClause(attribute, value);
        break;

      case 'Boolean':
        this.appendBooleanValueToWhereClause(attribute, value);
        break;

      case 'Number':
        this.appendNumberValueToWhereClause(attribute, value);
        break;

      case 'YN':
      case 'TF':
      case 'Text':
        this.appendStringValueToWhereClause(attribute, value);
        break;

      case 'Reference':
        if (attribute.ref) {
          switch (attribute.ref.type) {
            case 'Boolean':
            case 'Number':
              this.appendNumberValueToWhereClause(attribute, value);
              break;

            case 'Text':
            case 'YN':
            case 'TF':
            case 'Reference':
              this.appendStringValueToWhereClause(attribute, value);
              break;

            default:
              if (attribute.ref.type.startsWith('Enum:')) {
                this.appendStringValueToWhereClause(attribute, value);
              } else {
                throw new Error(
                  `Field type "${attribute.type} -> ${attribute.ref.type}" for field "${attribute.name}" is not searchable!`,
                );
              }
          }
        } else {
          throw new Error(`Missing reference metadata for field "${attribute.name}"`);
        }
        break;

      default:
        if (attribute.type.startsWith('Enum:')) {
          this.appendStringValueToWhereClause(attribute, value);
        } else {
          throw new Error(`Field type "${attribute.type}" for field "${attribute.name}" is not searchable!`);
        }
    }
  }

  private rejectAggregateList(query: Query<T>): void {
    if (query.aggregate && query.aggregate.length > 0) {
      throw new Error(
        `Aggregate functions must be used along with a group by clause for data source ${this.dataSource.id}: ${JSON.stringify(query.aggregate)}`,
      );
    }
  }

  private appendAggregateFunctionToSelectClause(attribute: Attribute<T>, aggregate: Aggregate<T>): void {
    const fnName = (() => {
      switch (aggregate.func) {
        case 'Sum':
          return 'SUM';
        case 'Avg':
          return 'AVG';
        case 'Min':
          return 'MIN';
        case 'Max':
          return 'MAX';
        case 'DistinctCount':
        case 'Count':
          return 'COUNT';
        default:
          throw new Error(`Unsupported aggregate function: ${aggregate.func}`);
      }
    })();

    this.selectClause.push(`${fnName}(`);
    if (aggregate.func === 'DistinctCount') {
      this.selectClause.push('DISTINCT ');
    }
    this.appendColumnName(attribute, this.selectClause, this.columnQuoteChar);
    this.selectClause.push(`) ${this.aliasQuoteChar}${aggregate.intoCode}${this.aliasQuoteChar}`);
  }

  private appendColumnNameToGroupByClause(attr: Attribute<T>): void {
    if (this.groupByClause.length > 0) {
      this.groupByClause.push(', ');
    }
    this.appendColumnName(attr, this.groupByClause, this.columnQuoteChar);
  }

  private addCombinerToWhereClause(nf: NestedFilter<T>): void {
    const combiner = keys(nf)[0];
    const filters = nf[combiner];
    if (filters == null) {
      throw new Error('Developer Error: Invalid filter');
    }

    switch (combiner) {
      case 'allof': {
        this.whereClause.push('(');
        for (let i = 0; i < filters.length; i++) {
          if (i !== 0) {
            this.whereClause.push(' AND ');
          }
          this.addFilterToWhereClause(filters[i]);
        }
        this.whereClause.push(')');
        break;
      }
      case 'anyof': {
        this.whereClause.push('(');
        for (let i = 0; i < filters.length; i++) {
          if (i !== 0) {
            this.whereClause.push(' OR ');
          }
          this.addFilterToWhereClause(filters[i]);
        }
        this.whereClause.push(')');
        break;
      }
      case 'noneof': {
        this.whereClause.push('NOT (');
        for (let i = 0; i < filters.length; i++) {
          if (i !== 0) {
            this.whereClause.push(' OR ');
          }
          this.addFilterToWhereClause(filters[i]);
        }
        this.whereClause.push(')');
        break;
      }
      default:
        throw new Error(`Unsupported combiner type: ${combiner}`);
    }
  }

  private appendColumnNameToWhereClause(attribute: Attribute<T>): void {
    if (attribute.type !== 'Reference' && attribute.refAlias && !this.selectedRefAliases.includes(attribute.refAlias)) {
      this.selectedRefAliases.push(attribute.refAlias);
    }
    this.appendColumnName(attribute, this.whereClause, this.columnQuoteChar);
  }

  private bindVar(count: number): string {
    switch (this.dbType) {
      case 'SQLServer':
        return `@P${count}`;
      case 'Postgres':
        return `$${count}`;
      case 'Oracle':
        return `:${count}`;
      default:
        return '?';
    }
  }

  private appendSqlUpperToWhereClause(attribute: Attribute<T>): void {
    if (attribute.column) {
      if (
        attribute.type !== 'Reference' &&
        attribute.refAlias &&
        !this.selectedRefAliases.includes(attribute.refAlias)
      ) {
        this.selectedRefAliases.push(attribute.refAlias);
      }
      this.whereClause.push('UPPER(');
      this.appendColumnName(attribute, this.whereClause, this.columnQuoteChar);
      this.whereClause.push(')');
    }
  }

  private addStringFilterToWhereClause({
    op,
    value,
    attribute,
    ignoreCase,
  }: UnwrappedFilter<T, StringFilterOperators, string>): void {
    // Handle case-insensitive filters or others requiring special handling
    if (ignoreCase) {
      this.appendSqlUpperToWhereClause(attribute);
    } else {
      this.appendColumnNameToWhereClause(attribute);
    }
    if (typeof value === 'string')
      // Add conditions based on filter type
      switch (op) {
        case 'is': {
          this.whereClause.push(' = ');
          this.whereClause.push(this.bindVar(this.params.length + 1));
          const type = attribute.type;
          const enumName = type.startsWith('Enum:') ? type.substring(5) : null;
          if (enumName != null && this.dbType === 'Postgres') {
            this.whereClause.push(`::${enumName}`);
          }

          if (isNumberType(attribute.type)) {
            const parsed = Number.parseFloat(value as string);
            if (Number.isNaN(parsed)) {
              throw new Error(
                `Invalid number ${value} for attribute ${attribute.code} in filter ${JSON.stringify(op)}`,
              );
            }
            this.params.push(parsed);
          } else if (ignoreCase) {
            this.params.push(value.toUpperCase());
          } else {
            this.params.push(value);
          }
          break;
        }
        case 'not': {
          this.whereClause.push(' != ');
          this.whereClause.push(this.bindVar(this.params.length + 1));
          const type = attribute.type;
          const enumName = type.startsWith('Enum:') ? type.substring(5) : null;
          if (enumName != null && this.dbType === 'Postgres') {
            this.whereClause.push(`::${enumName}`);
          }

          if (isNumberType(attribute.type)) {
            const parsed = Number.parseFloat(value);
            if (Number.isNaN(parsed)) {
              throw new Error(`Invalid number ${value} for attribute ${attribute.code}`);
            }
            this.params.push(parsed);
          } else if (ignoreCase) {
            this.params.push(value.toUpperCase());
          } else {
            this.params.push(value);
          }
          break;
        }
        case 'empty': {
          this.whereClause.push(' IS NULL');
          break;
        }
        case 'notempty': {
          this.whereClause.push(' IS NOT NULL');
          break;
        }
        case 'nct': {
          this.whereClause.push(' NOT LIKE ');
          this.whereClause.push(this.bindVar(this.params.length + 1));
          let val = value;
          if (ignoreCase) {
            val = value.toUpperCase();
          }
          this.params.push(val.includes('%') ? val : `%${val}%`);
          break;
        }
        case 'like': {
          if (this.dbType === 'Postgres' && attribute.type === 'JSON') {
            this.whereClause.push('::text');
          }
          this.whereClause.push(' LIKE ');
          this.whereClause.push(this.bindVar(this.params.length + 1));
          let val = value;
          if (ignoreCase) {
            val = value.toUpperCase();
          }
          this.params.push(val.includes('%') ? val : `%${val}%`);

          break;
        }
        case 'sw': {
          if (this.dbType === 'Postgres' && attribute.type === 'JSON') {
            this.whereClause.push('::text');
          }
          this.whereClause.push(' LIKE ');
          this.whereClause.push(this.bindVar(this.params.length + 1));
          let val = value;
          if (ignoreCase) {
            val = value.toUpperCase();
          }
          this.params.push(`${val}%`);
          break;
        }
        case 'ew': {
          if (this.dbType === 'Postgres' && attribute.type === 'JSON') {
            this.whereClause.push('::text');
          }
          this.whereClause.push(' LIKE ');
          this.whereClause.push(this.bindVar(this.params.length + 1));
          let val = value;
          if (ignoreCase) {
            val = value.toUpperCase();
          }
          this.params.push(`%${val}`);
          break;
        }
        default:
          throw new Error(`Unsupported StringFilter type: ${attribute.type}`);
      }
  }

  private addFilterToWhereClause(filter: FilterEntry<T>): void {
    if (isNestedFilter(filter)) {
      this.addCombinerToWhereClause(filter);
      return;
    }
    const unwrappedFilter = unwrapFilter(this.dataSource, filter);
    if (this.isNumberFilter(unwrappedFilter)) {
      this.addNumberFilterToWhereClause(unwrappedFilter);
    } else if (this.isBooleanFilter(unwrappedFilter)) {
      this.addBoolFilterToWhereClause(unwrappedFilter);
    } else if (this.isYNFilter(unwrappedFilter)) {
      this.addYNFilterToWhereClause(unwrappedFilter);
    } else if (this.isTFFilter(unwrappedFilter)) {
      this.addTFFilterToWhereClause(unwrappedFilter);
    } else if (this.isMultiNumberFilter(unwrappedFilter)) {
      this.addMultiNumberFilterToWhereClause(unwrappedFilter);
    } else if (this.isDateFilter(unwrappedFilter)) {
      this.addDateFilterToWhereClause(unwrappedFilter);
    } else if (this.isMultiDateFilter(unwrappedFilter)) {
      this.addMultiDateFilterToWhereClause(unwrappedFilter);
    } else if (this.isMultiStringFilter(unwrappedFilter)) {
      this.addMultiStringFilterToWhereClause(unwrappedFilter);
    } else if (this.isStringFilter(unwrappedFilter)) {
      this.addStringFilterToWhereClause(unwrappedFilter);
    } else {
      throw new Error(`Unsupported or invalid filter: ${JSON.stringify(filter)}`);
    }
  }

  private addMultiDateFilterToWhereClause({
    op,
    value,
    attribute,
  }: UnwrappedFilter<T, MultiDateFilterOperators, string[]>): void {
    if (op === 'bn') {
      const [start, end] = value;
      const from = new Date(start);
      const to = new Date(end);
      to.setDate(to.getDate() + 1); // Add one day to the end date
      this.betweenDates(attribute, from, to);
    } else {
      throw new Error(`Unsupported MultiDateFilter type: ${op}`);
    }
  }

  private addDateParam(_attribute: Attribute<T>, value: Date): void {
    this.params.push(value);
    // if (attribute.type === 'Date') {
    //   this.params.push(value.toISOString().split('T')[0]); // Push only the date part
    // } else {
    //   this.params.push(value.toISOString()); // Push full datetime
    // }
  }

  private betweenDates(attribute: Attribute<T>, from: Date, to: Date): void {
    this.whereClause.push('(');
    this.appendColumnNameToWhereClause(attribute);
    this.whereClause.push(` >= ${this.bindVar(this.params.length + 1)}`);
    this.addDateParam(attribute, from);
    this.whereClause.push(' AND ');
    this.appendColumnNameToWhereClause(attribute);
    this.whereClause.push(` < ${this.bindVar(this.params.length + 1)}`);
    this.addDateParam(attribute, to);
    this.whereClause.push(')');
  }

  private lastNDays(attribute: Attribute<T>, x: number): void {
    const to = new Date();
    to.setHours(0, 0, 0, 0); // Start of the current day
    const from = addDays(to, -x);
    this.betweenDates(attribute, from, to);
  }

  private addDateFilterToWhereClause({ op, value, attribute }: UnwrappedFilter<T, DateFilterOperators, string>): void {
    switch (op) {
      case 'on': {
        const from = new Date(value);
        from.setHours(0, 0, 0, 0);
        const to = addDays(from, 1);
        this.betweenDates(attribute, from, to);
        break;
      }
      case 'noton': {
        const from = new Date(value);
        from.setHours(0, 0, 0, 0);
        const to = addDays(from, 1);
        this.whereClause.push('NOT');
        this.betweenDates(attribute, from, to);
        break;
      }
      case 'empty': {
        this.appendColumnNameToWhereClause(attribute);
        this.whereClause.push(' IS NULL');
        break;
      }
      case 'notempty': {
        this.appendColumnNameToWhereClause(attribute);
        this.whereClause.push(' IS NOT NULL');
        break;
      }
      case 'after': {
        let from = new Date(value);
        from.setHours(0, 0, 0, 0);
        from = addDays(from, 1);
        this.appendColumnNameToWhereClause(attribute);
        this.whereClause.push(` >= ${this.bindVar(this.params.length + 1)}`);
        this.addDateParam(attribute, from);
        break;
      }
      case 'before': {
        const from = new Date(value);
        from.setHours(0, 0, 0, 0);
        this.appendColumnNameToWhereClause(attribute);
        this.whereClause.push(` < ${this.bindVar(this.params.length + 1)}`);
        this.addDateParam(attribute, from);
        break;
      }
      case 'beforetime': {
        const from = new Date(value);
        this.appendColumnNameToWhereClause(attribute);
        this.whereClause.push(` < ${this.bindVar(this.params.length + 1)}`);
        this.addDateParam(attribute, from);
        break;
      }
      case 'onorafter': {
        const from = new Date(value);
        this.appendColumnNameToWhereClause(attribute);
        this.whereClause.push(` >= ${this.bindVar(this.params.length + 1)}`);
        this.addDateParam(attribute, from);
        break;
      }
      case 'onorbefore': {
        const from = new Date(value);
        from.setHours(0, 0, 0, 0);
        const to = addDays(from, 1);
        this.appendColumnNameToWhereClause(attribute);
        this.whereClause.push(` < ${this.bindVar(this.params.length + 1)}`);
        this.addDateParam(attribute, to);
        break;
      }
      case 'today': {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const to = addDays(now, 1);
        this.betweenDates(attribute, now, to);
        break;
      }
      case 'yesterday': {
        this.lastNDays(attribute, 1);
        break;
      }
      case 'last7days': {
        this.lastNDays(attribute, 7);
        break;
      }
      case 'last14days': {
        this.lastNDays(attribute, 14);
        break;
      }
      case 'last28days': {
        this.lastNDays(attribute, 28);
        break;
      }
      case 'thisweek': {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const from = new Date(now);
        from.setDate(from.getDate() - dayOfWeek);
        const to = new Date(from);
        to.setDate(from.getDate() + 7);
        this.betweenDates(attribute, from, to);
        break;
      }
      case 'thismonth': {
        const now = new Date();
        const from = new Date(now.getFullYear(), now.getMonth(), 1);
        const to = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        this.betweenDates(attribute, from, to);
        break;
      }
      case 'thisquarter': {
        const now = new Date();
        const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
        const from = new Date(now.getFullYear(), quarterStartMonth, 1);
        const to = new Date(now.getFullYear(), quarterStartMonth + 3, 1);
        this.betweenDates(attribute, from, to);
        break;
      }
      case 'thisyear': {
        const now = new Date();
        const from = new Date(now.getFullYear(), 0, 1);
        const to = new Date(now.getFullYear() + 1, 0, 1);
        this.betweenDates(attribute, from, to);
        break;
      }
      default:
        throw new Error(`Unsupported DateFilter type: ${JSON.stringify(op)}`);
    }
  }

  private addMultiNumberFilterToWhereClause({
    op,
    value: values,
    attribute,
  }: UnwrappedFilter<T, MultiNumberFilterOperators, number[]>): void {
    switch (op) {
      case 'bn': {
        this.whereClause.push('(');
        this.appendColumnNameToWhereClause(attribute);
        this.whereClause.push(` >= ${this.bindVar(this.params.length + 1)}`);
        this.params.push(values[0]);
        this.whereClause.push(' AND ');
        this.appendColumnNameToWhereClause(attribute);
        this.whereClause.push(` <= ${this.bindVar(this.params.length + 1)}`);
        this.params.push(values[1]);
        this.whereClause.push(')');
        break;
      }
      case 'in': {
        if (values.length === 0) {
          throw new Error(
            `Empty 'In' filter passed for attribute ${attribute.name} [${this.dataSource.id}.${attribute.code}]`,
          );
        }
        this.whereClause.push('(');
        values.forEach((value, index) => {
          if (index > 0) {
            this.whereClause.push(' OR ');
          }
          this.appendColumnNameToWhereClause(attribute);
          this.whereClause.push(` = ${this.bindVar(this.params.length + 1)}`);
          this.params.push(value);
        });
        this.whereClause.push(')');
        break;
      }
      case 'nin': {
        if (values.length === 0) {
          throw new Error(
            `Empty 'Not In' filter passed for attribute ${attribute.name} [${this.dataSource.id}.${attribute.code}]`,
          );
        }
        this.whereClause.push('(');
        values.forEach((value, index) => {
          if (index > 0) {
            this.whereClause.push(' AND ');
          }
          this.appendColumnNameToWhereClause(attribute);
          this.whereClause.push(` != ${this.bindVar(this.params.length + 1)}`);
          this.params.push(value);
        });
        this.whereClause.push(')');
        break;
      }
      default:
        throw new Error(`Unsupported MultiNumberFilter type: ${op}`);
    }
  }

  private addBoolFilterToWhereClause({
    op,
    value,
    attribute,
  }: UnwrappedFilter<T, BooleanFilterOperators, boolean>): void {
    this.appendColumnNameToWhereClause(attribute);

    switch (op) {
      case 'istrue': {
        this.whereClause.push(` = ${this.bindVar(this.params.length + 1)}`);
        this.params.push(value);
        break;
      }
      case 'empty': {
        this.whereClause.push(' IS NULL');
        break;
      }
      case 'notempty': {
        this.whereClause.push(' IS NOT NULL');
        break;
      }
      default:
        throw new Error(`Unsupported BooleanFilter type: ${op}`);
    }
  }

  private addYNFilterToWhereClause({ op, value, attribute }: UnwrappedFilter<T, YNFilterOperators, YN>): void {
    this.appendColumnNameToWhereClause(attribute);

    switch (op) {
      case 'is': {
        this.whereClause.push(` = ${this.bindVar(this.params.length + 1)}`);
        this.params.push(value);
        break;
      }
      case 'empty': {
        this.whereClause.push(' IS NULL');
        break;
      }
      case 'notempty': {
        this.whereClause.push(' IS NOT NULL');
        break;
      }
      default:
        throw new Error(`Unsupported YNFilter type: ${op}`);
    }
  }

  private addTFFilterToWhereClause({ op, value, attribute }: UnwrappedFilter<T, TFFilterOperators, TF>): void {
    this.appendColumnNameToWhereClause(attribute);

    switch (op) {
      case 'is': {
        this.whereClause.push(` = ${this.bindVar(this.params.length + 1)}`);
        this.params.push(value);
        break;
      }
      case 'empty': {
        this.whereClause.push(' IS NULL');
        break;
      }
      case 'notempty': {
        this.whereClause.push(' IS NOT NULL');
        break;
      }
      default:
        throw new Error(`Unsupported YNFilter type: ${op}`);
    }
  }

  private addNumberFilterToWhereClause({
    op,
    value,
    attribute,
  }: UnwrappedFilter<T, NumberFilterOperators, number>): void {
    this.appendColumnNameToWhereClause(attribute);

    switch (op) {
      case 'eq':
      case 'is': {
        this.whereClause.push(` = ${this.bindVar(this.params.length + 1)}`);
        this.params.push(value);
        break;
      }
      case 'ne':
      case 'not': {
        this.whereClause.push(` != ${this.bindVar(this.params.length + 1)}`);
        this.params.push(value);
        break;
      }
      case 'gt': {
        this.whereClause.push(` > ${this.bindVar(this.params.length + 1)}`);
        this.params.push(value);
        break;
      }
      case 'gte': {
        this.whereClause.push(` >= ${this.bindVar(this.params.length + 1)}`);
        this.params.push(value);
        break;
      }
      case 'lt': {
        this.whereClause.push(` < ${this.bindVar(this.params.length + 1)}`);
        this.params.push(value);
        break;
      }
      case 'lte': {
        this.whereClause.push(` <= ${this.bindVar(this.params.length + 1)}`);
        this.params.push(value);
        break;
      }
      case 'null': {
        this.whereClause.push(' IS NULL');
        break;
      }
      case 'notnull': {
        this.whereClause.push(' IS NOT NULL');
        break;
      }
      default:
        throw new Error(`Unsupported NumberFilter type: ${op}`);
    }
  }

  private addMultiStringFilterToWhereClause({
    op,
    value: values,
    attribute,
    ignoreCase,
  }: UnwrappedFilter<T, MultiStringFilterOperators, string[]>): void {
    switch (op) {
      case 'hasall': {
        if (values.length === 0) {
          throw new Error(
            `Empty 'Has All' filter passed for attribute ${attribute.name} [${this.dataSource.id}.${attribute.code}]`,
          );
        }
        this.whereClause.push('(');
        values.forEach((value, index) => {
          if (index > 0) {
            this.whereClause.push(' AND ');
          }
          if (ignoreCase) {
            this.appendSqlUpperToWhereClause(attribute);
          } else {
            this.appendColumnNameToWhereClause(attribute);
          }
          if (this.dbType === 'Postgres' && attribute.type === 'JSON') {
            this.whereClause.push('::text');
          }
          this.whereClause.push(' LIKE ');
          this.whereClause.push(this.bindVar(this.params.length + 1));
          let val = value;
          if (ignoreCase) {
            val = value.toUpperCase();
          }
          this.params.push(`%${val}%`);
        });
        this.whereClause.push(')');
        break;
      }
      case 'hasany': {
        if (values.length === 0) {
          throw new Error(
            `Empty 'Has Any' filter passed for attribute ${attribute.name} [${this.dataSource.id}.${attribute.code}]`,
          );
        }
        this.whereClause.push('(');
        values.forEach((value, index) => {
          if (index > 0) {
            this.whereClause.push(' OR ');
          }
          if (ignoreCase) {
            this.appendSqlUpperToWhereClause(attribute);
          } else {
            this.appendColumnNameToWhereClause(attribute);
          }
          if (this.dbType === 'Postgres' && attribute.type === 'JSON') {
            this.whereClause.push('::text');
          }
          this.whereClause.push(' LIKE ');
          this.whereClause.push(this.bindVar(this.params.length + 1));
          let val = value;
          if (ignoreCase) {
            val = value.toUpperCase();
          }
          this.params.push(`%${val}%`);
        });
        this.whereClause.push(')');
        break;
      }
      case 'notany': {
        if (values.length === 0) {
          throw new Error(
            `Empty 'Not Any' filter passed for attribute ${attribute.name} [${this.dataSource.id}.${attribute.code}]`,
          );
        }
        this.whereClause.push('NOT(');
        values.forEach((value, index) => {
          if (index > 0) {
            this.whereClause.push(' OR ');
          }
          if (ignoreCase) {
            this.appendSqlUpperToWhereClause(attribute);
          } else {
            this.appendColumnNameToWhereClause(attribute);
          }
          if (this.dbType === 'Postgres' && attribute.type === 'JSON') {
            this.whereClause.push('::text');
          }
          this.whereClause.push(' LIKE ');
          this.whereClause.push(this.bindVar(this.params.length + 1));
          let val = value;
          if (ignoreCase) {
            val = value.toUpperCase();
          }
          this.params.push(`%${val}%`);
        });
        this.whereClause.push(')');
        break;
      }
      case 'in': {
        if (values.length === 0) {
          throw new Error(
            `Empty 'In' filter passed for attribute ${attribute.name} [${this.dataSource.id}.${attribute.code}]`,
          );
        }
        if (ignoreCase) {
          this.appendSqlUpperToWhereClause(attribute);
        } else {
          this.appendColumnNameToWhereClause(attribute);
        }
        this.whereClause.push(' IN (');
        values.forEach((value, index) => {
          if (index > 0) {
            this.whereClause.push(', ');
          }
          this.whereClause.push(this.bindVar(this.params.length + 1));
          let val = value;
          if (ignoreCase) {
            val = value.toUpperCase();
          }
          this.params.push(val);
        });
        this.whereClause.push(')');
        break;
      }
      case 'nin': {
        if (values.length === 0) {
          throw new Error(
            `Empty 'Not In' filter passed for attribute ${attribute.name} [${this.dataSource.id}.${attribute.code}]`,
          );
        }
        if (ignoreCase) {
          this.appendSqlUpperToWhereClause(attribute);
        } else {
          this.appendColumnNameToWhereClause(attribute);
        }
        this.whereClause.push(' NOT IN (');
        values.forEach((value, index) => {
          if (index > 0) {
            this.whereClause.push(', ');
          }
          this.whereClause.push(this.bindVar(this.params.length + 1));
          let val = value;
          if (ignoreCase) {
            val = value.toUpperCase();
          }
          this.params.push(val);
        });
        this.whereClause.push(')');
        break;
      }
      default:
        throw new Error(`Unsupported MultiStringFilter type: ${JSON.stringify(op)}`);
    }
  }

  private appendAnd() {
    if (this.whereClause.length > 0) {
      this.whereClause.push(' AND ');
    }
  }

  private appendColumnName(attribute: Attribute<T>, clause: string[], quoteChar: string, alias = 'x') {
    if (attribute.column != null) {
      if (attribute.calculated) {
        clause.push(attribute.column);
      } else {
        clause.push(`${alias}.${quoteChar}${attribute.column}${quoteChar}`);
      }
    }
  }

  private appendColumnNameToSelectClause(attribute: Attribute<T>) {
    if (attribute.refAlias != null) {
      if (attribute.type !== 'Reference' && !this.selectedRefAliases.includes(attribute.refAlias)) {
        this.selectedRefAliases.push(attribute.refAlias);
      }
    }
    this.appendColumnName(attribute, this.selectClause, this.columnQuoteChar);
    if (this.dbType === 'Postgres' && attribute.enumValues != null) {
      this.selectClause.push('::text');
    }
    this.selectClause.push(` ${this.aliasQuoteChar}${attribute.code}${this.aliasQuoteChar}`);
  }

  private parseSql(sqlFragment: string, isOrderBy: boolean): string {
    let index: number | null = sqlFragment.indexOf('#');

    while (index !== -1) {
      const nextIndex = sqlFragment.indexOf('#', index + 1);
      if (nextIndex === -1) {
        throw new Error(
          `Developer Error: Invalid ${isOrderBy ? 'order by' : 'where'} clause [${sqlFragment}] for ${this.dataSource.id}`,
        );
      }

      let origHa = sqlFragment.slice(index + 1, nextIndex);
      //   const origHaLen = origHa.length;

      const obj = this.getDateExtraType(origHa);
      if (obj) {
        origHa = obj[1];
      }

      const attr = getAttribute(this.dataSource, origHa as StringKeyof<T>);
      if (!attr) {
        logger.error(
          `Developer Error: Invalid attribute [${origHa}] specified in the ${isOrderBy ? 'order by' : 'where'} clause [${sqlFragment}] of ${this.dataSource.id}`,
        );
        throw new Error(
          `Developer Error: Invalid attribute [${origHa}] specified in the ${isOrderBy ? 'order by' : 'where'} clause [${sqlFragment}] of ${this.dataSource.id}`,
        );
      }

      if (attr.type !== 'Reference' && attr.refAlias && !this.selectedRefAliases.includes(attr.refAlias)) {
        this.selectedRefAliases.push(attr.refAlias);
      }

      const replacementValue = obj
        ? this.getExtraDateColumnName(attr, obj[0])
        : quoteColumnName(attr, this.columnQuoteChar, this.dbType);

      // Replace the attribute placeholder in the SQL fragment
      // biome-ignore lint/style/noParameterAssign: this is ok
      sqlFragment = sqlFragment.slice(0, index) + replacementValue + sqlFragment.slice(nextIndex + 1);

      index = sqlFragment.indexOf('#');
    }
    return sqlFragment;
  }

  private getDateExtraType(attr: string): [DateExtraTypes, string] | null {
    if (attr.startsWith('@')) {
      if (attr.startsWith('@year')) return [DateExtraTypes.Year, attr.slice(5)];
      if (attr.startsWith('@month')) return [DateExtraTypes.Month, attr.slice(6)];
      if (attr.startsWith('@qtr')) return [DateExtraTypes.Quarter, attr.slice(4)];
      if (attr.startsWith('@dow')) return [DateExtraTypes.DayOfWeek, attr.slice(4)];
      if (attr.startsWith('@dom')) return [DateExtraTypes.DayOfMonth, attr.slice(4)];
      if (attr.startsWith('@doy')) return [DateExtraTypes.DayOfYear, attr.slice(4)];
    }
    return null;
  }

  private getExtraDateColumnName(attr: Attribute<T>, dateExtraType: DateExtraTypes): string {
    const columnName = quoteColumnName(attr, this.columnQuoteChar, this.dbType);
    switch (dateExtraType) {
      case DateExtraTypes.Year:
        return `YEAR(${columnName})`;
      case DateExtraTypes.Month:
        return `MONTH(${columnName})`;
      case DateExtraTypes.Quarter:
        return `QUARTER(${columnName})`;
      case DateExtraTypes.DayOfWeek:
        return `DAYOFWEEK(${columnName})`;
      case DateExtraTypes.DayOfMonth:
        return `DAYOFMONTH(${columnName})`;
      case DateExtraTypes.DayOfYear:
        return `DAYOFYEAR(${columnName})`;
      default:
        throw new Error(`Unknown DateExtraType: ${dateExtraType}`);
    }
  }

  private isDateFilter<T extends object>(
    unwrappedFilter: UnwrappedFilter<T, AllOperators, string | number | boolean | string[] | number[]>,
  ): unwrappedFilter is UnwrappedFilter<T, DateFilterOperators, string> {
    const { attribute, op, value } = unwrappedFilter;
    if (!isDateType(attribute.type)) {
      return false;
    }
    return isDateFilterOperator(op) && typeof value === 'string' && isValid(new Date(value));
  }

  private isStringFilter<T extends object>(
    unwrappedFilter: UnwrappedFilter<T, AllOperators, string | number | boolean | string[] | number[]>,
  ): unwrappedFilter is UnwrappedFilter<T, StringFilterOperators, string> {
    const { attribute, op, value } = unwrappedFilter;
    if (!isStringType(attribute.type)) {
      return false;
    }
    return isStringFilterOperator(op) && typeof value === 'string';
  }

  private isNumberFilter<T extends object>(
    unwrappedFilter: UnwrappedFilter<T, AllOperators, string | number | boolean | string[] | number[]>,
  ): unwrappedFilter is UnwrappedFilter<T, NumberFilterOperators, number> {
    const { attribute, op, value } = unwrappedFilter;
    if (!isNumberType(attribute.type)) {
      return false;
    }
    return isNumberFilterOperator(op) && typeof value === 'number';
  }

  private isBooleanFilter<T extends object>(
    unwrappedFilter: UnwrappedFilter<T, AllOperators, string | number | boolean | string[] | number[]>,
  ): unwrappedFilter is UnwrappedFilter<T, BooleanFilterOperators, boolean> {
    const { attribute, op, value } = unwrappedFilter;
    if (!isBooleanType(attribute.type)) {
      return false;
    }
    return isBooleanFilterOperator(op) && typeof value === 'boolean';
  }

  private isYNFilter<T extends object>(
    unwrappedFilter: UnwrappedFilter<T, AllOperators, string | number | boolean | string[] | number[]>,
  ): unwrappedFilter is UnwrappedFilter<T, YNFilterOperators, YN> {
    const { attribute, op, value } = unwrappedFilter;
    if (!isYNType(attribute.type)) {
      return false;
    }
    return isYNFilterOperator(op) && ['Y', 'N'].includes(value as string);
  }

  private isTFFilter<T extends object>(
    unwrappedFilter: UnwrappedFilter<T, AllOperators, string | number | boolean | string[] | number[]>,
  ): unwrappedFilter is UnwrappedFilter<T, TFFilterOperators, TF> {
    const { attribute, op, value } = unwrappedFilter;
    if (!isTFType(attribute.type)) {
      return false;
    }
    return isYNFilterOperator(op) && ['T', 'F'].includes(value as string);
  }

  private isMultiStringFilter<T extends object>(
    unwrappedFilter: UnwrappedFilter<T, AllOperators, string | number | boolean | string[] | number[]>,
  ): unwrappedFilter is UnwrappedFilter<T, MultiStringFilterOperators, string[]> {
    const { attribute, op, value } = unwrappedFilter;
    if (!isStringType(attribute.type)) {
      return false;
    }
    return isMultiStringFilterOperator(op) && Array.isArray(value) && value.every((v) => typeof v === 'string');
  }

  private isMultiNumberFilter<T extends object>(
    unwrappedFilter: UnwrappedFilter<T, AllOperators, string | number | boolean | string[] | number[]>,
  ): unwrappedFilter is UnwrappedFilter<T, MultiNumberFilterOperators, number[]> {
    const { attribute, op, value } = unwrappedFilter;
    if (!isNumberType(attribute.type)) {
      return false;
    }
    return isMultiNumberFilterOperator(op) && Array.isArray(value) && value.every((v) => typeof v === 'number');
  }

  private isMultiDateFilter<T extends object>(
    unwrappedFilter: UnwrappedFilter<T, AllOperators, string | number | boolean | string[] | number[]>,
  ): unwrappedFilter is UnwrappedFilter<T, MultiDateFilterOperators, string[]> {
    const { attribute, op, value } = unwrappedFilter;
    if (!isDateType(attribute.type)) {
      return false;
    }
    return (
      isMultiDateFilterOperator(op) &&
      Array.isArray(value) &&
      value.every((v) => typeof v === 'string' && isValid(new Date(v)))
    );
  }
}
