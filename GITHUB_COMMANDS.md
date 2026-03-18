# GitHub ga push qilish uchun terminal komandalar

## 1. Git ni sozlash (agar sozlanmagan bo'lsa)
```bash
git config --global user.name "Sizning Ismingiz"
git config --global user.email "email@example.com"
```

## 2. GitHub repozitoriyasini ulash
```bash
# Yangi repozitoriya yaratgandan so'ng:
git remote add origin https://github.com/USERNAME/REPO_NAME.git
```

## 3. .gitignore fayli (allaqachon mavjud bo'lishi kerak, aks holda yarating)
```bash
cat > .gitignore << 'EOF'
node_modules/
dist/
.env
*.local
uploads/
.DS_Store
*.log
EOF
```

## 4. Barcha fayllarni staging ga qo'shish
```bash
git add .
```

## 5. Commit qilish
```bash
git commit -m "Initial commit: Online Test Tizimi

- Foydalanuvchi autentifikatsiyasi (register/login)
- Fanlar va mavzular boshqaruvi
- Test savollari (rasm yuklash bilan)
- Test yechish va natijalarni ko'rish
- Admin panel
- Backend: Node.js + Express + PostgreSQL
- Frontend: React + Vite"
```

## 6. GitHub ga push qilish
```bash
git push -u origin main
# yoki 'master' branch bo'lsa:
git push -u origin master
```

## Eslatma
- `USERNAME` o'rniga GitHub foydalanuvchi nomingizni kiriting
- `REPO_NAME` o'rniga repozitoriya nomini kiriting
- `uploads/` papkasini .gitignore ga qo'shing (foydalanuvchi yuklagan fayllar)
