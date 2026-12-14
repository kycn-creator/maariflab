// MaarifLab · Oyun Tarzı Boomerang Rehber (Tutorial Modal)
(function(){
  const css = `
  .tut-btn{border:1px solid var(--line);background:var(--sub);color:var(--txt);padding:6px 11px;border-radius:8px;font-size:12.5px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px}
  .tut-btn:hover{background:#eceae4}
  .tut-ov{position:fixed;inset:0;background:rgba(15,15,18,.58);backdrop-filter:blur(8px);z-index:100;display:flex;align-items:center;justify-content:center;padding:20px;animation:tFade .22s ease}
  .tut-ov.hide{display:none}
  @keyframes tFade{from{opacity:0;transform:scale(.97)}}
  .tut-box{width:600px;max-width:100%;background:#fff;border:1px solid var(--line);border-radius:20px;box-shadow:0 28px 70px -20px rgba(0,0,0,.45);overflow:hidden;display:flex;flex-direction:column}
  .tut-top{padding:14px 20px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;background:var(--sub)}
  .tut-badge{font-size:11px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--acc);display:flex;align-items:center;gap:7px}
  .tut-badge i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--acc);animation:tPulse 1.2s infinite}
  @keyframes tPulse{50%{opacity:.3}}
  .tut-skip{border:0;background:transparent;color:var(--mut);font-size:12.5px;font-weight:600;cursor:pointer;padding:4px 8px;border-radius:6px}
  .tut-skip:hover{color:var(--txt);background:#e4e4e7}
  .tut-screen{position:relative;background:#f4f1ea;border-bottom:1px solid var(--line);height:270px;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .tut-screen canvas{width:100%;height:100%;display:block}
  .tut-loop-tag{position:absolute;top:12px;left:12px;background:rgba(24,24,27,.78);color:#fff;font-size:10.5px;font-weight:600;padding:4px 9px;border-radius:20px;letter-spacing:.4px;display:flex;align-items:center;gap:5px}
  .tut-prog{position:absolute;bottom:0;left:0;height:3.5px;background:var(--acc);width:0%}
  .tut-body{padding:20px 24px 16px}
  .tut-step-lbl{font-size:11.5px;font-weight:700;color:var(--mut);margin-bottom:4px}
  .tut-body h3{font-size:18px;font-weight:700;letter-spacing:-.3px;margin:0 0 6px;color:var(--txt)}
  .tut-body p{font-size:13.8px;color:#52525b;line-height:1.6;margin:0}
  .tut-foot{padding:14px 24px 20px;display:flex;align-items:center;justify-content:space-between}
  .tut-dots{display:flex;gap:6px}
  .tut-dot{width:8px;height:8px;border-radius:50%;background:#d4d4d8;transition:.2s;cursor:pointer}
  .tut-dot.on{width:24px;border-radius:5px;background:#18181b}
  .tut-acts{display:flex;gap:8px}
  .tut-prev{border:1px solid var(--line);background:var(--sub);color:var(--txt);padding:9px 15px;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer}
  .tut-prev:disabled{opacity:.4;pointer-events:none}
  .tut-next{border:0;background:#18181b;color:#fff;padding:9px 18px;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px}
  .tut-next:hover{background:#27272a}
  `;
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  // Smooth ping-pong (boomerang) 0 -> 1 -> 0
  function boom(now, period=2400){
    const raw=(now%period)/period; // 0..1
    const tri=raw<0.5 ? raw*2 : (1-raw)*2;
    return 0.5 - 0.5*Math.cos(Math.PI*tri);
  }
  function drawCursor(ctx,x,y,pressing){
    ctx.save();
    ctx.translate(x,y);
    if(pressing){
      ctx.beginPath(); ctx.arc(0,0,16,0,Math.PI*2);
      ctx.fillStyle='rgba(37,99,235,0.22)'; ctx.fill();
    }
    ctx.fillStyle='#18181b'; ctx.strokeStyle='#fff'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(0,0); ctx.lineTo(0,18); ctx.lineTo(5,14); ctx.lineTo(9,22); ctx.lineTo(12,20); ctx.lineTo(8,12); ctx.lineTo(14,12); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  const GUIDES = {
    kaldirma: [
      {
        title: '1. Cismi ve Sıvıyı Seç',
        desc: 'Alt paneldeki düğmelerden suya daldıracağın küpün malzemesini (Demir, Alüminyum, PVC, Meşe tahta) ve taşırma kabındaki sıvıyı seç.',
        draw(ctx,W,H,u){
          // Draw chip bar
          const labels=['Demir 7.87','Alüminyum 2.70','PVC 1.10','Meşe tahta 0.60'];
          const cols=['#4a4e54','#cfd4dc','#c2412d','#b07d4b'];
          const sel = u>0.5 ? 3 : 1;
          labels.forEach((lb,i)=>{
            const x=55+i*122, y=115, w=114, h=38;
            ctx.fillStyle = i===sel ? '#ffffff' : '#e7e4dc';
            ctx.strokeStyle = i===sel ? '#18181b' : '#d4d0c8';
            ctx.lineWidth = i===sel ? 2.5 : 1.2;
            ctx.beginPath(); ctx.roundRect(x,y,w,h,9); ctx.fill(); ctx.stroke();
            ctx.fillStyle=cols[i]; ctx.fillRect(x+10,y+13,12,12);
            ctx.fillStyle='#18181b'; ctx.font='600 11.5px Inter'; ctx.fillText(lb,x+27,y+23);
          });
          // Cube preview changing material
          ctx.fillStyle = u>0.5 ? '#b07d4b' : '#cfd4dc';
          ctx.strokeStyle='#18181b'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.roundRect(W/2-30,32,60,60,8); ctx.fill(); ctx.stroke();
          const cx = (55+1*122+55) + (3-1)*122*u;
          drawCursor(ctx,cx,138,u>0.42&&u<0.58);
        }
      },
      {
        title: '2. Kaydırıcıyla Cismi Sıvıya İndir',
        desc: '"Cismin konumu" kaydırıcısını sağa çekerek küpü yavaşça suya batır. Dinamometre ibresinin azaldığını ve taşan suyun mezüre aktığını izle.',
        draw(ctx,W,H,u){
          // Beaker & water
          const bx=175, by=52, bw=95, bh=120;
          ctx.fillStyle='rgba(56,189,248,0.28)'; ctx.fillRect(bx+3,by+32,bw-6,bh-34);
          ctx.strokeStyle='#3f3f46'; ctx.lineWidth=2.5; ctx.strokeRect(bx,by,bw,bh);
          // Spout & graduated cylinder
          ctx.beginPath(); ctx.moveTo(bx+bw,by+34); ctx.lineTo(bx+bw+42,by+52); ctx.stroke();
          const gx=bx+bw+44, gy=by+42, gw=36, gh=80;
          const fillH=u*48;
          ctx.fillStyle='rgba(56,189,248,0.4)'; ctx.fillRect(gx+2,gy+gh-fillH,gw-4,fillH);
          ctx.strokeRect(gx,gy,gw,gh);
          // Submerged cube + string + dynamometer badge
          const cy=by+5 + u*55;
          ctx.strokeStyle='#18181b'; ctx.lineWidth=1.5;
          ctx.beginPath(); ctx.moveTo(bx+bw/2,16); ctx.lineTo(bx+bw/2,cy); ctx.stroke();
          ctx.fillStyle='#cfd4dc'; ctx.fillRect(bx+bw/2-20,cy,40,40); ctx.strokeRect(bx+bw/2-20,cy,40,40);
          ctx.fillStyle='#18181b'; ctx.beginPath(); ctx.roundRect(bx+bw/2+32,20,66,26,6); ctx.fill();
          ctx.fillStyle='#fff'; ctx.font='600 12px monospace'; ctx.fillText((3.31-u*1.22).toFixed(2)+' N',bx+bw/2+40,37);
          // Slider at bottom
          const sx=130, sy=205, sw=300;
          ctx.fillStyle='#d4d4d8'; ctx.beginPath(); ctx.roundRect(sx,sy,sw,7,4); ctx.fill();
          ctx.fillStyle='#18181b'; ctx.beginPath(); ctx.roundRect(sx,sy,sw*u,7,4); ctx.fill();
          const kx=sx+sw*u;
          ctx.fillStyle='#fff'; ctx.strokeStyle='#18181b'; ctx.lineWidth=2.5;
          ctx.beginPath(); ctx.arc(kx,sy+3.5,10,0,Math.PI*2); ctx.fill(); ctx.stroke();
          drawCursor(ctx,kx,sy+8,true);
        }
      },
      {
        title: '3. Ölçümü Kaydet ve Grafiği Oluştur',
        desc: '"+ Ölçümü kaydet" düğmesine basarak verileri tabloya ekle. Farklı batma oranlarını ve sıvıları kaydederek Fk – Vbatan doğrusunu çıkar.',
        draw(ctx,W,H,u){
          // Mini chart on left
          const gx=85, gy=40, gw=190, gh=130;
          ctx.fillStyle='#fff'; ctx.strokeStyle='#d4d0c8'; ctx.lineWidth=1.5;
          ctx.beginPath(); ctx.roundRect(gx,gy,gw,gh,10); ctx.fill(); ctx.stroke();
          ctx.strokeStyle='#9ca3af'; ctx.beginPath(); ctx.moveTo(gx+28,gy+16); ctx.lineTo(gx+28,gy+gh-22); ctx.lineTo(gx+gw-16,gy+gh-22); ctx.stroke();
          ctx.strokeStyle='#2563eb'; ctx.setLineDash([5,5]);
          ctx.beginPath(); ctx.moveTo(gx+28,gy+gh-22); ctx.lineTo(gx+gw-24,gy+26); ctx.stroke(); ctx.setLineDash([]);
          const pts=u>0.55?3:2;
          for(let i=1;i<=pts;i++){
            const px=gx+28+i*42, py=gy+gh-22-i*26;
            ctx.fillStyle='#2563eb'; ctx.beginPath(); ctx.arc(px,py,5.5,0,Math.PI*2); ctx.fill();
          }
          // Record button on right
          const bx=325, by=92, bw=155, bh=42;
          const press=u>0.45&&u<0.65;
          ctx.fillStyle=press?'#2563eb':'#18181b';
          ctx.beginPath(); ctx.roundRect(bx,by+(press?2:0),bw,bh,10); ctx.fill();
          ctx.fillStyle='#fff'; ctx.font='600 13px Inter'; ctx.fillText('+ Ölçümü kaydet',bx+22,by+26+(press?2:0));
          drawCursor(ctx,bx+95 - (1-u)*40, by+28 + (1-u)*35, press);
        }
      }
    ],

    alev: [
      {
        title: '1. Platin Teli HCl ile Temizle',
        desc: 'Önceki tuz kalıntılarının alev rengini bozmaması için önce "1. HCl ile Teli Temizle" butonuna basarak platin teli safsızlıklardan arındır.',
        draw(ctx,W,H,u){
          // HCl Beaker
          const bx=220, by=88, bw=80, bh=95;
          ctx.fillStyle='rgba(186,230,253,0.45)'; ctx.fillRect(bx+3,by+28,bw-6,bh-30);
          ctx.strokeStyle='#3f3f46'; ctx.lineWidth=2.5; ctx.strokeRect(bx,by,bw,bh);
          ctx.fillStyle='#18181b'; ctx.font='600 12px Inter'; ctx.fillText('HCl (Asit)',bx+12,by+bh+18);
          // Wire dipping in and out
          const wy=42+u*75;
          ctx.strokeStyle='#52525b'; ctx.lineWidth=3;
          ctx.beginPath(); ctx.moveTo(bx+40,wy-35); ctx.lineTo(bx+40,wy); ctx.stroke();
          ctx.beginPath(); ctx.arc(bx+40,wy+6,6,0,Math.PI*2); ctx.stroke();
        }
      },
      {
        title: '2. Metal Tuzunu Seç ve Numuneye Batır',
        desc: 'Saat camlarındaki tuzlardan birini (LiCl, NaCl, KCl, CaCl₂, CuCl₂ veya Bilinmeyen Numune X) seçip "2. Numuneye Batır" düğmesine tıkla.',
        draw(ctx,W,H,u){
          // Watch glass with salt mound
          const cx=260, cy=145;
          ctx.fillStyle='#67e8f9';
          ctx.beginPath(); ctx.moveTo(cx-35,cy); ctx.quadraticCurveTo(cx,cy-34,cx+35,cy); ctx.closePath(); ctx.fill();
          ctx.strokeStyle='#52525b'; ctx.lineWidth=2.5;
          ctx.beginPath(); ctx.arc(cx,cy-6,48,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
          // Wire picking up crystal bead
          const wx=cx+(1-u)*70, wy=cy-16-(1-u)*45;
          ctx.strokeStyle='#52525b'; ctx.lineWidth=3;
          ctx.beginPath(); ctx.moveTo(wx,wy); ctx.lineTo(wx+85,wy-25); ctx.stroke();
          if(u>0.45){
            ctx.fillStyle='#06b6d4'; ctx.beginPath(); ctx.arc(wx,wy,7,0,Math.PI*2); ctx.fill();
          }
        }
      },
      {
        title: '3. Aleve Tut ve Spektrumu Kaydet',
        desc: '"3. Aleve Tut" ile teli Bunsen alevine sür. Alevin karakteristik rengini ve sol üstteki emisyon çizgilerini gözlemleyip "+ Spektrumu Kaydet"e bas.',
        draw(ctx,W,H,u){
          const fx=230, fy=165;
          // Burner tube
          ctx.fillStyle='#71717a'; ctx.fillRect(fx-10,fy,20,50);
          // Flame changing from blue to emerald green as wire enters
          const inF=u>0.38;
          ctx.fillStyle=inF?'rgba(16,185,129,0.55)':'rgba(59,130,246,0.45)';
          ctx.beginPath(); ctx.moveTo(fx,fy-95); ctx.quadraticCurveTo(fx-34,fy-30,fx,fy); ctx.quadraticCurveTo(fx+34,fy-30,fx,fy-95); ctx.fill();
          ctx.fillStyle='rgba(56,189,248,0.75)';
          ctx.beginPath(); ctx.moveTo(fx,fy-45); ctx.quadraticCurveTo(fx-14,fy-15,fx,fy); ctx.quadraticCurveTo(fx+14,fy-15,fx,fy-45); ctx.fill();
          // Wire moving horizontally into flame
          const wx=fx+95-u*95, wy=fy-48;
          ctx.strokeStyle='#3f3f46'; ctx.lineWidth=3;
          ctx.beginPath(); ctx.moveTo(wx,wy); ctx.lineTo(wx+90,wy); ctx.stroke();
          ctx.fillStyle='#10b981'; ctx.beginPath(); ctx.arc(wx,wy,6,0,Math.PI*2); ctx.fill();
        }
      }
    ],

    osmoz: [
      {
        title: '1. Kolların Sükroz Derişimini Ayarla',
        desc: 'Alt paneldeki kaydırıcılarla Sol Kol (A) ve Sağ Kol (B) içindeki sükroz (şeker) yüzdelerini değiştir veya hazır senaryo butonlarına tıkla.',
        draw(ctx,W,H,u){
          const sx=140, sy=105, sw=280;
          ctx.fillStyle='#18181b'; ctx.font='600 13px Inter';
          ctx.fillText('Sağ Kol (B) Sükroz Derişimi: %'+Math.round(u*25), sx, sy-14);
          ctx.fillStyle='#d4d4d8'; ctx.beginPath(); ctx.roundRect(sx,sy,sw,8,4); ctx.fill();
          ctx.fillStyle='#2563eb'; ctx.beginPath(); ctx.roundRect(sx,sy,sw*u,8,4); ctx.fill();
          const kx=sx+sw*u;
          ctx.fillStyle='#fff'; ctx.strokeStyle='#18181b'; ctx.lineWidth=2.5;
          ctx.beginPath(); ctx.arc(kx,sy+4,10,0,Math.PI*2); ctx.fill(); ctx.stroke();
          drawCursor(ctx,kx,sy+8,true);
        }
      },
      {
        title: '2. Yarı Geçirgen Zardan Su Geçişini İzle',
        desc: 'Sükroz molekülleri zardan geçemez; su molekülleri az yoğun (hipotonik) koldan çok yoğun (hipertonik) kola geçerek o koldaki sıvıyı yükseltir.',
        draw(ctx,W,H,u){
          const cx=W/2, by=175, arm=55;
          // U-tube outline
          ctx.strokeStyle='#52525b'; ctx.lineWidth=30; ctx.lineCap='round';
          ctx.beginPath(); ctx.moveTo(cx-arm,45); ctx.lineTo(cx-arm,by); ctx.arc(cx,by,arm,Math.PI,0,true); ctx.lineTo(cx+arm,45); ctx.stroke();
          // Water levels shifting
          const dh=u*32;
          ctx.strokeStyle='#bae6fd'; ctx.lineWidth=22;
          ctx.beginPath(); ctx.moveTo(cx-arm,85+dh); ctx.lineTo(cx-arm,by); ctx.arc(cx,by,arm,Math.PI,0,true); ctx.lineTo(cx+arm,85-dh); ctx.stroke();
          // Membrane at bottom center
          ctx.strokeStyle='#f59e0b'; ctx.lineWidth=5;
          ctx.beginPath(); ctx.moveTo(cx,by+arm-15); ctx.lineTo(cx,by+arm+15); ctx.stroke();
          // Sucrose dots in right arm
          ctx.fillStyle='#d97706';
          for(let i=0;i<6;i++){ctx.beginPath(); ctx.arc(cx+arm+(i%2?6:-6),100+i*12-dh*0.5,3.5,0,Math.PI*2); ctx.fill();}
        }
      },
      {
        title: '3. Seviye Farkını (Δh) Kaydet',
        desc: 'Sol üstteki osmotik seviye farkını (Δh) incele ve "+ Ölçümü Kaydet" ile izotonik/hipertonik karşılaştırma tablosuna ekle.',
        draw(ctx,W,H,u){
          const bx=195, by=95, bw=170, bh=44;
          const press=u>0.45&&u<0.65;
          ctx.fillStyle=press?'#2563eb':'#18181b';
          ctx.beginPath(); ctx.roundRect(bx,by+(press?2:0),bw,bh,10); ctx.fill();
          ctx.fillStyle='#fff'; ctx.font='600 13.5px Inter'; ctx.fillText('+ Ölçümü Kaydet',bx+26,by+27+(press?2:0));
          drawCursor(ctx,bx+100-(1-u)*45,by+28+(1-u)*30,press);
        }
      }
    ],

    bernoulli: [
      {
        title: '1. Akış Hızını ve Boğaz Çapını Ayarla',
        desc: 'Alt paneldeki kaydırıcılarla Venturi borusuna giren suyun hızını (v₁) ve ortadaki dar boğazın kesit oranını (r₂/r₁) değiştir.',
        draw(ctx,W,H,u){
          const sx=140, sy=105, sw=280;
          ctx.fillStyle='#18181b'; ctx.font='600 13px Inter';
          ctx.fillText('Giriş Akış Hızı (v₁): '+(0.4+u*1.6).toFixed(1)+' m/s', sx, sy-14);
          ctx.fillStyle='#d4d4d8'; ctx.beginPath(); ctx.roundRect(sx,sy,sw,8,4); ctx.fill();
          ctx.fillStyle='#2563eb'; ctx.beginPath(); ctx.roundRect(sx,sy,sw*u,8,4); ctx.fill();
          const kx=sx+sw*u;
          ctx.fillStyle='#fff'; ctx.strokeStyle='#18181b'; ctx.lineWidth=2.5;
          ctx.beginPath(); ctx.arc(kx,sy+4,10,0,Math.PI*2); ctx.fill(); ctx.stroke();
          drawCursor(ctx,kx,sy+8,true);
        }
      },
      {
        title: '2. Dar Kesitte Hız Artışını ve Basınç Düşüşünü Gözle',
        desc: 'Su dar boğazdan geçerken hızlanır (v₂ > v₁). Hızın arttığı dar kesitin üzerindeki manometre sütununda sıvı seviyesinin (h₂) düştüğünü izle.',
        draw(ctx,W,H,u){
          const cy=165;
          // Venturi pipe + 3 manometer columns
          ctx.fillStyle='rgba(56,189,248,0.35)';
          ctx.beginPath(); ctx.moveTo(110,cy-22); ctx.lineTo(230,cy-22); ctx.lineTo(280,cy-11); ctx.lineTo(330,cy-22); ctx.lineTo(450,cy-22);
          ctx.lineTo(450,cy+22); ctx.lineTo(330,cy+22); ctx.lineTo(280,cy+11); ctx.lineTo(230,cy+22); ctx.lineTo(110,cy+22); ctx.closePath(); ctx.fill();
          const xs=[170,280,390], hs=[85, 85-u*48, 78];
          xs.forEach((x,i)=>{
            ctx.strokeStyle='#52525b'; ctx.lineWidth=1.8; ctx.strokeRect(x-10,cy-110,20,88);
            ctx.fillStyle='rgba(37,99,235,0.55)'; ctx.fillRect(x-8,cy-22-hs[i],16,hs[i]);
          });
        }
      },
      {
        title: '3. Verileri Kaydet ve Karşılaştır',
        desc: 'Durgun ve hareketli akışkan durumlarında "+ Ölçümü Kaydet" butonuna basarak v₁, v₂ ve Δh basınç düşüşü verilerini tabloya ekle.',
        draw(ctx,W,H,u){
          const bx=195, by=95, bw=170, bh=44;
          const press=u>0.45&&u<0.65;
          ctx.fillStyle=press?'#2563eb':'#18181b';
          ctx.beginPath(); ctx.roundRect(bx,by+(press?2:0),bw,bh,10); ctx.fill();
          ctx.fillStyle='#fff'; ctx.font='600 13.5px Inter'; ctx.fillText('+ Ölçümü Kaydet',bx+26,by+27+(press?2:0));
          drawCursor(ctx,bx+100-(1-u)*45,by+28+(1-u)*30,press);
        }
      }
    ],

    egik: [
      {
        title: '1. Gezegen Çekimini (g), Hızı (v₀) ve Açıyı (θ) Seç',
        desc: '11. Sınıf İki Boyutta Hareket simülasyonunda Dünya, Mars veya Ay çekim ivmesini seç; ilk hız (v₀) ve atış açısını (θ) kaydırıcılarla ayarla.',
        draw(ctx,W,H,u){
          const ang = Math.round(25 + u*40);
          ctx.fillStyle='#18181b'; ctx.font='700 13px Inter';
          ctx.fillText('Atış Açısı (θ): '+ang+'°  ·  İlk Hız (v₀): 30 m/s', 140, 80);
          // Cannon preview
          ctx.save(); ctx.translate(180, 175); ctx.rotate(-ang*Math.PI/180);
          ctx.fillStyle='#334155'; ctx.beginPath(); ctx.roundRect(0,-10,64,20,6); ctx.fill();
          ctx.restore();
          ctx.strokeStyle='#ea580c'; ctx.setLineDash([5,4]); ctx.lineWidth=2.5;
          ctx.beginPath(); ctx.moveTo(180,175); ctx.quadraticCurveTo(290, 175-ang*2.1, 410, 175); ctx.stroke(); ctx.setLineDash([]);
        }
      },
      {
        title: '2. Ateşle ve Hız Bileşenlerini (vₓ, vᵧ) Gözlemle',
        desc: '"🚀 Ateşle" düğmesine bas. Yatay hız (vₓ) sabit kalırken düşey hızın (vᵧ) tepe noktasında sıfırlanıp yön değiştirdiğini stroboskopik izlerle gözlemle.',
        draw(ctx,W,H,u){
          const x = 120 + u*320;
          const y = 185 - Math.sin(u*Math.PI)*110;
          ctx.strokeStyle='rgba(234,88,12,0.5)'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.moveTo(120,185); ctx.quadraticCurveTo(280, -35, 440, 185); ctx.stroke();
          ctx.fillStyle='#f97316'; ctx.beginPath(); ctx.arc(x,y,9,0,Math.PI*2); ctx.fill();
          // vx arrow
          ctx.strokeStyle='#38bdf8'; ctx.lineWidth=3;
          ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+38,y); ctx.stroke();
          // vy arrow
          const vy = (0.5-u)*70;
          ctx.strokeStyle='#fb7185';
          ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-vy); ctx.stroke();
        }
      },
      {
        title: '3. Tümler Açıları (30° ve 60°) Karşılaştır',
        desc: 'Ekranda önceki yörüngeler silinmez! 30° ve 60° ile peş peşe atış yaparak aynı menzile (X_max) düştüklerini gözlemle ve "+ Gözlemi Kaydet"e bas.',
        draw(ctx,W,H,u){
          ctx.strokeStyle='#38bdf8'; ctx.lineWidth=2.2;
          ctx.beginPath(); ctx.moveTo(120,185); ctx.quadraticCurveTo(260,115,400,185); ctx.stroke();
          ctx.strokeStyle='#ea580c';
          ctx.beginPath(); ctx.moveTo(120,185); ctx.quadraticCurveTo(260,25,400,185); ctx.stroke();
          ctx.fillStyle='#18181b'; ctx.font='700 12px Inter';
          ctx.fillText('30° ve 60° → Aynı Menzil (X_max)!', 180, 215);
        }
      }
    ],

    atomgaz: [
      {
        title: '1. Kuantum Orbitallerini (1s, 2p, 3d) Gözlemle',
        desc: '11. Sınıf Modern Atom Teorisi modunda kuantum sayılarını (n, ℓ, mℓ) seçerek elektron bulutu olasılık yoğunluğunu (|Ψ|²) ve düğüm yüzeylerini incele.',
        draw(ctx,W,H,u){
          const cx=W/2, cy=125;
          ctx.fillStyle='#0f172a'; ctx.beginPath(); ctx.roundRect(110,28,W-220,190,14); ctx.fill();
          for(let i=0;i<70;i++){
            const a = (i*1.7 + u*3);
            const r = 18 + (i%35)*1.6;
            const x = cx + Math.cos(a)*r*(i%2?1:-1)*0.6;
            const y = cy + Math.sin(a)*r*1.15;
            ctx.fillStyle = i%2 ? '#38bdf8' : '#c084fc';
            ctx.beginPath(); ctx.arc(x,y,2.3,0,Math.PI*2); ctx.fill();
          }
          ctx.fillStyle='#e2e8f0'; ctx.font='700 12px monospace';
          ctx.fillText('2p_z Orbitali · n=2, ℓ=1, mℓ=0', cx-92, 52);
        }
      },
      {
        title: '2. Kinetik Gaz Pistonuna Geçiş Yap',
        desc: 'Alt panelden "💨 Gazlar (Kinetik Teori P·V=n·R·T)" moduna geçerek ideal gaz taneciklerinin piston içindeki anlık çarpışmalarını gözlemle.',
        draw(ctx,W,H,u){
          const px=200, py=45, pw=160, ph=155;
          ctx.strokeStyle='#475569'; ctx.lineWidth=3; ctx.strokeRect(px,py,pw,ph);
          const pistY = py + 25 + u*35;
          ctx.fillStyle='#64748b'; ctx.fillRect(px+3,pistY,pw-6,14);
          ctx.fillStyle='#38bdf8';
          for(let i=0;i<12;i++){
            const gx = px+22+((i*37+u*90)%(pw-44));
            const gy = pistY+24+((i*29+u*70)%(ph-pistY+py-34));
            ctx.beginPath(); ctx.arc(gx,gy,4.5,0,Math.PI*2); ctx.fill();
          }
        }
      },
      {
        title: '3. Hacim (V) ve Sıcaklığı (T) Değiştirip Kaydet',
        desc: 'Piston hacmini küçülterek Boyle Yasasını (P∝1/V) veya sıcaklığı artırarak tanecik hızını gözlemle ve "+ Gözlemi Kaydet" butonuna tıkla.',
        draw(ctx,W,H,u){
          const bx=195, by=95, bw=170, bh=44;
          const press=u>0.45&&u<0.65;
          ctx.fillStyle=press?'#7c3aed':'#18181b';
          ctx.beginPath(); ctx.roundRect(bx,by+(press?2:0),bw,bh,10); ctx.fill();
          ctx.fillStyle='#fff'; ctx.font='600 13.5px Inter'; ctx.fillText('+ Gözlemi Kaydet',bx+26,by+27+(press?2:0));
          drawCursor(ctx,bx+100-(1-u)*45,by+28+(1-u)*30,press);
        }
      }
    ],

    sinir: [
      {
        title: '1. Miyelin Kılıf Yapısını ve Uyarı Şiddetini Seç',
        desc: '11. Sınıf Sinir Sistemi simülasyonunda Miyelinli (Schwann hücresi & Ranvier boğumu) veya Miyelinsiz nöronu seç; uyarı şiddetini (mV) ayarla.',
        draw(ctx,W,H,u){
          const y=120;
          ctx.fillStyle='#14b8a6'; ctx.beginPath(); ctx.arc(140,y,28,0,Math.PI*2); ctx.fill();
          ctx.fillRect(165,y-7,260,14);
          for(let i=0;i<3;i++){
            ctx.fillStyle='#eab308'; ctx.beginPath(); ctx.roundRect(180+i*80,y-15,62,30,8); ctx.fill();
          }
          ctx.fillStyle='#18181b'; ctx.font='700 12.5px Inter';
          ctx.fillText('Miyelinli Nöron · Ranvier Boğumlarında Atlamalı İletim', 135, 185);
        }
      },
      {
        title: '2. Nöronu Uyar: Ya Hep Ya Hiç Yasasını Gözlemle',
        desc: '"⚡ Nöronu Uyar" düğmesine bas. Eşik değer (-55 mV) altındaki uyarıların impuls oluşturmadığını, eşik üstü uyarıların +40 mV aksiyon potansiyeli ürettiğini izle.',
        draw(ctx,W,H,u){
          const gx=120, gy=45, gw=320, gh=145;
          ctx.fillStyle='#09121c'; ctx.beginPath(); ctx.roundRect(gx,gy,gw,gh,12); ctx.fill();
          ctx.strokeStyle='#22c55e'; ctx.lineWidth=2.5;
          ctx.beginPath();
          for(let i=0;i<=60;i++){
            const k=i/60;
            const x=gx+20+k*(gw-40);
            let mv=-70;
            const d=Math.abs(k-u);
            if(d<0.18) mv = -70 + 110*Math.cos((d/0.18)*Math.PI*0.5);
            const y=gy+gh-25 - ((mv+80)/130)*(gh-45);
            if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
          }
          ctx.stroke();
        }
      },
      {
        title: '3. Na⁺/K⁺ Kanallarını ve Sinapsı Kaydet',
        desc: 'Depolarizasyonda Na⁺ girişini, repolarizasyonda K⁺ çıkışını ve sinaps boşluğuna nörotransmitter salınımını gözlemleyip "+ Gözlemi Kaydet"e bas.',
        draw(ctx,W,H,u){
          const bx=195, by=95, bw=170, bh=44;
          const press=u>0.45&&u<0.65;
          ctx.fillStyle=press?'#16a34a':'#18181b';
          ctx.beginPath(); ctx.roundRect(bx,by+(press?2:0),bw,bh,10); ctx.fill();
          ctx.fillStyle='#fff'; ctx.font='600 13.5px Inter'; ctx.fillText('+ Gözlemi Kaydet',bx+26,by+27+(press?2:0));
          drawCursor(ctx,bx+100-(1-u)*45,by+28+(1-u)*30,press);
        }
      }
    ],

    su: [
      {
        title: '1. Alttaki 6 Deney Sekmesinden İstasyon Seç',
        desc: '6. Etkinlik (Sayfa 47–49) içindeki I. İki Lam, II. Madenî Para, III. Buz Küpü, IV. Karabiber, V. 5 Bardak ve VI. Su & Yağ deneyleri arasında geçiş yap.',
        draw(ctx,W,H,u){
          const labels=['I. Lam','II. Para','III. Buz','IV. Biber','V. 5 Bardak','VI. Öz Isı'];
          const act=Math.floor(u*6)%6;
          labels.forEach((lbl,i)=>{
            const bx=38+i*82, by=95, bw=74, bh=34;
            ctx.fillStyle=i===act?'#0e7490':'#f1f5f9';
            ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,8); ctx.fill();
            ctx.fillStyle=i===act?'#ffffff':'#1e293b';
            ctx.font='700 11px Inter'; ctx.fillText(lbl,bx+9,by+21);
          });
          drawCursor(ctx,75+u*410,125,true);
        }
      },
      {
        title: '2. Her Deneyi Etkileşimli Olarak Uygula',
        desc: 'Su damlatıp lamları ayır, para bırakıp bombeyi izle, buz erit, karabibere dokun, 5 bardağı karıştır ve su–yağ sıcaklık eğrisini kaydet.',
        draw(ctx,W,H,u){
          const cx=W/2, by=185, r=48, h=110;
          ctx.fillStyle='rgba(56,189,248,0.45)'; ctx.fillRect(cx-r+4,by-h,r*2-8,h);
          const dome=u*16;
          ctx.fillStyle='rgba(125,211,252,0.85)';
          ctx.beginPath(); ctx.moveTo(cx-r+4,by-h); ctx.quadraticCurveTo(cx,by-h-dome*2,cx+r-4,by-h); ctx.fill();
          ctx.strokeStyle='#334155'; ctx.lineWidth=2.5; ctx.strokeRect(cx-r,by-h,r*2,h);
          ctx.fillStyle='#0f172a'; ctx.font='700 12px Inter';
          ctx.fillText('Kohezyon Bombesi: +'+(u*3.4).toFixed(1)+' mm (Taşmadı)',cx-122,212);
        }
      },
      {
        title: '3. Bulguları Kaydet ve Sayfa 49 Tablosunu Çöz',
        desc: 'Her istasyonda "+ Bulguyu Kaydet" düğmesine bas; ardından 4. Adım (Analiz) sekmesinde her deneyin karşısındaki suyun özelliğini eşleştir.',
        draw(ctx,W,H,u){
          const bx=195, by=95, bw=170, bh=44;
          const press=u>0.45&&u<0.65;
          ctx.fillStyle=press?'#0e7490':'#18181b';
          ctx.beginPath(); ctx.roundRect(bx,by+(press?2:0),bw,bh,10); ctx.fill();
          ctx.fillStyle='#fff'; ctx.font='600 13.5px Inter'; ctx.fillText('+ Bulguyu Kaydet',bx+26,by+27+(press?2:0));
          drawCursor(ctx,bx+100-(1-u)*45,by+28+(1-u)*30,press);
        }
      }
    ],

    organik: [
      {
        title: '1. Besin Seç ve Ayıraçları Tüplere Damlat',
        desc: '8. Etkinlik (Sayfa 74–78) masasında besin numunesini seç; Lugol (nişasta), Benedict/Fehling (glikoz), Biüret (protein) ve Sudan III (lipit) ayıraçlarını tüplere damlat.',
        draw(ctx,W,H,u){
          // Wooden rack + 4 test tubes
          ctx.fillStyle='#b4824c'; ctx.beginPath(); ctx.roundRect(110,178,340,14,4); ctx.fill();
          const cols=['#312e81','#2563eb','#7c3aed','#dc2626'];
          const lbls=['Lugol','Benedict','Biüret','Sudan III'];
          cols.forEach((c,i)=>{
            const tx=155+i*76, ty=74;
            ctx.fillStyle='#f8fafc'; ctx.strokeStyle='#475569'; ctx.lineWidth=2;
            ctx.beginPath(); ctx.roundRect(tx,ty,28,106,12); ctx.fill(); ctx.stroke();
            const fillH = 38 + (i===0?u*18:10);
            ctx.fillStyle=c; ctx.globalAlpha=0.78;
            ctx.beginPath(); ctx.roundRect(tx+2,ty+104-fillH,24,fillH,10); ctx.fill();
            ctx.globalAlpha=1;
            ctx.fillStyle='#334155'; ctx.font='600 10.5px Inter'; ctx.fillText(lbls[i],tx-6,208);
          });
          // Dropper above tube 1
          const dy = 24 + u*22;
          ctx.fillStyle='#334155'; ctx.fillRect(166,dy,6,20);
          ctx.fillStyle='#b45309'; ctx.beginPath(); ctx.arc(169,dy+28+u*18,4,0,Math.PI*2); ctx.fill();
          drawCursor(ctx,188,dy+16,u>0.4&&u<0.65);
        }
      },
      {
        title: '2. Glikoz Testi İçin Sıcak Su Banyosunu Çalıştır',
        desc: 'Benedict/Fehling tepkimesi ısı gerektirir. Sıcak su banyosunu (92 °C) açarak çözeltinin maviden yeşile, sarıya ve kiremit kırmızısına dönüşümünü izle.',
        draw(ctx,W,H,u){
          // Water bath beaker
          const bx=200, by=78, bw=160, bh=120;
          ctx.fillStyle='rgba(251,146,60,0.22)'; ctx.fillRect(bx+3,by+34,bw-6,bh-36);
          ctx.strokeStyle='#475569'; ctx.lineWidth=2.5; ctx.strokeRect(bx,by,bw,bh);
          // Heated Benedict tube changing color blue -> green -> yellow -> brick red
          const r = Math.round(37 + u*165), g = Math.round(99 + (u<0.5?u*140:(1-u)*140)), b = Math.round(235*(1-u));
          ctx.fillStyle='#f8fafc'; ctx.strokeStyle='#334155'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.roundRect(262,48,36,125,14); ctx.fill(); ctx.stroke();
          ctx.fillStyle=`rgb(${r},${g},${b})`;
          ctx.beginPath(); ctx.roundRect(265,105,30,65,12); ctx.fill();
          // Steam waves
          ctx.strokeStyle='rgba(148,163,184,0.7)'; ctx.lineWidth=2;
          for(let i=0;i<3;i++){
            const sx=235+i*42, sy=66-u*18;
            ctx.beginPath(); ctx.moveTo(sx,sy); ctx.quadraticCurveTo(sx+6,sy-10,sx,sy-20); ctx.stroke();
          }
          ctx.fillStyle='#18181b'; ctx.font='700 12px monospace';
          ctx.fillText('92 °C Su Banyosu · '+(u>0.65?'Kiremit Kırmızısı (+)':'Isıtılıyor...'), 166, 222);
        }
      },
      {
        title: '3. Bulguları Kaydet ve Bilinmeyen Besin X’i Çöz',
        desc: 'Petri & yağ kâğıdı testini de uygulayıp "+ Bulguları Kaydet"e bas; ardından Bilinmeyen Besin X sekmesinde gizli besinin içeriğini teşhis et.',
        draw(ctx,W,H,u){
          const bx=188, by=95, bw=184, bh=44;
          const press=u>0.45&&u<0.65;
          ctx.fillStyle=press?'#059669':'#18181b';
          ctx.beginPath(); ctx.roundRect(bx,by+(press?2:0),bw,bh,10); ctx.fill();
          ctx.fillStyle='#fff'; ctx.font='600 13.5px Inter'; ctx.fillText('+ Bulguları Kaydet',bx+26,by+27+(press?2:0));
          drawCursor(ctx,bx+110-(1-u)*45,by+28+(1-u)*30,press);
        }
      }
    ],

    katalaz: [
      {
        title: '1. Sıcaklık (0–80 °C) ve pH Koşullarını Ayarla',
        desc: '9. ve 10. Etkinlik (Sayfa 79–83) düzeneğinde su banyosu sıcaklığını ve ortam pH değerini değiştirerek katalaz enziminin aktif bölgesini gözlemle.',
        draw(ctx,W,H,u){
          const temp = Math.round(10 + u*65);
          // Bell curve
          const gx=115, gy=38, gw=330, gh=125;
          ctx.fillStyle='#fff'; ctx.strokeStyle='#d4d0c8'; ctx.lineWidth=1.5;
          ctx.beginPath(); ctx.roundRect(gx,gy,gw,gh,10); ctx.fill(); ctx.stroke();
          ctx.strokeStyle='#059669'; ctx.lineWidth=2.5;
          ctx.beginPath();
          for(let i=0;i<=60;i++){
            const t=i/60*80;
            const act = t>60 ? 0 : Math.exp(-Math.pow((t-37)/16,2));
            const px=gx+22+i/60*(gw-44), py=gy+gh-20-act*(gh-42);
            if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
          }
          ctx.stroke();
          const curAct = temp>60 ? 0 : Math.exp(-Math.pow((temp-37)/16,2));
          const mx=gx+22+(temp/80)*(gw-44), my=gy+gh-20-curAct*(gh-42);
          ctx.fillStyle=temp>=58?'#dc2626':'#059669';
          ctx.beginPath(); ctx.arc(mx,my,6.5,0,Math.PI*2); ctx.fill();
          ctx.fillStyle='#18181b'; ctx.font='700 12px monospace';
          ctx.fillText('T = '+temp+' °C · '+(temp>=58?'Denatürasyon!':'Optimum ≈ 37 °C'), 170, 198);
        }
      },
      {
        title: '2. O₂ Gaz Kabarcıklarını Ters Mezürde Ölç',
        desc: 'H₂O₂ + maya/katalaz tepkimesinden çıkan oksijen gazı hortumdan geçerek ters çevrilmiş su dolu mezürde toplanır; 5 dakikalık O₂ hacmini izle.',
        draw(ctx,W,H,u){
          // Reaction tube left
          ctx.fillStyle='rgba(253,224,71,0.45)'; ctx.fillRect(142,115,32,68);
          ctx.strokeStyle='#334155'; ctx.lineWidth=2.2; ctx.strokeRect(140,65,36,120);
          // Delivery hose
          ctx.strokeStyle='#475569'; ctx.lineWidth=3.5;
          ctx.beginPath(); ctx.moveTo(158,65); ctx.bezierCurveTo(158,28,312,28,312,155); ctx.stroke();
          // Beaker + inverted graduated cylinder right
          ctx.fillStyle='rgba(56,189,248,0.28)'; ctx.fillRect(272,126,96,64);
          ctx.strokeStyle='#334155'; ctx.lineWidth=2.2; ctx.strokeRect(270,112,100,80);
          const gasH = 20 + u*55;
          ctx.fillStyle='#f8fafc'; ctx.fillRect(302,48,36,gasH);
          ctx.fillStyle='rgba(56,189,248,0.5)'; ctx.fillRect(302,48+gasH,36,118-gasH);
          ctx.strokeRect(300,46,40,122);
          // Rising O2 bubbles
          ctx.fillStyle='#ffffff';
          for(let i=0;i<5;i++){
            const by=158-((u*85+i*22)%95);
            if(by>48+gasH){ ctx.beginPath(); ctx.arc(315+(i%2?8:-4),by,3.2,0,Math.PI*2); ctx.fill(); }
          }
          ctx.fillStyle='#18181b'; ctx.font='700 12px monospace';
          ctx.fillText('O₂ Hacmi: '+(u*28.4).toFixed(1)+' mL', 206, 218);
        }
      },
      {
        title: '3. Sayfa 83 Balon Düzeneğini Test Et ve Kaydet',
        desc: 'Mod 2’de 8 tüplü karaciğer özütü + H₂O₂ balon deneyini karşılaştır; her koşulda "+ Ölçümü Kaydet" ile verileri tabloya işle.',
        draw(ctx,W,H,u){
          const radii=[6, 24*u+8, 12*u+6, 28*u+8];
          const cols=['#94a3b8','#22c55e','#f59e0b','#0ea5e9'];
          radii.forEach((rad,i)=>{
            const tx=155+i*80, ty=135;
            ctx.fillStyle='#e2e8f0'; ctx.strokeStyle='#334155'; ctx.lineWidth=1.8;
            ctx.beginPath(); ctx.roundRect(tx-11,ty,22,68,8); ctx.fill(); ctx.stroke();
            ctx.fillStyle=cols[i]; ctx.beginPath(); ctx.ellipse(tx,ty-rad-2,rad*0.85,rad,0,0,Math.PI*2); ctx.fill();
          });
          ctx.fillStyle='#18181b'; ctx.font='600 12px Inter';
          ctx.fillText('Sayfa 83 Kontrol Noktası: 8 Tüp Karaciğer + Balon', 142, 224);
        }
      }
    ],

    patates: [
      {
        title: '1. Patatesleri Üç Tuz Derişiminde Beklet',
        desc: '3. Etkinlik (Sayfa 120–122) için Kap A (%0 saf su), Kap B (%0.9 izotonik) ve Kap C (hipertonik tuzlu su) kaplarında bekletme süresini (0–45 dk) ilerlet.',
        draw(ctx,W,H,u){
          const labels=['%0 Hipotonik','%0.9 İzotonik','%20 Hipertonik'];
          const tints=['rgba(56,189,248,0.28)','rgba(148,163,184,0.24)','rgba(245,158,11,0.26)'];
          const scales=[1+u*0.16, 1, 1-u*0.18];
          labels.forEach((lb,i)=>{
            const bx=90+i*145, by=64, bw=94, bh=106;
            ctx.fillStyle=tints[i]; ctx.fillRect(bx+3,by+26,bw-6,bh-28);
            ctx.strokeStyle='#475569'; ctx.lineWidth=2.2; ctx.strokeRect(bx,by,bw,bh);
            const pw=44*scales[i], ph=18*scales[i];
            ctx.fillStyle='#eab308'; ctx.strokeStyle='#a16207'; ctx.lineWidth=1.8;
            ctx.beginPath(); ctx.roundRect(bx+bw/2-pw/2,by+bh-ph-14,pw,ph,5); ctx.fill(); ctx.stroke();
            ctx.fillStyle='#18181b'; ctx.font='600 11.5px Inter'; ctx.fillText(lb,bx+6,by+bh+22);
          });
          ctx.fillStyle='#0e7490'; ctx.font='700 12px monospace';
          ctx.fillText('Bekletme Süresi: '+Math.round(u*45)+' dk', 202, 218);
        }
      },
      {
        title: '2. Dijital Terazide Tart ve Hücre Kesitini İzle',
        desc: 'Patates parçasını hassas terazide tartarak turgor (kütle artışı) ve plazmoliz (kütle kaybı & yumuşama) değişimini bitki hücresi kesitiyle karşılaştır.',
        draw(ctx,W,H,u){
          // Digital scale left
          ctx.fillStyle='#e2e8f0'; ctx.strokeStyle='#334155'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.roundRect(96,125,165,68,10); ctx.fill(); ctx.stroke();
          ctx.fillStyle='#0f172a'; ctx.beginPath(); ctx.roundRect(122,148,112,30,6); ctx.fill();
          ctx.fillStyle='#34d399'; ctx.font='700 14px monospace';
          ctx.fillText((10.0 + (u-0.5)*3.2).toFixed(2)+' g', 142, 168);
          ctx.fillStyle='#eab308'; ctx.beginPath(); ctx.roundRect(142,102,72,20,6); ctx.fill(); ctx.stroke();
          // Plant cell microscope inset right
          const cx=388, cy=124;
          ctx.fillStyle='#ecfdf5'; ctx.strokeStyle='#15803d'; ctx.lineWidth=4;
          ctx.beginPath(); ctx.roundRect(cx-62,cy-54,124,108,16); ctx.fill(); ctx.stroke();
          const shrink = (1-u)*16;
          ctx.fillStyle='#bbf7d0'; ctx.strokeStyle='#059669'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.roundRect(cx-52+shrink,cy-44+shrink,104-shrink*2,88-shrink*2,12); ctx.fill(); ctx.stroke();
          ctx.fillStyle='#38bdf8';
          ctx.beginPath(); ctx.ellipse(cx,cy,32-shrink*0.9,24-shrink*0.7,0,0,Math.PI*2); ctx.fill();
          ctx.fillStyle='#18181b'; ctx.font='600 11.5px Inter';
          ctx.fillText(u>0.5?'Turgor (Koful Şişti)':'Plazmoliz (Zar Büzüldü)', 325, 206);
        }
      },
      {
        title: '3. Sayfa 123 Beher–Huni Zar Düzeneğini Test Et',
        desc: 'Mod 2’de seçici geçirgen zarla kapalı ters hunilerdeki şeker derişimlerini değiştirerek sıvı sütununun (Δh) yükselmesini izle ve "+ Gözlemi Kaydet"e bas.',
        draw(ctx,W,H,u){
          const cx=W/2, by=180;
          ctx.fillStyle='rgba(56,189,248,0.22)'; ctx.fillRect(cx-70,by-68,140,68);
          ctx.strokeStyle='#334155'; ctx.lineWidth=2.2; ctx.strokeRect(cx-72,by-84,144,86);
          // Inverted funnel + rising sugar column
          const rise = u*52;
          ctx.fillStyle='rgba(245,158,11,0.55)';
          ctx.fillRect(cx-9,by-78-rise,18,46+rise);
          ctx.beginPath(); ctx.moveTo(cx-36,by-12); ctx.lineTo(cx-9,by-36); ctx.lineTo(cx+9,by-36); ctx.lineTo(cx+36,by-12); ctx.closePath(); ctx.fill();
          ctx.strokeStyle='#475569'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.moveTo(cx-9,36); ctx.lineTo(cx-9,by-36); ctx.lineTo(cx-36,by-12); ctx.lineTo(cx+36,by-12); ctx.lineTo(cx+9,by-36); ctx.lineTo(cx+9,36); ctx.stroke();
          ctx.strokeStyle='#dc2626'; ctx.lineWidth=3.5;
          ctx.beginPath(); ctx.moveTo(cx-36,by-12); ctx.lineTo(cx+36,by-12); ctx.stroke();
          ctx.fillStyle='#18181b'; ctx.font='700 12px monospace';
          ctx.fillText('Ozmotik Yükselme Δh = +'+(u*6.8).toFixed(1)+' cm', 180, 214);
        }
      }
    ],

    mikroskop: [
      {
        title: '1. Preparat Seç ve Objektifi Döndür (4×–100×)',
        desc: '2. Tema 1. Etkinlik (Sayfa 99) ışık mikroskobunda Bakteri, Bitki, Hayvan veya Protista preparatını seçip döner tabla üzerinden büyütme objektifini değiştir.',
        draw(ctx,W,H,u){
          const mags=['4×','10×','40×','100×'];
          const act=Math.floor(u*4)%4;
          mags.forEach((m,i)=>{
            const bx=116+i*88, by=102, bw=74, bh=38;
            ctx.fillStyle=i===act?'#059669':'#e2e8f0';
            ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,9); ctx.fill();
            ctx.fillStyle=i===act?'#ffffff':'#1e293b';
            ctx.font='700 13px monospace'; ctx.fillText(m,bx+20,by+24);
          });
          ctx.fillStyle='#18181b'; ctx.font='600 12px Inter';
          ctx.fillText('Toplam Büyütme (10× Oküler): '+[40,100,400,1000][act]+'×', 165, 178);
          drawCursor(ctx,150+u*255,126,true);
        }
      },
      {
        title: '2. Makro/Mikro Vida ile Görüntüyü Netleştir',
        desc: 'Odak ayar kaydırıcısını hareket ettirerek dairesel mikroskop görüş alanındaki (FOV) hücre duvarı, çekirdek ve organelleri tam netliğe getir.',
        draw(ctx,W,H,u){
          const cx=W/2, cy=114, r=76;
          ctx.save();
          ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.clip();
          ctx.fillStyle='#f0fdf4'; ctx.fillRect(cx-r,cy-r,r*2,r*2);
          const sharp = 1 - Math.abs(u-0.5)*2;
          ctx.globalAlpha = 0.28 + sharp*0.72;
          ctx.strokeStyle='#15803d'; ctx.lineWidth=3.5;
          ctx.beginPath(); ctx.roundRect(cx-48,cy-34,96,68,10); ctx.stroke();
          ctx.fillStyle='#7c3aed'; ctx.beginPath(); ctx.arc(cx-12,cy,12,0,Math.PI*2); ctx.fill();
          ctx.fillStyle='#16a34a';
          [[-30,-16],[22,-18],[26,14],[-26,18]].forEach(([dx,dy])=>{
            ctx.beginPath(); ctx.ellipse(cx+dx,cy+dy,7,4,0.4,0,Math.PI*2); ctx.fill();
          });
          ctx.restore();
          ctx.strokeStyle='#0f172a'; ctx.lineWidth=5;
          ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
          ctx.fillStyle='#18181b'; ctx.font='700 12px monospace';
          ctx.fillText('Netlik: %'+Math.round(sharp*100)+' · '+(sharp>0.8?'Odaklandı!':'Makro/Mikro Vida Ayarla'), 158, 218);
        }
      },
      {
        title: '3. Yapıları İncele ve Prokaryot–Ökaryot Tablosunu Çöz',
        desc: '4 preparatın tamamını netleştirip "+ Gözlemi Kaydet"e bas; ardından 4. Adımda Prokaryot ve Ökaryot hücre yapılarını karşılaştır.',
        draw(ctx,W,H,u){
          const bx=188, by=95, bw=184, bh=44;
          const press=u>0.45&&u<0.65;
          ctx.fillStyle=press?'#059669':'#18181b';
          ctx.beginPath(); ctx.roundRect(bx,by+(press?2:0),bw,bh,10); ctx.fill();
          ctx.fillStyle='#fff'; ctx.font='600 13.5px Inter'; ctx.fillText('+ Gözlemi Kaydet',bx+28,by+27+(press?2:0));
          drawCursor(ctx,bx+108-(1-u)*45,by+28+(1-u)*30,press);
        }
      }
    ]
  };

  function detectKey(){
    const p=location.pathname;
    if(p.includes('suyun-ozellikleri')) return 'su';
    if(p.includes('organik-tayin') || p.includes('organik')) return 'organik';
    if(p.includes('enzim-katalaz') || p.includes('katalaz')) return 'katalaz';
    if(p.includes('patates-osmoz') || p.includes('patates')) return 'patates';
    if(p.includes('mikroskop-hucre') || p.includes('mikroskop')) return 'mikroskop';
    if(p.includes('alev')) return 'alev';
    if(p.includes('osmoz')) return 'osmoz';
    if(p.includes('bernoulli')) return 'bernoulli';
    if(p.includes('egik')) return 'egik';
    if(p.includes('modern-atom')) return 'atomgaz';
    if(p.includes('sinir')) return 'sinir';
    return 'kaldirma';
  }

  function init(){
    const key=detectKey();
    const slides=GUIDES[key]||GUIDES.kaldirma;
    let idx=0, open=true;

    // Add "Nasıl Yapılır?" button to header
    const hdr=document.querySelector('header');
    if(hdr){
      const btn=document.createElement('button');
      btn.className='tut-btn';
      btn.innerHTML='▶ Nasıl Yapılır?';
      btn.onclick=()=>show(0);
      const nav=hdr.querySelector('.steps');
      hdr.insertBefore(btn,nav);
    }

    // Build modal DOM
    const ov=document.createElement('div');
    ov.className='tut-ov';
    ov.innerHTML=`
      <div class="tut-box">
        <div class="tut-top">
          <span class="tut-badge"><i></i> İnteraktif Deney Rehberi</span>
          <button class="tut-skip" id="tutClose">Rehberi Geç ✕</button>
        </div>
        <div class="tut-screen">
          <span class="tut-loop-tag">∞ Boomerang Önizleme</span>
          <canvas id="tutCanvas" width="560" height="250"></canvas>
          <div class="tut-prog" id="tutProg"></div>
        </div>
        <div class="tut-body">
          <div class="tut-step-lbl" id="tutStepLbl">ADIM 1 / ${slides.length}</div>
          <h3 id="tutTitle"></h3>
          <p id="tutDesc"></p>
        </div>
        <div class="tut-foot">
          <div class="tut-dots" id="tutDots"></div>
          <div class="tut-acts">
            <button class="tut-prev" id="tutPrev">← Geri</button>
            <button class="tut-next" id="tutNext">Devam →</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(ov);

    const cv=ov.querySelector('#tutCanvas'), ctx=cv.getContext('2d');
    const dotsEl=ov.querySelector('#tutDots');
    dotsEl.innerHTML=slides.map((_,i)=>`<span class="tut-dot" data-i="${i}"></span>`).join('');
    dotsEl.querySelectorAll('.tut-dot').forEach(d=>d.onclick=()=>renderSlide(+d.dataset.i));

    function renderSlide(i){
      idx=i;
      const s=slides[idx];
      ov.querySelector('#tutStepLbl').textContent=`ADIM ${idx+1} / ${slides.length}`;
      ov.querySelector('#tutTitle').textContent=s.title;
      ov.querySelector('#tutDesc').textContent=s.desc;
      ov.querySelector('#tutPrev').disabled = idx===0;
      ov.querySelector('#tutNext').innerHTML = idx===slides.length-1 ? 'Deneye Başla 🚀' : 'Devam →';
      dotsEl.querySelectorAll('.tut-dot').forEach((d,j)=>d.classList.toggle('on',j===idx));
    }
    function show(i=0){open=true; ov.classList.remove('hide'); renderSlide(i);}
    function hide(){open=false; ov.classList.add('hide');}

    ov.querySelector('#tutClose').onclick=hide;
    ov.querySelector('#tutPrev').onclick=()=>{if(idx>0) renderSlide(idx-1);};
    ov.querySelector('#tutNext').onclick=()=>{if(idx<slides.length-1) renderSlide(idx+1); else hide();};
    ov.onclick=e=>{if(e.target===ov) hide();};

    renderSlide(0);
    // Test/ekran görüntüsü için: ?norehber ile pencere otomatik açılmaz
    if(location.search.includes('norehber')) hide();

    function anim(now){
      if(open){
        const u=boom(now,2400);
        ctx.clearRect(0,0,cv.width,cv.height);
        slides[idx].draw(ctx,cv.width,cv.height,u);
        ov.querySelector('#tutProg').style.width=(u*100)+'%';
      }
      requestAnimationFrame(anim);
    }
    requestAnimationFrame(anim);

    initCollapsibleUI();
  }

  function initCollapsibleUI(){
    const panelCss = `
    /* --- 5-Repo Global Instrument Polish (impeccable + taste-skill + ui-ux-pro-max + frontend-design) --- */
    .tile b, .metric .v, #dock b, .tray b, table td, table.log td, .eq, .eq-bar, .bar-l span {
      font-variant-numeric: tabular-nums !important;
      font-feature-settings: "tnum" 1, "zero" 1;
    }
    :focus-visible {
      outline: 2px solid #0e7490 !important;
      outline-offset: 2px !important;
    }
    /* Tactile Buttons & Chips (taste-skill spring micro-interactions) */
    .chip, .act, .fire, .rec, .qbtn, .btn, .presets button {
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, background 0.16s ease, border-color 0.16s ease !important;
    }
    .chip:active, .act:active, .fire:active, .rec:active, .qbtn:active, .btn:active, .presets button:active {
      transform: translateY(1.5px) scale(0.97) !important;
    }
    .rec, .fire, .qbtn.fire, .qbtn.primary, .btn.primary {
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.28) !important;
    }
    /* Machined Aluminum Range Sliders */
    input[type=range] {
      height: 7px !important;
      border-radius: 999px !important;
      background: linear-gradient(180deg, #cbd5e1 0%, #e2e8f0 100%) !important;
      box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.18) !important;
      cursor: pointer !important;
    }
    input[type=range]::-webkit-slider-thumb {
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease !important;
    }
    input[type=range]::-webkit-slider-thumb:hover {
      transform: scale(1.15) !important;
      box-shadow: 0 3px 8px rgba(15, 23, 42, 0.32) !important;
    }
    /* Refined Tablet Screen Scrollbar */
    .panel::-webkit-scrollbar, .panel-body::-webkit-scrollbar {
      width: 6px;
    }
    .panel::-webkit-scrollbar-track, .panel-body::-webkit-scrollbar-track {
      background: transparent;
    }
    .panel::-webkit-scrollbar-thumb, .panel-body::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 999px;
    }
    .panel::-webkit-scrollbar-thumb:hover, .panel-body::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }
    /* Tactile Bottom Dock Specular Highlight */
    #dock, .tray {
      box-shadow:
        0 16px 38px -10px rgba(15, 23, 42, 0.22),
        0 2px 6px rgba(15, 23, 42, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
    }

    /* --- Yaylı (Spring) Panel Aç/Kapat Animasyon Sistemi --- */
    #readout, .readout {
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.36s ease, filter 0.36s ease !important;
      transform-origin: left top;
      z-index: 14;
    }
    body.ml-hide-notebook #readout,
    body.ml-hide-notebook .readout {
      transform: translateX(calc(-100% - 42px)) rotate(-5deg) scale(0.92) !important;
      opacity: 0 !important;
      filter: blur(2px);
      pointer-events: none !important;
    }

    #dock {
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.36s ease, filter 0.36s ease !important;
      z-index: 14;
    }
    .tray {
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.36s ease, filter 0.36s ease !important;
      z-index: 14;
    }
    body.ml-hide-dock #dock {
      transform: translate(-50%, calc(100% + 44px)) scale(0.95) !important;
      opacity: 0 !important;
      filter: blur(2px);
      pointer-events: none !important;
    }
    body.ml-hide-dock .tray {
      transform: translateY(calc(100% + 44px)) scale(0.95) !important;
      opacity: 0 !important;
      filter: blur(2px);
      pointer-events: none !important;
    }

    main {
      transition: grid-template-columns 0.5s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }
    body.ml-hide-tablet main {
      grid-template-columns: 1fr 0px !important;
    }
    aside {
      transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1),
                  min-width 0.5s cubic-bezier(0.22, 1, 0.36, 1),
                  margin 0.5s cubic-bezier(0.22, 1, 0.36, 1),
                  padding 0.5s cubic-bezier(0.22, 1, 0.36, 1),
                  transform 0.5s cubic-bezier(0.22, 1, 0.36, 1),
                  opacity 0.36s ease,
                  border-width 0.45s ease !important;
      transform-origin: right center;
    }
    body.ml-hide-tablet aside {
      width: 0px !important;
      min-width: 0px !important;
      margin-left: 0px !important;
      margin-right: 0px !important;
      padding-left: 0px !important;
      padding-right: 0px !important;
      border-width: 0px !important;
      transform: translateX(90px) scale(0.94) !important;
      opacity: 0 !important;
      pointer-events: none !important;
      overflow: hidden !important;
    }

    /* Üst Bildirim (#toast) ve İpucu (#hint) Çakışma Önleyici Düzen */
    #toast {
      left: 356px !important;
      right: 16px !important;
      transform: none !important;
      width: fit-content !important;
      max-width: calc(100% - 376px) !important;
      margin-left: auto !important;
      margin-right: auto !important;
      padding-right: 34px !important;
      z-index: 12;
      transition: all 0.46s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }
    body.ml-hide-notebook #toast {
      left: 16px !important;
      max-width: min(620px, calc(100% - 32px)) !important;
    }
    body.ml-hide-toast #toast,
    body.ml-hide-toast #statusPill {
      transform: translateY(-24px) scale(0.92) !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }
    #statusPill {
      position: relative;
      padding-right: 34px !important;
      transition: all 0.46s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }
    #hint {
      top: auto !important;
      bottom: 14px !important;
      right: 16px !important;
      z-index: 9;
      opacity: 0.86;
      pointer-events: none;
      transition: all 0.46s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }
    body:not(.ml-hide-dock) #hint {
      opacity: 0 !important;
      transform: translateY(10px) !important;
    }

    /* Üst Bar Görünüm Kontrolleri & 5-Repo Craft Floor İyileştirmeleri */
    ::selection {
      background: rgba(8, 145, 178, 0.22);
      color: #0b1220;
    }
    header {
      background: rgba(255, 255, 255, 0.94) !important;
      backdrop-filter: blur(14px) !important;
      border-bottom: 1px solid rgba(15, 23, 42, 0.08) !important;
    }
    #readout, .readout {
      box-shadow: 0 20px 42px -12px rgba(15, 23, 42, 0.26), 0 4px 12px rgba(15, 23, 42, 0.08), inset 0 0 24px rgba(217, 119, 6, 0.06) !important;
    }
    .ml-view-bar {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #f1f5f9;
      border: 1px solid rgba(15, 23, 42, 0.09);
      padding: 3px;
      border-radius: 10px;
      flex-shrink: 0;
    }
    .ml-vbtn {
      border: 0;
      background: #ffffff;
      color: #0f172a;
      padding: 5px 10px;
      border-radius: 7px;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
      transition: all 0.18s cubic-bezier(0.22, 1, 0.36, 1);
      white-space: nowrap;
    }
    .ml-vbtn svg {
      flex-shrink: 0;
      opacity: 0.85;
    }
    .ml-vbtn:hover {
      background: #0f172a;
      color: #ffffff;
    }
    .ml-vbtn.off {
      background: transparent;
      color: #64748b;
      box-shadow: none;
    }
    .ml-vbtn.off:hover {
      background: #e2e8f0;
      color: #0f172a;
    }
    @media (max-width: 1180px) {
      .ml-vbtn span.lbl { display: none; }
    }

    /* Panel Üzeri Küçültme / Açma Kulakçıkları */
    .ml-nb-min {
      position: absolute;
      top: 8px;
      right: 10px;
      border: 1px solid rgba(120,53,15,.22);
      background: rgba(255,255,255,.88);
      color: #78350f;
      font-size: 10.5px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 6px;
      cursor: pointer;
      transition: .18s;
      z-index: 5;
    }
    .ml-nb-min:hover {
      background: #78350f;
      color: #fff;
    }

    .ml-dock-min {
      position: absolute;
      top: -25px;
      left: 50%;
      transform: translateX(-50%);
      border: 1px solid rgba(24,24,27,.12);
      border-bottom: none;
      background: rgba(255,255,255,.95);
      backdrop-filter: blur(8px);
      color: #3f3f46;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 14px 3px;
      border-radius: 10px 10px 0 0;
      cursor: pointer;
      box-shadow: 0 -4px 12px rgba(0,0,0,.08);
      transition: .18s;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
    }
    .ml-dock-min:hover {
      background: #18181b;
      color: #fff;
    }

    .ml-toast-close {
      position: absolute;
      top: 50%;
      right: 8px;
      transform: translateY(-50%);
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 0;
      background: rgba(24,24,27,.08);
      color: #52525b;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      display: grid;
      place-items: center;
      transition: .15s;
    }
    .ml-toast-close:hover {
      background: #dc2626;
      color: #fff;
    }

    /* Kapalıyken Sahne Kenarında Beliren Yüzen Kulakçıklar */
    .ml-reopen-tab {
      position: absolute;
      z-index: 18;
      border: 1px solid rgba(255,255,255,.45);
      background: rgba(15, 23, 42, 0.90);
      backdrop-filter: blur(10px);
      color: #ffffff;
      font-family: Inter, system-ui, sans-serif;
      font-size: 12px;
      font-weight: 700;
      padding: 8px 14px;
      cursor: pointer;
      box-shadow: 0 10px 26px rgba(15,23,42,.28);
      display: inline-flex;
      align-items: center;
      gap: 7px;
      transition: transform 0.46s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.32s ease, background 0.18s ease;
    }
    .ml-reopen-tab:hover {
      background: #0e7490;
    }

    /* Sol Defter Kulakçığı */
    .ml-reopen-nb {
      top: 18px;
      left: 0;
      border-left: 5px solid #d97706;
      border-radius: 0 12px 12px 0;
      transform: translateX(-115%);
      opacity: 0;
      pointer-events: none;
    }
    body.ml-hide-notebook .ml-reopen-nb {
      transform: translateX(0);
      opacity: 1;
      pointer-events: auto;
    }

    /* Alt Kontrol Menüsü Kulakçığı */
    .ml-reopen-dock {
      bottom: 14px;
      left: 50%;
      border-radius: 999px;
      border-bottom: 3px solid #38bdf8;
      transform: translate(-50%, 130%);
      opacity: 0;
      pointer-events: none;
    }
    body.ml-hide-dock .ml-reopen-dock {
      transform: translate(-50%, 0);
      opacity: 1;
      pointer-events: auto;
    }

    /* Sağ Tablet Kulakçığı (Hem açıkken hem kapalıyken sağ kenarda) */
    .ml-edge-tablet {
      top: 50%;
      right: 12px;
      transform: translateY(-50%);
      border-radius: 12px 0 0 12px;
      padding: 10px 10px;
      writing-mode: vertical-rl;
      text-orientation: mixed;
      font-size: 11.5px;
      letter-spacing: 0.5px;
      background: rgba(24, 24, 27, 0.88);
      border-right: 3px solid #10b981;
    }
    body:not(.ml-hide-tablet) .ml-edge-tablet {
      right: 0px;
      padding: 8px 6px;
      opacity: 0.65;
    }
    body:not(.ml-hide-tablet) .ml-edge-tablet:hover {
      opacity: 1;
    }

    /* Tablet içi mobil kapatma butonu (Masaüstünde gizli, mobil/tablette görünür) */
    .ml-tab-close-mob {
      display: none;
      position: sticky;
      top: 0;
      z-index: 15;
      width: 100%;
      margin-bottom: 10px;
      padding: 8px 12px;
      border-radius: 10px;
      border: 1px solid #0e7490;
      background: #0f172a;
      color: #ffffff;
      font-family: Inter, system-ui, sans-serif;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18);
    }

    /* =========================================================================
       TABLET (<= 1040px) VE TELEFON (<= 768px) TAM DUYARLI OPTİMİZASYON
       ========================================================================= */
    @media (max-width: 1040px) {
      html, body {
        height: 100dvh !important;
        overflow: hidden !important;
      }
      header {
        height: auto !important;
        min-height: 48px !important;
        padding: 6px 10px !important;
        flex-wrap: wrap !important;
        gap: 6px !important;
      }
      header .brand-mini,
      header .brand,
      header .sim-badge {
        display: none !important;
      }
      header .left-nav,
      header .top-l {
        flex: 1 1 auto;
        min-width: 0;
        gap: 6px !important;
      }
      header select,
      header #expSelect,
      header .switcher {
        max-width: 210px !important;
        font-size: 12px !important;
        padding: 5px 8px !important;
        text-overflow: ellipsis;
      }
      header .steps {
        order: 3;
        width: 100% !important;
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        justify-content: space-between;
        padding: 3px !important;
      }
      header .steps::-webkit-scrollbar {
        display: none;
      }
      header .step,
      header .sbtn {
        flex: 1 0 auto;
        justify-content: center;
        padding: 5px 9px !important;
        font-size: 11.5px !important;
        white-space: nowrap;
      }
      main {
        display: block !important;
        position: relative !important;
        height: calc(100dvh - var(--ml-hdr-h, 88px)) !important;
        width: 100vw !important;
      }
      #stage, .stage {
        width: 100% !important;
        height: 100% !important;
      }
      /* Sağ Yönerge Tableti: Sahneyi ezmek yerine sağdan kayan yüzen çekmece */
      aside {
        position: fixed !important;
        top: calc(var(--ml-hdr-h, 88px) + 6px) !important;
        bottom: 8px !important;
        right: 8px !important;
        width: min(92vw, 395px) !important;
        max-width: 92vw !important;
        margin: 0 !important;
        z-index: 45 !important;
        box-shadow: -12px 0 38px rgba(15, 23, 42, 0.42) !important;
      }
      body.ml-hide-tablet aside {
        transform: translateX(110%) !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      .ml-tab-close-mob {
        display: flex !important;
      }
    }

    @media (max-width: 768px) {
      header .back {
        padding: 5px 8px !important;
        font-size: 11px !important;
      }
      header select,
      header #expSelect,
      header .switcher {
        max-width: 145px !important;
        font-size: 11.5px !important;
      }
      .ml-howto-btn {
        padding: 5px 8px !important;
        font-size: 11px !important;
      }
      /* Sol Ölçüm Defteri: Telefonda kompakt ve kaydırılabilir */
      .hud-top {
        top: 8px !important;
        left: 8px !important;
        right: 8px !important;
        flex-direction: column !important;
        gap: 6px !important;
      }
      #readout, .readout {
        min-width: 0 !important;
        width: min(86vw, 290px) !important;
        max-width: 88vw !important;
        max-height: 46dvh !important;
        overflow-y: auto !important;
        padding: 10px 10px 10px 18px !important;
        transform: none !important;
        z-index: 28 !important;
      }
      body.ml-hide-notebook #readout,
      body.ml-hide-notebook .readout {
        transform: translateX(-120%) !important;
      }
      /* Üst Bildirim (#toast / #statusPill) */
      #toast, #statusPill {
        left: 8px !important;
        right: 8px !important;
        top: 8px !important;
        max-width: calc(100% - 16px) !important;
        font-size: 11px !important;
        padding: 6px 28px 6px 10px !important;
        line-height: 1.35 !important;
      }
      /* Alt Kontrol Menüsü (#dock / .tray): Telefonda kaydırılabilir ve dokunmatik dostu */
      #dock, .tray {
        left: 8px !important;
        right: 8px !important;
        bottom: 8px !important;
        padding: 9px 11px !important;
        border-radius: 14px !important;
        max-height: 36dvh !important;
        overflow-y: auto !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 8px !important;
        z-index: 24 !important;
      }
      .ml-dock-min {
        top: 0 !important;
        position: sticky !important;
        align-self: center;
        border-radius: 8px !important;
        margin-bottom: 2px;
      }
      .ml-reopen-nb {
        top: 46px !important;
        padding: 7px 11px !important;
        font-size: 11px !important;
      }
      .ml-reopen-dock {
        bottom: 10px !important;
        padding: 7px 14px !important;
        font-size: 11.5px !important;
      }
      .ml-edge-tablet {
        padding: 8px 7px !important;
        font-size: 10.5px !important;
      }
      /* Nasıl Yapılır Modalı Mobil Uyumu */
      .ml-gcard {
        width: 95vw !important;
        padding: 16px !important;
        border-radius: 16px !important;
      }
      .ml-gstage canvas {
        height: 185px !important;
      }
    }
    `;
    const st2 = document.createElement('style');
    st2.textContent = panelCss;
    document.head.appendChild(st2);

    const stageEl = document.getElementById('stage') || document.querySelector('.stage');
    const nbEl = document.getElementById('readout') || document.querySelector('.readout');
    const dockEl = document.getElementById('dock') || document.querySelector('.tray');
    const toastEl = document.getElementById('toast') || document.getElementById('statusPill');
    const hdr = document.querySelector('header');
    const asideEl = document.querySelector('aside');

    function updateHeaderHeightVar() {
      if (hdr) {
        document.documentElement.style.setProperty('--ml-hdr-h', hdr.offsetHeight + 'px');
      }
    }
    window.addEventListener('resize', updateHeaderHeightVar);
    window.addEventListener('orientationchange', () => setTimeout(updateHeaderHeightVar, 120));

    function smoothCanvasResize() {
      updateHeaderHeightVar();
      const start = performance.now();
      function tick(now) {
        window.dispatchEvent(new Event('resize'));
        if (now - start < 540) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    const SVG_ICONS = {
      nb: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h6"/><path d="M8 11h8"/></svg>`,
      dock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="10" y1="21" y2="21"/><line x1="14" x2="20" y1="21" y2="21"/><line x1="4" x2="12" y1="12" y2="12"/><line x1="16" x2="20" y1="12" y2="12"/><line x1="4" x2="8" y1="3" y2="3"/><line x1="12" x2="20" y1="3" y2="3"/><circle cx="12" cy="21" r="2"/><circle cx="14" cy="12" r="2"/><circle cx="10" cy="3" r="2"/></svg>`,
      tab: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><line x1="12" x2="12.01" y1="18" y2="18"/></svg>`,
      full: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`
    };

    function syncViewButtons() {
      const nbOff = document.body.classList.contains('ml-hide-notebook');
      const dockOff = document.body.classList.contains('ml-hide-dock');
      const tabOff = document.body.classList.contains('ml-hide-tablet');
      const bNb = document.getElementById('mlBtnNb');
      const bDock = document.getElementById('mlBtnDock');
      const bTab = document.getElementById('mlBtnTab');
      const bFull = document.getElementById('mlBtnFull');
      if (bNb) bNb.classList.toggle('off', nbOff);
      if (bDock) bDock.classList.toggle('off', dockOff);
      if (bTab) bTab.classList.toggle('off', tabOff);
      if (bFull) {
        const allHidden = nbOff && dockOff && tabOff;
        bFull.classList.toggle('off', !allHidden);
        bFull.innerHTML = `${SVG_ICONS.full} <span class="lbl">${allHidden ? 'Panelleri Aç' : 'Tam Sahne'}</span>`;
      }
      const edgeTab = document.getElementById('mlEdgeTablet');
      if (edgeTab) {
        edgeTab.innerHTML = tabOff ? `◂ Yönerge Tableti` : '▸ Tableti Gizle';
      }
    }

    function toggleNotebook(force) {
      document.body.classList.toggle('ml-hide-notebook', force);
      syncViewButtons();
    }
    function toggleDock(force) {
      document.body.classList.toggle('ml-hide-dock', force);
      syncViewButtons();
    }
    function toggleTablet(force) {
      document.body.classList.toggle('ml-hide-tablet', force);
      syncViewButtons();
      smoothCanvasResize();
    }
    function toggleFullStage() {
      const allHidden =
        document.body.classList.contains('ml-hide-notebook') &&
        document.body.classList.contains('ml-hide-dock') &&
        document.body.classList.contains('ml-hide-tablet');
      const target = !allHidden;
      document.body.classList.toggle('ml-hide-notebook', target);
      document.body.classList.toggle('ml-hide-dock', target);
      document.body.classList.toggle('ml-hide-tablet', target);
      syncViewButtons();
      smoothCanvasResize();
    }

    // 1. Header görünüm çubuğu ekle
    if (hdr) {
      const vbar = document.createElement('div');
      vbar.className = 'ml-view-bar';
      vbar.innerHTML = `
        <button class="ml-vbtn" id="mlBtnNb" title="Sol Ölçüm Defterini Aç/Kapat (Kısayol: D)">${SVG_ICONS.nb} <span class="lbl">Defter</span></button>
        <button class="ml-vbtn" id="mlBtnDock" title="Alt Kontrol Menüsünü Aç/Kapat (Kısayol: M)">${SVG_ICONS.dock} <span class="lbl">Alt Menü</span></button>
        <button class="ml-vbtn" id="mlBtnTab" title="Sağ Yönerge Tabletini Aç/Kapat (Kısayol: T)">${SVG_ICONS.tab} <span class="lbl">Tablet</span></button>
        <button class="ml-vbtn off" id="mlBtnFull" title="Tüm Panelleri Gizle / Göster (Kısayol: F)">${SVG_ICONS.full} <span class="lbl">Tam Sahne</span></button>
      `;
      const nav = hdr.querySelector('.steps');
      hdr.insertBefore(vbar, nav);

      vbar.querySelector('#mlBtnNb').onclick = () => toggleNotebook();
      vbar.querySelector('#mlBtnDock').onclick = () => toggleDock();
      vbar.querySelector('#mlBtnTab').onclick = () => toggleTablet();
      vbar.querySelector('#mlBtnFull').onclick = () => toggleFullStage();
    }

    // 2. Defter içi küçültme butonu
    if (nbEl) {
      const btnMin = document.createElement('button');
      btnMin.className = 'ml-nb-min';
      btnMin.innerHTML = '◂ Gizle';
      btnMin.title = 'Defteri kenara katla';
      btnMin.onclick = (e) => { e.stopPropagation(); toggleNotebook(true); };
      nbEl.appendChild(btnMin);
    }

    // 3. Alt menü üst kulakçığı
    if (dockEl) {
      const btnDockMin = document.createElement('button');
      btnDockMin.className = 'ml-dock-min';
      btnDockMin.innerHTML = '▾ Alt Menüyü Gizle';
      btnDockMin.title = 'Alt kontrol panelini aşağı kaydır';
      btnDockMin.onclick = (e) => { e.stopPropagation(); toggleDock(true); };
      dockEl.appendChild(btnDockMin);
    }

    // 4. Üst bildirim (#toast / #statusPill) kapatma düğmesi
    if (toastEl) {
      const btnToastClose = document.createElement('button');
      btnToastClose.className = 'ml-toast-close';
      btnToastClose.innerHTML = '✕';
      btnToastClose.title = 'Bildirimi gizle';
      btnToastClose.onclick = (e) => {
        e.stopPropagation();
        document.body.classList.add('ml-hide-toast');
      };
      toastEl.appendChild(btnToastClose);
    }

    // 5. Sahne kenarı geri açma kulakçıkları
    if (stageEl) {
      const reopenNb = document.createElement('button');
      reopenNb.className = 'ml-reopen-tab ml-reopen-nb';
      reopenNb.innerHTML = `${SVG_ICONS.nb} Ölçüm Defteri <span>▸</span>`;
      reopenNb.onclick = () => toggleNotebook(false);
      stageEl.appendChild(reopenNb);

      const reopenDock = document.createElement('button');
      reopenDock.className = 'ml-reopen-tab ml-reopen-dock';
      reopenDock.innerHTML = `${SVG_ICONS.dock} Kontrol Menüsünü Aç <span>▴</span>`;
      reopenDock.onclick = () => toggleDock(false);
      stageEl.appendChild(reopenDock);

      const edgeTab = document.createElement('button');
      edgeTab.className = 'ml-reopen-tab ml-edge-tablet';
      edgeTab.id = 'mlEdgeTablet';
      edgeTab.innerHTML = '▸ Tableti Gizle';
      edgeTab.title = 'Sağ Yönerge Tabletini Aç/Kapat';
      edgeTab.onclick = () => toggleTablet();
      stageEl.appendChild(edgeTab);
    }

    // 5b. Tablet içi mobil/tablet "Sahneye Dön ✕" barı ve Adım (1-5) akıllı çekmece kontrolü
    if (asideEl) {
      const pbody = asideEl.querySelector('.panel-body') || asideEl.querySelector('.pbody');
      if (pbody) {
        const closeMob = document.createElement('button');
        closeMob.className = 'ml-tab-close-mob';
        closeMob.innerHTML = `<span>📱 Yönerge Tableti</span><span>Sahneye Dön ✕</span>`;
        closeMob.onclick = () => toggleTablet(true);
        pbody.prepend(closeMob);
      }
    }

    document.querySelectorAll('.steps button, #steps button, #stepTabs button').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.innerWidth <= 1040) {
          const stepNum = Number(btn.dataset.step || btn.textContent.trim().charAt(0));
          if (stepNum === 3) {
            toggleTablet(true);
          } else {
            toggleTablet(false);
          }
        }
      });
    });

    // 5c. Telefon ve Tablet İlk Açılış Akıllı Görünüm Ayarı
    updateHeaderHeightVar();
    if (window.innerWidth <= 1040) {
      document.body.classList.add('ml-hide-tablet');
    }
    if (window.innerWidth <= 768) {
      document.body.classList.add('ml-hide-notebook');
    }

    // 6. Klavye kısayolları (D: Defter, M: Alt Menü, T: Tablet, F: Tam Sahne)
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'd') toggleNotebook();
      else if (k === 'm') toggleDock();
      else if (k === 't') toggleTablet();
      else if (k === 'f') toggleFullStage();
    });

    syncViewButtons();
    setTimeout(smoothCanvasResize, 80);
  }

  if(document.readyState==='loading') addEventListener('DOMContentLoaded',init);
  else init();
})();

