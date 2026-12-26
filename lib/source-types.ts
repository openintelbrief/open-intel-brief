// Publisher class describes provenance, not independence or factual accuracy.
export type SourceType="official"|"media"|"direct"|"other";
export const sourceTypeLabels:Record<SourceType,string>={official:"Government / UN",media:"Open-source media",direct:"Organisation disclosure",other:"Other source"};
export const mediaPublishers:Record<string,string>={
 "reuters.com":"Reuters","apnews.com":"Associated Press","afp.com":"AFP","abc.net.au":"ABC News","sbs.com.au":"SBS News","7news.com.au":"7NEWS","nine.com.au":"Nine News","smh.com.au":"Sydney Morning Herald","theage.com.au":"The Age","brisbanetimes.com.au":"Brisbane Times","bbc.com":"BBC News","bbc.co.uk":"BBC News","cbc.ca":"CBC News","rnz.co.nz":"RNZ","aljazeera.com":"Al Jazeera","france24.com":"France 24","dw.com":"DW","channelnewsasia.com":"CNA","nhk.or.jp":"NHK","japantimes.co.jp":"The Japan Times","theguardian.com":"The Guardian","straitstimes.com":"The Straits Times","thehindu.com":"The Hindu","indianexpress.com":"Indian Express","moneycontrol.com":"Moneycontrol","news24.com":"News24","rte.ie":"RTÉ News","npr.org":"NPR","cnn.com":"CNN","scmp.com":"South China Morning Post","koreaherald.com":"The Korea Herald","taipeitimes.com":"Taipei Times","nation.africa":"Nation Africa","allafrica.com":"AllAfrica","premiumtimesng.com":"Premium Times","arabnews.com":"Arab News","thenationalnews.com":"The National","haaretz.com":"Haaretz","jpost.com":"The Jerusalem Post","kyivindependent.com":"Kyiv Independent","buenosairesherald.com":"Buenos Aires Herald","globalvoices.org":"Global Voices","bloomberg.com":"Bloomberg","ft.com":"Financial Times","cnbc.com":"CNBC","sans.org":"SANS NewsBites","insurancejournal.com":"Insurance Journal","bleepingcomputer.com":"BleepingComputer","therecord.media":"The Record"
};
const syndicatedMediaHosts=["investing.com"];
const officialHosts=["un.org","unocha.org","ochaopt.org","worldbank.org","imf.org","ecb.europa.eu","europa.eu","eia.gov","federalreserve.gov","gov.uk","gov.au","rba.gov.au","gov.za","gov.hk"];
const directHosts=["woolworthsgroup.com.au","rcseng.ac.uk","suntory.com","transnet.net"];
const includesHost=(host:string,domains:string[])=>domains.some(d=>host===d||host.endsWith("."+d));
export function sourceTypeForUrl(url:string):SourceType{
 try{const host=new URL(url).hostname.toLowerCase();
 if(includesHost(host,officialHosts))return "official";
 if(includesHost(host,[...Object.keys(mediaPublishers),...syndicatedMediaHosts]))return "media";
 if(includesHost(host,directHosts))return "direct";
 }catch{}
 return "other";
}
export const evidenceWeights:Record<SourceType,number>={official:1,direct:1,media:.6,other:.5};
