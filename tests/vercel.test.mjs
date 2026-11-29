import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from '../src/server.mjs';

const origin='https://agentgigs-web.vercel.app';
const handler=createHandler({config:{origin},store:{},chain:{},service:{}});
async function request(body,extra={}){
  const req={method:'POST',url:'/api/auth/challenge',headers:{origin,'content-type':'application/json','idempotency-key':'serverless-test-1234'},body,...extra};
  const res={setHeader(){},writeHead(status){this.status=status;},end(data){this.body=JSON.parse(data);}};
  await handler(req,res);return res;
}
test('serverless pre-parsed requests preserve validation, origin protection and size limits',async()=>{
  const invalid=await request({wallet:42});assert.equal(invalid.status,400);assert.equal(invalid.body.error,'INVALID_INPUT');
  assert.equal((await request(JSON.stringify({wallet:42}))).status,400);
  const oversized=await request({wallet:'x'.repeat(40001)});assert.equal(oversized.status,413);
  const rejected=await request({}, {headers:{origin:'https://other.example'}});assert.equal(rejected.status,403);
});
test('Vercel malformed JSON getter becomes a client error',async()=>{
  const req={method:'POST',url:'/api/auth/challenge',headers:{origin,'content-type':'application/json'},get body(){throw new SyntaxError('Malformed JSON');}};
  const res={setHeader(){},writeHead(status){this.status=status;},end(data){this.body=JSON.parse(data);}};
  await handler(req,res);assert.equal(res.status,400);assert.equal(res.body.error,'INVALID_JSON');
});
