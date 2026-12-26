import test from 'node:test';
import assert from 'node:assert/strict';
import { earningOpportunity } from '../lib/earning-opportunities.ts';
const base={serviceKey:'SHIP_WITH_US',displayName:'Ship with Us',description:'Final billable quantity',exclusionNotes:'Other fees excluded',commissionType:'PER_UNIT',eligibleAmountBasis:'FINAL_BILLABLE_QUANTITY',percentageRate:null,recurring:false,currencyRates:[],eventRules:[],unitRates:[]};
test('shipping preserves every active rate and its destination and billing unit',()=>{
 const result=earningOpportunity({...base,unitRates:[{active:true,currency:'USD',unitRate:'0.5',billingUnit:'KG',destinationCountry:'*',shippingMode:'*'},{active:true,currency:'NGN',unitRate:'750',billingUnit:'KG',destinationCountry:'*',shippingMode:'*'},{active:true,currency:'NGN',unitRate:'10000',billingUnit:'CBM',destinationCountry:'NIGERIA',shippingMode:'SEA'},{active:false,currency:'NGN',unitRate:'99999',billingUnit:'KG',destinationCountry:'*',shippingMode:'*'}]});
 assert.equal(result.rates.length,3); assert.equal(result.rates[0].value,'$0.5');assert.match(result.rates[2].label,/cbm.*Nigeria.*Sea/);assert.equal(result.rates[2].value,'₦10,000');
});
test('LineScout shows both stages without replacing them with a generic percentage',()=>{
 const r=earningOpportunity({...base,serviceKey:'LINESCOUT_SOURCING',commissionType:'PERCENTAGE',percentageRate:2,eventRules:[{active:true,displayName:'Commitment fee',percentageRate:10,description:null},{active:true,displayName:'Project payment',percentageRate:2,description:null}]});
 assert.deepEqual(r.rates,[{label:'Commitment fee',value:'10%'},{label:'Project payment',value:'2%'}]);
});
test('gadget offers exclude USD and keep Nigeria eligibility explicit',()=>{
 const r=earningOpportunity({...base,serviceKey:'PHONES_AND_LAPTOPS',commissionType:'FIXED',currencyRates:[{active:true,currency:'NGN',fixedAmount:10000,percentageRate:null},{active:true,currency:'USD',fixedAmount:15,percentageRate:null}]});
 assert.equal(r.rates.length,1);assert.equal(r.rates[0].value,'₦10,000');assert.match(r.rates[0].label,/Nigeria/);
});
test('fixed services show both supported currencies and keep exclusions visible',()=>{
 const r=earningOpportunity({...base,serviceKey:'SUPPLIER_REPORTS',commissionType:'FIXED',currencyRates:[{active:true,currency:'NGN',fixedAmount:5000,percentageRate:null},{active:true,currency:'USD',fixedAmount:5,percentageRate:null}]});
 assert.deepEqual(r.rates.map(x=>x.value),['₦5,000','$5']);assert.equal(r.exclusion,'Other fees excluded');
});
