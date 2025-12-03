import 'dotenv/config';
(async () => {
  try {
    const dbModule = await import('./src/db/index');
    if (!dbModule || !dbModule.createDb) {
      console.error('createDb not exported or wrong path');
      process.exit(2);
    }
    const db = await dbModule.createDb();
    console.log('--- db type ---', Object.prototype.toString.call(db));
    console.log('--- top-level keys ---', Object.keys(db));
    console.log('--- own property names ---', Object.getOwnPropertyNames(db));
    console.log('--- has client field? ---', !!(db as any).client);
    console.log('--- has .client, .postgres, .sql, .pg? ---', {
      client: !!(db as any).client,
      postgres: !!(db as any).postgres,
      sql: !!(db as any).sql,
      pg: !!(db as any).pg
    });
    if ((db as any).client) {
      try { console.log('db.client.constructor.name =', (db as any).client.constructor?.name); } catch (_) {}
    }
    process.exit(0);
  } catch (e: any) {
    console.error('diag error:', e && e.stack ? e.stack : e);
    process.exit(3);
  }
})();
