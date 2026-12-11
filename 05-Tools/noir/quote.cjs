const assert=require('node:assert/strict'),N=require('../../02-Portfolio/04-NOIR/domain.js')
// Independent totals in rubles/minutes. Columns are none, glass, wheels, both.
const expected=[
[[18000,480],[21000,525],[22000,540],[25000,585]],
[[4000,120],[7000,165],[8000,180],[11000,225]],
[[32000,1440],[35000,1485],[36000,1500],[39000,1545]],
[[22000,600],[25500,660],[26500,675],[30000,735]],
[[5000,150],[8500,210],[9500,225],[13000,285]],
[[38000,1800],[41500,1860],[42500,1875],[46000,1935]],
[[26000,720],[30000,795],[31000,810],[35000,885]],
[[6000,180],[10000,255],[11000,270],[15000,345]],
[[45000,2160],[49000,2235],[50000,2250],[54000,2325]]]
let i=0
for(const vehicle of ['sedan','crossover','suv'])for(const packageId of ['polish','wash','ceramic']){
 let j=0
 for(const addons of [[],['glass'],['wheels'],['glass','wheels']]){
  const q=N.calculateQuote({vehicle,packageId,addons})
  assert.deepEqual([q.totalRub,q.totalMinutes],expected[i][j++])
 }
 i++
}
assert.equal(N.calculateQuote({vehicle:'__proto__',packageId:'toString',addons:['glass','glass','fake'],price:1}).totalRub,21000)
const midnight=new Date('2026-12-31T21:00:00Z'),old=new Date(+midnight-1)
assert.equal(N.getMoscowDate(midnight),'2027-01-01')
assert.equal(N.listDates(old)[0],'2027-01-01')
assert.equal(N.listDates(old)[29],'2027-01-30')
assert.equal(N.listDates(new Date('2028-02-28T15:00Z'))[0],'2028-02-29')
const draft={preferredDate:'2027-01-01',arrivalWindow:'10:00–13:00'}
assert(N.validateDraft(draft,old));assert(!N.validateDraft(draft,midnight))
assert(!N.validateDraft({...draft,arrivalWindow:'13'},old))
console.log('PASS 36 combinations, invalid keys, duplicates, leap day, Moscow midnight, stale draft')
