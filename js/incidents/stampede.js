'use strict';
// Chế độ Hiệu năng. Sự cố trên máy api-02: cache hết hạn làm hàng trăm request cùng tính lại.
defineIncident({
  id:'stampede', topic:'async', level:3, host:'api-02', sev:'SEV-2', title:'DB quá tải đúng mỗi 5 phút một lần',
  brief:'Cứ 5 phút CPU của DB lại vọt lên 100% trong vài giây rồi trở lại bình thường. Log của api-02:',
  logAsk:'Bấm vào một dòng cho thấy nhiều request cùng làm lại một việc nặng.',
  logs:[
    '12:04:59 GET /api/top-products  200     3ms  cache=HIT',
    '12:05:00 cache: key top_products expired',
    '12:05:00 GET /api/top-products  200  6200ms  cache=MISS (rebuild)',
    '12:05:00 GET /api/top-products  200  6350ms  cache=MISS (rebuild)',
    '12:05:00 ... 180 more requests with cache=MISS (rebuild), DB CPU 100%',
    '12:05:07 GET /api/top-products  200     3ms  cache=HIT'],
  logAnswer:[3,4],
  logHint:{1:'Cache hết hạn là chuyện bình thường. Hãy xem điều gì xảy ra ngay sau đó.',2:'Một request tính lại cache là đúng thiết kế. Vấn đề là có bao nhiêu request cùng làm việc đó.'},
  logOk:'Đúng. Khi cache hết hạn, mọi request tới trong 6 giây sau đó đều tự tính lại cùng một kết quả. Đây là cache stampede.',
  codeAsk:'Bấm vào một dòng khiến mọi request gặp cache trống đều tự tính lại.',
  code:`<?php
$data = $cache->get('top_products');
if ($data === false) {
    $data = computeTopProducts($pdo);        // heavy query, about 6 seconds
    $cache->set('top_products', $data, 300);
}
echo json_encode($data);`,
  codeAnswer:[3,4],
  near:{5:'TTL 300 giây giải thích vì sao sự cố lặp lại mỗi 5 phút, nhưng không giải thích vì sao 180 request cùng tính lại.',2:'Đọc cache là đúng. Hãy xem chuyện gì xảy ra khi cache trống.'},
  codeOk:'Đúng. Không có gì ngăn nhiều request cùng lúc thấy cache trống và cùng chạy query 6 giây đó.',
  patches:[
    {name:'Tăng TTL lên 1 giờ',
     code:`$cache->set('top_products', $data, 3600);`,
     out:[['200 request cùng tính lại, giờ là mỗi giờ một lần',0],['100%',0],['6.300 ms',0],['Chậm cập nhật tới 1 giờ',0]],
     verdict:'Sự cố xảy ra thưa hơn nhưng mỗi lần vẫn nặng như cũ, và dữ liệu hiển thị cũ hơn nhiều.'},
    {name:'Khoá để chỉ một request tính lại, các request khác dùng bản cũ', good:true,
     code:`$data = $cache->get('top_products');
if ($data === false) {
    if ($cache->add('top_products_lock', 1, 30)) {
        $data = computeTopProducts($pdo);
        $cache->set('top_products', $data, 300);
        $cache->set('top_products_stale', $data, 3600);
        $cache->delete('top_products_lock');
    } else {
        $data = $cache->get('top_products_stale');
    }
}`,
     out:[['1 request tính lại, 199 request nhận bản cũ',1],['18%',1],['4 ms',1],['Cập nhật mỗi 5 phút',1]],
     verdict:'add() chỉ thành công với đúng một request, nên chỉ request đó chạy query nặng. Các request còn lại trả ngay bản cũ thay vì chờ hoặc tự tính.'},
    {name:'Chờ 1 giây rồi đọc lại cache trước khi tính',
     code:`if ($data === false) {
    sleep(1);
    $data = $cache->get('top_products');
}
if ($data === false) {
    $data = computeTopProducts($pdo);
    $cache->set('top_products', $data, 300);
}`,
     out:[['200 request cùng tính lại, chỉ muộn hơn 1 giây',0],['100%',0],['7.300 ms',0],['Cập nhật mỗi 5 phút',1]],
     verdict:'Query mất 6 giây nên sau 1 giây cache vẫn trống. Mọi request đều chờ rồi vẫn tự tính lại.'}],
  replay:[['load','200 request tới đúng lúc cache hết hạn'],['check','CPU của DB lúc cache hết hạn'],['load','p95 trong 10 giây quanh thời điểm hết hạn'],['legit','Độ mới của dữ liệu top sản phẩm']],
  lesson:{title:'Cache stampede',points:[
    'Khi một key nặng hết hạn, mọi request đang tới đều thấy cache trống cùng lúc.',
    'Dùng khoá để chỉ một request tính lại.',
    'Các request khác trả bản cũ thay vì chờ.',
    'Tăng TTL chỉ làm sự cố thưa hơn, không làm nó nhẹ hơn.']}
});
