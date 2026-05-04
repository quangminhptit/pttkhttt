# PTTK - Tính năng duyệt đơn hàng

Đây là module giới thiệu riêng cho **tính năng duyệt đơn hàng** trong hệ thống.

## Mô tả tính năng

Tính năng duyệt đơn hàng cho phép nhân viên/phụ trách xác nhận các đơn mới trước khi chuyển sang bước xử lý tiếp theo.

## Quy trình duyệt đơn hàng

1. Người dùng mở danh sách đơn theo trạng thái chờ duyệt.
2. Chọn một đơn để xem chi tiết.
3. Nhấn nút duyệt đơn để xác nhận.
4. Hệ thống cập nhật trạng thái đơn hàng tương ứng.

## Công nghệ sử dụng

### Frontend

- Angular 20
- TailwindCSS

### Backend

- Spring Boot 3.5.x
- Spring Web, Spring Data JPA, Spring Security
- PostgreSQL
- JWT (jjwt)

## Cấu trúc thư mục

```text
PTTK/
|- Readme.md
|- img/
|- fe-main/      # frontend Angular
`- backend/      # backend Spring Boot + script DB
```

## Hướng dẫn cài đặt và chạy dự án

### 1) Chuẩn bị

- Node.js 
- Java 21
- Maven 
- PostgreSQL

### 2) Tạo database và seed dữ liệu

Tạo DB:

```sql
CREATE DATABASE btl_pttkhttt;
```

Chạy script seed:

```bash
psql -U postgres -d btl_pttkhttt -f backend/scripts/seed-postgresql.sql
```

### 3) Chạy backend

Cập nhật thông tin kết nối DB trong `backend/src/main/resources/application.yaml` nếu cần.

```bash
cd backend
./mvnw spring-boot:run
```

Backend mặc định chạy tại: `http://localhost:8081`

### 4) Chạy frontend

```bash
cd fe-main
npm install
npm start
```

Frontend mặc định chạy tại: `http://localhost:4200`

## Hình ảnh minh họa tính năng duyệt đơn
- Trang chủ

![Trang chủ](img/home-page.png)
- Danh sách đơn hàng

![Danh sách đơn hàng](img/order-list.png)
- Chi tiết đơn hàng

![Chi tiết đơn hàng](img/detail-order.png)
- Thêm món ăn vào đơn hàng

![Thêm món ăn vào đơn hàng](img/add-dish.png)
