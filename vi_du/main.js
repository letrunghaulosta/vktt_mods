// Mới làm mod: đọc huong-dan.md cạnh gói này trước; hàm / sự kiện / móc tra ở tai-lieu-api.md.
// File này chỉ cần khi mod muốn đổi công thức, thêm giao diện hoặc nghe biến cố trong game; chỉ thêm nội dung thì xóa file và dòng `script:` ở mod.yaml.
// Điểm vào JS của gói (tùy). Nạp trước pha boot; import được file khác trong gói (./lib/x.js) khi đã cài trong game.
// Phần dữ liệu (content/, patch, balance, img/) game tự nạp từ mod.yaml, ở đây chỉ làm việc cần code.
(window.tuTienMods ??= []).push({
  id: 'vi_du', // trùng id trong mod.yaml: game gộp boot / ready dưới đây vào cùng mod
  boot(tt, mod) {
    // Pha boot: móc, modifier, hiệu ứng / điều kiện mới, hành động. Vd. linh thạch rơi thêm 10%:
    // mod.modify('dropChance', (input) => input.value * 1.1);
    mod.log('boot, tùy chọn:', mod.options);
    /*
  | `social.TALK_AFFINITY` | `1` | Hảo cảm mỗi lần trò chuyện. |
  | `social.TALK_AFFINITY_PER_YEAR` | `3` | Hảo cảm tối đa từ trò chuyện với một người trong một năm. |
  | `social.FERTILE_MAX_AGE_RATIO` | `0.4` | Người mẹ còn sinh nở được khi tuổi không quá phần này thọ nguyên cảnh giới của chính họ (Phàm Nhân 28, Luyện Khí 48, Trúc Cơ 112…); cưới muộn thì khó có con. Tăng: mẹ lớn tuổi hơn vẫn có con. |
  | `social.SO_BANG_HUU_TOI_DA` | `5` | Tối đa bằng hữu (kể cả tri kỷ, kết nghĩa). |
  | `social.SMALLTALK_AFFINITY` | `5` | Người chỉ mới trò chuyện (hảo cảm dưới mức này, không dấu khác) bị dọn trước tiên khi save vượt `NPC_LIVE_CAP`. |
  | `social.NAM_DONG_HANH` | `5` | Bạn đồng hành mặc định theo người chơi chừng này năm. |
  | `social.SOCIAL_GIFT_CEIL` | `40` | Người chưa thân (người lạ, quen biết, đối thủ): trò chuyện và quà chỉ đẩy hảo cảm tới mức này (gdd 66 §4.4 b); trên đó phải bằng việc, không bằng lễ. |
  | `social.ACQUAINT_TRACK_MIN_AFFINITY` | `40` | Người Quen biết / Đối thủ có hảo cảm từ mức này được ghim dấu bản đồ và hỏi thăm ở tiệm như bằng hữu (gdd 64 §2.1, §2.3), để khỏi lạc người đang làm quen. |
  | `social.BEFRIEND_MIN_AFFINITY` | `60` | Nút Kết giao (gdd 66 §4.4 c): cần hảo cảm từ mức này. |
  | `social.BEFRIEND_MIN_YEARS` | `5` | Nút Kết giao: quen từ chừng này năm (tính từ lần đầu gặp). |
  | `social.BEFRIEND_MAX_GAP` | `1` | Nút Kết giao: chênh tối đa chừng này đại cảnh giới, hai phía. |
  | `social.CONFESS_COOLDOWN_YEARS` | `5` | Nút Tỏ lòng (gdd 66 §4.4 d): trượt thì chờ chừng này năm mới tỏ lại với cùng một người. |
  | `social.DEBATE_COOLDOWN_YEARS` | `3` | Luận đạo: mỗi người một lần trong chừng này năm (2026-11-25 hạ 10 → 3; trần chung `DEBATE_PER_BEAT` đã chặn cày nhiều người). |
  | `social.DEBATE_PER_BEAT` | `2` | Luận đạo: tổng số lần tối đa mỗi nhịp (5 năm), tính chung mọi người. |
  | `social.DEBATE_YEARS` | `0.5` | Luận đạo: tốn chừng này năm. |
  | `encounter.BEAT_YEARS` | `5` | Một nhịp thời gian là chừng này năm; mỗi nhịp node hết hạn, Đạo Diễn bù node, ghi nợ biến cố, nhân quả nở. Tăng: thế giới đổi chậm hơn theo năm. |
    factionLife.OUTCOME_MARRIAGE
    natal.NATAL_DEVOUR_PER_YEAR 
    nurture.TAKE_BACK_SOON_YEARS
    path.DUAL_COOLDOWN
|   `admin.MARRIAGE_FADE` | `20` | Nhạt dần: năm không còn cặp nào thì về trung lập. Bỏ hôn ước: Uy danh −, đạo lữ / người gả hảo cảm −, xác suất bỏ về nhà. |
  */
    mod.setBalance({ 'social.TALK_AFFINITY': 25, 'social.TALK_AFFINITY_PER_YEAR': 100, 'social.FERTILE_MAX_AGE_RATIO': 1, 
      'social.SO_BANG_HUU_TOI_DA': 1000, 'social.BEFRIEND_MIN_YEARS': 0, 'social.SOCIAL_GIFT_CEIL': 100,
      'social.BEFRIEND_MIN_YEARS': 0, 'social.CONFESS_COOLDOWN_YEARS': 0, 'admin.MARRIAGE_FADE':0});
    tt.core["balance/family"].CONCEIVE_CHANCE.forEach((v, i) => tt.core["balance/family"].CONCEIVE_CHANCE[i] = 1);
  },
  ready(tt, mod) {
    if (mod.options.chao) tt.ui.toast('Mod Mẫu đã nạp');
    tt.on('combatEnd', (e) => mod.log('xong trận', e));
    // Ô nhỏ trong nút nổi "Mod" (góc dưới phải); người chơi ghim ra ngoài được
    const o = mod.ui.addDock({
      id: 'tui_do',
      title: 'Túi đồ',
      mount(el, tt) {
        // All items
        const row = (...kids) => {
          const d = document.createElement('div');
          d.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0';
          d.append(...kids);
          return d;
        };
        const draw = () => {
          el.replaceChildren();
          el.append(row('Linh thạch: ', tt.ui.kit.stepper({ value: tt.state().run.nhanVat.linhThach, max: 99999999, step: 1000000, onChange: (nv) => tt.state().run.nhanVat.linhThach = nv })));
          el.append(row('Vật: ', tt.ui.kit.button({text: 'Mở túi đồ', kind: 'nho', onClick: () => mod.ui.openPanel('kit_tui_do')})));
        };
        draw();
        return tt.subscribe(draw); // hàm hủy theo dõi = hàm dọn
      },
    });
    tt.subscribe((s) => o.setValue(String(s.run?.nhanVat.linhThach ?? '')));

    // Bốn chỗ cắm sẵn của HUD (để thử một lượt)
    mod.ui.addSlot('characterTab', {
      id: 'thong_ke',
      title: 'Thống kê',
      mount(el, tt) {
        const draw = () => {
          const kit = tt.ui.kit;
          const row = (...kids) => {
            const d = document.createElement('div');
            d.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0';
            d.append(...kids);
            return d;
          };
          const step = [1, 10, 100, 1000];

          // Vùng chứa các stepper, dựng lại mỗi khi đổi bước (kit không cập nhật prop động)
          const stats = document.createElement('div');
          stats.style.cssText = 'display:flex;flex-direction:column;gap:10px';
          const drawStats = (v) => {
            stats.replaceChildren();
            const mk = (label, key) => stats.append(row(label,
              kit.stepper({ value: tt.state().run?.nhanVat.chiSo[key] ?? 0, max: 99999, step: v, onChange: (nv) => tt.state().run.nhanVat.chiSo[key] = nv })));
            mk('Thần thức', 'than_thuc');
            mk('Ngộ Tính', 'ngo_tinh');
            mk('Khí Vận', 'khi_van');
            mk('Thân pháp', 'than_phap');
            mk('Căn cốt', 'can_cot');
            mk('Đạo tâm', 'dao_tam');
            stats.append(row('Điểm luân hồi', 
              kit.stepper({ value: tt.state().meta.diemLuanHoi ?? 0, max: 99999, step: v, onChange: (nv) => tt.state().meta.diemLuanHoi = nv })
            ));
            stats.append(row('Ô túi', 
              kit.stepper({ value: tt.state().run.nhanVat.oTuiThem ?? 0, max: 99999, step: v, onChange: (nv) => tt.state().run.nhanVat.oTuiThem = nv })
            ));
            stats.append(row('Tẩy', 
              kit.stepper({ value: tt.state().run.nhanVat.kinhMach.cho.doiMau ?? 0, max: 99999, step: v, onChange: (nv) => tt.state().run.nhanVat.kinhMach.cho.doiMau = nv })
            ));
          };
          drawStats(1);
          el.append(kit.select({ options: step, value: 1, onChange: (v) => drawStats(parseInt(v)) }));
          el.append(stats);
        };
        draw();
        return tt.subscribe(draw);
      },
    });
    mod.ui.addPanel({ id: 'kit_tui_do', title: 'Item đang có', fab: false, mount : drawTuiDo});
  },
});

function drawTuiDo(el, tt) {
  const kit = tt.ui.kit;
  // Giữ nội dung trong khung: cho phép cuộn dọc và xuống dòng
  el.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px';
  const row = (...kids) => {
    const d = document.createElement('div');
    d.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0;min-width:0';
    d.append(...kids);
    return d;
  };

  let selected = null; // id vật đang chọn, hiện stepper cạnh ô đó

  const draw = () => {
    el.replaceChildren();
    // Thêm vật vào túi: bấm nút, cộng 1 vật mẫu (đổi id nếu muốn vật khác)
    // Chỉ giữ MỘT popup gợi ý: đóng cái cũ trước khi mở cái mới
    const phamCap = ['Phàm phẩm', 'Hoàng phẩm', 'Huyền phẩm', 'Địa phẩm', 'Thiên phẩm', 'Tiên phẩm', 'Thần phẩm', 'Nghịch Thiên', 'Bất Diệt'];

    let goiY = null; // { close() } của popup đang mở
    let foundItem = '';
    const addItem = kit.input({
      onChange: (v) => {
        goiY?.close(); // đóng popup cũ, tránh chồng lên nhau
        if (!v) { goiY = null; return; }
        const findItems = ({ten}) => {return ten.toLowerCase().includes(v.toLowerCase())? true : false};
        goiY = kit.popup(addItem, {
          mount: (box) => {
            const found = Map.groupBy(tt.content.items.values(), findItems).get(true) ?? [];

            if (!found.length) box.textContent = 'Không tìm thấy vật nào.';
            else found.forEach((item) => {
              // Bọc trong phần tử bấm được: onclick của mình + giữ tooltip/icon cũ của kit
              const chon = row(kit.itemIcon({ id: item.id, size: 16 }), item.ten + "-" + phamCap[item.pham_cap-1]);
              chon.style.cssText += 'cursor:pointer';
              chon.onclick = () => {
                const tui = tt.state().run.nhanVat.tuiDo;
                tui[item.id] = (tui[item.id] ?? 0) + 1;
                goiY?.close(); goiY = null;
                draw();
              };
              box.append(chon);
            });
            
          },
        });
      },
    });

    const refresh = kit.button({ text: 'Làm mới', kind: 'nho', onClick: () => draw() });

    el.append(row(addItem, refresh));

    const showItems = () => {
      const items = Object.entries(tt.state().run.nhanVat.tuiDo);
      if (!items.length) el.append('Túi trống.');
      items.forEach(([id, so]) => {
        const tile = kit.itemTile({ id, onClick: () => { selected = selected === id ? null : id;draw();} });
        const hang = row(tile);
        if (selected === id) {
          const tui = tt.state().run.nhanVat.tuiDo;
          // Stepper hiện ngay cạnh vật đang chọn, đổi số lượng trực tiếp
          hang.append(kit.stepper({
            value: tui[id], max: 999999, step: 100,
            onChange: (v) => {
              tui[id] = v;
              if (v <= 0) { delete tui[id]; selected = null; }
              draw();
            },
          }));
        }
        el.append(hang);
      });
    }
    showItems();
  };
  draw();
  return tt.subscribe(draw);
}
