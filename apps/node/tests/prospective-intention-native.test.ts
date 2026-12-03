import {mkdtemp,mkdir,rm,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {expect,it} from 'vitest';
import {prepareProfile,RuntimeClient} from '@nano/dsh-integration/client';
import {GlobalAgent,NodeStore,InboxStore,EventInboxStore,IntentionStore,IntentionEngine} from '@nano/personal-assistant';
import type {AgentConfiguration} from '@nano/product-contracts';

it('delivers a silent library event through the native root session with its current wiki policy, then retires it',async()=>{
  const home=await mkdtemp(join(tmpdir(),'nano-library-watch-'));
  const store=new NodeStore(':memory:','owner'), inbox=new InboxStore(':memory:');
  const events=new EventInboxStore(':memory:'), intentions=new IntentionStore(join(home,'intentions.sqlite3'));
  let client:RuntimeClient|undefined, product:GlobalAgent|undefined, engine:IntentionEngine|undefined;
  try {
    const plugin=join(home,'fixture.mjs');
    await writeFile(plugin,`import {appendFileSync} from 'node:fs';
export const name='library-model'; export const inject=['llm'];
export function apply(ctx){ctx.on('llm/stream',async function*(request){
  const last=request.messages.at(-1);
  const text=JSON.stringify(last);
  appendFileSync(process.env.DSH_HOME+'/calls.jsonl',JSON.stringify(last)+'\\n');
  const wake=text.match(/intention_id=\\\\"(int_[^\\\\"]+)/);
  if(wake){
    yield {type:'block-end',index:0,block:{type:'tool-call',id:'close-library-watch',name:'intentions',arguments:JSON.stringify({action:'complete',intention_id:wake[1]})}};
    yield {type:'finish',reason:{kind:'tool-calls'}};
  }else{
    yield {type:'block-end',index:0,block:{type:'text',text:'Recorded.'}};
    yield {type:'finish',reason:{kind:'stop'}};
  }
});}`);
    await prepareProfile(home,[{insert:[{id:'library-model',name:plugin}]}]);
    client=new RuntimeClient({home,cwd:home});
    const config:AgentConfiguration={agentId:'a',workspace:home,revision:'1',mode:'global',provider:'deepseek-official',model:'deepseek-flash',
      knowledge:{memoryMode:'document'}};
    const binding=store.bind({agentId:'a',sessionId:'library-root',conversationId:'global:a',ownerId:'owner',cwd:home,revision:'1'});
    store.setOwnerTimezone('UTC');
    product=new GlobalAgent({nodeId:'node',ownerId:'owner',agents:[config],store,inbox,runtime:client.rpc,
      image:async()=>'',onError:error=>{throw error;},relay:{request:async()=>({type:'ack',payload:{through_seq:999}})}});
    engine=new IntentionEngine({agents:[config],store,intentions,runtime:client.rpc,binding:async()=>binding,available:()=>true,onError:error=>{throw error;}});
    engine.useClock(()=>Date.parse('2027-03-15T12:00:00Z'));
    product.attachEventSources(events);
    product.attachIntentions(engine);
    client.rpc.handle('product.call',call=>product!.call(call));
    client.rpc.handle('product.task_context.prepare',()=>({messages:[],revoked:[]}));
    client.rpc.handle('product.task_context.commit',()=>({confirmed:[]}));
    client.rpc.handle('product.task_execution.snapshot',()=>({kind:'quiescent',tasks:[]}));
    client.rpc.handle('model.check',()=>({published:false}));
    await client.rpc.request('initialize',{agents:[config],bindings:[binding],protocol:1});
    await client.rpc.request('session.ensure',binding);
    const policyDir=join(home,'.nanoassistant/memory/knowledge');
    await mkdir(policyDir,{recursive:true});
    await writeFile(join(policyDir,'proactivity-policy.md'),'# Reading holds\n\nPrepare a private pickup note.');
    const {intention}=await product.call({method:'intentions',operationId:'create-library',callId:'c1',agentId:'a',ownerId:'owner',
      sessionId:binding.sessionId,rootSessionId:binding.sessionId,args:{action:'create',goal:'Record the available library hold',
      cue:{kind:'external_event',source_id:'library',keywords:['available']}}}) as {intention:{intention_id:string}};
    if(process.env.NANO_ACCEPTANCE_TRACE) console.info('Registered',intention.intention_id,'state',intentions.get('a',intention.intention_id)?.state);
    const signal={agent_id:'a',source_id:'library',source_type:'webhook' as const,source_name:'Library',external_event_id:'hold-42',
      title:'Reserved book available',summary:'Collect this week',occurred_at:'2027-03-15T12:00:00Z',payload:{},delivery_mode:'silent_inbox' as const};
    expect(await product.ingestExternalEvent(signal)).toBe('inbox');
    if(process.env.NANO_ACCEPTANCE_TRACE) console.info('Ingested',signal.external_event_id,'delivery',signal.delivery_mode);
    await expect.poll(()=>intentions.get('a',intention.intention_id)?.state,{timeout:10000}).toBe('retired');
    const trace=await readFile(join(home,'calls.jsonl'),'utf8');
    expect(trace).toContain('Prepare a private pickup note.');
    expect(trace).toContain('Reserved book available');
    await product.ingestExternalEvent(signal);
    if(process.env.NANO_ACCEPTANCE_TRACE) console.info('Verified native model input: Prepare a private pickup note.');
    expect(intentions.log('a',{intentionId:intention.intention_id}).map(x=>x.transition).reverse()).toEqual(['created','ready','issued','retired']);
    if(process.env.NANO_ACCEPTANCE_TRACE) console.info('Audit after duplicate',intentions.log('a',{intentionId:intention.intention_id}).map(x=>x.transition).reverse().join(' -> '));
  } finally {
    await engine?.stop(); await product?.stop(); await client?.shutdown();
    events.close(); intentions.close(); inbox.close(); store.close();
    await rm(home,{recursive:true,force:true});
  }
},30000);
