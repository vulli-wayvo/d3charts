import { addNewDataSource, getColumnDefinitions } from './addNewDataSource.js';

async function loadTest() {
  const columns = await getColumnDefinitions('enterprise_users');
  columns.find((c) => c.name === 'user_id').primary = true;
  for (let i = 0; i < 1000; i++) {
    await addNewDataSource({
      tableName: 'enterprise_users',
      dsName: `EnterpriseUsers${i}`,
      editable: true,
      template: 'pageLayout',
      columns,
      fullPath: `src/app/load/${i + 1}`,
      index: i + 1,
    });
  }
}

loadTest();
