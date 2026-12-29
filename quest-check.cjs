// Focused logic checks for the standalone client. No network or customer data.
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const context = vm.createContext({
  document: { querySelector: () => ({}), addEventListener() {} },
  URL,
  setInterval() {},
  localStorage: {},
  assert,
});
const read = (name) =>
  fs.readFileSync(__dirname + "/public/js/" + name + ".js", "utf8");
vm.runInContext(read("quest"), context);
vm.runInContext(
  read("quest-play").replace(
    /const requested =[\s\S]*?let refreshing\s*=/,
    "let refreshing=",
  ),
  context,
);
vm.runInContext(
  `
const now=Date.UTC(2026,1,1)
const box=(days,state="active",activity,raised=0)=>({id:String(days),state,activity,title:"وَقْفُ القرآن "+days,raised,target:500,donors:0,deceasedName:"أحمد",createdAt:new Date(now-days*86400000).toISOString()})
for(const [b,expected] of [
 [box(15),"نشط"],[box(16),"يحتاج تنشيط"],[box(35,"active",null,5),"نشط"],
 [box(18,"active","new"),"نشط"],[box(30,"active","active"),"نشط"],
 [box(8,"active","slowing",140),"يحتاج تنشيط"],[box(70,"active","dormant",44),"يحتاج تنشيط"],
 [box(30,"paused","dormant"),"متوقف"],[box(12,"completed"),"مكتمل"],[box(35,"pendingReview"),"بانتظار التأكيد"]
])assert.equal(status(b,now),expected)
assert.equal(normalizeQuery("محطّة ٱلهدى ١٢۳"),normalizeQuery("محطه الهدي 123"))
const rows=[box(19,"active","slowing",105),box(2,"active","new",80),box(3,"paused",null,20)]
assert.equal(boxResults(rows,"القران وقف احمد","الكل","newest").length,3)
assert.equal(boxResults(rows,"","الكل","name")[0].id,"2")
assert.equal(boxResults(rows,"","الكل","raised")[0].id,"19")
assert.equal(boxResults(rows,"","نشط","newest").length,1)
assert.equal(boxResults(rows,"","متوقف","newest").length,1)
assert.equal(boxResults(rows,"","يحتاج تنشيط","newest").length,1)
data={profile:{id:'qa',name:'test'},impact:{},boxes:rows,gameProgress:{unlockedLevel:1},missions:[{title:"نشاط يومي",state:"available"},{title:"مستلمة",state:"claimed"}],products:[],opportunities:[]}
cfg={missionsEnabled:true,storeEnabled:false,boxesEnabled:false}
assert.match(missions(),/نشاط يومي/)
assert.doesNotMatch(missions(),/مستلمة/)
finished=true;assert.match(missions(),/مستلمة/);assert.doesNotMatch(missions(),/نشاط يومي/)
assert.match(store(),/قريبًا/)
assert.doesNotMatch(boxes(),/صندوق جديد/)
assert.ok(boxes().includes('id="search"') && boxes().indexOf('id="search"')<boxes().indexOf('الفرص'))
cfg.boxesEnabled=true;assert.match(boxes(),/aria-label="صندوق جديد"/)
assert.match(home(),/عمليات تبرع/)
assert.doesNotMatch(games(),/مسار الماء/)
cfg.gameEnabled=true;assert.match(games(),/مسار الماء/)
cfg.missionsEnabled=false;assert.doesNotMatch(missions(),/مستلمة/)
localStorage[local("parts")]=3;assert.equal(partMask(),7)
localStorage[local("partMask")]=7|(1<<29);assert.equal(partMask().toString(2).split("1").length-1,4)
data.profile.id="other";assert.equal(partMask(),0)
assert.equal(levels.length,12)
for(const level of levels){
 const {size,path}=level;assert.equal(new Set(path).size,path.length)
 for(let j=1;j<path.length;j++){
 const a=path[j-1],b=path[j];assert.ok(b>=0&&b<size*size)
 assert.equal(Math.abs(a%size-b%size)+Math.abs(Math.floor(a/size)-Math.floor(b/size)),1)
 }
}
assert.equal(bank.length,5)
for(const [question,choices,correct] of bank)assert.ok(choices[correct])
`,
  context,
);
console.log(
  "OK: activity boundaries, search, sort, missions, feature flags, parts, 12 water routes, 5 practice questions",
);

// Only the matching visible console tab may be opened by an Android shortcut.
for (const [installed, hidden, hash, expected] of [
  [true, false, "#boxes", 1],
  [true, true, "#boxes", 0],
  [true, false, "#grants", 0],
  [false, false, "#boxes", 0],
]) {
  let clicks = 0;
  const callbacks = [];
  vm.runInNewContext(read("console-entry"), {
    document: {
      documentElement: {},
      querySelectorAll: () => [{
        dataset: { tab: "boxes" }, hidden, classList: { contains: () => false },
        click: () => clicks++,
      }],
    },
    location: { pathname: "/mobile-console/console", hash, replace() {} },
    matchMedia: () => ({ matches: installed, addEventListener() {} }),
    addEventListener: (event, fn) => { if (event === "pageshow") callbacks.push(fn); },
    navigator: { userAgent: "Android" },
  });
  callbacks.forEach((fn) => fn());
  assert.equal(clicks, expected);
}
console.log("OK: standalone admin navigation, hidden tab and unknown target");
