# Bảng tính giá & tiến độ thanh toán BĐS — ghi chú bàn giao

Đọc file này trước khi sửa code. Cập nhật lần cuối: **10/12/2026**.

Chủ dự án trao đổi bằng tiếng Việt.

## Tổng quan

- React 18 + TypeScript + Vite 6 + Tailwind 3. Đồng bộ trạng thái căn qua Supabase. Xuất ảnh bằng html2canvas.
- Web: https://johnwalker65.github.io/realty-bang-tinh-gia/
- **Đẩy lên `main` là GitHub Actions tự deploy** (`.github/workflows/deploy.yml`). Repo công khai: chỉ commit/push khi chủ dự án yêu cầu.
- Kiểm tra trước khi đẩy: `npm run build`.
- Khi chạy thử, đừng bấm các thao tác ghi (giữ căn, đồng bộ...) trên Supabase thật của team.

## Cấu trúc đáng chú ý

| File | Nội dung |
|---|---|
| `src/data/sampleData.ts` | Dự án The Win City |
| `src/data/collection688Data.ts` | Dự án The Collection 688: ưu đãi, quà, phương thức thanh toán, quỹ căn |
| `src/data/collection688Festive.ts` | 5 phương thức "Lễ Hội 168 triệu", tự dựng từ phương thức gốc |
| `src/data/themes.ts` | Giao diện riêng từng dự án (logo, banner, màu). Ảnh ở `public/assets/brand/` |
| `src/utils/calculator.ts` | Tính giá và tiến độ |
| `src/utils/exportPhoto.ts` | Lưu phiếu thành ảnh trên điện thoại |

## Đã làm ngày 10/12/2026

1. **Lưu ảnh trên điện thoại**: sửa chữ bị lệch/cắt (không dùng `truncate` trong phiếu; `exportPhoto.ts` chèn style tạm cho html2canvas).
2. **Ngày báo giá** tự lấy ngày hôm nay.
3. **Giao diện theo dự án**: `themes.ts`. Hai dự án có thương hiệu riêng không dùng màu chọn trong "Quản lý Dự án".
4. **Chương trình The Gift 688** (12/12/2026 – 16/01/2027, 68 suất): 50 triệu đăng ký + 118 triệu đợt 1; ký HĐGD đóng cho đủ 30% (Chuẩn, Ưu đãi 1, Ưu đãi 2) hoặc 15% (Ưu đãi đặc biệt, Hỗ trợ tài chính); các đợt sau theo phương thức gốc.
   - `PaymentInstallmentTemplate` có thêm: `fixedAmount` cho đợt thường (số tiền cố định) và `isTopUp` (thu cho đủ `percent`% cộng dồn).
   - Dòng quà "168 triệu" chỉ hiện với phương thức Lễ Hội.
5. **Ưu đãi 688 tắt sẵn** (chưa có văn bản xác nhận còn hiệu lực): vòng quay 30 triệu, booking x3, Happy Surprise 3%, thanh toán đợt 1 trong 24h 1%.
6. **Thêm quà** miễn 01 năm phí quản lý (TB 02/TC688).
7. **The Win City**: tắt sẵn ưu đãi "Cọc 50tr 05–06/12" (10 triệu) vì đã quá ngày.
8. **Shophouse 688** chưa có layout và mặt bằng tầng nên để trống (không tự gán ảnh).
9. **Hình trên phiếu**: Win City dùng phối cảnh toàn khu từ thewincity.vn; 688 dùng phối cảnh tháp lúc hoàng hôn trong khung cao hơn (`bannerWidth`/`bannerHeight` trong `themes.ts`, mặc định 440 × 200).
   - File đang dùng: `wincity-banner-1126.jpg` (nguồn: `thewincity.vn/wp-content/uploads/2026/11/TONG-THE-TOAN-KHU-A-BAN-DEM-NEW.jpg`) và `collection688-tower.jpg` (cắt từ `D:/Real Estate/688/2. HÌNH PHỐI CẢNH DỰ ÁN/Ảnh raw/1. PC dự án/PC dự án.png`, bỏ phần logo góc).
   - Chủ dự án muốn hình đại diện 688 **lấy tòa tháp làm trọng tâm**; hình toàn cảnh có metro, tháp nhỏ ở một bên đã bị từ chối.
   - Đổi hình thì đặt **tên file mới** để máy người dùng không giữ hình cũ trong bộ nhớ đệm.

Mục 1–9 đã đẩy lên web trong ngày 10/12/2026.

## Quyền Admin

- Bảng hàng & Excel, Quản lý Dự án, Cài đặt đồng bộ, Sao lưu/Nạp JSON/Mẫu và sửa giá/thông số căn chỉ hiện khi đăng nhập Admin (`src/lib/adminAuth.ts`). Sale vẫn đổi trạng thái căn và bật/tắt ưu đãi trên phiếu.
- Admin là tài khoản Supabase Auth có `app_metadata.role = "admin"`. Không đặt mật khẩu hay email admin trong repo.
- Khóa phía máy chủ: `supabase_admin_lock.sql` (chủ dự án tự chạy trong Supabase). Đã chạy ngày 10/12/2026.
- Dự án, chính sách, ưu đãi **không đồng bộ** giữa các máy (chỉ trạng thái/dữ liệu căn đồng bộ). Muốn đổi chính sách cho cả team phải sửa trong `src/data` rồi deploy.

## Dữ liệu đã lưu trên máy người dùng

App giữ dự án trong `localStorage` (`bds_bang_tinh_gia_v9`). Sửa dữ liệu gốc trong `src/data` **không tự đến** máy đã dùng app: phải bổ sung trong `loadSavedState()` ở `src/App.tsx` (xem các khóa `OFF_ONCE_KEY`, `GIFT_ONCE_KEY`, `WINCITY_OFF_ONCE_KEY` và `FESTIVE_PREFIX`). Đừng đổi tên khóa lưu chính vì sẽ mất chỉnh sửa của người dùng.

## Còn chờ chủ dự án

- **Thông báo 08/TC.688 (04/11/2026)** chưa có file. So với TB 05, app đang khác: Ưu đãi 1 CK 3% (TB 05 không ghi), Ưu đãi 2 4,5% (TB 05: 3%), Vượt 30/50/70% là 9,5/11,5/12,5% (TB 05: 8/10/11%). "Ưu đãi đặc biệt" và "Vượt 95%" không có trong TB 05.
- Chính sách lễ hội không nói rõ chiết khấu theo phương thức có giữ khi mua theo chương trình 168 triệu không; app đang giữ.
- Chưa thử lưu ảnh trên iPhone/Android thật.
- Chưa xác nhận đăng nhập Admin bằng tài khoản thật trên web.
