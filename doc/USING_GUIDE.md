# Figma MCP Server - Hướng Dẫn Sử Dụng

## Tool Export Node

Tool `export-node` cho phép bạn xuất các node trong Figma (frame, component, layer, v.v.) thành file hình ảnh và lưu trực tiếp vào ổ đĩa.

### Tính năng

- Xuất node với nhiều định dạng: PNG, JPG, SVG, PDF
- Tùy chỉnh scale cho định dạng raster (PNG/JPG)
- Tùy chọn đặc biệt cho SVG (outline text, id attributes)
- Tự động lưu file vào thư mục đã cấu hình
- Trả về đường dẫn tuyệt đối thay vì dữ liệu base64

### Cấu hình

Trước khi sử dụng tool export, hãy cấu hình thư mục xuất file:

1. Tạo file `.env` trong thư mục `mcp` (nếu chưa có)
2. Thiết lập đường dẫn thư mục xuất file:

```env
EXPORT_DIR=./exports
```

**Mặc định:** Nếu không chỉ định, file sẽ được lưu vào `./exports` tương đối với thư mục mcp.

Thư mục sẽ được tự động tạo nếu chưa tồn tại.

### Cách sử dụng

#### Cú pháp cơ bản

```json
{
  "nodeId": "123:456",
  "format": "PNG",
  "scale": 2
}
```

#### Các tham số

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|---------|------|----------|---------|-------|
| `nodeId` | string | Có | - | ID của node theo định dạng `"page:node"` (ví dụ: `"0:1"`, `"123:456"`) |
| `format` | enum | Không | `"PNG"` | Định dạng xuất: `"PNG"`, `"JPG"`, `"SVG"`, hoặc `"PDF"` |
| `scale` | number | Không | `1` | Tỷ lệ xuất (0.01-4x). Chỉ áp dụng cho PNG và JPG |
| `svgOutlineText` | boolean | Không | - | Chuyển text thành đường viền trong SVG (chỉ cho SVG) |
| `svgIdAttribute` | boolean | Không | - | Bao gồm thuộc tính id trong SVG (chỉ cho SVG) |

### Ví dụ

#### Xuất PNG với scale 2x

```json
{
  "nodeId": "123:456",
  "format": "PNG",
  "scale": 2
}
```

**Kết quả trả về:**
```json
{
  "nodeId": "123:456",
  "nodeName": "Hero Section",
  "nodeType": "FRAME",
  "format": "PNG",
  "sizeBytes": 45678,
  "mimeType": "image/png",
  "fileName": "1723456789000_Hero_Section.png",
  "filePath": "D:\\Microservice\\DisNote\\figma-mcp-server\\mcp\\exports\\1723456789000_Hero_Section.png"
}
```

#### Xuất SVG với text outline

```json
{
  "nodeId": "0:2",
  "format": "SVG",
  "svgOutlineText": true,
  "svgIdAttribute": true
}
```

#### Xuất JPG cho thumbnail

```json
{
  "nodeId": "456:789",
  "format": "JPG",
  "scale": 0.5
}
```

#### Xuất PDF

```json
{
  "nodeId": "100:200",
  "format": "PDF"
}
```

### Các trường trong kết quả

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `nodeId` | string | ID của node đã xuất |
| `nodeName` | string | Tên của node trong Figma |
| `nodeType` | string | Loại node (ví dụ: FRAME, COMPONENT, GROUP) |
| `format` | string | Định dạng xuất đã sử dụng |
| `sizeBytes` | number | Kích thước file theo byte |
| `mimeType` | string | Kiểu MIME của file đã xuất |
| `fileName` | string | Tên file được tạo (có timestamp) |
| `filePath` | string | Đường dẫn tuyệt đối đến file đã lưu |

### Xử lý lỗi

#### Không tìm thấy node
```json
{
  "isError": true,
  "content": "Node not found"
}
```

#### Node không thể xuất
```json
{
  "isError": true,
  "content": "Node type DOCUMENT cannot be exported"
}
```

**Lưu ý:** Chỉ các scene node (frame, component, group, shape, v.v.) mới có thể xuất. Document node và page node không thể xuất.

### Mẹo sử dụng

1. **Đặt tên file:** File tự động được đặt tên theo định dạng `{timestamp}_{ten-node-da-lam-sach}.{duoi-mo-rong}` để tránh trùng lặp tên

2. **Tìm node ID:** Sử dụng tool `get-node-info` hoặc `get-selection` để lấy ID của node từ Figma

3. **Khuyến nghị về scale:**
   - Dùng `scale: 1` cho độ phân giải chuẩn
   - Dùng `scale: 2` hoặc cao hơn cho màn hình retina/high-DPI
   - Dùng `scale: 0.5` hoặc thấp hơn cho thumbnail

4. **Chọn định dạng:**
   - **PNG:** Tốt nhất cho UI element, hỗ trợ trong suốt
   - **JPG:** Kích thước file nhỏ hơn cho ảnh, không hỗ trợ trong suốt
   - **SVG:** Định dạng vector, tốt nhất cho icon và đồ họa có thể scale
   - **PDF:** Định dạng tài liệu, giữ nguyên thông tin vector

5. **Tùy chọn SVG:**
   - `svgOutlineText: true` chuyển text thành path (khuyến nghị để tương thích font)
   - `svgIdAttribute: true` giữ lại layer ID trong đầu ra SVG
