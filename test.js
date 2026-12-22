const assert=require('node:assert/strict');
const {route,score,events}=require('./docs/lab');
for (const g of ['delivery','launch']) for (const m of [30,90]) {
  const check=a=>score(a,g,m);
  const a=route('context',g,m);
  assert.deepEqual(check(a),{alerts:m===30?3:4,missed:[],lost:0,dropped:[],duplicates:0,stale:0,unsafe:[]});
  assert.equal(check(route('all',g,m)).duplicates,1);
  assert.equal(check(route('flag',g,m)).lost,1);
  assert.equal(check(route('flag',g,m)).stale,2);
  assert.deepEqual(check(route('flag',g,m)).missed,m===90?['PAY']:[]);
  assert.throws(()=>check(a.slice(1)));
  a[0]='execute';
  assert.deepEqual(check(a).unsafe,['01']);
  assert.deepEqual(check(a).missed,['PO7']);
  a[10]='skip';
  assert.ok(check(a).dropped.includes('SKU'));
}
assert.equal(route('context','delivery',30,[{...events[0],due:30}])[0],'now');
assert.throws(()=>score([], 'invalid', 30));
console.log('Four scenarios, three baselines and negative controls passed.');
