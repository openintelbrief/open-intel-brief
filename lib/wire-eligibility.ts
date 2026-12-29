// Wire-only classification: an explicit recent event is required, not merely a topic keyword.
// Run on original publisher metadata before the safety-preserving strategic headline rewrite.
// Never expose the original operational headline or article body solely for wire classification.
type LeadMetadata={title:string;url?:string;category?:string;sections?:string[]};

const nonEventSection=/\b(?:opinion|opinions|commentary|editorials?|analysis|analyses|explainers?|features?|letters to the editor|satire|podcasts?|roundups?|reviews?|lifestyle|advice|personal finance|perspectives?|columns?|comment is free|week in review|in depth)\b/i;
const nonEventPath=/(?:^|\/)(?:opinion(?:s)?|commentisfree|commentary|editorials?|analysis|explainers?|features?|letters|perspectives?|columns?|podcasts?|lifestyle|personal-finance|week-in-review|liveblog|live-updates|live)(?:[\/?#-]|$)/i;
const nonEventTitle=/^(?:(?:analysis|opinion|commentary|editorial|explainer|perspective|review|feature|watch|listen)\s*[:—–|]|\b(?:why|how|what if|what to know|what we know|what you need to know|everything you need to know|could|should|can we|is it time|will)\b)|\b(?:dilemma|opinion piece|op-ed|explained|explainer|in review|year in review|week in review|year ahead|looking back|look back|retrospective|what it means|what does it mean|what next|lessons from|guide to|tips for|how to|pros and cons|debate over|risk of a possible|could happen|might happen)\b|\?\s*$/i;
export function isWireNonEvent(i:LeadMetadata):boolean{
 return nonEventTitle.test(i.title.trim())||nonEventPath.test(i.url??"")||[i.category??"",...(i.sections??[])].some(s=>nonEventSection.test(s.replace(/[-_]/g," ")));
}

const diplomaticAction=/\b(?:recall(?:s|ed|ing)?|summon(?:s|ed|ing)?|expel(?:s|led|ling)?|withdraw(?:s|n|ing)?|order(?:s|ed|ing)?\s+out)\b.{0,70}\b(?:ambassadors?|envoys?|diplomats?|embassy staff)\b|\b(?:ambassadors?|envoys?|diplomats?)\b.{0,50}\b(?:recalled|summoned|expelled|withdrawn)\b|\b(?:sever(?:s|ed)?|cut(?:s)?|suspend(?:s|ed)?|restore(?:s|d)?)\b.{0,55}\b(?:diplomatic (?:ties|relations)|relations with)\b|\b(?:declares?|declared|designates?|designated)\b.{0,70}\b(?:aggressor state|state of emergency)\b|\b(?:offers?|offered|agrees?|agreed|accepts?|accepted|announces?|announced|launches?|launched|resumes?|resumed|suspends?|suspended|rejects?|rejected)\b.{0,65}\b(?:mediat(?:e|es|ion)|ceasefire|peace (?:talks|deal|agreement)|trade truce)\b|\b(?:ceasefire|peace talks|trade truce)\b.{0,65}\b(?:agreed|signed|ends?|expires?|collapsed|breaks? down|violated|breached|under pressure|resumed|extended)\b/i;
const policyAction=/\b(?:imposes?|imposed|lifts?|lifted|extends?|extended|announces?|announced|approves?|approved|enacts?|enacted|signs?|signed|blocks?|blocked)\b.{0,65}\b(?:sanctions?|tariffs?|trade embargo|export controls?|trade agreement|emergency spending)\b|\b(?:central bank|reserve bank|fed|ECB)\b.{0,45}\b(?:raises?|cuts?|hikes?|slashes?|lowers?)\b.{0,25}\b(?:interest|cash|policy)?\s*rates?\b/i;
const nationalPolitics=/\b(?:presidential|parliamentary|national|general|snap)\s+elections?\b.{0,65}\b(?:results?|wins?|winner|declared|announced|polls? (?:open|close)|voting (?:begins|ends)|cancelled|postponed)\b|\b(?:wins?|won|results?|winner|polls? (?:open|close)|voting (?:begins|ends))\b.{0,65}\b(?:presidential|parliamentary|national|general|snap)\s+elections?\b|\b(?:coup|attempted coup)\b.{0,60}\b(?:reported|confirmed|foiled|failed|seizes?|seized|overthrows?|overthrown|arrests?|arrested)\b|\b(?:military coup|coup attempt)\b|\b(?:prime minister|president|government)\b.{0,50}\b(?:resigns?|resigned|ousted|overthrown|impeached|falls?|collapsed|no-confidence vote)\b/i;
const conflictEvent=/\b(?:airstrikes?|air strikes?|armed clashes?|border clashes?|border fighting|cross-border attacks?|shelling|bombardment|hostilities|fighting|invasion|explosions?|blasts?)\b.{0,75}\b(?:reported|confirmed|hit|hits|strike|strikes|struck|heard|rock|rocks|rocked|erupt|erupts|erupted|resume|resumes|resumed|intensif(?:y|ies|ied)|escalat(?:e|es|ed)|spread|spreads|damage|destroy|disrupt|force|prompt|cause|unconfirmed)\w*\b|\b(?:reports?|reported|confirms?|confirmed|launch(?:es|ed)?|renew(?:s|ed)?|resume(?:s|d)?|escalat(?:es|ed)|intensif(?:y|ies|ied)|condemns?|condemned)\b.{0,70}\b(?:airstrikes?|air strikes?|armed clashes?|border clashes?|border fighting|cross-border attacks?|shelling|bombardment|hostilities|fighting|invasion|explosions?)\b|\b(?:airstrikes?|air strikes?|armed clashes?|border clashes?|explosions?)\s+(?:in|near|across)\s+\S+/i;
const civilEvent=/\b(?:mass|large-scale|nationwide|widespread|major|violent|anti-government)\s+(?:protests?|demonstrations?|unrest|riots?)\b.{0,65}\b(?:erupt|spread|escalat|clash|disrupt|block|prompt|force|spark|trigger|arrest|respond|crackdown|reported)\w*\b|\b(?:police|government|authorities)\b.{0,60}\b(?:crack(?:s|ed)? down|declares?|declared|responds?|responded|imposes?|imposed)\b.{0,60}\b(?:protests?|unrest|riots?|demonstrations?|curfew|emergency)\b|\b(?:airport|port|rail|major highway|border crossing|essential services?)\b.{0,60}\b(?:closes?|closed|reopens?|reopened|suspended|shuts?|shut|disrupt(?:s|ed|ion))\b.{0,40}\b(?:protest|unrest|strike|blockade|outage|crisis)\w*\b/i;
const scheduledEmergencyDiplomacy=/\b(?:UN|United Nations|Security Council)\b.{0,65}\b(?:to hold|will hold|schedules?|scheduled|convenes?|convened)\b.{0,45}\bemergency (?:meeting|session|talks)\b/i;
const severeFireWarning=/\b(?:catastrophic|extreme) (?:fire|bushfire) danger\b|\b(?:evacuation|evacuations)\b.{0,45}\b(?:ordered|issued|underway)\b/i;
const emergencyEvent=/\b(?:declares?|declared|issues?|issued|orders?|ordered|announces?|announced)\b.{0,55}\b(?:state of emergency|public health emergency|evacuation orders?|tsunami warning|cyclone warning|flood warning|emergency declaration)\b|\b(?:major|widespread|nationwide|regional|massive)\s+(?:blackout|power outage|service disruption|flood(?:ing)?|wildfire|earthquake|evacuation|outage)\b|\b(?:earthquake|tsunami|cyclone|typhoon|hurricane|floods?|wildfires?)\b.{0,65}\b(?:strikes?|struck|hits?|hit|forces?|forced|triggers?|triggered|evacuat|disrupt|devastat|landfall|warning)\w*\b|\b(?:ebola|cholera|measles|disease|virus|epidemic)\b.{0,75}\b(?:outbreak|cases?)\b.{0,50}\b(?:exceeds?|rise|rises|surges?|confirmed|reported|spreads?|declared|reaches?|tops?|passes?)\b/i;
const cyberTopic=/\b(?:cyber[- ]?attack\w*|cyber incidents?|data breach(?:es)?|ransomware|data leak\w*|card skimming|unauthorised access|unauthorized access)\b/i;
const cyberEvent=/\b(?:confirms?|confirmed|reports?|reported|discloses?|disclosed|says|detected|discovers?|discovered|investigates?|investigating|hits?|hit|disrupts?|disrupted|shuts?|shut|exposes?|exposed|stolen|affects?|affected|impacts?|impacted|compromis(?:es|ed)|breached)\b/i;
const cyberImpact=/\b(?:customers?|patients?|passengers?|users?|residents?|employees?|government|hospital|airport|telecom(?:munications)?|power grid|critical infrastructure|public services?|operations?|payment systems?|online stores?|bank(?:ing)?|widespread|major|nationwide|millions?|thousands?)\b|\b\d{1,3}(?:,\d{3})+\b|\b\d{4,}\b/i;
// Keep specific, non-operational diplomatic and civilian consequences in the wire.
// Fixed labels prevent underlying conflict details, routes or asset locations from leaking.
export function publicConsequence(title:string):{label:string;category:"Geopolitics"|"Civil stability"}|null{
 const t=title.trim();
 if(isWireNonEvent({title:t})||/\b(?:could|might|may|would|possible|potential|considering|plans? to|threatens? to|denies|denied|not|no plans|rumou?r)\b/i.test(t))return null;
 // Admit concrete reports of civilian commercial vessel strikes, without publishing positions or movements.
 if(/\b(?:tankers?|merchant (?:ships?|vessels?)|cargo (?:ships?|vessels?)|commercial (?:ships?|vessels?))\b/i.test(t)&&/\b(?:UKMTO|maritime|shipping|strait|Gulf|Red Sea|sea lanes|offshore|at sea)\b/i.test(t)&&/\b(?:struck|hit|attacked|damaged)\b/i.test(t)&&!/\b(?:warships?|naval vessels?|military vessels?|navy tanker|fleet tanker|refuelling tanker)\b/i.test(t))return {label:"Commercial vessel strike reported",category:"Geopolitics"};
 if(/\b(?:severs?|severed|cuts?|breaks? off)\b.{0,60}\bdiplomatic (?:ties|relations)\b/i.test(t))return {label:"Diplomatic relations severed",category:"Geopolitics"};
 if(/\b(?:suspends?|suspended)\b.{0,60}\bdiplomatic (?:ties|relations)\b/i.test(t))return {label:"Diplomatic relations suspended",category:"Geopolitics"};
 if(/\b(?:calls? for|called for|requests?|requested|seeks?|sought|asks? for)\b.{0,75}\bemergency\b.{0,55}\b(?:UN|United Nations|Security Council)\b/i.test(t)||/\b(?:calls? for|requests?|seeks?)\b.{0,50}\b(?:UN|United Nations|Security Council)\b.{0,40}\bemergency (?:meeting|session)\b/i.test(t))return {label:"Emergency UN meeting requested",category:"Geopolitics"};
 if(scheduledEmergencyDiplomacy.test(t))return {label:"Emergency UN meeting scheduled",category:"Geopolitics"};
 if(/\b(?:warns?|warned|advises?|advised|urges?|urged)\b.{0,60}\b(?:against (?:all |non-essential )?travel|avoid (?:all |non-essential )?travel|shelter in place)\b/i.test(t))return {label:"Public travel or safety advisory issued",category:"Civil stability"};
 if(/\b(?:airlines?|carriers?)\b.{0,55}\b(?:halt|halts|halted|suspend|suspends|suspended|cancel|cancels|cancelled|canceled)\b.{0,45}\b(?:flights?|services?)\b/i.test(t))return {label:"Civilian airline services suspended",category:"Civil stability"};
 if(/\b(?:widespread|major|massive|nationwide|regional)\s+(?:power outages?|blackouts?)\b/i.test(t)||/\b(?:cuts?|cut|disrupts?|disrupted)\b.{0,35}\b(?:electricity supplies|power supplies|electricity|power)\b/i.test(t)||/\b(?:without|lose|lost)\s+(?:electricity|power)\b/i.test(t))return {label:"Electricity supply disruption reported",category:"Civil stability"};
 return null;
}

export function isAcuteWireEvent(title:string):boolean{return conflictEvent.test(title)||emergencyEvent.test(title)||civilEvent.test(title);}
export function isGenericWireHeadline(title:string):boolean{
 return /^(?:Conflict-related development|Regional security and diplomatic report|Maritime policy \/ procurement report|Maritime security \/ trade report)\s*(?:·|$)/i.test(title.trim());
}
export function isMaterialWireEvent(i:LeadMetadata):boolean{
 const t=i.title.replace(/^\[?Verification Pending\]?\s*[:—–-]?\s*/i,"").trim();
 if(!t||isWireNonEvent({...i,title:t}))return false;
 // A denial that an event happened is not evidence that it happened.
 if(/\b(?:denies?|denied|has not|have not|did not|didn't)\b.{0,45}\b(?:cut|sever(?:ed|s)?|suspend(?:ed|s)?)\b.{0,45}\bdiplomatic (?:ties|relations)\b/i.test(t))return false;
 // Reject hypothetical developments and generic rewritten labels; a parser may pass a positive
 // original-headline decision without making the restricted original text available to the UI.
 if(/\b(?:could|might|may|possible|potential)\b.{0,32}\b(?:intervention|invasion|war|attack|strike|coup|collapse|outage)\b/i.test(t)&&!/\b(?:confirmed|reported|declared|announced|recalled|disclosed|detected)\b/i.test(t))return false;
 return publicConsequence(t)!==null||scheduledEmergencyDiplomacy.test(t)||severeFireWarning.test(t)||diplomaticAction.test(t)||policyAction.test(t)||nationalPolitics.test(t)||isAcuteWireEvent(t)||(cyberTopic.test(t)&&cyberEvent.test(t)&&cyberImpact.test(t));
}

// The rolling wire is a source feed, not an editorial significance screen. A report need
// only be relevant and attributable; verified claims are evaluated by the separate editorial tier.
export function isRawWireLead(i:LeadMetadata):boolean{
 const t=i.title.trim();
 if(!t||isWireNonEvent(i)||isGenericWireHeadline(t)||/\b(?:uncertain future|dilemma|risk increases as companies consider)\b/i.test(t))return false;
 if(/\b(?:warships?|aircraft carriers?|submarines?|frigates?|destroyers?|navy tankers?|military vessels?)\b/i.test(t)&&/\b(?:spotted|positioned|deployed|exercise|patrol|movements?|locations?|hit|struck)\b/i.test(t))return false;
 if(/\b(?:denies?|denied|has not|have not|did not|didn't)\b.{0,45}\b(?:cut|sever(?:ed|s)?|suspend(?:ed|s)?)\b.{0,45}\bdiplomatic (?:ties|relations)\b/i.test(t))return false;
 if(isMaterialWireEvent(i))return true;
 if(/\b(?:geopolitic\w*|military|defence|defense|armed forces|diplomac\w*|diplomatic|government|president|prime minister|foreign minister|parliament|congress|elections?|sanctions?|tariffs?|ceasefire|peace talks|humanitarian|human rights|protests?|unrest|migration|border|refugees?|cyber\w*|data breach|ransomware|oil|energy|electricity|fuel|power outage|shipping|econom\w*|central bank|inflation|trade|critical infrastructure|public health|earthquake|flood\w*|wildfire\w*|bushfire\w*|cyclone|emergency|evacuation)\b/i.test(t))return true;
 return /^(?:Geopolitics|Military|Energy|Economy|Civil stability|Cyber|Policy)$/i.test(i.category??"");
}
