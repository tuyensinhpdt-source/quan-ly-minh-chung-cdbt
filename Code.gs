/**
 * ============================================================
 * HỆ THỐNG QUẢN LÝ MINH CHỨNG — TRƯỜNG CAO ĐẲNG BẾN TRE
 * Google Apps Script: lưu trữ minh chứng trên Google Drive
 * ============================================================
 * CÁCH DÙNG (chi tiết trong HUONG-DAN-CAI-DAT.md):
 * 1. Tạo 1 thư mục trên Google Drive để chứa minh chứng.
 * 2. Mở script.google.com → dự án mới → dán toàn bộ file này.
 * 3. Sửa ROOT_FOLDER_ID bên dưới thành ID thư mục của bạn.
 * 4. Deploy → New deployment → Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 5. Chép Web app URL, dán vào biến GAS_URL trong index.html.
 */

// ID thư mục gốc trên Google Drive (lấy từ URL của thư mục)
var ROOT_FOLDER_ID = 'DAN_ID_THU_MUC_VAO_DAY';

// Danh mục — phải trùng id với CATEGORIES trong index.html
var CATEGORY_NAMES = {
  'tu-danh-gia': '01. Tự đánh giá',
  'kiem-dinh':   '02. Kiểm định chất lượng',
  'ctdt':        '03. Chương trình đào tạo',
  'cdr':         '04. Chuẩn đầu ra',
  'so-tay':      '05. Sổ tay chất lượng',
  'quy-trinh':   '06. Các quy trình ĐBCL',
  'van-ban':     '07. Văn bản pháp quy',
  'khao-sat':    '08. Khảo sát các bên liên quan'
};

/** Trả về JSON */
function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Lấy (hoặc tạo) thư mục con theo danh mục */
function getCategoryFolder(catId) {
  var root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  var name = CATEGORY_NAMES[catId] || '99. Khác';
  var it = root.getFoldersByName(name);
  return it.hasNext() ? it.next() : root.createFolder(name);
}

/** Tìm id danh mục từ tên thư mục */
function catIdFromFolderName(folderName) {
  for (var id in CATEGORY_NAMES) {
    if (CATEGORY_NAMES[id] === folderName) return id;
  }
  return 'van-ban';
}

/**
 * GET ?action=list — trả về danh sách toàn bộ tệp minh chứng
 */
function doGet(e) {
  try {
    var root = DriveApp.getFolderById(ROOT_FOLDER_ID);
    var files = [];

    // Tệp nằm ngay trong thư mục gốc
    collectFiles(root, 'van-ban', files);

    // Tệp trong các thư mục con (mỗi thư mục = 1 danh mục)
    var folders = root.getFolders();
    while (folders.hasNext()) {
      var f = folders.next();
      collectFiles(f, catIdFromFolderName(f.getName()), files);
    }

    // Mới nhất lên trước
    files.sort(function (a, b) { return a.date < b.date ? 1 : -1; });

    return jsonOut({ ok: true, files: files });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function collectFiles(folder, catId, out) {
  var it = folder.getFiles();
  while (it.hasNext()) {
    var file = it.next();
    var desc = file.getDescription() || '';
    var code = '';
    // Mã minh chứng lưu ở đầu Description dạng [H1.01.02.03]
    var m = desc.match(/^\[([^\]]+)\]/);
    if (m) code = m[1];
    out.push({
      id: file.getId(),
      name: file.getName(),
      category: catId,
      code: code,
      date: Utilities.formatDate(file.getDateCreated(), 'GMT+7', 'yyyy-MM-dd'),
      url: file.getUrl(),
      download: 'https://drive.google.com/uc?export=download&id=' + file.getId()
    });
  }
}

/**
 * POST {action:'upload', filename, mimeType, data(base64), category, code, desc}
 * — lưu tệp vào thư mục danh mục tương ứng
 */
function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (body.action !== 'upload') return jsonOut({ ok: false, error: 'Hành động không hợp lệ' });
    if (!body.filename || !body.data) return jsonOut({ ok: false, error: 'Thiếu tệp' });

    var folder = getCategoryFolder(body.category);
    var bytes = Utilities.base64Decode(body.data);
    var blob = Utilities.newBlob(bytes, body.mimeType || 'application/octet-stream', body.filename);
    var file = folder.createFile(blob);

    // Ghi mã minh chứng + mô tả vào Description của tệp
    var desc = (body.code ? '[' + body.code + '] ' : '') + (body.desc || '');
    if (desc) file.setDescription(desc);

    // Cho phép người có link xem tệp (để nút tải xuống hoạt động với mọi người dùng web)
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return jsonOut({
      ok: true,
      id: file.getId(),
      url: file.getUrl(),
      download: 'https://drive.google.com/uc?export=download&id=' + file.getId()
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
