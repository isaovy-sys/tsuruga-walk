// 同じ建物の外観を地図の読み込み順から独立させる
export function stableSeed(p,x,z){
 let k=13
 for(let i=0;i<p.length;i++)k=Math.imul(k^(p[i]+(i%2?z:x)*10),16777619)
 return 1+(k>>>0)%2147483646
}
const groups=[[/大学校?$|大学.*学部|専門学校/,'university'],[/小学校|中学校|高校|高等学校|義務教育学校|特別支援学校/,'school'],[/保育所|保育園|こども園|幼稚園/,'kindergarten'],[/病院|医療センター|診療所/,'hospital'],[/ホテル|HOTEL|ビジネス旅館/i,'hotel'],[/物流センター|配送センター|倉庫|資材センター/,'warehouse'],[/工場|製作所|製造所/,'industrial'],[/市役所|町役場|県庁舎|合同庁舎|警察署|消防署|総合支所/,'office']]
const kinds=['','','','warehouse','warehouse','','industrial','school','hospital','hotel','office','retail','university','kindergarten','commercial']
export function nearby(name,meta,area,ty,shop){
 if(shop>=0||ty>=7||/駅$|ホーム$|体育館|附属棟|車庫|駐車場|倉庫跡|予定|建設中|旧校|^旧|仮称|跡地|県庁$/.test(name))return null
 const k=kinds[meta?.[0]]||(name&&area>105&&groups.find(q=>q[0].test(name))?.[1])
 if(!k)return null
 if((k==='warehouse'||k==='industrial')&&area<22)return null
 return [k,0,-1,0,meta?.[3]||0,null]
}
export const rgb12=v=>[(v-1)>>16&255,(v-1)>>8&255,(v-1)&255]
