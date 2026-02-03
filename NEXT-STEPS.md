# 🚀 ขั้นตอนการ Deploy หลังแก้ไขโค้ด

## ✅ สถานะปัจจุบัน
- Docker containers กำลังรันอยู่
- แต่ใช้โค้ดเวอร์ชันเก่า (ก่อนแก้ไข)
- ต้อง rebuild และ restart containers

## 📝 คำสั่งที่ต้องรันตามลำดับ

### 1. หยุด containers ที่กำลังรัน
```bash
docker-compose down
```

### 2. Rebuild Docker images ด้วยโค้ดใหม่
```bash
docker-compose build --no-cache
```
หรือใช้ build script ที่มีอยู่:
```bash
.\build.bat
```

### 3. รัน containers ใหม่
```bash
docker-compose up -d
```

### 4. ตรวจสอบ logs ว่ามี error หรือไม่
```bash
docker-compose logs backend -f
```
กด `Ctrl+C` เพื่อออก

### 5. ทดสอบ API endpoint
```bash
# ทดสอบ health check
curl http://localhost/

# ทดสอบ task API
curl http://localhost/api/task

# สร้าง task ใหม่
curl -X POST http://localhost/api/task -H "Content-Type: application/json" -d "{\"title\":\"Test Task\",\"description\":\"Testing API\"}"
```

## ⚠️ ปัญหาที่อาจพบ

### ถ้ายังได้ 500 Error:
- ตรวจสอบ DATABASE_URL ใน `.env` ว่าถูกต้องหรือไม่
- ดู logs: `docker-compose logs backend`
- ถ้าเห็น error code 28P01 = รหัสผ่านฐานข้อมูลผิด

### ถ้ายังได้ 404 Error:
- แสดงว่า Docker ยังใช้โค้ดเก่า
- ต้อง rebuild: `docker-compose build --no-cache`

## 🎯 ผลลัพธ์ที่คาดหวัง

### ถ้าฐานข้อมูลเชื่อมต่อสำเร็จ:
```json
{
  "data": [],
  "count": 0
}
```

### ถ้าฐานข้อมูลเชื่อมต่อไม่สำเร็จ:
```json
{
  "message": "การยืนยันตัวตนฐานข้อมูลล้มเหลว",
  "error": "Database authentication failed"
}
```

## 🔧 แก้ไข DATABASE_URL (ถ้าจำเป็น)

1. แก้ไขไฟล์ `backend/.env`
2. ใส่ DATABASE_URL ที่ถูกต้องจาก Supabase
3. Rebuild และ restart: 
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

## 📞 คำสั่งสำคัญอื่นๆ

```bash
# ดูสถานะ containers
docker-compose ps

# ดู logs แบบ real-time
docker-compose logs -f

# เข้าไปใน container
docker-compose exec backend sh

# ลบทุกอย่างและเริ่มใหม่
docker-compose down -v
docker-compose up -d --build
```

---

**เริ่มจากคำสั่งแรก**: `docker-compose down` แล้วตามด้วย `docker-compose build --no-cache`
