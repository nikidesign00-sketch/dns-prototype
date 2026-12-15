(function () {
  // DNS catalog snapshot with reference cooling models for the 3D prototype.
  window.DNS_PARTS_DATA = {
    cpu: [
      { id: 'cpu_5700x', name: 'Процессор AMD Ryzen 7 5700X OEM', price: 14999, stores: 'в 84 магазинах', socket: 'AM4', tdp: 65, boxCooler: false, igpu: false, tier: 2, specs: 'AM4, 8 ядер x 3.4 ГГц, L3 32 МБ, 2x DDR4-3200, TDP 65 Вт', img: './home-assets/parts/cpu_5700x.jpg' },
      { id: 'cpu_5600', name: 'Процессор AMD Ryzen 5 5600 OEM', price: 10899, stores: 'в 132 магазинах', socket: 'AM4', tdp: 65, boxCooler: false, igpu: false, tier: 1, specs: 'AM4, 6 ядер x 3.5 ГГц, L3 32 МБ, 2x DDR4-3200, TDP 65 Вт', img: './home-assets/parts/cpu_5600.jpg' },
      { id: 'cpu_7800x3d', name: 'Процессор AMD Ryzen 7 7800X3D OEM', price: 27999, stores: 'в 49 магазинах', socket: 'AM5', tdp: 120, boxCooler: false, igpu: true, tier: 4, specs: 'AM5, 8 ядер x 4.2 ГГц, L3 96 МБ, DDR5-5200, TDP 120 Вт', img: './home-assets/parts/cpu_7800x3d.jpg' },
      { id: 'cpu_9800x3d', name: 'Процессор AMD Ryzen 7 9800X3D OEM', price: 40999, stores: 'в 27 магазинах', socket: 'AM5', tdp: 120, boxCooler: false, igpu: true, tier: 4, specs: 'AM5, 8 ядер x 4.7 ГГц, L3 96 МБ, DDR5-5600, TDP 120 Вт', img: './home-assets/parts/cpu_9800x3d.jpg' },
      { id: 'cpu_7500f', name: 'Процессор AMD Ryzen 5 7500F OEM', price: 12799, stores: 'в 91 магазине', socket: 'AM5', tdp: 65, boxCooler: false, igpu: false, tier: 2, specs: 'AM5, 6 ядер x 3.7 ГГц, L3 32 МБ, DDR5-5200, TDP 65 Вт', img: './home-assets/parts/cpu_7500f.jpg' },
      { id: 'cpu_5600x', name: 'Процессор AMD Ryzen 5 5600X OEM', price: 11999, stores: 'в 115 магазинах', socket: 'AM4', tdp: 65, boxCooler: false, igpu: false, tier: 2, specs: 'AM4, 6 ядер x 3.7 ГГц, L3 32 МБ, DDR4-3200, TDP 65 Вт', img: './home-assets/parts/cpu_5600x.jpg' },
      { id: 'cpu_12400f', name: 'Процессор Intel Core i5-12400F OEM', price: 11999, stores: 'в 145 магазинах', socket: 'LGA 1700', tdp: 117, boxCooler: false, igpu: false, tier: 2, specs: 'LGA 1700, 6 ядер x 2.5 ГГц, L3 18 МБ, DDR4 / DDR5, TDP 117 Вт', img: './home-assets/parts/cpu_12400f.jpg' },
      { id: 'cpu_7700', name: 'Процессор AMD Ryzen 7 7700 OEM', price: 18199, stores: 'в 64 магазинах', socket: 'AM5', tdp: 65, boxCooler: false, igpu: true, tier: 3, specs: 'AM5, 8 ядер x 3.8 ГГц, L3 32 МБ, DDR5-5200, TDP 65 Вт', img: './home-assets/parts/cpu_7700.jpg' },
      { id: 'cpu_5500', name: 'Процессор AMD Ryzen 5 5500 OEM', price: 8799, stores: 'в 158 магазинах', socket: 'AM4', tdp: 65, boxCooler: false, igpu: false, tier: 1, specs: 'AM4, 6 ядер x 3.6 ГГц, L3 16 МБ, DDR4-3200, TDP 65 Вт', img: './home-assets/parts/cpu_5500.jpg' },
      { id: 'cpu_12100', name: 'Процессор Intel Core i3-12100 OEM', price: 11899, stores: 'в 88 магазинах', socket: 'LGA 1700', tdp: 89, boxCooler: false, igpu: true, tier: 1, specs: 'LGA 1700, 4 ядра x 3.3 ГГц, UHD 730, DDR4 / DDR5, TDP 89 Вт', img: './home-assets/parts/cpu_12100.jpg' },
      { id: 'cpu_12400', name: 'Процессор Intel Core i5-12400 OEM', price: 15199, stores: 'в 77 магазинах', socket: 'LGA 1700', tdp: 117, boxCooler: false, igpu: true, tier: 2, specs: 'LGA 1700, 6 ядер x 2.5 ГГц, UHD 730, DDR4 / DDR5, TDP 117 Вт', img: './home-assets/parts/cpu_12400.jpg' },
      { id: 'cpu_9700x', name: 'Процессор AMD Ryzen 7 9700X OEM', price: 23799, stores: 'в 53 магазинах', socket: 'AM5', tdp: 65, boxCooler: false, igpu: true, tier: 3, specs: 'AM5, 8 ядер x 3.8 ГГц, L3 32 МБ, DDR5-5600, TDP 65 Вт', img: './home-assets/parts/cpu_9700x.jpg' },
      { id: 'cpu_14600kf', name: 'Процессор Intel Core i5-14600KF OEM', price: 22699, stores: 'в 62 магазинах', socket: 'LGA 1700', tdp: 181, boxCooler: false, igpu: false, tier: 3, specs: 'LGA 1700, 14 ядер, L3 24 МБ, DDR4 / DDR5, TDP 181 Вт', img: './home-assets/parts/cpu_14600kf.jpg' },
      { id: 'cpu_14400f', name: 'Процессор Intel Core i5-14400F OEM', price: 13899, stores: 'в 104 магазинах', socket: 'LGA 1700', tdp: 148, boxCooler: false, igpu: false, tier: 3, specs: 'LGA 1700, 10 ядер, L3 20 МБ, DDR4 / DDR5, TDP 148 Вт', img: './home-assets/parts/cpu_14400f.jpg' },
      { id: 'cpu_3400g', name: 'Процессор AMD Ryzen 5 3400G OEM', price: 6899, stores: 'в 118 магазинах', socket: 'AM4', tdp: 65, boxCooler: false, igpu: true, tier: 1, specs: 'AM4, 4 ядра x 3.7 ГГц, Vega 11 (встроенная графика), TDP 65 Вт', img: './home-assets/parts/cpu_3400g.jpg' },
      { id: 'cpu_3200g', name: 'Процессор AMD Ryzen 3 3200G OEM', price: 4599, stores: 'в 140 магазинах', socket: 'AM4', tdp: 65, boxCooler: false, igpu: true, tier: 1, specs: 'AM4, 4 ядра x 3.6 ГГц, Vega 8 (встроенная графика), TDP 65 Вт', img: './home-assets/parts/cpu_3200g.jpg' },
      { id: 'cpu_9950x3d', name: 'Процессор AMD Ryzen 9 9950X3D OEM', price: 64999, stores: 'в 19 магазинах', socket: 'AM5', tdp: 170, boxCooler: false, igpu: true, tier: 4, specs: 'AM5, 16 ядер x 4.3 ГГц, L3 128 МБ, DDR5-5600, TDP 170 Вт', img: './home-assets/parts/cpu_9950x3d.jpg' },
      { id: 'cpu_9600x', name: 'Процессор AMD Ryzen 5 9600X OEM', price: 17799, stores: 'в 68 магазинах', socket: 'AM5', tdp: 65, boxCooler: false, igpu: true, tier: 3, specs: 'AM5, 6 ядер x 3.9 ГГц, L3 32 МБ, DDR5-5600, TDP 65 Вт', img: './home-assets/parts/cpu_9600x.jpg' }
    ],

    mb: [
      { id: 'mb_msi_b550_gp', name: 'Материнская плата MSI MPG B550 GAMING PLUS', price: 14999, stores: 'в 64 магазинах', socket: 'AM4', ramType: 'DDR4', form: 'Standard-ATX', hasM2Heatsink: true, m2Slots: 2, ramSlots: 4, specs: 'AM4, AMD B550, 4xDDR4-3200 МГц, 2xM.2 с радиатором, Standard-ATX', img: './home-assets/parts/mb_msi_b550_gp.jpg' },
      { id: 'mb_gb_b550m_aorus', name: 'Материнская плата GIGABYTE B550M AORUS ELITE', price: 10499, stores: 'в 98 магазинах', socket: 'AM4', ramType: 'DDR4', form: 'Micro-ATX', boardWidthMm: 244, boardHeightMm: 244, hasM2Heatsink: false, m2Slots: 2, ramSlots: 4, specs: 'AM4, AMD B550, 4xDDR4-3200 МГц, 2xM.2, Micro-ATX', img: './home-assets/parts/mb_gb_b550m_aorus.jpg' },
      { id: 'mb_gb_a520m_k', name: 'Материнская плата GIGABYTE A520M K V2', price: 5599, stores: 'в 185 магазинах', socket: 'AM4', ramType: 'DDR4', form: 'Micro-ATX', hasM2Heatsink: false, m2Slots: 1, ramSlots: 2, specs: 'AM4, AMD A520, 2xDDR4-3200 МГц, 1xM.2, Micro-ATX', img: './home-assets/parts/mb_gb_a520m_k.jpg' },
      { id: 'mb_msi_b850_gp', name: 'Материнская плата MSI B850 GAMING PLUS WIFI', price: 21499, stores: 'в 41 магазине', socket: 'AM5', ramType: 'DDR5', form: 'Standard-ATX', hasM2Heatsink: true, m2Slots: 3, ramSlots: 4, specs: 'AM5, AMD B850, 4xDDR5-5600 МГц, 3xM.2 с радиаторами, Standard-ATX', img: './home-assets/parts/mb_msi_b850_gp.jpg' },
      { id: 'mb_gb_b550m_ds3h', name: 'Материнская плата GIGABYTE B550M DS3H R2', price: 8599, stores: 'в 112 магазинах', socket: 'AM4', ramType: 'DDR4', form: 'Micro-ATX', hasM2Heatsink: false, m2Slots: 2, ramSlots: 4, specs: 'AM4, AMD B550, 4xDDR4-3200 МГц, 2xM.2, Micro-ATX', img: './home-assets/parts/mb_gb_b550m_ds3h.jpg' },
      { id: 'mb_gb_b760_d4', name: 'Материнская плата Gigabyte B760 GAMING X D4 GEN5', price: 13999, stores: 'в 57 магазинах', socket: 'LGA 1700', ramType: 'DDR4', form: 'Standard-ATX', hasM2Heatsink: true, m2Slots: 3, ramSlots: 4, specs: 'LGA 1700, Intel B760, 4xDDR4-3200 МГц, 3xM.2 с радиатором, Standard-ATX', img: './home-assets/parts/mb_gb_b760_d4.jpg' },
      { id: 'mb_gb_b550_aorus', name: 'Материнская плата GIGABYTE B550 AORUS ELITE V2', price: 14499, stores: 'в 73 магазинах', socket: 'AM4', ramType: 'DDR4', form: 'Standard-ATX', hasM2Heatsink: true, m2Slots: 2, ramSlots: 4, specs: 'AM4, AMD B550, 4xDDR4-3200 МГц, 2xM.2 с радиатором, Standard-ATX', img: './home-assets/parts/mb_gb_b550_aorus.jpg' },
      { id: 'mb_msi_b760_ddr5', name: 'Материнская плата MSI B760 GAMING PLUS WIFI', price: 9999, stores: 'в 84 магазинах', socket: 'LGA 1700', ramType: 'DDR5', form: 'Standard-ATX', hasM2Heatsink: true, m2Slots: 2, ramSlots: 4, specs: 'LGA 1700, Intel B760, 4xDDR5-5600 МГц, 2xM.2 с радиаторами, Standard-ATX', img: './home-assets/parts/mb_msi_b760_ddr5.jpg' },
      { id: 'mb_gb_b550_gx', name: 'Материнская плата GIGABYTE B550 GAMING X V2', price: 11999, stores: 'в 91 магазине', socket: 'AM4', ramType: 'DDR4', form: 'Standard-ATX', hasM2Heatsink: false, m2Slots: 2, ramSlots: 4, specs: 'AM4, AMD B550, 4xDDR4-3200 МГц, 2xM.2, Standard-ATX', img: './home-assets/parts/mb_gb_b550_gx.jpg' },
      { id: 'mb_msi_h610me', name: 'Материнская плата MSI PRO H610M-E DDR4', price: 6299, stores: 'в 166 магазинах', socket: 'LGA 1700', ramType: 'DDR4', form: 'Micro-ATX', hasM2Heatsink: false, m2Slots: 1, ramSlots: 2, specs: 'LGA 1700, Intel H610, 2xDDR4-3200 МГц, 1xM.2, Micro-ATX', img: './home-assets/parts/mb_msi_h610me.jpg' },
      { id: 'mb_gb_b550m_k', name: 'Материнская плата GIGABYTE B550M K', price: 7799, stores: 'в 139 магазинах', socket: 'AM4', ramType: 'DDR4', form: 'Micro-ATX', hasM2Heatsink: false, m2Slots: 2, ramSlots: 4, specs: 'AM4, AMD B550, 4xDDR4-3200 МГц, 2xM.2, Micro-ATX', img: './home-assets/parts/mb_gb_b550m_k.jpg' },
      { id: 'mb_msi_a520m_pro', name: 'Материнская плата MSI A520M-A PRO', price: 5799, stores: 'в 174 магазинах', socket: 'AM4', ramType: 'DDR4', form: 'Micro-ATX', hasM2Heatsink: false, m2Slots: 1, ramSlots: 2, specs: 'AM4, AMD A520, 2xDDR4-3200 МГц, 1xM.2, Micro-ATX', img: './home-assets/parts/mb_msi_a520m_pro.jpg' },
      { id: 'mb_msi_b760_d4', name: 'Материнская плата MSI B760 GAMING PLUS WIFI DDR4', price: 15599, stores: 'в 51 магазине', socket: 'LGA 1700', ramType: 'DDR4', form: 'Standard-ATX', hasM2Heatsink: true, m2Slots: 2, ramSlots: 4, specs: 'LGA 1700, Intel B760, 4xDDR4-3200 МГц, 2xM.2 с радиатором, Standard-ATX', img: './home-assets/parts/mb_msi_b760_d4.jpg' },
      { id: 'mb_asrock_b650_sl', name: 'Материнская плата ASRock B650 Steel Legend WiFi', price: 22499, stores: 'в 35 магазинах', socket: 'AM5', ramType: 'DDR5', form: 'Standard-ATX', hasM2Heatsink: true, m2Slots: 3, ramSlots: 4, specs: 'AM5, AMD B650, 4xDDR5-5200 МГц, 3xM.2 с радиаторами, Standard-ATX', img: './home-assets/parts/mb_asrock_b650_sl.jpg' },
      { id: 'mb_msi_b550_apro', name: 'Материнская плата MSI B550-A PRO', price: 10999, stores: 'в 102 магазинах', socket: 'AM4', ramType: 'DDR4', form: 'Standard-ATX', hasM2Heatsink: true, m2Slots: 2, ramSlots: 4, specs: 'AM4, AMD B550, 4xDDR4-3200 МГц, 2xM.2 с радиатором, Standard-ATX', img: './home-assets/parts/mb_msi_b550_apro.jpg' },
      { id: 'mb_msi_b550m_vdh', name: 'Материнская плата MSI B550M PRO-VDH WIFI', price: 12999, stores: 'в 79 магазинах', socket: 'AM4', ramType: 'DDR4', form: 'Micro-ATX', hasM2Heatsink: true, m2Slots: 2, ramSlots: 4, specs: 'AM4, AMD B550, 4xDDR4-3200 МГц, 2xM.2 с радиатором, Micro-ATX', img: './home-assets/parts/mb_msi_b550m_vdh.jpg' },
      { id: 'mb_msi_b850_tom', name: 'Материнская плата MSI MAG B850 TOMAHAWK MAX WIFI', price: 28999, stores: 'в 26 магазинах', socket: 'AM5', ramType: 'DDR5', form: 'Standard-ATX', hasM2Heatsink: true, m2Slots: 4, ramSlots: 4, specs: 'AM5, AMD B850, 4xDDR5-5600 МГц, 4xM.2 с радиаторами, Standard-ATX', img: './home-assets/parts/mb_msi_b850_tom.jpg' },
      { id: 'mb_asrock_b760m_d4', name: 'Материнская плата ASRock B760M PG Lightning/D4', price: 10999, stores: 'в 68 магазинах', socket: 'LGA 1700', ramType: 'DDR4', form: 'Micro-ATX', hasM2Heatsink: false, m2Slots: 2, ramSlots: 4, specs: 'LGA 1700, Intel B760, 4xDDR4-3200 МГц, 2xM.2, Micro-ATX', img: './home-assets/parts/mb_asrock_b760m_d4.jpg' }
    ],

    gpu: [
      { id: 'gpu_5060_zotac_solo', name: 'Видеокарта ZOTAC GAMING GeForce RTX 5060 SOLO 8 ГБ', price: 36429, stores: 'Ориентир для прототипа', lenMm: 164.5, heightMm: 111.2, thicknessMm: 36.4, fans: 1, tdp: 145, vramGb: 8, fps1080: 112, fps2k: 76, fps4k: 41, blender: 2350, renderSec: 33, d3Tier: 2, blenderPct: 'выше 68% видеокарт', specs: 'PCIe 5.0, 8 ГБ GDDR7, 164,5 × 111,2 × 36,4 мм, 1 вентилятор' },
      { id: 'gpu_5060_palit', name: 'Видеокарта Palit GeForce RTX 5060 Dual [NE75060019P1-GB2063D]', price: 68999, stores: 'в 87 магазинах', lenMm: 250, fans: 2, tdp: 145, vramGb: 8, fps1080: 112, fps2k: 76, fps4k: 41, blender: 2350, renderSec: 33, d3Tier: 2, blenderPct: 'выше 68% видеокарт', specs: 'PCIe 5.0, 8 ГБ GDDR7, 128 бит, длина 250 мм, 2 вентилятора', img: './home-assets/parts/gpu_5060_palit.jpg' },
      { id: 'gpu_3060_msi', name: 'Видеокарта MSI GeForce RTX 3060 VENTUS 2X OC (LHR) 12 ГБ', price: 54999, stores: 'в 118 магазинах', lenMm: 235, fans: 2, tdp: 170, vramGb: 12, fps1080: 76, fps2k: 49, fps4k: 26, blender: 1540, renderSec: 52, d3Tier: 2, blenderPct: 'выше 45% видеокарт', specs: 'PCIe 4.0, 12 ГБ GDDR6, 192 бит, длина 235 мм, 2 вентилятора', img: './home-assets/parts/gpu_3060_msi.jpg' },
      { id: 'gpu_5060_msi', name: 'Видеокарта MSI GeForce RTX 5060 VENTUS 2X OC 8 ГБ', price: 68999, stores: 'в 74 магазинах', lenMm: 199, fans: 2, tdp: 145, vramGb: 8, fps1080: 112, fps2k: 76, fps4k: 41, blender: 2350, renderSec: 33, d3Tier: 2, blenderPct: 'выше 68% видеокарт', specs: 'PCIe 5.0, 8 ГБ GDDR7, длина 199 мм (компактная), 2 вентилятора', img: './home-assets/parts/gpu_5060_msi.jpg' },
      { id: 'gpu_5060_gb', name: 'Видеокарта GIGABYTE GeForce RTX 5060 WINDFORCE MAX OC 8 ГБ', price: 69999, stores: 'в 62 магазинах', lenMm: 282, fans: 2, tdp: 145, vramGb: 8, fps1080: 114, fps2k: 77, fps4k: 42, blender: 2380, renderSec: 32, d3Tier: 2, blenderPct: 'выше 69% видеокарт', specs: 'PCIe 5.0, 8 ГБ GDDR7, 128 бит, длина 282 мм', img: './home-assets/parts/gpu_5060_gb.jpg' },
      { id: 'gpu_5070_gb', name: 'Видеокарта GIGABYTE GeForce RTX 5070 WINDFORCE OC SFF 12 ГБ', price: 149999, stores: 'в 39 магазинах', lenMm: 282, fans: 3, tdp: 250, vramGb: 12, fps1080: 158, fps2k: 112, fps4k: 68, blender: 3580, renderSec: 19, d3Tier: 4, blenderPct: 'выше 90% видеокарт', specs: 'PCIe 5.0, 12 ГБ GDDR7, SFF 282 мм, 3 вентилятора', img: 'home-assets/parts/gpu_5080_gb.webp' },
      { id: 'gpu_5060ti_palit8', name: 'Видеокарта Palit GeForce RTX 5060 Ti Dual 8 ГБ', price: 75999, stores: 'в 58 магазинах', lenMm: 250, fans: 2, tdp: 180, vramGb: 8, fps1080: 128, fps2k: 88, fps4k: 49, blender: 2680, renderSec: 27, d3Tier: 3, blenderPct: 'выше 75% видеокарт', specs: 'PCIe 5.0, 8 ГБ GDDR7, длина 250 мм, 2 вентилятора', img: './home-assets/parts/gpu_5060ti_palit8.jpg' },
      { id: 'gpu_5070_msi', name: 'Видеокарта MSI GeForce RTX 5070 VENTUS 3X OC 12 ГБ', price: 149999, stores: 'в 31 магазине', lenMm: 302, fans: 3, tdp: 250, vramGb: 12, fps1080: 158, fps2k: 112, fps4k: 68, blender: 3580, renderSec: 19, d3Tier: 4, blenderPct: 'выше 90% видеокарт', specs: 'PCIe 5.0, 12 ГБ GDDR7, длина 302 мм, 3 вентилятора', img: './home-assets/parts/gpu_5070_msi.jpg' },
      { id: 'gpu_3050_msi', name: 'Видеокарта MSI GeForce RTX 3050 VENTUS 2X XS OC 8 ГБ', price: 37999, stores: 'в 142 магазинах', lenMm: 205, fans: 2, tdp: 115, vramGb: 8, fps1080: 66, fps2k: 38, fps4k: 21, blender: 1150, renderSec: 65, d3Tier: 1, blenderPct: 'выше 32% видеокарт', specs: 'PCIe 4.0, 8 ГБ GDDR6, длина 205 мм, 2 вентилятора', img: './home-assets/parts/gpu_3050_msi.jpg' },
      { id: 'gpu_5070_palit', name: 'Видеокарта Palit GeForce RTX 5070 Infinity 3 12 ГБ', price: 144999, stores: 'в 44 магазинах', lenMm: 315, fans: 3, tdp: 250, vramGb: 12, fps1080: 158, fps2k: 112, fps4k: 68, blender: 3580, renderSec: 19, d3Tier: 4, blenderPct: 'выше 90% видеокарт', specs: 'PCIe 5.0, 12 ГБ GDDR7, длина 315 мм, 3 вентилятора', img: './home-assets/parts/gpu_5070_palit.jpg' },
      { id: 'gpu_5060ti_msi16', name: 'Видеокарта MSI GeForce RTX 5060 Ti VENTUS 2X OC PLUS 16 ГБ', price: 119999, stores: 'в 47 магазинах', lenMm: 227, heightMm: 126, thicknessMm: 41, fans: 2, tdp: 180, vramGb: 16, fps1080: 132, fps2k: 94, fps4k: 56, blender: 2940, renderSec: 24, d3Tier: 3, blenderPct: 'выше 84% видеокарт', specs: 'PCIe 5.0, 16 ГБ GDDR7, длина 227 мм, 2 вентилятора', img: './home-assets/parts/gpu_5060ti_msi16.jpg' },
      { id: 'gpu_5070ti_palit', name: 'Видеокарта Palit GeForce RTX 5070 Ti GamingPro-S 16 ГБ', price: 199999, stores: 'в 24 магазинах', lenMm: 332, fans: 3, tdp: 300, vramGb: 16, fps1080: 182, fps2k: 132, fps4k: 82, blender: 4320, renderSec: 14, d3Tier: 4, blenderPct: 'выше 95% видеокарт', specs: 'PCIe 5.0, 16 ГБ GDDR7, длина 332 мм, 3 вентилятора', img: './home-assets/parts/gpu_5070ti_palit.jpg' },
      { id: 'gpu_5060ti_palit16', name: 'Видеокарта Palit GeForce RTX 5060 Ti Infinity 3 V1 16 ГБ', price: 121999, stores: 'в 36 магазинах', lenMm: 292, fans: 3, tdp: 180, vramGb: 16, fps1080: 132, fps2k: 94, fps4k: 56, blender: 2940, renderSec: 24, d3Tier: 3, blenderPct: 'выше 84% видеокарт', specs: 'PCIe 5.0, 16 ГБ GDDR7, длина 292 мм, 3 вентилятора', img: './home-assets/parts/gpu_5060ti_palit16.jpg' },
      { id: 'gpu_5060ti_msi8', name: 'Видеокарта MSI GeForce RTX 5060 Ti VENTUS 2X PLUS OC 8 ГБ', price: 74999, stores: 'в 69 магазинах', lenMm: 227, fans: 2, tdp: 180, vramGb: 8, fps1080: 128, fps2k: 88, fps4k: 49, blender: 2680, renderSec: 27, d3Tier: 3, blenderPct: 'выше 75% видеокарт', specs: 'PCIe 5.0, 8 ГБ GDDR7, длина 227 мм, 2 вентилятора', img: './home-assets/parts/gpu_5060ti_msi8.jpg' },
      { id: 'gpu_5060_asus', name: 'Видеокарта ASUS GeForce RTX 5060 Dual OC Edition 8 ГБ', price: 70999, stores: 'в 55 магазинах', lenMm: 228, fans: 2, tdp: 145, vramGb: 8, fps1080: 112, fps2k: 76, fps4k: 41, blender: 2350, renderSec: 33, d3Tier: 2, blenderPct: 'выше 68% видеокарт', specs: 'PCIe 5.0, 8 ГБ GDDR7, длина 228 мм, 2 вентилятора', img: './home-assets/parts/gpu_5060_asus.jpg' },
      { id: 'gpu_9060xt', name: 'Видеокарта PowerColor AMD Radeon RX 9060 XT Reaper 16 ГБ', price: 94999, stores: 'в 41 магазине', lenMm: 240, fans: 2, tdp: 170, vramGb: 16, fps1080: 125, fps2k: 89, fps4k: 52, blender: 1950, renderSec: 39, d3Tier: 3, blenderPct: 'выше 60% видеокарт', specs: 'PCIe 5.0, 16 ГБ GDDR6, длина 240 мм, 2 вентилятора', img: './home-assets/parts/gpu_9060xt.jpg' },
      { id: 'gpu_5060ti_asus16', name: 'Видеокарта ASUS GeForce RTX 5060 Ti DUAL OC 16 ГБ', price: 124999, stores: 'в 32 магазинах', lenMm: 229, fans: 2, tdp: 180, vramGb: 16, fps1080: 132, fps2k: 94, fps4k: 56, blender: 2940, renderSec: 24, d3Tier: 3, blenderPct: 'выше 84% видеокарт', specs: 'PCIe 5.0, 16 ГБ GDDR7, длина 229 мм, 2 вентилятора', img: './home-assets/parts/gpu_5060ti_asus16.jpg' },
      { id: 'gpu_5070ti_gb', name: 'Видеокарта GIGABYTE GeForce RTX 5070 Ti GAMING OC 16 ГБ', price: 214999, stores: 'в 18 магазинах', lenMm: 342, heightMm: 142, thicknessMm: 70, fans: 3, tdp: 300, vramGb: 16, fps1080: 185, fps2k: 135, fps4k: 84, blender: 4380, renderSec: 13, d3Tier: 4, blenderPct: 'выше 96% видеокарт', specs: 'PCIe 5.0, 16 ГБ GDDR7, длина 342 мм (длинная), 3 вентилятора', img: './home-assets/parts/gpu_5070ti_gb.jpg' },
      { id: 'gpu_5060_shadow', name: 'Видеокарта MSI GeForce RTX 5060 SHADOW 2X OC MAX 8 ГБ', price: 68999, stores: 'в 64 магазинах', lenMm: 226, fans: 2, tdp: 145, vramGb: 8, fps1080: 112, fps2k: 76, fps4k: 41, blender: 2350, renderSec: 33, d3Tier: 2, blenderPct: 'выше 68% видеокарт', specs: 'PCIe 5.0, 8 ГБ GDDR7, длина 226 мм, 2 вентилятора', img: './home-assets/parts/gpu_5060_shadow.jpg' },
      { id: 'gpu_5090_msi', name: 'Видеокарта MSI GeForce RTX 5090 GAMING TRIO OC 32 ГБ', price: 319999, stores: 'в 8 магазинах', lenMm: 359, fans: 3, tdp: 575, vramGb: 32, fps1080: 240, fps2k: 188, fps4k: 124, blender: 7800, renderSec: 7, d3Tier: 4, blenderPct: 'выше 99% видеокарт', specs: 'PCIe 5.0, 32 ГБ GDDR7, длина 359 мм, TDP 575 Вт (нужен БП от 850–1000 Вт)', img: 'home-assets/parts/gpu_5090_msi.webp' },
      { id: 'gpu_5090_aorus', name: 'Видеокарта GIGABYTE AORUS GeForce RTX 5090 MASTER 32 ГБ', price: 334999, stores: 'в 5 магазинах', lenMm: 360, fans: 3, tdp: 575, vramGb: 32, fps1080: 242, fps2k: 190, fps4k: 126, blender: 7900, renderSec: 7, d3Tier: 4, blenderPct: 'выше 99% видеокарт', specs: 'PCIe 5.0, 32 ГБ GDDR7, длина 360 мм, TDP 575 Вт (нужен БП от 850–1000 Вт)', img: 'home-assets/parts/gpu_5090_aorus.webp' },
      { id: 'gpu_5080_rog', name: 'Видеокарта ASUS ROG Astral GeForce RTX 5080 OC 16 ГБ', price: 189999, stores: 'в 12 магазинах', lenMm: 358, fans: 4, heightMm: 149.3, thicknessMm: 76, tdp: 460, vramGb: 16, fps1080: 205, fps2k: 152, fps4k: 98, blender: 5400, renderSec: 11, d3Tier: 4, blenderPct: 'выше 98% видеокарт', specs: 'PCIe 5.0, 16 ГБ GDDR7, длина 358 мм, TDP 460 Вт (требовательна к БП)', img: 'home-assets/parts/gpu_5090_asus.webp' }
    ],

    case: [
      { id: 'case_rare_m6', name: 'Корпус ARDOR GAMING Rare M6 черный', price: 4899, stores: 'в 249 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'black', glass: true, rgb: true, lenMm: 440, maxGpuMm: 360, maxCoolerMm: 165, fans: 4, specs: 'Mid-Tower, Standard-ATX/mATX, GPU до 360 мм, кулер до 165 мм, 4x ARGB вентилятора', img: './home-assets/parts/case_rare_m6.jpg' },
      { id: 'case_fv150_blk', name: 'Корпус Cougar FV150 RGB черный', price: 6899, stores: 'в 94 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'black', glass: true, rgb: true, lenMm: 460, maxGpuMm: 400, maxCoolerMm: 180, radiatorTop: [240, 280, 360], fans: 4, specs: 'Mid-Tower (аквариум), Standard-ATX/mATX, GPU до 400 мм, 4x 120 мм ARGB', img: './home-assets/parts/case_fv150_blk.jpg' },
      { id: 'case_dexp_200b', name: 'Корпус DEXP DCV-200B черный', price: 1199, stores: 'в 280 магазинах', formFactor: 'Mini-Tower', supportsAtx: false, color: 'black', glass: false, rgb: false, lenMm: 340, maxGpuMm: 280, maxCoolerMm: 150, fans: 0, specs: 'Mini-Tower (без ATX!), GPU до 280 мм, кулер до 150 мм, без вентиляторов', img: './home-assets/parts/case_dexp_200b.jpg' },
      { id: 'case_mystic_cm1_b', name: 'Корпус ARDOR GAMING Mystic CM1 черный', price: 2499, stores: 'в 164 магазинах', formFactor: 'Mini-Tower', supportsAtx: false, color: 'black', glass: true, rgb: false, lenMm: 365, maxGpuMm: 305, maxCoolerMm: 158, fans: 1, specs: 'Mini-Tower (Micro-ATX), GPU до 305 мм, кулер до 158 мм, 1 вентилятор', img: './home-assets/parts/case_mystic_cm1_b.jpg' },
      { id: 'case_crystal_cc1_b', name: 'Корпус ARDOR GAMING Crystal CC1 черный', price: 5399, stores: 'в 110 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'black', glass: true, rgb: true, lenMm: 435, maxGpuMm: 350, maxCoolerMm: 165, fans: 3, specs: 'Mid-Tower, Standard-ATX/mATX, GPU до 350 мм, 3x 120 мм ARGB', img: './home-assets/parts/case_crystal_cc1_b.jpg' },
      { id: 'case_mystic_cm1_w', name: 'Корпус ARDOR GAMING Mystic CM1 белый', price: 2399, stores: 'в 135 магазинах', formFactor: 'Mini-Tower', supportsAtx: false, color: 'white', glass: true, rgb: false, lenMm: 365, maxGpuMm: 305, maxCoolerMm: 158, fans: 1, specs: 'Mini-Tower (Micro-ATX), белый, GPU до 305 мм, 1 вентилятор', img: './home-assets/parts/case_mystic_cm1_w.jpg' },
      { id: 'case_rare_m2', name: 'Корпус ARDOR GAMING Rare M2 ARGB черный', price: 5699, stores: 'в 144 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'black', glass: true, rgb: true, lenMm: 445, maxGpuMm: 370, maxCoolerMm: 166, fans: 4, specs: 'Mid-Tower, E-ATX/Standard-ATX/mATX, GPU до 370 мм, 4x ARGB вентилятора', img: './home-assets/parts/case_rare_m2.jpg' },
      { id: 'case_dom_x3_mini', name: 'Корпус ARDOR GAMING DOMINION X3-Mini FRGB черный', price: 2950, stores: 'в 118 магазинах', formFactor: 'Mini-Tower', supportsAtx: false, color: 'black', glass: true, rgb: true, lenMm: 385, widthMm: 198, heightMm: 410, maxGpuMm: 330, caseLayout: 'mini-tower', archetypeName: 'Mini-Tower', maxCoolerMm: 160, fans: 4, specs: 'Mini-Tower (Micro-ATX), GPU до 330 мм, 4x FRGB вентилятора', img: './home-assets/parts/case_dom_x3_mini.jpg' },
      { id: 'case_crystal_cm2_b', name: 'Корпус ARDOR GAMING Crystal CM2 черный', price: 4499, stores: 'в 102 магазинах', formFactor: 'Mini-Tower', supportsAtx: false, color: 'black', glass: true, rgb: true, lenMm: 375, maxGpuMm: 320, maxCoolerMm: 160, fans: 3, specs: 'Mini-Tower (Micro-ATX), GPU до 320 мм, 3x ARGB вентилятора', img: './home-assets/parts/case_crystal_cm2_b.jpg' },
      { id: 'case_fv150_wht', name: 'Корпус Cougar FV150 RGB белый', price: 7199, stores: 'в 74 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'white', glass: true, rgb: true, lenMm: 460, maxGpuMm: 400, maxCoolerMm: 180, radiatorTop: [240, 280, 360], fans: 4, specs: 'Mid-Tower (белый аквариум), Standard-ATX/mATX, GPU до 400 мм, 4x ARGB', img: './home-assets/parts/case_fv150_wht.jpg' },
      { id: 'case_crystal_cm2_w', name: 'Корпус ARDOR GAMING Crystal CM2 белый', price: 4599, stores: 'в 82 магазинах', formFactor: 'Mini-Tower', supportsAtx: false, color: 'white', glass: true, rgb: true, lenMm: 375, maxGpuMm: 320, maxCoolerMm: 160, fans: 3, specs: 'Mini-Tower (Micro-ATX), белый, GPU до 320 мм, 3x ARGB вентилятора', img: './home-assets/parts/case_crystal_cm2_w.jpg' },
      { id: 'case_crystal_cc1_w', name: 'Корпус ARDOR GAMING Crystal CC1 белый', price: 5099, stores: 'в 89 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'white', glass: true, rgb: true, lenMm: 435, maxGpuMm: 350, maxCoolerMm: 165, fans: 3, specs: 'Mid-Tower, белый, Standard-ATX/mATX, GPU до 350 мм, 3x ARGB', img: './home-assets/parts/case_crystal_cc1_w.jpg' },
      { id: 'case_dc_cg530', name: 'Корпус DEEPCOOL CG530 4F черный', price: 6899, stores: 'в 81 магазине', formFactor: 'Mid-Tower', supportsAtx: true, color: 'black', glass: true, rgb: true, lenMm: 440, widthMm: 285, heightMm: 399, maxGpuMm: 410, caseLayout: 'dual-chamber', archetypeName: 'Аквариум', maxCoolerMm: 160, radiatorTop: [120, 140, 240, 280, 360], fans: 4, specs: 'Mid-Tower, Standard-ATX/mATX, GPU до 410 мм, кулер до 160 мм, 4x ARGB', img: './home-assets/parts/case_dc_cg530.jpg' },
      { id: 'case_dom_x3', name: 'Корпус ARDOR GAMING DOMINION X3 FRGB черный', price: 3599, stores: 'в 156 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'black', glass: true, rgb: true, lenMm: 420, maxGpuMm: 330, maxCoolerMm: 160, fans: 4, specs: 'Mid-Tower, Standard-ATX/mATX, GPU до 330 мм, 4x FRGB вентилятора', img: './home-assets/parts/case_dom_x3.jpg' },
      { id: 'case_zalman_n4', name: 'Корпус ZALMAN N4 Rev.1 черный', price: 4299, stores: 'в 129 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'black', glass: true, rgb: true, lenMm: 410, maxGpuMm: 315, maxCoolerMm: 163, fans: 6, specs: 'Mid-Tower, Standard-ATX/mATX, GPU до 315 мм, 6x вентиляторов', img: './home-assets/parts/case_zalman_n4.jpg' },
      { id: 'case_cougar_mx110', name: 'Корпус Cougar MX110 RGB черный', price: 3299, stores: 'в 167 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'black', glass: true, rgb: true, lenMm: 405, maxGpuMm: 305, maxCoolerMm: 158, radiatorTop: [], radiatorFront: [120, 240], fans: 4, specs: 'Mid-Tower, Standard-ATX/mATX, GPU до 305 мм, 4x FRGB', img: './home-assets/parts/case_cougar_mx110.jpg' },
      { id: 'case_nx30_lite', name: 'Корпус ARDOR GAMING Rare NX30 Lite черный', price: 2299, stores: 'в 172 магазинах', formFactor: 'Mini-Tower', supportsAtx: false, color: 'black', glass: true, rgb: false, lenMm: 355, maxGpuMm: 295, maxCoolerMm: 155, fans: 1, specs: 'Mini-Tower (Micro-ATX), GPU до 295 мм, кулер до 155 мм, 1 вентилятор', img: './home-assets/parts/case_nx30_lite.jpg' },
      { id: 'case_king_95', name: 'Корпус MONTECH KING 95 PRO черный', price: 14799, stores: 'в 37 магазинах', formFactor: 'Mid-Tower', supportsAtx: true, color: 'black', glass: true, rgb: true, lenMm: 475, maxGpuMm: 420, maxCoolerMm: 175, fans: 6, specs: 'Mid-Tower (изогнутое стекло), Standard-ATX, GPU до 420 мм, 6x ARGB', img: './home-assets/parts/case_king_95.jpg' }
    ],

    ram: [
      { id: 'ram_d35_16_d4', name: 'Оперативная память DDR4 ADATA XPG GAMMIX D35 16 ГБ', price: 15199, stores: 'в 148 магазинах', ramType: 'DDR4', gb: 16, sticks: 2, heightMm: 34, specs: 'DDR4, 8 ГБ x 2 шт, 3200 МГц, CL16, низкая 34 мм', img: './home-assets/parts/ram_d35_16_d4.jpg' },
      { id: 'ram_aegis_16_d4', name: 'Оперативная память DDR4 G.Skill Aegis 16 ГБ', price: 14499, stores: 'в 172 магазинах', ramType: 'DDR4', gb: 16, sticks: 2, heightMm: 32, specs: 'DDR4, 8 ГБ x 2 шт, 3200 МГц, CL16, низкая 32 мм', img: './home-assets/parts/ram_aegis_16_d4.jpg' },
      { id: 'ram_lancer_b_5600_d5', name: 'Оперативная память DDR5 ADATA XPG Lancer Blade 32 ГБ (5600 МГц)', price: 48999, stores: 'в 84 магазинах', ramType: 'DDR5', gb: 32, sticks: 2, heightMm: 34, specs: 'DDR5, 16 ГБ x 2 шт, 5600 МГц, CL46, низкий профиль 34 мм', img: './home-assets/parts/ram_lancer_b_5600_d5.jpg' },
      { id: 'ram_d35_32_d4', name: 'Оперативная память DDR4 ADATA XPG GAMMIX D35 32 ГБ', price: 30799, stores: 'в 96 магазинах', ramType: 'DDR4', gb: 32, sticks: 2, heightMm: 34, specs: 'DDR4, 16 ГБ x 2 шт, 3200 МГц, CL16, низкая 34 мм', img: './home-assets/parts/ram_d35_32_d4.jpg' },
      { id: 'ram_lancer_b_6000_c30', name: 'Оперативная память DDR5 ADATA XPG Lancer Blade 32 ГБ (6000 МГц, CL30)', price: 61999, stores: 'в 62 магазинах', ramType: 'DDR5', gb: 32, sticks: 2, heightMm: 34, specs: 'DDR5, 16 ГБ x 2 шт, 6000 МГц, CL30, низкий профиль 34 мм', img: './home-assets/parts/ram_lancer_b_6000_c30.jpg' },
      { id: 'ram_aegis_32_d4', name: 'Оперативная память DDR4 G.Skill Aegis 32 ГБ', price: 26999, stores: 'в 110 магазинах', ramType: 'DDR4', gb: 32, sticks: 2, heightMm: 32, specs: 'DDR4, 16 ГБ x 2 шт, 3200 МГц, CL16, низкая 32 мм', img: './home-assets/parts/ram_aegis_32_d4.jpg' },
      { id: 'ram_lancer_16_null', name: 'Оперативная память DDR5 ADATA XPG Lancer 16 ГБ', price: 32299, stores: 'в 77 магазинах', ramType: 'DDR5', gb: 16, sticks: 2, heightMm: null, specs: 'DDR5, 8 ГБ x 2 шт, 5600 МГц (высота радиатора в базе не указана)', img: './home-assets/parts/ram_lancer_16_null.jpg' },
      { id: 'ram_fury_32_d4', name: 'Оперативная память DDR4 Kingston FURY Beast Black 32 ГБ', price: 38799, stores: 'в 64 магазинах', ramType: 'DDR4', gb: 32, sticks: 2, heightMm: 35, specs: 'DDR4, 16 ГБ x 2 шт, 3200 МГц, CL16, высота 35 мм', img: './home-assets/parts/ram_fury_32_d4.jpg' },
      { id: 'ram_fury_32_5600_d5', name: 'Оперативная память DDR5 Kingston FURY Beast Black 32 ГБ (5600 МГц)', price: 53299, stores: 'в 71 магазине', ramType: 'DDR5', gb: 32, sticks: 2, heightMm: 35, specs: 'DDR5, 16 ГБ x 2 шт, 5600 МГц, CL36, высота 35 мм', img: './home-assets/parts/ram_fury_32_5600_d5.jpg' },
      { id: 'ram_lancer_b_6000_c36', name: 'Оперативная память DDR5 ADATA XPG Lancer Blade 32 ГБ (6000 МГц, CL36)', price: 59499, stores: 'в 54 магазинах', ramType: 'DDR5', gb: 32, sticks: 2, heightMm: 34, specs: 'DDR5, 16 ГБ x 2 шт, 6000 МГц, CL36, высота 34 мм', img: './home-assets/parts/ram_lancer_b_6000_c36.jpg' },
      { id: 'ram_fury_32_6000_d5', name: 'Оперативная память DDR5 Kingston FURY Beast Black 32 ГБ (6000 МГц)', price: 64999, stores: 'в 49 магазинах', ramType: 'DDR5', gb: 32, sticks: 2, heightMm: 35, specs: 'DDR5, 16 ГБ x 2 шт, 6000 МГц, CL36, высота 35 мм', img: './home-assets/parts/ram_fury_32_6000_d5.jpg' },
      { id: 'ram_dexp_8_d3', name: 'Оперативная память DDR3 DEXP 8 ГБ', price: 2799, stores: 'в 95 магазинах', ramType: 'DDR3', gb: 8, sticks: 1, heightMm: 30, specs: 'DDR3, 8 ГБ x 1 шт, 1600 МГц (устаревший стандарт DDR3)', img: './home-assets/parts/ram_dexp_8_d3.jpg' },
      { id: 'ram_fury_16_d4', name: 'Оперативная память DDR4 Kingston FURY Beast Black 16 ГБ', price: 18999, stores: 'в 88 магазинах', ramType: 'DDR4', gb: 16, sticks: 2, heightMm: 34, specs: 'DDR4, 8 ГБ x 2 шт, 3200 МГц, CL16, высота 34 мм', img: './home-assets/parts/ram_fury_16_d4.jpg' },
      { id: 'ram_d35g_rgb_null', rgb: true, name: 'Оперативная память DDR4 ADATA XPG SPECTRIX D35G RGB 16 ГБ', price: 15599, stores: 'в 92 магазинах', ramType: 'DDR4', gb: 16, sticks: 2, heightMm: null, specs: 'DDR4, 8 ГБ x 2 шт, 3200 МГц RGB (высота в базе не указана)', img: './home-assets/parts/ram_d35g_rgb_null.jpg' },
      { id: 'ram_fury_16wp_d4', name: 'Оперативная память DDR4 Kingston FURY Beast Black WP 16 ГБ', price: 18999, stores: 'в 66 магазинах', ramType: 'DDR4', gb: 16, sticks: 2, heightMm: 34, specs: 'DDR4, 8 ГБ x 2 шт, 3200 МГц, высота 34 мм', img: './home-assets/parts/ram_fury_16wp_d4.jpg' },
      { id: 'ram_d35_wht_16_d4', name: 'Оперативная память DDR4 ADATA XPG GAMMIX D35 белая 16 ГБ', price: 14799, stores: 'в 78 магазинах', ramType: 'DDR4', gb: 16, sticks: 2, heightMm: 34, specs: 'DDR4, 8 ГБ x 2 шт, 3200 МГц, белая, высота 34 мм', img: './home-assets/parts/ram_d35_wht_16_d4.jpg' },
      { id: 'ram_dexp_8_d4', name: 'Оперативная память DDR4 DEXP 8 ГБ', price: 5999, stores: 'в 190 магазинах', ramType: 'DDR4', gb: 8, sticks: 1, heightMm: 31, specs: 'DDR4, 8 ГБ x 1 шт, 3200 МГц, высота 31 мм', img: './home-assets/parts/ram_dexp_8_d4.jpg' },
      { id: 'ram_apacer_8_d4', name: 'Оперативная память DDR4 Apacer 8 ГБ', price: 6699, stores: 'в 150 магазинах', ramType: 'DDR4', gb: 8, sticks: 1, heightMm: 31, specs: 'DDR4, 8 ГБ x 1 шт, 3200 МГц, высота 31 мм', img: './home-assets/parts/ram_apacer_8_d4.jpg' }
    ],

    cooler: [
      { id: 'cl_nh_l9a', name: 'Кулер Noctua NH-L9a-AM5 chromax.black', archetypeName: 'Низкопрофильный кулер', price: 5939, stores: 'Ориентир для прототипа', sockets: ['AM5'], heightMm: 37, widthMm: 114, depthMm: 92, tdpMax: 61, rgb: false, specs: 'AM5, вентилятор 92 × 14 мм, высота 37 мм' },
      { id: 'cl_ls520', name: 'Система жидкостного охлаждения DEEPCOOL LS520', archetypeName: 'СЖО с радиатором 240 мм', price: 5199, stores: 'Цена из снимка каталога', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 57, widthMm: 74, depthMm: 86, tdpMax: 280, rgb: true, radiator: { formatMm: 240, lengthMm: 282, widthMm: 120, thicknessMm: 27, fanThicknessMm: 25 }, specs: 'AM4/AM5/LGA1700, ARGB, радиатор 282 × 120 × 27 мм, 2 × 120 мм', img: './home-assets/parts/cl_ls520.jpg' },
      { id: 'cl_se224_argb', name: 'Кулер для процессора ID-COOLING SE-224-XTS ARGB черный', price: 1899, stores: 'в 195 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 151, tdpMax: 220, rgb: true, dualTower: false, specs: 'AM4/AM5/LGA1700, 120 мм ARGB, 4 трубки, высота 151 мм', img: './home-assets/parts/cl_se224_argb.jpg' },
      { id: 'cl_se224', name: 'Кулер для процессора ID-COOLING SE-224-XTS черный', price: 1799, stores: 'в 210 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 151, tdpMax: 220, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 120 мм, 4 трубки, высота 151 мм', img: './home-assets/parts/cl_se224.jpg' },
      { id: 'cl_se903', name: 'Кулер для процессора ID-COOLING SE-903-XT черный', price: 999, stores: 'в 240 магазинах', sockets: ['AM4', 'LGA 1700'], heightMm: 123, tdpMax: 130, rgb: false, dualTower: false, specs: 'AM4/LGA1700 (без AM5!), 92 мм, 3 трубки, высота 123 мм', img: './home-assets/parts/cl_se903.jpg' },
      { id: 'cl_ak620', name: 'Кулер для процессора DEEPCOOL AK620 черный', price: 4899, stores: 'в 82 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 160, widthMm: 138, depthMm: 129, archetypeName: 'Двухбашенный кулер', tdpMax: 260, rgb: false, dualTower: true, specs: 'AM4/AM5/LGA1700, 2x120 мм, 6 трубок, высота 160 мм', img: './home-assets/parts/cl_ak620.jpg' },
      { id: 'cl_ag400', name: 'Кулер для процессора DEEPCOOL AG400 черный', price: 1699, stores: 'в 225 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 150, tdpMax: 220, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 120 мм, 4 трубки, высота 150 мм', img: './home-assets/parts/cl_ag400.jpg' },
      { id: 'cl_se224_blk', name: 'Кулер для процессора ID-COOLING SE-224-XTS BLACK', price: 1950, stores: 'в 156 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 151, tdpMax: 220, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 120 мм, полностью чёрный, 151 мм', img: './home-assets/parts/cl_se224_blk.jpg' },
      { id: 'cl_ak400', name: 'Кулер для процессора DEEPCOOL AK400 черный', price: 2050, stores: 'в 188 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 155, widthMm: 127, depthMm: 97, archetypeName: 'Однобашенный кулер', tdpMax: 220, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 120 мм, тихий, высота 155 мм', img: './home-assets/parts/cl_ak400.jpg' },
      { id: 'cl_ag400_g2', name: 'Кулер для процессора DEEPCOOL AG400 G2 черный', price: 1550, stores: 'в 142 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 150, tdpMax: 220, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 120 мм, 4 трубки, высота 150 мм', img: './home-assets/parts/cl_ag400_g2.jpg' },
      { id: 'cl_ag620_argb', name: 'Кулер для процессора DEEPCOOL AG620 BK ARGB V2', price: 3699, stores: 'в 91 магазине', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 157, tdpMax: 260, rgb: true, dualTower: true, specs: 'AM4/AM5/LGA1700, 2x120 мм ARGB, 6 трубок, высота 157 мм', img: './home-assets/parts/cl_ag620_argb.jpg' },
      { id: 'cl_se226', name: 'Кулер для процессора ID-COOLING SE-226-XT Black', price: 3399, stores: 'в 74 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 154, tdpMax: 250, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 120 мм, 6 трубок, высота 154 мм', img: './home-assets/parts/cl_se226.jpg' },
      { id: 'cl_ag620_g2', name: 'Кулер для процессора DEEPCOOL AG620 G2 черный', price: 3499, stores: 'в 85 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 157, tdpMax: 260, rgb: false, dualTower: true, specs: 'AM4/AM5/LGA1700, 2x120 мм, 6 трубок, высота 157 мм', img: './home-assets/parts/cl_ag620_g2.jpg' },
      { id: 'cl_ag400_argb', name: 'Кулер для процессора DEEPCOOL AG400 BK ARGB V2', price: 2050, stores: 'в 134 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 150, tdpMax: 220, rgb: true, dualTower: false, specs: 'AM4/AM5/LGA1700, 120 мм ARGB, высота 150 мм', img: './home-assets/parts/cl_ag400_argb.jpg' },
      { id: 'cl_se903_v3', name: 'Кулер для процессора ID-COOLING SE-903-SD V3 черный', price: 950, stores: 'в 215 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 123, tdpMax: 130, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 92 мм, 3 трубки, компактный 123 мм', img: './home-assets/parts/cl_se903_v3.jpg' },
      { id: 'cl_windstorm', name: 'Кулер для процессора ARDOR GAMING Windstorm Z4 черный', price: 1399, stores: 'в 198 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 148, tdpMax: 180, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 120 мм, 4 трубки, высота 148 мм', img: './home-assets/parts/cl_windstorm.jpg' },
      { id: 'cl_ag300', name: 'Кулер для процессора DEEPCOOL AG300 черный', price: 1099, stores: 'в 180 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 129, tdpMax: 150, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 92 мм, 3 трубки, высота 129 мм', img: './home-assets/parts/cl_ag300.jpg' },
      { id: 'cl_se206', name: 'Кулер для процессора ID-COOLING SE-206-XT черный', price: 2299, stores: 'в 108 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 156, tdpMax: 250, rgb: false, dualTower: true, specs: 'AM4/AM5/LGA1700, 2x120 мм, 6 трубок, высота 156 мм', img: './home-assets/parts/cl_se206.jpg' },
      { id: 'cl_se903_blk', name: 'Кулер для процессора ID-COOLING SE-903-XT BLACK', price: 1450, stores: 'в 164 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 123, tdpMax: 130, rgb: false, dualTower: false, specs: 'AM4/AM5/LGA1700, 92 мм, чёрный, 123 мм', img: './home-assets/parts/cl_se903_blk.jpg' },
      { id: 'cl_ak620_dig', name: 'Кулер для процессора DEEPCOOL AK620 DIGITAL SE черный', price: 4699, stores: 'в 67 магазинах', sockets: ['AM4', 'AM5', 'LGA 1700'], heightMm: 162, tdpMax: 260, rgb: true, dualTower: true, specs: 'AM4/AM5/LGA1700, 2x120 мм, экран температуры, 162 мм', img: './home-assets/parts/cl_ak620_dig.jpg' }
    ],

    ssd: [
      { id: 'ssd_nv3_1000', name: '1000 ГБ M.2 NVMe накопитель Kingston NV3', price: 14999, stores: 'в 198 магазинах', gb: 1000, hasHeatsink: false, specs: 'M.2 2280, PCIe 4.0, 1000 ГБ, TBW 320 ТБ, без радиатора', img: './home-assets/parts/ssd_nv3_1000.jpg' },
      { id: 'ssd_ardor_512', name: '512 ГБ M.2 NVMe накопитель ARDOR GAMING Simple', price: 7499, stores: 'в 215 магазинах', gb: 512, hasHeatsink: false, specs: 'M.2 2280, PCIe, 512 ГБ, TBW 200 ТБ, без радиатора', img: './home-assets/parts/ssd_ardor_512.jpg' },
      { id: 'ssd_nv3_500', name: '500 ГБ M.2 NVMe накопитель Kingston NV3', price: 10499, stores: 'в 204 магазинах', gb: 500, hasHeatsink: false, specs: 'M.2 2280, PCIe 4.0, 500 ГБ, TBW 160 ТБ, без радиатора', img: './home-assets/parts/ssd_nv3_500.jpg' },
      { id: 'ssd_legend900_1tb', name: '1000 ГБ M.2 NVMe накопитель ADATA LEGEND 900', price: 17799, stores: 'в 112 магазинах', gb: 1000, hasHeatsink: false, specs: 'M.2 2280, PCIe 4.0 x4, 1000 ГБ, TBW 600 ТБ, без комплектного радиатора', img: './home-assets/parts/ssd_legend900_1tb.jpg' },
      { id: 'ssd_990pro_1tb', name: '1000 ГБ M.2 NVMe накопитель Samsung 990 PRO', price: 26899, stores: 'в 78 магазинах', gb: 1000, hasHeatsink: false, specs: 'M.2 2280, PCIe 4.0 x4, 1000 ГБ, TBW 600 ТБ, без радиатора', img: './home-assets/parts/ssd_990pro_1tb.jpg' },
      { id: 'ssd_kc3000_1tb', name: '1024 ГБ M.2 NVMe накопитель Kingston KC3000', price: 24199, stores: 'в 134 магазинах', gb: 1024, hasHeatsink: true, specs: 'M.2 2280, PCIe 4.0 x4, 1024 ГБ, с тонким теплоотводом', img: './home-assets/parts/ssd_kc3000_1tb.jpg' },
      { id: 'ssd_990pro_2tb', name: '2000 ГБ M.2 NVMe накопитель Samsung 990 PRO', price: 38999, stores: 'в 56 магазинах', gb: 2000, hasHeatsink: false, specs: 'M.2 2280, PCIe 4.0 x4, 2000 ГБ, TBW 1200 ТБ, без радиатора', img: './home-assets/parts/ssd_990pro_2tb.jpg' },
      { id: 'ssd_kc3000_512', name: '512 ГБ M.2 NVMe накопитель Kingston KC3000', price: 17199, stores: 'в 102 магазинах', gb: 512, hasHeatsink: true, specs: 'M.2 2280, PCIe 4.0 x4, 512 ГБ, с тонким теплоотводом', img: './home-assets/parts/ssd_kc3000_512.jpg' },
      { id: 'ssd_apacer_1tb', name: '1000 ГБ M.2 NVMe накопитель Apacer AS2280Q4X', price: 15499, stores: 'в 88 магазинах', gb: 1000, hasHeatsink: false, specs: 'M.2 2280, PCIe 4.0 x4, 1000 ГБ, TBW 600 ТБ', img: './home-assets/parts/ssd_apacer_1tb.jpg' },
      { id: 'ssd_ardor_256', name: '256 ГБ M.2 NVMe накопитель ARDOR GAMING Simple', price: 5499, stores: 'в 180 магазинах', gb: 256, hasHeatsink: false, specs: 'M.2 2280, 256 ГБ, TBW 125 ТБ', img: './home-assets/parts/ssd_ardor_256.jpg' },
      { id: 'ssd_legend900_512', name: '512 ГБ M.2 NVMe накопитель ADATA LEGEND 900', price: 11799, stores: 'в 94 магазинах', gb: 512, hasHeatsink: false, specs: 'M.2 2280, 512 ГБ, TBW 300 ТБ', img: './home-assets/parts/ssd_legend900_512.jpg' },
      { id: 'ssd_nv3_2000', name: '2000 ГБ M.2 NVMe накопитель Kingston NV3', price: 26999, stores: 'в 97 магазинах', gb: 2000, hasHeatsink: false, specs: 'M.2 2280, PCIe 4.0 x4, 2000 ГБ, TBW 640 ТБ', img: './home-assets/parts/ssd_nv3_2000.jpg' },
      { id: 'ssd_legend710_1tb', name: '1000 ГБ M.2 NVMe накопитель ADATA LEGEND 710', price: 15999, stores: 'в 143 магазинах', gb: 1000, hasHeatsink: false, specs: 'M.2 2280, 1000 ГБ, TBW 260 ТБ', img: './home-assets/parts/ssd_legend710_1tb.jpg' },
      { id: 'ssd_apacer_256', name: '256 ГБ M.2 NVMe накопитель Apacer AS2280P4', price: 5599, stores: 'в 130 магазинах', gb: 256, hasHeatsink: false, specs: 'M.2 2280, 256 ГБ, TBW 200 ТБ', img: './home-assets/parts/ssd_apacer_256.jpg' },
      { id: 'ssd_ardor_ally_256', name: '256 ГБ M.2 NVMe накопитель ARDOR GAMING Ally AL1282', price: 5099, stores: 'в 165 магазинах', gb: 256, hasHeatsink: false, specs: 'M.2 2280, 256 ГБ, TBW 187.5 ТБ', img: './home-assets/parts/ssd_ardor_ally_256.jpg' },
      { id: 'ssd_legend960_max', name: '1000 ГБ M.2 NVMe накопитель ADATA LEGEND 960 MAX', price: 21399, stores: 'в 74 магазинах', gb: 1000, hasHeatsink: true, specs: 'M.2 2280, 1000 ГБ, массивный радиатор в комплекте', img: './home-assets/parts/ssd_legend960_max.jpg' },
      { id: 'ssd_legend710_512', name: '512 ГБ M.2 NVMe накопитель ADATA LEGEND 710', price: 9699, stores: 'в 178 магазинах', gb: 512, hasHeatsink: false, specs: 'M.2 2280, 512 ГБ, TBW 130 ТБ', img: './home-assets/parts/ssd_legend710_512.jpg' },
      { id: 'ssd_980_500', name: '500 ГБ M.2 NVMe накопитель Samsung 980', price: 18999, stores: 'в 81 магазине', gb: 500, hasHeatsink: false, specs: 'M.2 2280, 500 ГБ, TBW 300 ТБ', img: './home-assets/parts/ssd_980_500.jpg' }
    ],

    psu: [
      { id: 'psu_pf750', name: 'Блок питания DEEPCOOL PF750 черный', price: 4399, stores: 'в 210 магазинах', watt: 750, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '750 Вт, 80 PLUS Standard, вентилятор 120 мм', img: './home-assets/parts/psu_pf750.jpg' },
      { id: 'psu_pf600', name: 'Блок питания DEEPCOOL PF600 черный', price: 3899, stores: 'в 195 магазинах', watt: 600, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '600 Вт, 80 PLUS Standard, вентилятор 120 мм', img: './home-assets/parts/psu_pf600.jpg' },
      { id: 'psu_pq850g', name: 'Блок питания DEEPCOOL GamerStorm PQ850G черный', price: 8499, stores: 'в 96 магазинах', watt: 850, psuDepthMm: 140, cert: 'Gold', color: 'black', specs: '850 Вт, 80 PLUS Gold, модульный, 12VHPWR', img: './home-assets/parts/psu_pq850g.jpg' },
      { id: 'psu_pf500', name: 'Блок питания DEEPCOOL PF500 черный', price: 3499, stores: 'в 230 магазинах', watt: 500, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '500 Вт, 80 PLUS Standard, вентилятор 120 мм', img: './home-assets/parts/psu_pf500.jpg' },
      { id: 'psu_pf650', name: 'Блок питания DEEPCOOL PF650 черный', price: 4199, stores: 'в 218 магазинах', watt: 650, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '650 Вт, 80 PLUS Standard, вентилятор 120 мм', img: './home-assets/parts/psu_pf650.jpg' },
      { id: 'psu_gec750', name: 'Блок питания Cougar GEC 750 черный', price: 6399, stores: 'в 142 магазинах', watt: 750, psuDepthMm: 140, cert: 'Gold', color: 'black', specs: '750 Вт, 80 PLUS Gold, тихий вентилятор 120 мм', img: './home-assets/parts/psu_gec750.jpg' },
      { id: 'psu_pq850g_w', name: 'Блок питания DEEPCOOL GamerStorm PQ850G белый', price: 9199, stores: 'в 62 магазинах', watt: 850, psuDepthMm: 140, cert: 'Gold', color: 'white', specs: '850 Вт, 80 PLUS Gold, белый, модульный', img: './home-assets/parts/psu_pq850g_w.jpg' },
      { id: 'psu_pf400', name: 'Блок питания DEEPCOOL PF400 черный', price: 2999, stores: 'в 180 магазинах', watt: 400, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '400 Вт, 80 PLUS Standard (только для начальных сборок)', img: './home-assets/parts/psu_pf400.jpg' },
      { id: 'psu_stc500', name: 'Блок питания Cougar STC500 черный', price: 3499, stores: 'в 174 магазинах', watt: 500, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '500 Вт, 80 PLUS Standard', img: './home-assets/parts/psu_stc500.jpg' },
      { id: 'psu_gec850', name: 'Блок питания Cougar GEC 850 черный', price: 7299, stores: 'в 115 магазинах', watt: 850, psuDepthMm: 140, cert: 'Gold', color: 'black', specs: '850 Вт, 80 PLUS Gold, тихий 120 мм', img: './home-assets/parts/psu_gec850.jpg' },
      { id: 'psu_a650bn', name: 'Блок питания MSI MAG A650BN черный', price: 4999, stores: 'в 189 магазинах', watt: 650, psuDepthMm: 140, psuWidthMm: 150, psuHeightMm: 86, cert: 'Bronze', color: 'black', specs: '650 Вт, 80 PLUS Bronze, DC-DC преобразователь', img: './home-assets/parts/psu_a650bn.jpg' },
      { id: 'psu_stc600', name: 'Блок питания Cougar STC 600 черный', price: 3299, stores: 'в 160 магазинах', watt: 600, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '600 Вт, 80 PLUS Standard', img: './home-assets/parts/psu_stc600.jpg' },
      { id: 'psu_stc650', name: 'Блок питания Cougar STC 650 черный', price: 3199, stores: 'в 152 магазинах', watt: 650, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '650 Вт, 80 PLUS Standard', img: './home-assets/parts/psu_stc650.jpg' },
      { id: 'psu_gr750', name: 'Блок питания Cougar GR 750 черный', price: 6799, stores: 'в 98 магазинах', watt: 750, psuDepthMm: 140, cert: 'Gold', color: 'black', specs: '750 Вт, 80 PLUS Gold, ATX 3.1', img: './home-assets/parts/psu_gr750.jpg' },
      { id: 'psu_atlas750', name: 'Блок питания Cougar Atlas 750 черный', price: 5299, stores: 'в 134 магазинах', watt: 750, psuDepthMm: 140, cert: 'Bronze', color: 'black', specs: '750 Вт, 80 PLUS Bronze', img: './home-assets/parts/psu_atlas750.jpg' },
      { id: 'psu_gec650', name: 'Блок питания Cougar GEC 650 черный', price: 6499, stores: 'в 109 магазинах', watt: 650, psuDepthMm: 140, cert: 'Gold', color: 'black', specs: '650 Вт, 80 PLUS Gold', img: './home-assets/parts/psu_gec650.jpg' },
      { id: 'psu_pf550', name: 'Блок питания DEEPCOOL PF550 черный', price: 3699, stores: 'в 205 магазинах', watt: 550, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '550 Вт, 80 PLUS Standard', img: './home-assets/parts/psu_pf550.jpg' },
      { id: 'psu_sc550', name: 'Блок питания Cougar SC 550 черный', price: 2750, stores: 'в 147 магазинах', watt: 550, psuDepthMm: 140, cert: 'Standard', color: 'black', specs: '550 Вт, 80 PLUS Standard', img: './home-assets/parts/psu_sc550.jpg' }
    ],

    ssd2: [
      { id: 'ssd2_nv3_2tb', name: '2000 ГБ M.2 NVMe накопитель Kingston NV3 [SNV3S/2000G]', price: 14999, stores: 'в 112 магазинах', iface: 'M.2', specs: 'M.2 2280, PCIe 4.0 x4, чтение до 6000 МБ/с, под библиотеку игр и ассетов', img: './home-assets/parts/ssd2_nv3_2tb.jpg' },
      { id: 'ssd2_990pro_2tb', name: '2000 ГБ M.2 NVMe накопитель Samsung 990 PRO', price: 22999, stores: 'в 48 магазинах', iface: 'M.2', specs: 'M.2 2280, PCIe 4.0 x4, чтение до 7450 МБ/с, высокий ресурс TBW', img: './home-assets/parts/ssd2_990pro_2tb.jpg' },
      { id: 'ssd2_sata_1tb', name: '1000 ГБ 2.5" SATA накопитель ADATA SU650', price: 6299, stores: 'в 214 магазинах', iface: 'SATA', specs: '2.5" SATA III, не занимает слот M.2, чтение до 520 МБ/с', img: '' },
      { id: 'ssd2_hdd_2tb', driveType: 'hdd', name: '2 ТБ Жесткий диск WD Blue [WD20EZBX]', price: 7899, stores: 'в 165 магазинах', iface: 'SATA', specs: '3.5" SATA III, 7200 об/мин, кэш 256 МБ, для архивов и исходников видео', img: '' }
    ],

    fans: [
      { id: 'fans_dc_fc120', rgb: true, name: 'Комплект вентиляторов DEEPCOOL FC120 (3 шт, ARGB)', price: 3299, stores: 'в 96 магазинах', count: 3, specs: '3x 120 мм, 4-pin PWM, ARGB подсветка, последовательное подключение', img: '' },
      { id: 'fans_ardor_argb', rgb: true, name: 'Комплект вентиляторов ARDOR GAMING Mistral 120 ARGB (3 шт)', price: 2199, stores: 'в 142 магазинах', count: 3, specs: '3x 120 мм, 1500 об/мин, гидродинамический подшипник, контроллер в комплекте', img: '' },
      { id: 'fans_arctic_p12', name: 'Комплект вентиляторов Arctic P12 PWM PST (5 шт, черный)', price: 3499, stores: 'в 64 магазинах', count: 5, specs: '5x 120 мм, тихие, высокое статическое давление, без подсветки', img: '' },
      { id: 'fans_id_120', name: 'Вентилятор ID-COOLING TF-12025-PRO черный', price: 899, stores: 'в 188 магазинах', count: 1, specs: '1x 120 мм, 4-pin PWM, до 1800 об/мин, антивибрационные накладки', img: '' }
    ],

    paste: [
      { id: 'paste_mx4', name: 'Термопаста ARCTIC MX-4 (4 г)', price: 899, stores: 'в 240 магазинах', specs: 'Теплопроводность 8.5 Вт/(м*К), не проводит ток, хватает на 4–6 нанесений', img: '' },
      { id: 'paste_dc_z5', name: 'Термопаста DEEPCOOL Z5 (3 г)', price: 499, stores: 'в 195 магазинах', specs: 'Теплопроводность 1.46 Вт/(м*К), базовое решение с удобным шприцем', img: '' },
      { id: 'paste_tg_kryo', name: 'Термопаста Thermal Grizzly Kryonaut (1 г)', price: 1199, stores: 'в 87 магазинах', specs: 'Теплопроводность 12.5 Вт/(м*К), для горячих CPU под рендер и разгон', img: '' },
      { id: 'paste_id_x25', name: 'Термопаста ID-COOLING FROST X25 (4 г)', price: 650, stores: 'в 156 магазинах', specs: 'Теплопроводность 10.5 Вт/(м*К), лопатка в комплекте', img: '' }
    ],

    os: [
      { id: 'os_win11_home', name: 'Операционная система Microsoft Windows 11 Домашняя OEM (64-bit)', price: 13999, stores: 'в 118 магазинах', specs: 'Лицензия OEM, установка и активация возможны при сборке в DNS', img: '' },
      { id: 'os_win11_pro', name: 'Операционная система Microsoft Windows 11 Профессиональная OEM', price: 18999, stores: 'в 76 магазинах', specs: 'Лицензия OEM, BitLocker, Hyper-V и удалённый рабочий стол', img: '' },
      { id: 'os_kaspersky', name: 'Антивирус Kaspersky Plus (1 год, 3 устройства)', price: 2499, stores: 'в 220 магазинах', specs: 'Цифровой ключ, защита платежей и оптимизация производительности', img: '' }
    ],

    monitor: [
      { id: 'mon_ardor_24', name: '23.8" Монитор ARDOR GAMING PORTAL AF24H1 черный', price: 13999, stores: 'в 134 магазинах', specs: '1920x1080 Full HD, IPS, 144 Гц, 1 мс, DisplayPort и HDMI', img: '' },
      { id: 'mon_msi_27_2k', name: '27" Монитор MSI G274QPF E2 черный', price: 25999, stores: 'в 72 магазинах', specs: '2560x1440 2K (QHD), Rapid IPS, 180 Гц, 1 мс, регулировка по высоте', img: '' },
      { id: 'mon_gb_27_4k', name: '27" Монитор GIGABYTE M27U черный', price: 49999, stores: 'в 29 магазинах', specs: '3840x2160 4K UHD, SS IPS, 160 Гц, KVM-переключатель, USB-C', img: '' },
      { id: 'mon_asus_proart', name: '27" Монитор ASUS ProArt PA278QV черный', price: 32999, stores: 'в 41 магазине', specs: '2560x1440 2K, IPS, заводская калибровка sRGB 100%, для 3D и дизайна', img: '' }
    ],

    periph: [
      { id: 'per_ardor_kb', name: 'Клавиатура проводная ARDOR GAMING Patron черная', price: 4799, stores: 'в 158 магазинах', specs: 'Механическая, Gateron Yellow, RGB-подсветка, hot-swap', img: '' },
      { id: 'per_logi_g102', name: 'Мышь проводная Logitech G102 LIGHTSYNC черная', price: 2999, stores: 'в 210 магазинах', specs: '8000 DPI, 6 программируемых кнопок, вес 85 г', img: '' },
      { id: 'per_hyperx_c3', name: 'Гарнитура проводная HyperX Cloud III черная', price: 9999, stores: 'в 84 магазинах', specs: '53 мм динамики, съёмный микрофон с шумоподавлением, USB-C / 3.5 мм', img: '' },
      { id: 'per_ardor_set', name: 'Игровой комплект ARDOR GAMING (клавиатура + мышь + коврик)', price: 6499, stores: 'в 112 магазинах', specs: 'Готовый стартовый набор в едином стиле с подсветкой', img: '' }
    ]
  };

  // Only for the illustrated assembly. Keep inferred exterior sizes out of the fit checks.
  for(const part of window.DNS_PARTS_DATA.case){
    if(part.caseLayout)continue;
    const dual=['case_fv150_blk','case_fv150_wht','case_king_95'].includes(part.id);
    part.caseLayout=dual?'dual-chamber':!part.glass?'office':part.formFactor==='Mini-Tower'?'mini-tower':'mid-tower';
    part.archetypeName=dual?'Аквариум':!part.glass?'Офисный корпус':part.formFactor;
  }
  window.measureCaseLayout = function measureCaseLayout(pcCase) {
    if (!pcCase?.caseLayout) return null;
    const {caseLayout:kind,lenMm:depth,widthMm,heightMm} = pcCase;
    const desktop = kind === 'horizontal-desktop';
    const flat = desktop || kind === 'horizontal-cube';
    const upperPsu = kind === 'top-psu';
    const dual = kind === 'dual-chamber';
    // Keep component mounting axes the same when the motherboard tray lies flat.
    const compact=kind==='mini-itx';
    const width = flat ? heightMm : widthMm??(dual?285:Math.max(196,pcCase.maxCoolerMm+48));
    const height = flat ? widthMm : heightMm??(pcCase.formFactor==='Mini-Tower'?398:460);
    const rear = -depth / 2;
    const bottom = -height / 2;
    const sideGlass = width / 2 - 4;
    const gpuRear = rear + 9;
    return {
      dual, flat, desktop, upperPsu, compact, depth, width, height, rear, bottom, sideGlass, gpuRear,
      gpuStop: gpuRear + pcCase.maxGpuMm,
      cpuContact: sideGlass - pcCase.maxCoolerMm,
      intakeSideX: depth / 2 - 83,
      boardCenterY: desktop ? 70 : 16,
      roofMount: height / 2 - (upperPsu ? 109 : 5),
      psuCoverY: upperPsu ? height / 2 - 104 : bottom + (compact?89:110)
    };
  };

  window.graphicsArchetypeName = function graphicsArchetypeName(fans) {
    if(fans===4)return 'Видеокарта с четырьмя вентиляторами';
    const names = ['Видеокарта с одним вентилятором', 'Видеокарта с двумя вентиляторами', 'Видеокарта с тремя вентиляторами'];
    return names[Math.max(1, Math.min(3, fans || 2)) - 1];
  };

  window.measureGpuFit = function measureGpuFit(gpu, pcCase) {
    function clearance(partMm, limitMm) {
      if (!Number.isFinite(partMm) || !Number.isFinite(limitMm)) return null;
      return { partMm, limitMm, gapMm: Math.round((limitMm - partMm) * 100) / 100 };
    }
    return {
      length: clearance(gpu?.lenMm, pcCase?.maxGpuMm),
      thickness: clearance(gpu?.thicknessMm, pcCase?.maxGpuThicknessMm),
      height: clearance(gpu?.heightMm, pcCase?.maxGpuHeightMm)
    };
  };

  // The demo and configurator use the same physical limits. Radiator formats are
  // screw patterns; the actual radiator and fan thicknesses are separate measurements.
  window.measureCpuCooling = function measureCpuCooling(cooler, pcCase) {
    if (!cooler || !pcCase) return null;
    const radiator = cooler.radiator;
    if (radiator) {
      const side = Array.isArray(pcCase.radiatorSide);
      const mounts = side ? pcCase.radiatorSide : pcCase.radiatorTop;
      if (!Array.isArray(mounts)) {
        return { kind: 'radiator_mount_unknown', level: 'check', title: 'В каталоге нет данных о креплении радиатора сверху', short: 'проверьте крепление радиатора' };
      }
      if (!mounts.includes(radiator.formatMm)) {
        const fitsFront = pcCase.radiatorFront?.includes(radiator.formatMm);
        const title = `${side ? 'Сбоку' : 'Сверху'} нет крепления для радиатора ${radiator.formatMm} мм` +
          (fitsFront ? '. Производитель указывает крепление спереди.' : '');
        return { kind: 'radiator_mount', level: 'conflict', title, short: fitsFront?'СЖО крепится спереди':`нет крепления ${radiator.formatMm} мм`, fitsFront };
      }
      const partMm = radiator.thicknessMm + radiator.fanThicknessMm;
      const limitMm = side ? pcCase.maxSideRadiatorStackMm : pcCase.maxTopRadiatorStackMm;
      if (!Number.isFinite(limitMm)) {
        const place=side?'у боковой стенки':'под крышей';
        return { kind: 'radiator_clearance_unknown', level: 'check', title: `Крепление ${radiator.formatMm} мм подходит. Нужно ${partMm} мм ${place} для радиатора с вентиляторами.`, short: `проверьте зазор ${partMm} мм ${place}`, partMm };
      }
      const gapMm = limitMm - partMm;
      return {
        kind: 'radiator_thickness', gapMm, limitMm, partMm,
        level: gapMm < 0 ? 'conflict' : gapMm <= 5 ? 'check' : 'ok',
        title: gapMm < 0 ? `Радиатор с вентиляторами выступает за зону верхнего монтажа на ${-gapMm} мм (${partMm} из ${limitMm} мм)` :
          `Зазор под радиатором с вентиляторами: ${gapMm} мм (${partMm} из ${limitMm} мм)`,
        short: gapMm < 0 ? `радиатор с вентиляторами толще на ${-gapMm} мм` : `зазор под радиатором ${gapMm} мм`
      };
    }
    const partMm = cooler.heightMm;
    const limitMm = pcCase.maxCoolerMm;
    if (!Number.isFinite(partMm) || !Number.isFinite(limitMm)) return null;
    const gapMm = limitMm - partMm;
    const panel = pcCase.caseLayout?.startsWith('horizontal-') ? 'крышку' : 'боковую панель';
    return {
      kind: 'air_height', gapMm, limitMm, partMm,
      level: gapMm < 0 ? 'conflict' : gapMm <= 5 ? 'check' : 'ok',
      title: gapMm < 0 ? `Кулер выступает за ${panel} на ${-gapMm} мм (${partMm} из ${limitMm} мм)` :
        gapMm === 0 ? `Высота кулера равна лимиту корпуса: ${limitMm} мм. Запаса нет.` :
        `До ${panel === 'крышку' ? 'крышки' : 'боковой панели'} остаётся ${gapMm} мм. Лимит корпуса ${limitMm} мм.`,
      short: gapMm < 0 ? `кулер выше на ${-gapMm} мм` : `зазор кулера ${gapMm} мм`
    };
  };

  window.DNS_PRESETS_DATA = {
    lowfit: {
      id: 'lowfit',
      name: 'Базовый Full HD',
      best: false,
      parts: { cpu: 'cpu_5600', mb: 'mb_gb_b550m_k', case: 'case_rare_m6', gpu: 'gpu_3050_msi', ram: 'ram_aegis_16_d4', cooler: 'cl_ag400', ssd: 'ssd_nv3_500', psu: 'psu_pf550' },
      why: ['Стабильные 60+ FPS в играх Full HD (CS2, Cyberpunk 2077 на средних)', 'Подойдёт для обучения и базовых сцен в Blender до 500 тыс. полигонов', 'Самая доступная совместимая сборка в наличии в DNS']
    },
    eco: {
      id: 'eco',
      name: 'Экономнее',
      best: false,
      parts: { cpu: 'cpu_5700x', mb: 'mb_gb_b550m_aorus', case: 'case_rare_m6', gpu: 'gpu_5060_palit', ram: 'ram_aegis_32_d4', cooler: 'cl_se224', ssd: 'ssd_nv3_1000', psu: 'psu_a650bn' },
      why: ['Потянет Cyberpunk 2077, Baldur\'s Gate 3 и CS2 в 2K на 65+ FPS', '32 ГБ памяти и 8 ядер CPU — хватает для сцен в Blender до 1 млн полигонов', 'Экономит бюджет за счёт платформы AM4 без переплаты за DDR5']
    },
    opt: {
      id: 'opt',
      name: 'Оптимальный выбор',
      best: true,
      parts: { cpu: 'cpu_14400f', mb: 'mb_msi_b760_ddr5', case: 'case_dc_cg530', gpu: 'gpu_5060ti_msi16', ram: 'ram_lancer_b_5600_d5', cooler: 'cl_ag400_argb', ssd: 'ssd_legend900_1tb', psu: 'psu_gec750' },
      why: ['16 ГБ GDDR7 видеопамяти: комфортно для рабочих сцен в Blender и 4K-текстур', 'Новинки в 2K (1440p) на высоких и ультра настройках ~85–95 FPS', 'Все размеры проверены по базе, корпус с 4 вентиляторами']
    },
    pro: {
      id: 'pro',
      name: 'С запасом',
      best: false,
      parts: { cpu: 'cpu_7800x3d', mb: 'mb_msi_b850_gp', case: 'case_fv150_blk', gpu: 'gpu_5070_palit', ram: 'ram_lancer_b_6000_c30', cooler: 'cl_ak620', ssd: 'ssd_990pro_2tb', psu: 'psu_pq850g' },
      why: ['Топовый игровой процессор 7800X3D + RTX 5070 12 ГБ GDDR7 для 2K и 4K', 'SSD 2 ТБ Samsung 990 PRO под тяжёлые 3D-ассеты и библиотеку игр', 'Корпус-аквариум с запасом места до 400 мм и Gold БП 850 Вт']
    }
  };
})();

// Test fixtures from Figma 560:13288. The build always uses prices and limits from DNS_PARTS_DATA.
window.DNS_CASE_CARDS = {
  "case_rare_m6": {
    "name": "Корпус ARDOR GAMING Rare M6 черный",
    "rating": "4.77",
    "reviews": "2.6k отзывов",
    "discussion": "139",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "3 x 120 мм, 3 x 140 мм"
      ],
      [
        "Интерфейсы:",
        "USB 2.0 Type-A, USB 3.2 Gen 1 Type-A"
      ]
    ],
    "price": 4899,
    "monthly": "от 478 ₽/ мес.",
    "stores": "в 258 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": true,
    "photo": "./home-assets/figma/287478234b70cb84.png",
    "mark": "Создано DNS"
  },
  "case_fv150_blk": {
    "name": "Корпус Cougar FV150 RGB [FV150 RGB black] черный",
    "rating": "4.85",
    "reviews": "2.5k отзывов",
    "discussion": "94",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "4 x 120 мм"
      ],
      [
        "Интерфейсы:",
        "USB 3.2 Gen 1 Type-A, USB 3.2 Gen 2 Type-C"
      ]
    ],
    "price": 6899,
    "monthly": "от 673 ₽/ мес.",
    "stores": "в 242 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": false,
    "photo": "./home-assets/figma/a5e9e21bfef6dd31.png",
    "mark": "Эксклюзивно в DNS"
  },
  "case_crystal_cc1_b": {
    "name": "Корпус ARDOR GAMING Crystal CC1 черный",
    "rating": "4.86",
    "reviews": "1.9k отзывов",
    "discussion": "63",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "3 x 120 мм"
      ],
      [
        "Интерфейсы:",
        "USB 3.2 Gen 1 Type-A"
      ]
    ],
    "price": 5399,
    "monthly": "от 526 ₽/ мес.",
    "stores": "в 247 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": true,
    "photo": "./home-assets/figma/62194955cb27bcdc.png",
    "mark": "Создано DNS"
  },
  "case_rare_m2": {
    "name": "Корпус ARDOR GAMING Rare M2 ARGB черный",
    "rating": "4.81",
    "reviews": "4.5k отзывов",
    "discussion": "223",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "E-ATX, Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "8"
      ],
      [
        "Вентиляторы:",
        "4 x 120 мм"
      ],
      [
        "Интерфейсы:",
        "USB 2.0 Type-A, USB 3.2 Gen 1 Type-A"
      ]
    ],
    "price": 5699,
    "monthly": "от 556 ₽/ мес.",
    "stores": "в 224 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": true,
    "photo": "./home-assets/figma/f4c5631751422dc9.png",
    "mark": "Создано DNS"
  },
  "case_fv150_wht": {
    "name": "Корпус Cougar FV150 RGB белый",
    "rating": "4.85",
    "reviews": "2.5k отзывов",
    "discussion": "40",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "4 x 120 мм"
      ],
      [
        "Интерфейсы:",
        "USB 3.2 Gen 1 Type-A, USB 3.2 Gen 2 Type-C"
      ]
    ],
    "price": 7199,
    "monthly": "от 702 ₽/ мес.",
    "stores": "в 81 магазине",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": false,
    "photo": "./home-assets/figma/0e7495b04f5dd8dc.png",
    "mark": "Эксклюзивно в DNS"
  },
  "case_crystal_cc1_w": {
    "name": "Корпус ARDOR GAMING Crystal CC1 белый",
    "rating": "4.86",
    "reviews": "1.9k отзывов",
    "discussion": "94",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "3 x 120 мм"
      ],
      [
        "Интерфейсы:",
        "USB 3.2 Gen 1 Type-A"
      ]
    ],
    "price": 5099,
    "monthly": "от 497 ₽/ мес.",
    "stores": "в 182 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": true,
    "photo": "./home-assets/figma/0848db17a1230908.png",
    "mark": "Создано DNS"
  },
  "case_zalman_n4": {
    "name": "Корпус ZALMAN N4 Rev.1 черный",
    "rating": "4.74",
    "reviews": "2.9k отзывов",
    "discussion": "115",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "3 x 120 мм, 3 x 140 мм"
      ],
      [
        "Интерфейсы:",
        "USB 2.0 Type-A, USB 3.2 Gen 1 Type-A"
      ]
    ],
    "price": 4299,
    "monthly": "от 419 ₽/ мес.",
    "stores": "в 177 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": false,
    "photo": "./home-assets/figma/1413eebff5691404.png",
    "mark": ""
  },
  "case_king_95": {
    "name": "Корпус MONTECH KING 95 PRO [King 95 Pro Black] черный",
    "rating": "4.93",
    "reviews": "2.2k отзывов",
    "discussion": "77",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "2 x 140 мм, 4 x 120 мм"
      ],
      [
        "Интерфейсы:",
        "USB 3.2 Gen 1 Type-A, USB 3.2 Gen 2 Type-C"
      ]
    ],
    "price": 14799,
    "monthly": "от 1 443 ₽/ мес.",
    "stores": "в 22 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": false,
    "photo": "./home-assets/figma/907343328871ef21.png",
    "mark": ""
  },
  "case_dc_cg530": {
    "name": "Корпус DEEPCOOL CG530 4F [R-CG530-BKADA4-G-1] черный",
    "rating": "4.87",
    "reviews": "1.2k отзывов",
    "discussion": "33",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "4 x 120 мм"
      ],
      [
        "Интерфейсы:",
        "USB 3.2 Gen 1 Type-A, USB 3.2 Gen 2 Type-C"
      ]
    ],
    "price": 6499,
    "monthly": "от 634 ₽/ мес.",
    "stores": "в 33 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": false,
    "photo": "./home-assets/figma/2cbf7392f86627e2.png",
    "mark": ""
  },
  "case_dom_x3": {
    "name": "Корпус ARDOR GAMING DOMINION X3 FRGB черный",
    "rating": "4.72",
    "reviews": "491 отзыв",
    "discussion": "18",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "4 x 120 мм"
      ],
      [
        "Интерфейсы:",
        "USB 2.0 Type-A, USB 3.2 Gen 1 Type-A"
      ]
    ],
    "price": 3599,
    "monthly": "от 351 ₽/ мес.",
    "stores": "в 142 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": true,
    "photo": "./home-assets/figma/aef6c562db21101b.png",
    "mark": "Создано DNS"
  },
  "case_cougar_mx110": {
    "name": "Корпус Cougar MX110 RGB [MX110 RGB Black] черный",
    "rating": "4.79",
    "reviews": "968 отзывов",
    "discussion": "21",
    "reliability": "Отличная надежность",
    "specs": [
      [
        "Форм-фактор плат:",
        "Micro-ATX, Mini-ITX, Standard-ATX"
      ],
      [
        "Типоразмер:",
        "Mid-Tower"
      ],
      [
        "Слотов расширения:",
        "7"
      ],
      [
        "Вентиляторы:",
        "4 x 120 мм"
      ],
      [
        "Интерфейсы:",
        "USB 2.0 Type-A, USB 3.2 Gen 1 Type-A"
      ]
    ],
    "price": 3299,
    "monthly": "от 322 ₽/ мес.",
    "stores": "в 197 магазинах",
    "delivery": "за 2 часа",
    "pickup": "доступны",
    "own": false,
    "photo": "./home-assets/figma/852d63e4b3a2ce61.png",
    "mark": "Эксклюзивно в DNS"
  }
};
