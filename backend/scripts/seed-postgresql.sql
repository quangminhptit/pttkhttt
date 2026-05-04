-- PostgreSQL: schema + dữ liệu mẫu (khớp JPA backend)
-- Chạy: psql -U postgres -d btl_pttkhttt -f seed-postgresql.sql
-- Hoặc paste từng khối trong pgAdmin / DBeaver.

-- ========== Xóa bảng cũ (chỉ dùng trên DB dev) ==========
DROP TABLE IF EXISTS tblbill CASCADE;
DROP TABLE IF EXISTS tblorderapproveassign CASCADE;
DROP TABLE IF EXISTS tblordercancelassign CASCADE;
DROP TABLE IF EXISTS tblorderdeliverassign CASCADE;
DROP TABLE IF EXISTS tblcancelledorder CASCADE;
DROP TABLE IF EXISTS tblorderedfood CASCADE;
DROP TABLE IF EXISTS tblorderpromotion CASCADE;
DROP TABLE IF EXISTS tblorder CASCADE;
DROP TABLE IF EXISTS tblfood CASCADE;
DROP TABLE IF EXISTS tblpromotion CASCADE;
DROP TABLE IF EXISTS tblemployee CASCADE;
DROP TABLE IF EXISTS tblcustomer CASCADE;
DROP TABLE IF EXISTS tblmember CASCADE;
DROP TABLE IF EXISTS tblstore CASCADE;

-- ========== CREATE (thứ tự FK) ==========
CREATE TABLE tblmember (
    id               SERIAL PRIMARY KEY,
    username         VARCHAR(255),
    password         VARCHAR(255),
    full_name        VARCHAR(255),
    phone_number     VARCHAR(255)
);

CREATE TABLE tblemployee (
    id_member     INTEGER PRIMARY KEY REFERENCES tblmember (id),
    employee_code VARCHAR(255),
    role          VARCHAR(255)
);

CREATE TABLE tblcustomer (
    id_member     INTEGER PRIMARY KEY REFERENCES tblmember (id),
    customer_code VARCHAR(255),
    email         VARCHAR(255),
    address       VARCHAR(255)
);

CREATE TABLE tblstore (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255),
    address     VARCHAR(255),
    description TEXT
);

CREATE TABLE tblfood (
    id           SERIAL PRIMARY KEY,
    code         VARCHAR(255),
    name         VARCHAR(255),
    price        INTEGER,
    created_at   TIMESTAMPTZ,
    description  TEXT,
    sale_percent DOUBLE PRECISION,
    quantity     INTEGER,
    id_store     INTEGER REFERENCES tblstore (id)
);

CREATE TABLE tblpromotion (
    id          SERIAL PRIMARY KEY,
    code        VARCHAR(255),
    start_date  TIMESTAMPTZ,
    end_date    TIMESTAMPTZ,
    off_percent DOUBLE PRECISION,
    max_amount  INTEGER,
    description TEXT
);

CREATE TABLE tblorder (
    id             SERIAL PRIMARY KEY,
    code           VARCHAR(255),
    created_at     TIMESTAMPTZ,
    address        VARCHAR(255),
    shipping_fee   INTEGER,
    status         VARCHAR(50),
    payment_method VARCHAR(255),
    note           TEXT,
    id_customer    INTEGER REFERENCES tblcustomer (id_member)
);

CREATE TABLE tblorderedfood (
    id            SERIAL PRIMARY KEY,
    price         INTEGER,
    quantity      INTEGER,
    sale_percent  DOUBLE PRECISION,
    id_food       INTEGER REFERENCES tblfood (id),
    id_order      INTEGER REFERENCES tblorder (id)
);

CREATE TABLE tblorderpromotion (
    id           SERIAL PRIMARY KEY,
    sale_amount  INTEGER,
    id_promotion INTEGER REFERENCES tblpromotion (id),
    id_order     INTEGER REFERENCES tblorder (id)
);

CREATE TABLE tblorderapproveassign (
    id          SERIAL PRIMARY KEY,
    assigned_at TIMESTAMPTZ,
    id_employee INTEGER NOT NULL REFERENCES tblemployee (id_member),
    id_order    INTEGER NOT NULL UNIQUE REFERENCES tblorder (id)
);

CREATE TABLE tblordercancelassign (
    id          SERIAL PRIMARY KEY,
    assigned_at TIMESTAMPTZ,
    id_employee INTEGER NOT NULL REFERENCES tblemployee (id_member),
    id_order    INTEGER NOT NULL UNIQUE REFERENCES tblorder (id)
);

CREATE TABLE tblorderdeliverassign (
    id          SERIAL PRIMARY KEY,
    assigned_at TIMESTAMPTZ,
    id_employee INTEGER NOT NULL REFERENCES tblemployee (id_member),
    id_order    INTEGER NOT NULL UNIQUE REFERENCES tblorder (id)
);

CREATE TABLE tblbill (
    id           SERIAL PRIMARY KEY,
    code         VARCHAR(255),
    created_at   TIMESTAMPTZ,
    total_amount INTEGER,
    sale_amount  INTEGER,
    status       VARCHAR(50),
    id_order     INTEGER NOT NULL UNIQUE REFERENCES tblorder (id)
);

CREATE TABLE tblcancelledorder (
    id_order INTEGER PRIMARY KEY REFERENCES tblorder (id),
    reason   TEXT
);

-- ========== Dữ liệu mẫu ==========
-- Mật khẩu plain text (backend so khớp trực tiếp trong JPQL, không hash)
INSERT INTO tblmember (id, username, password, full_name, phone_number) VALUES
(1, 'admin',    'admin123',    N'Quản lý Nguyễn', '0901111111'),
(2, 'shipper',  'ship123',     N'Tài xế Trần',   '0902222222'),
(3, 'cust1',    'cust123',     N'Khách Lê',      '0903333333'),
(4, 'cust2',    'cust456',     N'Khách Phạm',    '0904444444');

INSERT INTO tblemployee (id_member, employee_code, role) VALUES
(1, 'EMP001', 'Manager'),
(2, 'EMP002', 'DeliveryEmployee');

INSERT INTO tblcustomer (id_member, customer_code, email, address) VALUES
(3, 'CUS001', 'cust1@example.com', N'123 Lê Lợi, Q1, TP.HCM'),
(4, 'CUS002', 'cust2@example.com', N'456 Nguyễn Huệ, Q1, TP.HCM');

INSERT INTO tblstore (id, name, address, description) VALUES
(1, N'Cửa hàng chính', N'789 Hai Bà Trưng', N'Store mặc định — FoodDAO luôn gán id_store = 1');

INSERT INTO tblfood (id, code, name, price, created_at, description, sale_percent, quantity, id_store) VALUES
(1, 'F001', N'Phở bò',       55000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Phở tái',           0,  100, 1),
(2, 'F002', N'Cơm tấm sườn', 45000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Sườn nướng',       10, 80,  1),
(3, 'F003', N'Gỏi cuốn',     35000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Cuốn tôm thịt',     5,  50,  1);

INSERT INTO tblpromotion (id, code, start_date, end_date, off_percent, max_amount, description) VALUES
(1, 'P001', TIMESTAMPTZ '2026-01-01 00:00:00+07', TIMESTAMPTZ '2026-12-31 23:59:59+07', 10, 15000, N'Giảm 10%, tối đa 15k');

-- Đơn 1: PENDING — test POST /approve-order?orderId=1
INSERT INTO tblorder (id, code, created_at, address, shipping_fee, status, payment_method, note, id_customer) VALUES
(1, 'O001', TIMESTAMPTZ '2026-05-02 09:00:00+07', N'123 Lê Lợi', 15000, 'PENDING', 'COD', N'Giao buổi sáng', 3);

INSERT INTO tblorderedfood (id, price, quantity, sale_percent, id_food, id_order) VALUES
(1, 55000, 2, 0,  1, 1),
(2, 45000, 1, 10, 2, 1);

INSERT INTO tblorderpromotion (id, sale_amount, id_promotion, id_order) VALUES
(1, 0, 1, 1);

-- Đơn 2: READY_TO_SHIP + hóa đơn + duyệt bởi admin — test POST /assign-deliver (gán shipper id=2)
-- Tổng món: 3*55000 = 165000; ship 20000; sale 15000 (max) → total 170000 (tương tự logic approve)
INSERT INTO tblorder (id, code, created_at, address, shipping_fee, status, payment_method, note, id_customer) VALUES
(2, 'O002', TIMESTAMPTZ '2026-05-02 10:00:00+07', N'456 Nguyễn Huệ', 20000, 'READY_TO_SHIP', 'BANK', NULL, 4);

INSERT INTO tblorderedfood (id, price, quantity, sale_percent, id_food, id_order) VALUES
(3, 55000, 3, 0, 1, 2);

INSERT INTO tblorderpromotion (id, sale_amount, id_promotion, id_order) VALUES
(2, 15000, 1, 2);

INSERT INTO tblorderapproveassign (id, assigned_at, id_employee, id_order) VALUES
(1, TIMESTAMPTZ '2026-05-02 10:30:00+07', 1, 2);

INSERT INTO tblbill (id, code, created_at, total_amount, sale_amount, status, id_order) VALUES
(1, 'BO002', TIMESTAMPTZ '2026-05-02 10:30:00+07', 170000, 15000, 'NOT_PAID', 2);

-- Đơn 3: SHIPPING + đã gán shipper — test GET /get-deliver-order-list (login shipper / ship123)
INSERT INTO tblorder (id, code, created_at, address, shipping_fee, status, payment_method, note, id_customer) VALUES
(3, 'O003', TIMESTAMPTZ '2026-05-02 11:00:00+07', N'123 Lê Lợi', 10000, 'SHIPPING', 'COD', NULL, 3);

INSERT INTO tblorderedfood (id, price, quantity, sale_percent, id_food, id_order) VALUES
(4, 35000, 2, 5, 3, 3);

INSERT INTO tblorderapproveassign (id, assigned_at, id_employee, id_order) VALUES
(2, TIMESTAMPTZ '2026-05-02 11:15:00+07', 1, 3);

INSERT INTO tblbill (id, code, created_at, total_amount, sale_amount, status, id_order) VALUES
(2, 'BO003', TIMESTAMPTZ '2026-05-02 11:15:00+07', 76500, 0, 'NOT_PAID', 3);

INSERT INTO tblorderdeliverassign (id, assigned_at, id_employee, id_order) VALUES
(1, TIMESTAMPTZ '2026-05-02 11:20:00+07', 2, 3);

-- ========== Thêm 20 món phở (F004–F023) ==========
INSERT INTO tblfood (id, code, name, price, created_at, description, sale_percent, quantity, id_store) VALUES
(4,  'F004', N'Phở tái nạm',       65000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Tái + nạm',              0,  85, 1),
(5,  'F005', N'Phở tái gầu',       66000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Tái + gầu',               0,  80, 1),
(6,  'F006', N'Phở chín',          60000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Thịt chín',              5,  90, 1),
(7,  'F007', N'Phở gầu',           62000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Gầu bò',                 0,  75, 1),
(8,  'F008', N'Phở sườn',          68000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Sườn tái',               0,  70, 1),
(9,  'F009', N'Phở gà',            52000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Phở gà ta',              0,  95, 1),
(10, 'F010', N'Phở gà quay',       58000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Gà quay',                5,  60, 1),
(11, 'F011', N'Phở bò viên',       63000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Bò viên nhà làm',        0,  88, 1),
(12, 'F012', N'Phở tái lăn',       67000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Tái chần tái lăn',       0,  65, 1),
(13, 'F013', N'Phở nạm gân',       64000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Nạm + gân',              0,  72, 1),
(14, 'F014', N'Phở đặc biệt',      75000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Full topping',           0,  55, 1),
(15, 'F015', N'Phở không thịt',    35000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Nước + bánh phở',        0,  40, 1),
(16, 'F016', N'Phở chay',          45000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Nấm + rau củ',           10, 45, 1),
(17, 'F017', N'Phở bò kho',        59000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Bò kho tộ',             0,  50, 1),
(18, 'F018', N'Phở áp chảo',       72000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Bò áp chảo',            0,  48, 1),
(19, 'F019', N'Phở sốt vang',      69000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Bò sốt vang',           0,  52, 1),
(20, 'F020', N'Phở cuốn',          48000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Phở cuốn thịt bò',       5,  58, 1),
(21, 'F021', N'Phở trộn',          56000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Phở khô trộn',          0,  62, 1),
(22, 'F022', N'Phở chua cay',      61000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Kiểu Lào Cai',          0,  42, 1),
(23, 'F023', N'Phở bò Úc',         89000, TIMESTAMPTZ '2026-05-01 08:00:00+07', N'Thịt bò Úc',            0,  35, 1);

-- ========== Thêm đơn: 5 PENDING + 5 READY_TO_SHIP (chỉ món phở) ==========
-- PENDING (id 4–8): chờ duyệt — UI "Pending Approval"
INSERT INTO tblorder (id, code, created_at, address, shipping_fee, status, payment_method, note, id_customer) VALUES
(4, 'O004', TIMESTAMPTZ '2026-05-02 12:00:00+07', N'12 Nguyễn Du, Q1',     12000, 'PENDING', 'COD',  N'Phở sáng', 3),
(5, 'O005', TIMESTAMPTZ '2026-05-02 12:15:00+07', N'88 Pasteur, Q1',      15000, 'PENDING', 'BANK', N'Đặt 2 tô', 4),
(6, 'O006', TIMESTAMPTZ '2026-05-02 12:30:00+07', N'5 CMT8, Q3',          10000, 'PENDING', 'COD',  NULL,        3),
(7, 'O007', TIMESTAMPTZ '2026-05-02 12:45:00+07', N'200 Lý Tự Trọng, Q1', 18000, 'PENDING', 'COD',  N'Giao nhanh', 4),
(8, 'O008', TIMESTAMPTZ '2026-05-02 13:00:00+07', N'45 Võ Văn Tần, Q3',   14000, 'PENDING', 'BANK', NULL,        3);

INSERT INTO tblorderedfood (id, price, quantity, sale_percent, id_food, id_order) VALUES
(5,  65000, 1, 0,  4, 4),
(6,  68000, 2, 0,  8, 4),
(7,  60000, 1, 5,  6, 5),
(8,  72000, 1, 0, 12, 5),
(9,  55000, 3, 0,  1, 6),
(10, 64000, 1, 0, 13, 7),
(11, 58000, 2, 5, 10, 7),
(12, 70000, 2, 0, 14, 8);

INSERT INTO tblorderpromotion (id, sale_amount, id_promotion, id_order) VALUES
(3, 0, 1, 4), (4, 0, 1, 5), (5, 0, 1, 6), (6, 0, 1, 7), (7, 0, 1, 8);

-- READY_TO_SHIP (id 9–13): đã duyệt + bill — UI "Ready to Ship"
INSERT INTO tblorder (id, code, created_at, address, shipping_fee, status, payment_method, note, id_customer) VALUES
(9,  'O009', TIMESTAMPTZ '2026-05-02 13:30:00+07', N'30 Đồng Khởi, Q1',   16000, 'READY_TO_SHIP', 'COD',  N'Phở đặc biệt', 4),
(10, 'O010', TIMESTAMPTZ '2026-05-02 13:45:00+07', N'77 Nam Kỳ Khởi Nghĩa', 12000, 'READY_TO_SHIP', 'BANK', NULL,          3),
(11, 'O011', TIMESTAMPTZ '2026-05-02 14:00:00+07', N'15 Hai Bà Trưng, Q1', 20000, 'READY_TO_SHIP', 'COD',  NULL,          4),
(12, 'O012', TIMESTAMPTZ '2026-05-02 14:15:00+07', N'90 Trần Hưng Đạo, Q1', 15000, 'READY_TO_SHIP', 'COD',  NULL,          3),
(13, 'O013', TIMESTAMPTZ '2026-05-02 14:30:00+07', N'3 Lê Duẩn, Q1',       17000, 'READY_TO_SHIP', 'BANK', N'Phở bò Úc',   4);

INSERT INTO tblorderedfood (id, price, quantity, sale_percent, id_food, id_order) VALUES
(13, 66000, 2, 0,  5, 9),
(14, 62000, 1, 0,  7, 9),
(15, 55000, 1, 0,  1, 10),
(16, 69000, 1, 0, 19, 10),
(17, 60000, 2, 5, 15, 11),
(18, 67000, 1, 0, 16, 11),
(19, 59000, 2, 0, 17, 12),
(20, 71000, 3, 0, 18, 13),
(21, 63000, 1, 0, 11, 13);

INSERT INTO tblorderpromotion (id, sale_amount, id_promotion, id_order) VALUES
(8, 12000, 1, 9), (9, 8000, 1, 10), (10, 10000, 1, 11), (11, 9000, 1, 12), (12, 15000, 1, 13);

INSERT INTO tblorderapproveassign (id, assigned_at, id_employee, id_order) VALUES
(3, TIMESTAMPTZ '2026-05-02 13:35:00+07', 1, 9),
(4, TIMESTAMPTZ '2026-05-02 13:50:00+07', 1, 10),
(5, TIMESTAMPTZ '2026-05-02 14:05:00+07', 1, 11),
(6, TIMESTAMPTZ '2026-05-02 14:20:00+07', 1, 12),
(7, TIMESTAMPTZ '2026-05-02 14:35:00+07', 1, 13);

INSERT INTO tblbill (id, code, created_at, total_amount, sale_amount, status, id_order) VALUES
(3, 'BO009', TIMESTAMPTZ '2026-05-02 13:35:00+07', 218000, 12000, 'NOT_PAID', 9),
(4, 'BO010', TIMESTAMPTZ '2026-05-02 13:50:00+07', 129000, 8000,  'NOT_PAID', 10),
(5, 'BO011', TIMESTAMPTZ '2026-05-02 14:05:00+07', 195000, 10000, 'NOT_PAID', 11),
(6, 'BO012', TIMESTAMPTZ '2026-05-02 14:20:00+07', 168000, 9000,  'NOT_PAID', 12),
(7, 'BO013', TIMESTAMPTZ '2026-05-02 14:35:00+07', 295000, 15000, 'NOT_PAID', 13);

-- DeliveryEmployee "rảnh" cho /get-employee-list-by-role (shipper không có đơn SHIPPING/READY_TO_SHIP đang gán)
INSERT INTO tblmember (id, username, password, full_name, phone_number) VALUES
(5, 'shipper2', 'ship123', N'Tài xế Hoàng', '0905555555');
INSERT INTO tblemployee (id_member, employee_code, role) VALUES
(5, 'EMP003', 'DeliveryEmployee');

-- Cập nhật SERIAL tránh trùng id khi app thêm dòng mới
SELECT setval(pg_get_serial_sequence('tblmember', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblmember));
SELECT setval(pg_get_serial_sequence('tblstore', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblstore));
SELECT setval(pg_get_serial_sequence('tblfood', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblfood));
SELECT setval(pg_get_serial_sequence('tblpromotion', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblpromotion));
SELECT setval(pg_get_serial_sequence('tblorder', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblorder));
SELECT setval(pg_get_serial_sequence('tblorderedfood', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblorderedfood));
SELECT setval(pg_get_serial_sequence('tblorderpromotion', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblorderpromotion));
SELECT setval(pg_get_serial_sequence('tblorderapproveassign', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblorderapproveassign));
SELECT setval(pg_get_serial_sequence('tblorderdeliverassign', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblorderdeliverassign));
SELECT setval(pg_get_serial_sequence('tblbill', 'id'), (SELECT COALESCE(MAX(id), 1) FROM tblbill));
