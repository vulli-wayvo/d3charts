export type Column = {
  name: string;
  type: string;
  maxLength: number;
  nullable: boolean;
  allowDecimals: boolean;
  excludeTime: boolean;
  primary?: boolean;
};

export type Table = {
  table_schema: string;
  table_name: string;
  table_type: string;
};

export type State = {
  index?: number;
  tableName: string;
  dsName: string;
  editable: boolean;
  template: string;
  columns: Column[];
  fullPath: string;
  createPage: boolean;
  moduleCode: string;
  subModuleCode: string;
  schemaName: string;
  pageRouteName: string;
  columnOrder: string[];
};

export type GenerateCode = (state: State) => string;
