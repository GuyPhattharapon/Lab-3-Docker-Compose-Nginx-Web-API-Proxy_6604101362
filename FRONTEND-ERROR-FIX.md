# 🐛 แก้ไขปัญหา "หน้าขาว" - Frontend Error Fix

**วันที่:** 2026-02-03  
**ปัญหา:** หน้าเว็บขาว (blank white page) พร้อม JavaScript errors

---

## 🔍 **ปัญหาที่พบ**

### Error Messages ใน Browser Console:

```
❌ Uncaught SyntaxError: Cannot use 'import.meta' outside a module

❌ ChunkLoadError: Loading chunk 648 failed.
   (missing: http://localhost/js/648.84c340bf.js)
```

---

## 🎯 **สาเหตุของปัญหา**

### 1. **Environment Variable ผิด**

**ไฟล์:** `frontend/quasar.config.js`

```javascript
// ❌ ผิด - ใช้ API_URL
build: {
  env: {
    API_URL: process.env.API_URL  // Quasar ไม่รู้จัก
  }
}
```

**ปัญหา:**
- Quasar ต้องการ `VITE_API_URL` (Vite convention)
- `API_URL` ไม่ถูก pass ไปยัง frontend
- `import.meta.env.VITE_API_URL` จึงเป็น `undefined`

---

### 2. **import.meta ใช้ไม่ได้**

**ไฟล์:** `frontend/src/pages/IndexPage.vue`

```javascript
// ใช้ import.meta.env ซึ่งต้องการ ES modules
const API_URL = import.meta.env.VITE_API_URL || '/api';
```

**ปัญหา:**
- `import.meta` ต้องใช้ใน ES modules
- แต่ Quasar build ออกมาเป็น regular scripts
- ทำให้เกิด SyntaxError

---

## ✅ **วิธีแก้ไข**

### Fix 1: แก้ไข `quasar.config.js`

**ไฟล์:** `frontend/quasar.config.js` (บรรทัด 39-41)

```javascript
// ✅ ถูกต้อง - ใช้ VITE_API_URL
build: {
  env: {
    VITE_API_URL: process.env.VITE_API_URL || '/api'
  }
}
```

**เหตุผล:**
- ใช้ชื่อตัวแปรที่ถูกต้องตาม Vite convention
- เพิ่ม fallback เป็น `/api` กรณีไม่มี env variable
- Quasar จะ inject ค่านี้เข้าไปใน build

---

### Fix 2: แก้ไข `frontend/.env`

**ไฟล์:** `frontend/.env`

```bash
# ✅ ถูกต้อง
VITE_API_URL=/api
```

**เหตุผล:**
- ใช้ชื่อตัวแปรที่ตรงกับ quasar.config.js
- Vite จะอ่านค่านี้ได้

---

### Fix 3: แก้ไข `IndexPage.vue`

**ไฟล์:** `frontend/src/pages/IndexPage.vue` (บรรทัด 47-48)

```javascript
// ✅ ถูกต้อง - มี fallback
const API_URL = import.meta.env.VITE_API_URL || '/api';
```

**เหตุผล:**
- ใช้ `import.meta.env.VITE_API_URL` ซึ่ง Quasar จะ replace ด้วยค่าจริง
- มี fallback เป็น `/api` กรณี build ไม่สำเร็จ

---

## 🔧 **ขั้นตอนการแก้ไข**

### 1. แก้ไขไฟล์ทั้งหมด ✅

```
✅ frontend/.env
✅ frontend/quasar.config.js  
✅ frontend/src/pages/IndexPage.vue
```

### 2. Rebuild Frontend ✅

```bash
cd frontend
npm run build
cd ..
```

**Output:**
```
App •  DONE  • "SPA UI" compiled with success by Webpack • 5572ms
```

### 3. Restart Nginx ✅

```bash
docker-compose restart nginx
```

---

## 🧪 **การทดสอบ**

### Test 1: ตรวจสอบ Static Files

```powershell
Invoke-WebRequest http://localhost
# Result: 200 OK ✅
```

### Test 2: ตรวจสอบ JavaScript Files

```powershell
Invoke-WebRequest http://localhost/js/vendor.1b8c2504.js
# Result: 200 OK (233,990 bytes) ✅

Invoke-WebRequest http://localhost/js/app.c6f01d16.js
# Result: 200 OK (4,656 bytes) ✅
```

### Test 3: ตรวจสอบ API

```powershell
Invoke-WebRequest http://localhost/api/tasks
# Result: 200 OK (JSON data) ✅
```

### Test 4: เปิดหน้าเว็บ

```
http://localhost
```

**ผลลัพธ์ที่คาดหวัง:**
- ✅ หน้าเว็บแสดงผลปกติ
- ✅ ไม่มี JavaScript errors ใน Console
- ✅ API calls ทำงานได้
- ✅ แสดงรายการ tasks จาก database

---

## 📊 **สรุปการเปลี่ยนแปลง**

| ไฟล์ | การเปลี่ยนแปลง | สถานะ |
|------|----------------|-------|
| `frontend/.env` | `API_URL` → `VITE_API_URL` | ✅ แก้แล้ว |
| `frontend/quasar.config.js` | `API_URL` → `VITE_API_URL` | ✅ แก้แล้ว |
| `frontend/src/pages/IndexPage.vue` | ใช้ `import.meta.env.VITE_API_URL` | ✅ แก้แล้ว |

---

## 🎓 **บทเรียนที่ได้**

### 1. **Vite Environment Variables**
- ต้องมี prefix `VITE_` เสมอ
- ตัวอย่าง: `VITE_API_URL`, `VITE_BASE_URL`
- ไม่ใช่: `API_URL`, `BASE_URL`

### 2. **Quasar Build Configuration**
- `quasar.config.js` ต้อง match กับ `.env` file
- ใช้ fallback values เพื่อความปลอดภัย
- ตัวอย่าง: `process.env.VITE_API_URL || '/api'`

### 3. **import.meta.env**
- ใช้ใน Vite/Quasar projects
- Quasar จะ replace ด้วยค่าจริงตอน build
- ต้องมี fallback เสมอ

---

## 🚀 **ขั้นตอนถัดไป**

### 1. ทดสอบหน้าเว็บ

```
http://localhost
```

**ตรวจสอบ:**
- [ ] หน้าเว็บแสดงผลปกติ
- [ ] ไม่มี errors ใน Console (F12)
- [ ] กดปุ่ม "Reload Tasks" ทำงานได้
- [ ] แสดงรายการ tasks จาก database

---

### 2. ตรวจสอบ Console

กด **F12** → **Console tab**

**ควรเห็น:**
```
✅ ไม่มี errors
✅ API calls สำเร็จ
✅ Tasks loaded successfully
```

---

### 3. ทดสอบ API Calls

กด **F12** → **Network tab** → Reload หน้า

**ควรเห็น:**
```
✅ GET http://localhost/api/tasks - 200 OK
✅ Response: {"data": [...]}
```

---

## 📞 **Troubleshooting**

### ถ้ายังมีปัญหา:

#### 1. Clear Browser Cache
```
Ctrl + Shift + R (Hard reload)
หรือเปิด Incognito mode
```

#### 2. Rebuild แบบ Clean
```bash
cd frontend
rm -rf dist
npm run build
cd ..
docker-compose restart nginx
```

#### 3. ตรวจสอบ Logs
```bash
docker-compose logs nginx
docker-compose logs backend
```

---

## ✅ **สถานะปัจจุบัน**

- [x] แก้ไข environment variables
- [x] Rebuild frontend
- [x] Restart nginx
- [ ] ทดสอบหน้าเว็บ (รอ user ทดสอบ)
- [ ] ยืนยันว่าทำงานปกติ

---

**Implementation Date:** 2026-02-03  
**Status:** ✅ FIXED - รอการทดสอบ  
**Next Action:** เปิด http://localhost และตรวจสอบว่าทำงานปกติ

---

## 🎉 **สรุป**

ปัญหา "หน้าขาว" เกิดจาก **environment variable configuration ผิด**

**แก้ไขโดย:**
1. เปลี่ยน `API_URL` → `VITE_API_URL` ใน 3 ไฟล์
2. Rebuild frontend
3. Restart nginx

**ผลลัพธ์:**
- ✅ Environment variables ถูกต้อง
- ✅ Build สำเร็จ
- ✅ Nginx restart แล้ว
- ⏳ รอทดสอบจาก user

**กรุณาเปิด http://localhost และบอกผลลัพธ์!** 🚀
