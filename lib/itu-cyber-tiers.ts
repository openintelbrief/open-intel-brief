// ITU Global Cybersecurity Index 2024, global tier table. Preparedness, not incident prevalence.
export const ituTierSource="https://www.itu.int/epublications/publication/global-cybersecurity-index-2024/en";
const tiers=[
 "AU BH BD BE BR CY DK EG EE FI FR DE GH GR IS IN ID IT JP JO KE KR LU MY MU MA NL NO OM PK PT QA RW SA RS SG SI ES SE TZ TH TR AE GB US VN",
 "AL AT AZ BJ CA CN HR CZ EC GE HU IE IL KZ LT MT MX PH PL RO RU SK ZA LK CH TG UY UZ ZM",
 "DZ AD BY BT BW BN BG BF CM CL CO CR CI CU CD DO SZ ET GM GN IR JM KI KW KG LV LY MW MD MC MN ME MZ MM NP NZ MK NG PA PG PY PE SN SL TT TN UG UA VU",
 "AO AR AM BS BB BZ BO BA CV KH TD KM CG DJ DM SV GQ FJ GA GD GT GY HT HN IQ LA LB LS LR LI MG ML MR NA NR NI NE KN LC VC WS SM ST SC SO SS PS SD SR SY TJ TO TM TV VE ZW",
 "AF AG BI CF KP ER GW MV MH FM SB TL VA YE"
] as const;
export const ituCyberTiers:Record<string,number>=Object.fromEntries(tiers.flatMap((row,i)=>row.split(" ").map(c=>[c,i+1])));
