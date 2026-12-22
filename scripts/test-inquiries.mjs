// Offline contract tests only. Never submit test data to production providers.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { onRequestPost as contact } from '../functions/api/contact.js';
import { companyBands } from '../src/app/lib/crm.js';

const {outputFiles} = await build({stdin:{contents:
  'export * from "./functions/api/baseline-readout.ts"; export {RULES} from "./src/app/lib/baseline/rules"; export {evaluate,fromShorthand} from "./src/app/lib/baseline/engine";',
  resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false});
const {onRequestPost:readout,RULES,evaluate,fromShorthand} = await import("data:text/javascript;base64,"+Buffer.from(outputFiles[0].contents).toString("base64"));
let calls, states, count=0;
async function run(handler,body,statuses=[200]){
  calls=[]; states=[...statuses]; count++;
  globalThis.fetch=async(url,init)=>{
    calls.push({url,body:JSON.parse(init.body)});
    assert.ok(states.length,"Unexpected provider attempt");
    const state=states.shift();
    return typeof state==="number" ? Response.json({}, {status:state}) : Response.json(state,{status:400});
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
  if (servicePage === "/partner") {
    assert.equal(calls.length,1);
    assert.match(calls[0].url,/be661b09-6647-4ec9-ab3f-28b773115f19$/);
    assert.match(calls[0].body.context.pageName,/Agency brief/);
    assert.equal(fields().tcc_role,"agency-consultant");
    assert.equal(fields().company,base.company);
    assert.ok(!calls[0].body.fields.some(f=>f.objectTypeId==="0-2"));
    assert.ok(fields().message.startsWith("[Agency brief · /partner]"));
  }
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
assert.equal(calls[0].url,calls[1].url);
assert.ok(calls.every(({body})=>body.fields.every(f=>f.objectTypeId==="0-1")));
assert.match(calls[1].url,/be661b09-6647-4ec9-ab3f-28b773115f19$/);
assert.ok(fields(1).message.startsWith("[Agency brief · /partner]"));
assert.equal(calls[1].body.context.pageUri,calls[0].body.context.pageUri);
const brief=await run(contact,{...base,message:"Anonymous QA brief",optionalTracking:false});
assert.equal(brief.ok,true);
assert.equal(fields().message,"[Agency brief · /partner]\nAnonymous QA brief");
assert.equal(calls.length,1);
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
// A19: percentages, engine bands, per-assessment identity and attribution degradation.
for (const [i,code] of ["Y"+"N".repeat(14),"P".repeat(15),"?".repeat(15)].entries()) {
  const answers=fromShorthand(code,RULES);
  const result=evaluate(answers,RULES);
  const id="qa_"+i;
  const response=await run(readout,{...profile,answers,assessment_id:id},[200,200]);
  assert.equal(response.mappingStatus,"full");
  assert.match(calls[0].url,/6c6f3d6e-116b-43cf-8c23-b9fe479c9067$/);
  assert.equal(fields().tcc_baseline_score_pct,String(Math.round(result.score_pct)));
  assert.equal(fields().tcc_baseline_version,"4.1");
  assert.equal(fields().tcc_baseline_assessment_id,id);
  assert.equal(fields().tcc_baseline_band,result.band_shown || "not_classified");
  assert.equal(calls[1].body.to[0],profile.email);
  assert.ok(!calls[0].body.legalConsentOptions);
}
const tagged={...profile,optionalTracking:true,attribution:{campaign_id:"test"},contact_consent:true};
assert.equal((await run(readout,tagged,[400,200,200])).mappingStatus,"assessment_without_attribution");
assert.deepEqual(calls[1].body.legalConsentOptions,calls[0].body.legalConsentOptions);
assert.equal(fields(0).tcc_campaign_id,"test");
assert.ok(!("tcc_campaign_id" in fields(1)));
for(const key of ["score_pct","version","assessment_id","band"]) {
  assert.equal(fields(1)["tcc_baseline_"+key],fields(0)["tcc_baseline_"+key]);
}
assert.equal((await run(readout,tagged,[400,400,200,200])).mappingStatus,"qualification_only");
assert.equal(fields(2).tcc_campaign_id,"test");
assert.ok(!("tcc_baseline_score_pct" in fields(2)));
assert.equal((await run(readout,{...profile,assessment_id:"a".repeat(81)},[])).status,400);
assert.equal((await run(readout,{...profile,assessment_id:"invalid id"},[])).status,400);
assert.equal((await run(readout,tagged,[429])).status,502);
assert.equal(calls.length,1);
// Reproduce the two Dec 22 HubSpot form failures without a second submission.
for (const [handler,body,errors] of [
  [contact,base,[{errorType:"FORM_HAS_RECAPTCHA_ENABLED"}]],
  [readout,tagged,["audit_score","audit_maturity_band"].map(name=>({errorType:"REQUIRED_FIELD",message:name+" is required"}))],
]) {
  const failed=await run(handler,body,[{errors}]);
  assert.equal(failed.status,502);
  assert.equal(calls.length,1);
  assert.ok(!failed.ok && !failed.saved && !failed.emailSent);
  assert.ok(!failed.issues);
}
// The context, intent and form destination must agree on Contact too.
for (const [role,form] of [["agency-consultant","be661b09-6647-4ec9-ab3f-28b773115f19"],["hr-people-talent","8250ec16-527c-4b18-b8ab-acb1d53140ec"]]) {
  await run(contact,{...base,servicePage:"/contact",role});
  assert.ok(calls[0].url.endsWith("/"+form));
  assert.equal(calls[0].body.fields.some(f=>f.objectTypeId==="0-2"),role!=="agency-consultant");
  assert.equal(new URL(calls[0].body.context.pageUri).pathname,"/contact");
}
console.log(count+" offline inquiry and Readout contracts passed.");
