import oracledb from 'oracledb';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

let clientOpts = {};

clientOpts = { libDir: '/Users/sthamman/Work/instantclient_23_3' };

// enable Thick mode which is needed for SODA
oracledb.initOracleClient(clientOpts);

oracledb.autoCommit = true;

async function run() {
  const connection = await oracledb.getConnection({
    user: 'apps',
    password: 'apps',
    connectString: 'ociexacsd1-scan.cswg.com:1521/EBSF1_INT',
  });

  const _result = await connection.execute(
    `SELECT ad_date
             FROM xxozf_cdm_ad_performances
             WHERE division_id = 2`,
    [],
  );

  // console.log(result.rows);
  await connection.close();
}

run();
