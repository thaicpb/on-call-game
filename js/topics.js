'use strict';
/* Danh mục chủ đề. Mỗi bài tập khai báo topic (id ở đây) và level (1 dễ, 2 vừa, 3 khó).
   Thứ tự khai báo là thứ tự hiện trong danh sách bài. Thêm chủ đề mới: thêm một dòng. */
defineTopic({id:'inject',  mode:'sec',  name:{vi:'Chèn mã độc', en:'Injection', ja:'インジェクション'}});
defineTopic({id:'auth',    mode:'sec',  name:{vi:'Xác thực và phân quyền', en:'Authentication and access', ja:'認証と認可'}});
defineTopic({id:'files',   mode:'sec',  name:{vi:'File và request ra ngoài', en:'Files and outbound requests', ja:'ファイルと外部リクエスト'}});
defineTopic({id:'logic',   mode:'sec',  name:{vi:'Dữ liệu và xử lý đồng thời', en:'Data and concurrency', ja:'データと同時実行'}});
defineTopic({id:'db',      mode:'perf', name:{vi:'Truy vấn cơ sở dữ liệu', en:'Database queries', ja:'データベースクエリ'}});
defineTopic({id:'worker',  mode:'perf', name:{vi:'Bộ nhớ và worker', en:'Memory and workers', ja:'メモリとワーカー'}});
defineTopic({id:'async',   mode:'perf', name:{vi:'Tác vụ nền và cache', en:'Background jobs and cache', ja:'バックグラウンド処理とキャッシュ'}});
defineTopic({id:'spike',   mode:'load', name:{vi:'Traffic tăng đột biến', en:'Traffic spikes', ja:'トラフィックの急増'}});
defineTopic({id:'release', mode:'load', name:{vi:'Bản deploy gây sự cố', en:'Bad releases', ja:'デプロイ起因の障害'}});
defineTopic({id:'infra',   mode:'load', name:{vi:'DB, cache và hạ tầng', en:'DB, cache and infrastructure', ja:'DB・キャッシュ・インフラ'}});
