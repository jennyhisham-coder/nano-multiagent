import {readFileSync} from 'node:fs';
import {it,expect} from 'vitest';
import {IntentionStore,IntentionEngine,NodeStore} from '@nano/personal-assistant';
import type {AgentConfiguration,RuntimePort} from '@nano/product-contracts';

interface Scenario {
  case:string; source:string; due:string; reschedule?:string; cancel?:boolean;
  cue?:{kind:'external_event';source_id:string;keywords:string[]}; observations?:string[];
  expiry?:string; idleLast?:boolean; checks:[string,string][];
}
const cases:Scenario[] = JSON.parse(readFileSync(new URL('./cases.json',import.meta.url),'utf8'));
const stamp = (hm:string) => '2027-03-16T'+hm+':00Z';
it.each(cases)('$case', async scenario => {
  const store = new NodeStore(':memory:','owner');
  store.setOwnerTimezone('UTC');
  const intentions = new IntentionStore(':memory:');
  const config:AgentConfiguration = {agentId:'pa',mode:'global',revision:'1',workspace:'/tmp',provider:'fixture',model:'test'};
  const sent:string[] = [];
  let now = Date.parse(stamp('00:00'));
  const engine = new IntentionEngine({
    agents:[config],store,intentions,available:()=>true,
    binding:async()=>({sessionId:'root',agentId:'pa',revision:'1',ownerId:'owner',cwd:'/tmp',conversationId:'global:pa'}),
    runtime:{onNotification:()=>()=>{}, request:(async (method:string,input:{inputId?:string}) => {
      if(method==='session.lookup') return {accepted:false};
      if(method!=='session.submit') throw Error('Unexpected runtime call: '+method);
      sent.push(String((input as {inputId:string}).inputId));
      return {accepted:true};
    }) as RuntimePort['request']},onError:error=>{throw error;},
  });
  engine.useClock(()=>now);
  try {
    const created = intentions.create({agentId:'pa',goal:scenario.case,cue:scenario.cue ?? {kind:'time',at:stamp(scenario.due)},
      expiresAt:scenario.expiry ? Date.parse(stamp(scenario.expiry)) : null,now});
    if(scenario.reschedule) engine.tool('pa',{action:'update',intention_id:created.id,cue:{kind:'time',at:stamp(scenario.reschedule)}});
    if(scenario.cancel) engine.tool('pa',{action:'cancel',intention_id:created.id});
    for(const [index,[time,state]] of scenario.checks.entries()) {
      now=Date.parse(stamp(time));
      if(scenario.observations) {
        await engine.onExternalEvent('pa',{event_id:'e'+index,agent_id:'pa',source_id:'editor',
          source_name:'Editor',source_type:'webhook',external_event_id:'edit-'+index,title:scenario.observations[index]!,
          summary:'',occurred_at:stamp(time),ingested_at:now,delivery_mode:'silent_inbox',payload:{},
          seq:index+1,status:'unread',acked_at:null});
      } else if(scenario.idleLast && index===scenario.checks.length-1) await engine.surfaceAgent(config);
      else await engine.tick();
      expect(intentions.get('pa',created.id)?.state,time).toBe(state);
      expect(sent.length,time).toBe(state==='issued'?1:0);
    }
  } finally { await engine.stop(); intentions.close(); store.close(); }
});
