/** Node-only static UI / business-state tests; no external packages. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert').strict;
const root=path.resolve(__dirname,'../public');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const files=[...html.matchAll(/<script src="js\/([\w-]+\.js)"><\/script>/g)].map(m=>m[1]);
const storage=new Map();let loggedErrors=[];
const element=()=>({innerHTML:'',textContent:'',value:'',style:{},className:'',classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},replaceChildren(){},querySelector(){return element()},querySelectorAll(){return []},addEventListener(){},getAttribute(){return ''}});
const elements=new Map();const document={getElementById(k){if(!elements.has(k))elements.set(k,element());return elements.get(k)},querySelector(){return element()},querySelectorAll(){return []},createElement(){return element()},addEventListener(){}};
const ctx={console:{log(){},warn(){},error(...a){loggedErrors.push(a.join(' '))}},document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},location:{protocol:'file:',hostname:'',search:'?demo=1'},structuredClone,Intl,JSON,Math,Date,Map,Set,Number,String,Array,RegExp,Blob,URL,setTimeout(){return 1},clearTimeout(){},fetch:async()=>({ok:false,json:async()=>({})}),confirm:()=>true,alert(){}};
ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,'js',f),'utf8'),ctx,{filename:f,timeout:10000});
const store=vm.runInContext('Store',ctx);
const results=[];function check(label,fn){try{fn();results.push({label,status:'PASS'})}catch(e){results.push({label,status:'FAIL',error:e.message})}}
check('Tải đủ script và Store ban đầu',()=>{assert(files.length>=18);assert(store.data.products.length>=3)});
check('Điều hướng tổng quan, cộng đồng, shop, market, POS và học tập',()=>{for(const space of ['dashboard','community','shopee','market','orders','pancake','finance','lab','admin']){vm.runInContext('currentSpace='+JSON.stringify(space)+';renderApp()',ctx);assert(elements.get('app-content').innerHTML.length>100)}});
check('Các tab Shopee',()=>{for(const tab of ['products','editor','settings','preview','marketing','marketing_adv','decorate']){vm.runInContext('currentSpace="shopee";shopeeTab='+JSON.stringify(tab)+';renderApp()',ctx);assert(elements.get('app-content').innerHTML.length>80)}});
check('Mặt hàng mới, điểm chất lượng và nhân bản',()=>{const p=store.saveProduct({sku:'TEST-001',name:'Sản phẩm kiểm thử đầy đủ cho sinh viên thực hành',price:120000,cost:55000,stock:9,status:'active'});assert(store.evaluateProductQuality(p).score>=0);assert(store.duplicateProduct(p.id))});
check('Đơn Market trừ tồn một lần và hủy hoàn tồn một lần',()=>{const p=store.data.products.find(x=>x.id==='SP001');const old=p.stock;store.addToCart({productId:p.id,variantIdx:-1,name:p.name,price:p.price,cost:p.cost,qty:1});const o=store.checkoutMarketCart({customerName:'Người mua thử',phone:'0000000000',address:'Địa chỉ ảo',shippingMethod:'sandbox',paymentMethod:'sandbox',shippingFee:0,discount:0,voucherCode:''});assert.equal(p.stock,old-1);store.transitionOrderStatus(o.id,'cancelled');assert.equal(p.stock,old);store.transitionOrderStatus(o.id,'cancelled');assert.equal(p.stock,old)});
check('Đơn có dòng không đủ hàng không bị trừ một phần',()=>{const p=store.data.products.find(x=>x.id==='SP001');const old=p.stock;store.addToCart({productId:p.id,variantIdx:-1,name:p.name,price:p.price,cost:p.cost,qty:1});store.addToCart({productId:'SP002',variantIdx:-1,name:'Tai nghe',price:389000,cost:210000,qty:999999});assert.throws(()=>store.checkoutMarketCart({customerName:'Test',phone:'',address:'',discount:0}));assert.equal(p.stock,old);store.data.cart=[];store.save()});
check('Phiếu kho nháp rồi xác nhận 1 lần',()=>{store.ensureWarehouseData();const p=store.data.products.find(x=>x.id==='SP001');const old=p.stock;const v=store.createWarehouseVoucher({type:'import',warehouseId:'WH01',productId:p.id,qty:2,unitCost:1000,actor:'tester'});assert.equal(p.stock,old);store.confirmWarehouseVoucher(v.id);assert.equal(p.stock,old+2);assert.throws(()=>store.confirmWarehouseVoucher(v.id))});
check('Điểm danh trong ngày không nhận hai lần',()=>{store.ensureGamificationData();const before=store.data.gamification.points;const a=store.performDailyCheckIn();assert(store.data.gamification.points>before);assert.throws(()=>store.performDailyCheckIn())});
check('Top 10 không vượt quá 10 người',()=>{assert(store.getTop10Leaderboard().length<=10)});
check('Tính giá khuyến mãi không âm',()=>{assert(store.calculateCartPromotions([{productId:'SP001',price:10000,qty:1}], '').totalDiscount>=0)});
check('Không có lỗi tải và render bên trong VM',()=>{assert.equal(loggedErrors.length,0,loggedErrors.join('\n'))});
const summary={passed:results.filter(x=>x.status==='PASS').length,failed:results.filter(x=>x.status==='FAIL').length,results};console.log(JSON.stringify(summary,null,2));process.exitCode=summary.failed?1:0;
