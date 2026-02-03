# 🧪 วิธีทดสอบ test-frontend.html

## ✅ Web Server กำลังรันอยู่แล้ว!

ตอนนี้ Python HTTP Server กำลังรันที่ port 8080

---

## 📋 ขั้นตอนการทดสอบ

### **ขั้นตอนที่ 1: เปิด Browser**

เปิด browser (Chrome, Edge, Firefox) แล้วไปที่:

```
http://localhost:8080/test-frontend.html
```

### **ขั้นตอนที่ 2: ดูผลลัพธ์**

หน้าเว็บจะแสดง:

```
🧪 Test Frontend → Backend Connection

[GET /api/task] [POST /api/task] [GET / (Health Check)]

┌─────────────────────────────────────┐
│ ผลลัพธ์จะแสดงที่นี่                  │
└─────────────────────────────────────┘
```

### **ขั้นตอนที่ 3: ทดสอบ**

หน้าเว็บจะ **auto-load** tasks เมื่อเปิดหน้า

คุณยังสามารถกดปุ่มเพื่อทดสอบ:

1. **[GET /api/task]** - ดึงรายการ tasks ทั้งหมด
2. **[POST /api/task]** - สร้าง task ใหม่
3. **[GET / (Health Check)]** - ตรวจสอบ backend

---

## ✅ ผลลัพธ์ที่คาดหวัง

### **ถ้าทำงานสำเร็จ** (มี tasks):

```
พบ 1 tasks:

┌─────────────────────────────────────┐
│ ชื่อ task                            │
│ รายละเอียด task                     │
│ ID: aa165ad1-e780-4401-bcae-c...    │
│ สร้างเมื่อ: 3/2/2026 15:42:00      │
└─────────────────────────────────────┘
```

### **ถ้าทำงานสำเร็จ** (ยังไม่มี tasks):

```
ไม่มี tasks ในระบบ
```

### **ถ้ามี Error**:

```json
{
  "error": "Failed to fetch",
  "stack": "..."
}
```

---

## 🎯 การทดสอบแต่ละปุ่ม

### 1️⃣ **กดปุ่ม "GET /api/task"**
- เรียก API: `GET http://localhost/api/task`
- แสดงรายการ tasks ทั้งหมด
- ถ้าสำเร็จ: แสดงรายการ tasks
- ถ้าล้มเหลว: แสดง error message

### 2️⃣ **กดปุ่ม "POST /api/task"**
- เรียก API: `POST http://localhost/api/task`
- สร้าง task ใหม่ชื่อ "ทดสอบจาก HTML"
- ถ้าสำเร็จ: แสดงข้อความ "สร้าง task สำเร็จ!" แล้ว reload tasks อัตโนมัติ
- ถ้าล้มเหลว: แสดง error message

### 3️⃣ **กดปุ่ม "GET / (Health Check)"**
- เรียก API: `GET http://localhost/`
- ตรวจสอบว่า backend ทำงานหรือไม่
- ถ้าสำเร็จ: แสดง `{"message": "API พร้อมใช้งาน...", "timestamp": "..."}`

---

## 🔍 ตรวจสอบ Network Request

### **เปิด Developer Tools**:
1. กด **F12** หรือ **Ctrl+Shift+I**
2. ไปที่แท็บ **Network**
3. กดปุ่มทดสอบ
4. ดู request ที่ส่งไป:
   - URL: `/api/task`
   - Method: GET หรือ POST
   - Status: 200 (สำเร็จ) หรือ 500/404 (ล้มเหลว)
   - Response: ข้อมูลที่ได้กลับมา

### **ดู Console Log**:
1. ไปที่แท็บ **Console**
2. ดู log messages:
   ```
   Page loaded, testing API...
   GET /api/task success: {data: [...], count: 1}
   ```

---

## ⚠️ ถ้าเจอปัญหา

### **ปัญหา 1: CORS Error**
```
Access to fetch at 'http://localhost/api/task' from origin 
'http://localhost:8080' has been blocked by CORS policy
```

**วิธีแก้**: 
- Backend ต้องอนุญาต CORS (ควรแก้ไขแล้ว)
- ตรวจสอบ `backend/src/server.ts` มี `app.use(cors())`

### **ปัญหา 2: Failed to fetch**
```
{
  "error": "Failed to fetch"
}
```

**วิธีแก้**:
- ตรวจสอบว่า Docker containers รันอยู่: `docker-compose ps`
- ตรวจสอบ backend logs: `docker-compose logs backend`

### **ปัญหา 3: 404 Not Found**
```
{
  "error": "API Error",
  "status": 404
}
```

**วิธีแก้**:
- Backend ยังใช้ route เก่า `/api/tasks`
- ต้อง rebuild: `docker-compose down && docker-compose up -d --build`

---

## 🛑 หยุด Web Server

เมื่อทดสอบเสร็จแล้ว กลับมาที่ Terminal แล้วกด:

```
Ctrl + C
```

---

## 📸 ตัวอย่าง Screenshot

### **หน้าเว็บเมื่อเปิดครั้งแรก**:
```
🧪 Test Frontend → Backend Connection

[GET /api/task] [POST /api/task] [GET / (Health Check)]

พบ 1 tasks:
┌─────────────────────────────────────┐
│ งานทดสอบ                            │
│ ทดสอบการเชื่อมต่อ                   │
│ ID: aa165ad1-e780-4401-bcae-c...    │
│ สร้างเมื่อ: 9/12/2025 16:07:15     │
└─────────────────────────────────────┘
```

### **หลังกดปุ่ม POST /api/task**:
```
{
  "success": true,
  "message": "สร้าง task สำเร็จ!",
  "data": {
    "data": {
      "id": "new-task-id",
      "title": "ทดสอบจาก HTML",
      "description": "สร้างเมื่อ 3/2/2026 15:53:00",
      "createdAt": "2026-02-03T08:53:00.000Z",
      "updatedAt": "2026-02-03T08:53:00.000Z"
    }
  }
}
```

จากนั้นจะ reload และแสดง tasks ใหม่ทั้งหมด

---

## 🎯 สรุป

1. ✅ Web server รันที่ `http://localhost:8080`
2. ✅ เปิด browser ไปที่ `http://localhost:8080/test-frontend.html`
3. ✅ หน้าเว็บจะ auto-test API เมื่อโหลด
4. ✅ กดปุ่มต่างๆ เพื่อทดสอบ API endpoints
5. ✅ ดูผลลัพธ์และ error messages (ถ้ามี)
6. ✅ เปิด Developer Tools (F12) เพื่อดู Network และ Console

---

**ตอนนี้**: Web server กำลังรันอยู่แล้ว!  
**ขั้นตอนต่อไป**: เปิด browser ไปที่ `http://localhost:8080/test-frontend.html`

กด Ctrl+C เพื่อหยุด web server เมื่อทดสอบเสร็จ
