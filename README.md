# Workout Timer PWA

App dem thoi gian tap the duc (Interval Timer) chay tren iPhone nhu app that.

## Tinh nang
- **HIIT, Tabata, EMOM** — cac preset co san
- **Custom interval** — tuy chinh thoi gian tap/nghi/so rounds
- **Vong tron dem nguoc** — truc quan, de nhin
- **Am thanh + Rung** — bao hieu khi chuyen phase
- **Hoat dong offline** — khong can internet
- **Dark theme** — phong cach gym

## Cach cai len iPhone

### Buoc 1: Deploy len GitHub Pages (mien phi)
1. Tao repository moi tren github.com
2. Upload toan bo folder nay len repository
3. Vao Settings > Pages > chon "main" branch > Save
4. Doi vai phut, GitHub se cap cho ban link HTTPS

### Buoc 2: Cai len iPhone
1. Mo link GitHub Pages tren **Safari** (iPhone)
2. Nhan nut **Share** (hinh vuong co mui ten len)
3. Chon **"Add to Home Screen"**
4. Dat ten va nhan **Add**
5. App se xuat hien tren man hinh chinh!

## Chay thu tren may tinh
Mo file `index.html` truc tiep tren trinh duyet, hoac dung local server:

```bash
# Python
python -m http.server 8080

# Node.js
npx serve .
```

Sau do mo http://localhost:8080

## Cong nghe
- HTML5 + CSS3 + JavaScript (Vanilla)
- Progressive Web App (PWA)
- Web Audio API (am thanh khong can file mp3)
- Service Worker (offline support)
- Screen Wake Lock API (giu man hinh sang)
