'use strict';
/* Khung đăng ký sự cố. Mỗi file trong js/incidents/ gọi defineIncident() một lần.
   Thứ tự sự cố trong game là thứ tự các thẻ <script> trong index.html. */
const INCIDENTS = [];   // dữ liệu sự cố, dùng cho cả hai cấp độ
const HARD = {};        // bộ chấm cấp độ Nâng cao, theo id sự cố

// Tạm tắt cấp độ Nâng cao. Đặt true để bật lại: nút chọn cấp độ và khung soạn code sẽ hiện trở lại.
const HARD_ENABLED = false;

const t = (c, re) => re.test(c);   // dùng trong các hàm grade()

function defineIncident(incident, hard){
  INCIDENTS.push(incident);
  if (hard) HARD[incident.id] = hard;
}
