import {waitUntil,attachDatabasePool} from '@vercel/functions';
import {createHandler} from '../src/server.mjs';
import {readConfig} from '../src/config.mjs';
import {Store} from '../src/store.mjs';
import {Chain} from '../src/chain.mjs';
import {TaskService} from '../src/service.mjs';

const config=readConfig();
const store=new Store(config.databaseUrl);
if(store.pool)attachDatabasePool(store.pool);
const chain=new Chain(config);
const service=new TaskService(store,chain,config);
// Migrations are explicit (npm run db:migrate), never a cold-start side effect.
// AI calls have two 90-second deadlines and fit within the 300-second function limit.
export default createHandler({config,store,chain,service,background:waitUntil});
