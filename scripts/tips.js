// Tips come only from correct answers in data/cau_hoi.json. Each entry: [cau, regex the correct answer must match].
const fs=require('fs');
const d=JSON.parse(fs.readFileSync(__dirname+'/../data/cau_hoi.json','utf8'));
const by={};d.forEach(q=>by[q.n]=q);
const ok=q=>q.da.find(a=>a.ok).t.replace(/^\d\. /,'');
const TIPS=[
 {nhom:'Tốc độ',meo:'Khu đông dân cư, xe con/mô tô: đường đôi hoặc ≥2 làn một chiều → 60 km/h; đường hai chiều hoặc 1 làn → 50 km/h.',items:[[145,/60 km\/h/],[146,/50 km\/h/]]},
 {nhom:'Tốc độ',meo:'Xe gắn máy, xe máy chuyên dùng: tốc độ khai thác tối đa 40 km/h (trừ cao tốc).',items:[[144,/40 km\/h/]]},
 {nhom:'Tốc độ',meo:'Không có chuyện "chỉ vượt tốc độ khi đường vắng / ban đêm": luôn không vượt tốc độ tối đa.',items:[[41,/Không vượt quá/]]},
 {nhom:'Tốc độ',meo:'Gặp biển báo nguy hiểm: giảm tốc độ thấp hơn tốc độ tối đa, đi chậm, quan sát.',items:[[163,/biển báo nguy hiểm/],[424,/Đi chậm/],[454,/giảm tốc độ/]]},
 {nhom:'Khoảng cách',meo:'Giữ khoảng cách với xe trước (đường khô, không có biển cự ly): 60 km/h → 35 m; trên 60–80 → 55 m; trên 80–100 → 70 m; trên 100–120 → 100 m.',items:[[161,/^35 m/],[160,/^55 m/],[158,/^70 m/],[159,/^100 m/]]},
 {nhom:'Khoảng cách',meo:'Dưới 60 km/h: giữ khoảng cách phù hợp VÀ tuỳ mật độ giao thông = "Cả hai ý trên".',items:[[162,/Cả hai/]]},
 {nhom:'Khoảng cách',meo:'Đỗ xe: bánh xe cách lề không quá 0,25 m; phố hẹp cách xe đỗ ngược chiều tối thiểu 20 m.',items:[[60,/0,25/],[61,/20 mét/]]},
 {nhom:'Giờ giấc',meo:'Còi: dùng được 05–22 giờ ở khu đông dân cư; 22–05 giờ khi vượt chỉ báo bằng đèn. Lái xe kinh doanh vận tải: liên tục ≤4 giờ, ≤10 giờ/ngày.',items:[[49,/05 giờ đến 22 giờ/],[80,/bằng đèn/],[171,/4 giờ/],[172,/10 giờ/]]},
 {nhom:'Sa hình',meo:'Có xe ưu tiên đang làm nhiệm vụ (công an, quân sự, cứu thương, chữa cháy) → xe đó đi trước.',auto:{sel:q=>q.ch==='VI'&&q.da.some(a=>/làm nhiệm vụ/.test(a.t))&&/(đi trước|thứ tự|nhường)/.test(q.de),pass:q=>/^[Xx]e [^,+]*làm nhiệm vụ/.test(ok(q))}},
 {nhom:'Sa hình',meo:'Vòng xuyến → nhường xe bên TRÁI; ngã tư thường → nhường xe bên PHẢI; đường nhánh → nhường đường chính từ mọi hướng.',items:[[92,/bên trái/],[93,/bên phải/],[91,/bất kỳ hướng nào/]]},
 {nhom:'Sa hình',meo:'Xe cứu thương đang phát tín hiệu ưu tiên → KHÔNG được vượt; xe CSGT không phát tín hiệu → được vượt khi an toàn.',items:[[98,/Không được vượt/],[97,/Được vượt khi bảo đảm an toàn/]]},
 {nhom:'Biển báo',meo:'Biển phụ đặt dưới biển cấm: chỉ chiều dài đoạn cấm / loại xe ghi ở biển phụ.',items:[[347,/Chiều dài/],[351,/biển phụ/]]},
 {nhom:'Biển báo',meo:'Cặp biển dễ nhầm: "Giao nhau với đường ưu tiên" và "Giao nhau với đường không ưu tiên" — đáp án phụ thuộc hình, xem lại ảnh các câu này.',items:[[382,/^Biển/],[383,/^Biển/],[386,/^Biển/],[388,/^Biển/]]},
 {nhom:'Điểm liệt',meo:'Rượu bia, ma túy, nồng độ cồn: luôn bị cấm; hình phạt = "Cả hai ý trên" (phạt tiền + tước GPLX).',items:[[23,/Cả hai/],[24,/nghiêm cấm/],[25,/Cả hai/],[26,/Người điều khiển/]]},
 {nhom:'Điểm liệt',meo:'Điện thoại khi lái: bị cấm dùng tay cầm; cần nhắn/gọi thì giảm tốc độ, dừng xe ở nơi cho phép rồi mới dùng.',items:[[52,/Dùng tay cầm/],[254,/dừng xe/]]},
 {nhom:'Xe máy',meo:'Xe máy: buông hai tay, kéo đẩy xe khác, dàn hàng ngang, chở người kéo xe đạp đều KHÔNG được.',items:[[63,/Không được phép/],[67,/Không được phép/],[73,/Không được sử dụng/],[74,/Không được phép/],[72,/dàn hàng ngang/],[65,/Buông cả hai tay/]]},
];
const out=[];const fails=[];
for(const t of TIPS){
  let cau=[];
  if(t.items){for(const [n,re] of t.items){if(re.test(ok(by[n])))cau.push(n);else fails.push(`${t.meo.slice(0,30)} câu ${n}`);}}
  else{const m=d.filter(t.auto.sel);cau=m.filter(t.auto.pass).map(q=>q.n);m.filter(q=>!t.auto.pass(q)).forEach(q=>fails.push(`${t.meo.slice(0,30)} câu ${q.n}`));}
  out.push({nhom:t.nhom,meo:t.meo,cau});
}
fs.writeFileSync(__dirname+'/../data/meo.json',JSON.stringify(out,null,1));
console.log(out.map(t=>t.nhom+': '+t.cau.length+' câu').join('\n'));console.log('FAILS',fails);

module.exports=TIPS.map(t=>({items:t.items,auto:t.auto&&t.auto.pass}));
