// Offline contract tests only. Never submit test data to production providers.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { onRequestPost as contact } from '../functions/api/contact.js';
import { companyBands } from '../src/app/lib/crm.js';

const {outputFiles} = await build({stdin:{contents:
  'export * from "./functions/api/baseline-readout.ts"; export {RULES} from "./src/app/lib/baseline/rules"; export {fromShorthand} from "./src/app/lib/baseline/engine";',
  resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false});
const {onRequestPost:readout,RULES,fromShorthand} = await import("data:text/javascript;base64,"+Buffer.from(outputFiles[0].contents).toString("base64"));
let calls, states, count=0;
async function run(handler,body,statuses=[200]){
  calls=[]; states=[...statuses]; count++;
  globalThis.fetch=async(url,init)=>{
    calls.push({url,body:JSON.parse(init.body)});
    assert.ok(states.length,"Unexpected provider attempt");
    return Response.json({}, {status:states.shift()});
  };
  const request=new Request("https://example.test/api/", {method:"POST",headers:{"Content-Type":"application/json", Cookie:"hubspotutk=test"}, body:JSON.stringify(body)});
  const res=await handler({request,env:{RESEND_API_KEY:"stub"}});
  assert.equal(states.length,0);
  return {status:res.status,...await res.json()};
}
const fields=(i=0)=>Object.fromEntries(calls[i].body.fields.map(f=>[f.name,f.value]));
const base={name:"Example Reviewer",email:"qa@example.test",company:"QA",needHelp:"other-not-sure",companySize:"501-2000",role:"agency-consultant",timeline:"this-quarter",servicePage:"/partner",optionalTracking:true,adId:"23",campaignId:"12",gclid:"mock",utms:{utm_source:"source"}};
for(const servicePage of ["/partner","/contact","/attraction-diagnostic","/capabilities","/recruitment-marketing","/employer-brand","/technology-analytics","/fractional"]){
  const result=await run(contact,{...base,servicePage});
  assert.equal(result.mappingStatus,"full");
  assert.equal(new URL(calls[0].body.context.pageUri).pathname,servicePage);
  assert.ok(fields().message.includes(servicePage));
  assert.equal(fields().tcc_campaign_id,"12");
  assert.equal(fields().tcc_ad_id,"23");
  assert.equal(fields().tcc_latest_utm_source,"source");
}
for(const [key,value] of companyBands){
  await run(contact,{...base,companySize:key,optionalTracking:false});
  assert.equal(fields().tcc_company_size,value);
  assert.ok(!fields().tcc_google_click_id && !fields().tcc_ad_id && !calls[0].body.context.hutk);
  assert.ok(!calls[0].body.context.pageUri.includes("?"));
}
assert.equal((await run(contact,{...base,servicePage:"/careers"},[])).status,400);
assert.equal((await run(contact,{...base,website:"bot"},[])).ok,false);
assert.equal((await run(contact,base,[400,200])).mappingStatus,"message_fallback");
assert.match(fields(1).message,/Agency brief/);
assert.equal((await run(contact,base,[503])).status,502);
const answers=fromShorthand("Y".repeat(15),RULES);
const profile={answers,methodology_version:"4.1",assessment_id:"test-profile",email:base.email,role:base.role,company_size:base.companySize,contact_consent:false};
for(const [key,expected] of [["Y","100"],["N","0"]]){
  const result=await run(readout,{...profile,answers:fromShorthand(key.repeat(15),RULES)},[200,200]);
  assert.equal(result.mappingStatus,"full");
  assert.equal(fields().tcc_baseline_score_pct,expected);
  assert.equal(fields().tcc_baseline_version,"4.1");
  assert.equal(fields().tcc_company_size,"501–2,000");
  assert.equal(fields().tcc_baseline_assessment_id,profile.assessment_id);
  assert.ok(!("audit_score" in fields()) && !("audit_maturity_band" in fields()));
  assert.ok(calls[1].body.html.includes(expected+"%"));
}
assert.equal((await run(readout,profile,[400,200,200])).mappingStatus,"qualification_only");
assert.ok(!("audit_score" in fields(1)));
assert.equal((await run(readout,profile,[503])).status,502);
assert.equal((await run(readout,profile,[200,502])).saved,true);
assert.equal((await run(readout,{...profile,methodology_version:"3"},[])).status,409);
console.log(count+" offline inquiry and Readout contracts passed.");
