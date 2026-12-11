import type { GeoPoint } from './model';

/**
 * Administrative geography of Uzbekistan: 14 top-level regions (Tashkent city, Tashkent region,
 * 12 regions, Karakalpakstan), each with its districts (tuman) and region-subordinate cities.
 *
 * Single source of truth for slugs, names (uz / ru / en) and approximate centres. The centres are
 * the district seats rounded to ~1 km — good enough for "nearest district" and map framing, not for
 * cadastral accuracy. Slugs are global (filters and URLs use the bare slug), so Tashkent city keeps
 * its historical unprefixed slugs and every other entry is prefixed with its region.
 */

export type GeoLocale = 'uz' | 'ru' | 'en';

type Names = Record<GeoLocale, string>;

export type DistrictKind = 'district' | 'city';

export type District = { slug: string; region: RegionSlug; kind: DistrictKind; names: Names; center: GeoPoint };

export type Region = { slug: RegionSlug; names: Names; short: Names; center: GeoPoint; districts: District[] };

/** [key, uz, ru, en, lat, lng, 'c' when it is a city rather than a district] */
type Row = readonly [string, string, string, string, number, number, ('c' | undefined)?];

const REGION_DATA = {
  tashkent: {
    names: ['Toshkent shahri', 'Ташкент', 'Tashkent'],
    short: ['Toshkent', 'Ташкент', 'Tashkent'],
    center: [41.311, 69.279],
    prefix: false,
    rows: [
      ['bektemir', 'Bektemir', 'Бектемир', 'Bektemir', 41.209, 69.334],
      ['chilonzor', 'Chilonzor', 'Чиланзар', 'Chilonzor', 41.276, 69.204],
      ['mirobod', 'Mirobod', 'Мирабад', 'Mirobod', 41.29, 69.285],
      ['mirzo-ulugbek', 'Mirzo Ulug‘bek', 'Мирзо-Улугбек', 'Mirzo Ulugbek', 41.325, 69.334],
      ['olmazor', 'Olmazor', 'Алмазар', 'Olmazor', 41.345, 69.215],
      ['sergeli', 'Sergeli', 'Сергели', 'Sergeli', 41.226, 69.22],
      ['shayxontohur', 'Shayxontohur', 'Шайхантахур', 'Shaykhontohur', 41.322, 69.235],
      ['uchtepa', 'Uchtepa', 'Учтепа', 'Uchtepa', 41.29, 69.17],
      ['yakkasaroy', 'Yakkasaroy', 'Яккасарай', 'Yakkasaroy', 41.288, 69.256],
      ['yangihayot', 'Yangihayot', 'Янгихаёт', 'Yangihayot', 41.205, 69.2],
      ['yashnobod', 'Yashnobod', 'Яшнабад', 'Yashnobod', 41.3, 69.335],
      ['yunusobod', 'Yunusobod', 'Юнусабад', 'Yunusobod', 41.364, 69.287],
    ],
  },
  'tashkent-region': {
    names: ['Toshkent viloyati', 'Ташкентская область', 'Tashkent Region'],
    short: ['Toshkent vil.', 'Ташкентская обл.', 'Tashkent Reg.'],
    center: [41.05, 69.5],
    prefix: true,
    rows: [
      ['bekobod', 'Bekobod', 'Бекабад', 'Bekobod', 40.4, 69.2],
      ['bostonliq', 'Bo‘stonliq', 'Бостанлык', 'Bostonliq', 41.56, 69.77],
      ['boka', 'Bo‘ka', 'Бука', 'Boka', 40.81, 69.2],
      ['chinoz', 'Chinoz', 'Чиназ', 'Chinoz', 40.94, 68.77],
      ['qibray', 'Qibray', 'Кибрай', 'Qibray', 41.39, 69.47],
      ['ohangaron', 'Ohangaron', 'Ахангаран', 'Ohangaron', 41.0, 69.68],
      ['oqqorgon', 'Oqqo‘rg‘on', 'Аккурган', 'Oqqorgon', 40.88, 69.04],
      ['parkent', 'Parkent', 'Паркент', 'Parkent', 41.29, 69.68],
      ['piskent', 'Piskent', 'Пскент', 'Piskent', 40.9, 69.35],
      ['quyichirchiq', 'Quyichirchiq', 'Куйичирчик', 'Quyichirchiq', 40.97, 69.0],
      ['ortachirchiq', 'O‘rtachirchiq', 'Уртачирчик', 'Ortachirchiq', 41.12, 69.33],
      ['yuqorichirchiq', 'Yuqorichirchiq', 'Юкоричирчик', 'Yuqorichirchiq', 41.27, 69.5],
      ['toshkent', 'Toshkent', 'Ташкентский', 'Toshkent', 41.4, 69.2],
      ['yangiyol', 'Yangiyo‘l', 'Янгиюль', 'Yangiyol', 41.13, 69.0],
      ['zangiota', 'Zangiota', 'Зангиата', 'Zangiota', 41.22, 69.13],
      ['nurafshon-city', 'Nurafshon', 'Нурафшан', 'Nurafshon', 41.05, 69.36, 'c'],
      ['angren-city', 'Angren', 'Ангрен', 'Angren', 41.02, 70.14, 'c'],
      ['bekobod-city', 'Bekobod', 'Бекабад', 'Bekobod', 40.22, 69.27, 'c'],
      ['olmaliq-city', 'Olmaliq', 'Алмалык', 'Olmaliq', 40.85, 69.6, 'c'],
      ['ohangaron-city', 'Ohangaron', 'Ахангаран', 'Ohangaron', 40.91, 69.64, 'c'],
      ['chirchiq-city', 'Chirchiq', 'Чирчик', 'Chirchiq', 41.47, 69.58, 'c'],
      ['yangiyol-city', 'Yangiyo‘l', 'Янгиюль', 'Yangiyol', 41.11, 69.05, 'c'],
    ],
  },
  andijan: {
    names: ['Andijon viloyati', 'Андижанская область', 'Andijan Region'],
    short: ['Andijon', 'Андижан', 'Andijan'],
    center: [40.78, 72.34],
    prefix: true,
    rows: [
      ['andijon', 'Andijon', 'Андижанский', 'Andijon', 40.85, 72.3],
      ['asaka', 'Asaka', 'Асака', 'Asaka', 40.64, 72.24],
      ['baliqchi', 'Baliqchi', 'Балыкчи', 'Baliqchi', 40.89, 71.91],
      ['boz', 'Bo‘z', 'Буз', 'Boz', 40.69, 71.91],
      ['buloqboshi', 'Buloqboshi', 'Булакбаши', 'Buloqboshi', 40.62, 72.5],
      ['izboskan', 'Izboskan', 'Избаскан', 'Izboskan', 40.92, 72.25],
      ['jalaquduq', 'Jalaquduq', 'Джалакудук', 'Jalaquduq', 40.72, 72.64],
      ['xojaobod', 'Xo‘jaobod', 'Ходжаабад', 'Khojaobod', 40.67, 72.56],
      ['qorgontepa', 'Qo‘rg‘ontepa', 'Кургантепа', 'Qorgontepa', 40.73, 72.76],
      ['marhamat', 'Marhamat', 'Мархамат', 'Marhamat', 40.5, 72.32],
      ['oltinkol', 'Oltinko‘l', 'Алтынкуль', 'Oltinkol', 40.8, 72.16],
      ['paxtaobod', 'Paxtaobod', 'Пахтаабад', 'Pakhtaobod', 40.93, 72.5],
      ['shahrixon', 'Shahrixon', 'Шахрихан', 'Shahrikhon', 40.71, 72.06],
      ['ulugnor', 'Ulug‘nor', 'Улугнар', 'Ulugnor', 40.75, 71.7],
      ['andijon-city', 'Andijon', 'Андижан', 'Andijan', 40.78, 72.34, 'c'],
      ['xonobod-city', 'Xonobod', 'Ханабад', 'Khonobod', 40.8, 73.0, 'c'],
    ],
  },
  bukhara: {
    names: ['Buxoro viloyati', 'Бухарская область', 'Bukhara Region'],
    short: ['Buxoro', 'Бухара', 'Bukhara'],
    center: [39.77, 64.42],
    prefix: true,
    rows: [
      ['olot', 'Olot', 'Алат', 'Olot', 39.42, 63.8],
      ['buxoro', 'Buxoro', 'Бухарский', 'Bukhara', 39.85, 64.48],
      ['gijduvon', 'G‘ijduvon', 'Гиждуван', 'Gijduvon', 40.1, 64.68],
      ['jondor', 'Jondor', 'Жондор', 'Jondor', 39.73, 64.18],
      ['kogon', 'Kogon', 'Каганский', 'Kogon', 39.66, 64.5],
      ['qorakol', 'Qorako‘l', 'Каракуль', 'Qorakol', 39.5, 63.85],
      ['qorovulbozor', 'Qorovulbozor', 'Караулбазар', 'Qorovulbozor', 39.5, 64.8],
      ['peshku', 'Peshku', 'Пешку', 'Peshku', 40.05, 64.25],
      ['romitan', 'Romitan', 'Ромитан', 'Romitan', 39.93, 64.38],
      ['shofirkon', 'Shofirkon', 'Шафиркан', 'Shofirkon', 40.12, 64.5],
      ['vobkent', 'Vobkent', 'Вабкент', 'Vobkent', 40.03, 64.52],
      ['buxoro-city', 'Buxoro', 'Бухара', 'Bukhara', 39.77, 64.42, 'c'],
      ['kogon-city', 'Kogon', 'Каган', 'Kogon', 39.72, 64.55, 'c'],
    ],
  },
  fergana: {
    names: ['Farg‘ona viloyati', 'Ферганская область', 'Fergana Region'],
    short: ['Farg‘ona', 'Фергана', 'Fergana'],
    center: [40.38, 71.79],
    prefix: true,
    rows: [
      ['oltiariq', 'Oltiariq', 'Алтыарык', 'Oltiariq', 40.39, 71.49],
      ['bagdod', 'Bag‘dod', 'Багдад', 'Bagdod', 40.45, 71.22],
      ['beshariq', 'Beshariq', 'Бешарык', 'Beshariq', 40.43, 70.61],
      ['buvayda', 'Buvayda', 'Бувайда', 'Buvayda', 40.6, 71.05],
      ['dangara', 'Dang‘ara', 'Дангара', 'Dangara', 40.58, 70.92],
      ['fargona', 'Farg‘ona', 'Ферганский', 'Fergana', 40.18, 71.73],
      ['furqat', 'Furqat', 'Фуркат', 'Furqat', 40.53, 71.18],
      ['qoshtepa', 'Qo‘shtepa', 'Куштепа', 'Qoshtepa', 40.53, 71.66],
      ['quva', 'Quva', 'Кува', 'Quva', 40.52, 72.07],
      ['rishton', 'Rishton', 'Риштан', 'Rishton', 40.36, 71.28],
      ['sox', 'So‘x', 'Сох', 'Sokh', 39.95, 71.13],
      ['toshloq', 'Toshloq', 'Ташлак', 'Toshloq', 40.48, 71.77],
      ['uchkoprik', 'Uchko‘prik', 'Учкуприк', 'Uchkoprik', 40.53, 71.05],
      ['ozbekiston', 'O‘zbekiston', 'Узбекистанский', 'Uzbekistan', 40.38, 70.83],
      ['yozyovon', 'Yozyovon', 'Язъяван', 'Yozyovon', 40.66, 71.73],
      ['fargona-city', 'Farg‘ona', 'Фергана', 'Fergana', 40.38, 71.79, 'c'],
      ['margilon-city', 'Marg‘ilon', 'Маргилан', 'Margilan', 40.47, 71.72, 'c'],
      ['qoqon-city', 'Qo‘qon', 'Коканд', 'Kokand', 40.53, 70.94, 'c'],
      ['quvasoy-city', 'Quvasoy', 'Кувасай', 'Quvasoy', 40.3, 71.98, 'c'],
    ],
  },
  jizzakh: {
    names: ['Jizzax viloyati', 'Джизакская область', 'Jizzakh Region'],
    short: ['Jizzax', 'Джизак', 'Jizzakh'],
    center: [40.12, 67.84],
    prefix: true,
    rows: [
      ['arnasoy', 'Arnasoy', 'Арнасай', 'Arnasoy', 40.5, 67.9],
      ['baxmal', 'Baxmal', 'Бахмал', 'Bakhmal', 39.73, 67.66],
      ['dostlik', 'Do‘stlik', 'Дустлик', 'Dostlik', 40.52, 68.03],
      ['forish', 'Forish', 'Фариш', 'Forish', 40.55, 67.2],
      ['gallaorol', 'G‘allaorol', 'Галляарал', 'Gallaorol', 40.03, 67.59],
      ['sharof-rashidov', 'Sharof Rashidov', 'Шараф Рашидов', 'Sharof Rashidov', 40.15, 67.85],
      ['mirzachol', 'Mirzacho‘l', 'Мирзачуль', 'Mirzachol', 40.66, 68.18],
      ['paxtakor', 'Paxtakor', 'Пахтакор', 'Pakhtakor', 40.32, 67.95],
      ['yangiobod', 'Yangiobod', 'Янгиабад', 'Yangiobod', 40.1, 68.8],
      ['zomin', 'Zomin', 'Заамин', 'Zomin', 39.96, 68.39],
      ['zafarobod', 'Zafarobod', 'Зафарабад', 'Zafarobod', 40.4, 67.8],
      ['zarbdor', 'Zarbdor', 'Зарбдар', 'Zarbdor', 40.07, 68.17],
      ['jizzax-city', 'Jizzax', 'Джизак', 'Jizzakh', 40.12, 67.84, 'c'],
    ],
  },
  khorezm: {
    names: ['Xorazm viloyati', 'Хорезмская область', 'Khorezm Region'],
    short: ['Xorazm', 'Хорезм', 'Khorezm'],
    center: [41.55, 60.63],
    prefix: true,
    rows: [
      ['bogot', 'Bog‘ot', 'Багат', 'Bogot', 41.35, 60.82],
      ['gurlan', 'Gurlan', 'Гурлен', 'Gurlan', 41.85, 60.39],
      ['xonqa', 'Xonqa', 'Ханка', 'Khonqa', 41.47, 60.78],
      ['hazorasp', 'Hazorasp', 'Хазарасп', 'Hazorasp', 41.32, 61.07],
      ['xiva', 'Xiva', 'Хивинский', 'Khiva', 41.4, 60.3],
      ['qoshkopir', 'Qo‘shko‘pir', 'Кошкупыр', 'Qoshkopir', 41.53, 60.35],
      ['shovot', 'Shovot', 'Шават', 'Shovot', 41.65, 60.3],
      ['urganch', 'Urganch', 'Ургенчский', 'Urgench', 41.5, 60.65],
      ['yangiariq', 'Yangiariq', 'Янгиарык', 'Yangiariq', 41.33, 60.57],
      ['yangibozor', 'Yangibozor', 'Янгибазар', 'Yangibozor', 41.73, 60.56],
      ['tuproqqala', 'Tuproqqal’a', 'Тупраккала', 'Tuproqqala', 41.05, 61.45],
      ['urganch-city', 'Urganch', 'Ургенч', 'Urgench', 41.55, 60.63, 'c'],
      ['xiva-city', 'Xiva', 'Хива', 'Khiva', 41.38, 60.36, 'c'],
    ],
  },
  namangan: {
    names: ['Namangan viloyati', 'Наманганская область', 'Namangan Region'],
    short: ['Namangan', 'Наманган', 'Namangan'],
    center: [41.0, 71.67],
    prefix: true,
    rows: [
      ['chortoq', 'Chortoq', 'Чартак', 'Chortoq', 41.07, 71.82],
      ['chust', 'Chust', 'Чуст', 'Chust', 41.0, 71.24],
      ['davlatobod', 'Davlatobod', 'Давлатабад', 'Davlatobod', 40.97, 71.62],
      ['kosonsoy', 'Kosonsoy', 'Касансай', 'Kosonsoy', 41.25, 71.55],
      ['mingbuloq', 'Mingbuloq', 'Мингбулак', 'Mingbuloq', 40.9, 71.4],
      ['namangan', 'Namangan', 'Наманганский', 'Namangan', 40.95, 71.55],
      ['norin', 'Norin', 'Нарын', 'Norin', 40.9, 72.0],
      ['pop', 'Pop', 'Пап', 'Pop', 40.87, 71.11],
      ['toraqorgon', 'To‘raqo‘rg‘on', 'Туракурган', 'Toraqorgon', 41.0, 71.51],
      ['uchqorgon', 'Uchqo‘rg‘on', 'Учкурган', 'Uchqorgon', 41.11, 72.08],
      ['uychi', 'Uychi', 'Уйчи', 'Uychi', 41.08, 71.92],
      ['yangiqorgon', 'Yangiqo‘rg‘on', 'Янгикурган', 'Yangiqorgon', 41.19, 71.72],
      ['namangan-city', 'Namangan', 'Наманган', 'Namangan', 41.0, 71.67, 'c'],
    ],
  },
  navoi: {
    names: ['Navoiy viloyati', 'Навоийская область', 'Navoi Region'],
    short: ['Navoiy', 'Навои', 'Navoi'],
    center: [40.1, 65.37],
    prefix: true,
    rows: [
      ['konimex', 'Konimex', 'Канимех', 'Konimekh', 40.28, 65.15],
      ['karmana', 'Karmana', 'Кармана', 'Karmana', 40.13, 65.37],
      ['qiziltepa', 'Qiziltepa', 'Кызылтепа', 'Qiziltepa', 40.03, 64.85],
      ['xatirchi', 'Xatirchi', 'Хатырчи', 'Khatirchi', 40.04, 65.92],
      ['navbahor', 'Navbahor', 'Навбахор', 'Navbahor', 40.2, 65.55],
      ['nurota', 'Nurota', 'Нурата', 'Nurota', 40.56, 65.69],
      ['tomdi', 'Tomdi', 'Тамды', 'Tomdi', 41.73, 64.62],
      ['uchquduq', 'Uchquduq', 'Учкудук', 'Uchquduq', 42.16, 63.56],
      ['navoiy-city', 'Navoiy', 'Навои', 'Navoi', 40.1, 65.37, 'c'],
      ['zarafshon-city', 'Zarafshon', 'Зарафшан', 'Zarafshon', 41.57, 64.2, 'c'],
      ['gozgon-city', 'G‘ozg‘on', 'Газган', 'Gozgon', 40.58, 65.48, 'c'],
    ],
  },
  kashkadarya: {
    names: ['Qashqadaryo viloyati', 'Кашкадарьинская область', 'Kashkadarya Region'],
    short: ['Qashqadaryo', 'Кашкадарья', 'Kashkadarya'],
    center: [38.86, 65.79],
    prefix: true,
    rows: [
      ['chiroqchi', 'Chiroqchi', 'Чиракчи', 'Chiroqchi', 39.03, 66.57],
      ['dehqonobod', 'Dehqonobod', 'Дехканабад', 'Dehqonobod', 38.35, 66.5],
      ['guzor', 'G‘uzor', 'Гузар', 'Guzor', 38.62, 66.25],
      ['qamashi', 'Qamashi', 'Камаши', 'Qamashi', 38.82, 66.46],
      ['qarshi', 'Qarshi', 'Каршинский', 'Qarshi', 38.82, 65.65],
      ['koson', 'Koson', 'Касан', 'Koson', 39.04, 65.58],
      ['kasbi', 'Kasbi', 'Касби', 'Kasbi', 38.9, 65.42],
      ['kitob', 'Kitob', 'Китаб', 'Kitob', 39.12, 66.88],
      ['kokdala', 'Ko‘kdala', 'Кукдала', 'Kokdala', 38.95, 66.15],
      ['mirishkor', 'Mirishkor', 'Миришкор', 'Mirishkor', 38.85, 64.95],
      ['muborak', 'Muborak', 'Мубарек', 'Muborak', 39.26, 65.15],
      ['nishon', 'Nishon', 'Нишан', 'Nishon', 38.65, 65.67],
      ['shahrisabz', 'Shahrisabz', 'Шахрисабзский', 'Shahrisabz', 39.0, 66.85],
      ['yakkabog', 'Yakkabog‘', 'Яккабаг', 'Yakkabog', 38.98, 66.68],
      ['qarshi-city', 'Qarshi', 'Карши', 'Qarshi', 38.86, 65.79, 'c'],
      ['shahrisabz-city', 'Shahrisabz', 'Шахрисабз', 'Shahrisabz', 39.06, 66.83, 'c'],
    ],
  },
  karakalpakstan: {
    names: ['Qoraqalpog‘iston', 'Каракалпакстан', 'Karakalpakstan'],
    short: ['Qoraqalpog‘iston', 'Каракалпакстан', 'Karakalpakstan'],
    center: [42.46, 59.6],
    prefix: true,
    rows: [
      ['amudaryo', 'Amudaryo', 'Амударья', 'Amudarya', 42.12, 60.06],
      ['beruniy', 'Beruniy', 'Беруни', 'Beruniy', 41.69, 60.75],
      ['bozatov', 'Bo‘zatov', 'Бозатау', 'Bozatov', 43.2, 59.35],
      ['chimboy', 'Chimboy', 'Чимбай', 'Chimboy', 42.93, 59.77],
      ['ellikqala', 'Ellikqal’a', 'Элликкала', 'Ellikqala', 41.87, 60.93],
      ['kegeyli', 'Kegeyli', 'Кегейли', 'Kegeyli', 42.78, 59.61],
      ['moynoq', 'Mo‘ynoq', 'Муйнак', 'Moynaq', 43.77, 59.02],
      ['nukus', 'Nukus', 'Нукусский', 'Nukus', 42.55, 59.75],
      ['qanlikol', 'Qanliko‘l', 'Канлыкуль', 'Qanlikol', 42.83, 59.0],
      ['qongirot', 'Qo‘ng‘irot', 'Кунград', 'Qongirot', 43.05, 58.85],
      ['qoraozak', 'Qorao‘zak', 'Караузяк', 'Qoraozak', 43.03, 60.0],
      ['shumanay', 'Shumanay', 'Шуманай', 'Shumanay', 42.71, 58.92],
      ['taxiatosh', 'Taxiatosh', 'Тахиаташ', 'Takhiatosh', 42.32, 59.6],
      ['taxtakopir', 'Taxtako‘pir', 'Тахтакупыр', 'Takhtakopir', 43.02, 60.29],
      ['tortkol', 'To‘rtko‘l', 'Турткуль', 'Tortkol', 41.55, 61.0],
      ['xojayli', 'Xo‘jayli', 'Ходжейли', 'Khojayli', 42.4, 59.45],
      ['nukus-city', 'Nukus', 'Нукус', 'Nukus', 42.46, 59.6, 'c'],
    ],
  },
  samarkand: {
    names: ['Samarqand viloyati', 'Самаркандская область', 'Samarkand Region'],
    short: ['Samarqand', 'Самарканд', 'Samarkand'],
    center: [39.65, 66.96],
    prefix: true,
    rows: [
      ['bulungur', 'Bulung‘ur', 'Булунгур', 'Bulungur', 39.76, 67.27],
      ['ishtixon', 'Ishtixon', 'Иштыхан', 'Ishtikhon', 39.97, 66.49],
      ['jomboy', 'Jomboy', 'Джамбай', 'Jomboy', 39.7, 67.09],
      ['kattaqorgon', 'Kattaqo‘rg‘on', 'Каттакурганский', 'Kattaqorgon', 39.95, 66.2],
      ['qoshrabot', 'Qo‘shrabot', 'Кошрабад', 'Qoshrabot', 40.25, 66.7],
      ['narpay', 'Narpay', 'Нарпай', 'Narpay', 39.92, 65.92],
      ['nurobod', 'Nurobod', 'Нурабад', 'Nurobod', 39.6, 66.28],
      ['oqdaryo', 'Oqdaryo', 'Акдарья', 'Oqdaryo', 39.85, 66.8],
      ['paxtachi', 'Paxtachi', 'Пахтачи', 'Pakhtachi', 40.02, 65.65],
      ['payariq', 'Payariq', 'Пайарык', 'Payariq', 40.0, 66.85],
      ['pastdargom', 'Pastdarg‘om', 'Пастдаргом', 'Pastdargom', 39.72, 66.67],
      ['samarqand', 'Samarqand', 'Самаркандский', 'Samarkand', 39.6, 66.95],
      ['toyloq', 'Toyloq', 'Тайлак', 'Toyloq', 39.63, 67.08],
      ['urgut', 'Urgut', 'Ургут', 'Urgut', 39.4, 67.24],
      ['samarqand-city', 'Samarqand', 'Самарканд', 'Samarkand', 39.65, 66.96, 'c'],
      ['kattaqorgon-city', 'Kattaqo‘rg‘on', 'Каттакурган', 'Kattaqorgon', 39.9, 66.26, 'c'],
    ],
  },
  syrdarya: {
    names: ['Sirdaryo viloyati', 'Сырдарьинская область', 'Syrdarya Region'],
    short: ['Sirdaryo', 'Сырдарья', 'Syrdarya'],
    center: [40.49, 68.78],
    prefix: true,
    rows: [
      ['oqoltin', 'Oqoltin', 'Акалтын', 'Oqoltin', 40.6, 68.35],
      ['boyovut', 'Boyovut', 'Баяут', 'Boyovut', 40.33, 69.0],
      ['guliston', 'Guliston', 'Гулистанский', 'Guliston', 40.45, 68.75],
      ['xovos', 'Xovos', 'Хаваст', 'Khovos', 40.21, 68.83],
      ['mirzaobod', 'Mirzaobod', 'Мирзаабад', 'Mirzaobod', 40.55, 68.6],
      ['sardoba', 'Sardoba', 'Сардоба', 'Sardoba', 40.45, 68.5],
      ['sayxunobod', 'Sayxunobod', 'Сайхунабад', 'Saykhunobod', 40.65, 68.85],
      ['sirdaryo', 'Sirdaryo', 'Сырдарьинский', 'Syrdarya', 40.84, 68.66],
      ['guliston-city', 'Guliston', 'Гулистан', 'Gulistan', 40.49, 68.78, 'c'],
      ['yangiyer-city', 'Yangiyer', 'Янгиер', 'Yangiyer', 40.27, 68.82, 'c'],
      ['shirin-city', 'Shirin', 'Ширин', 'Shirin', 40.23, 69.12, 'c'],
    ],
  },
  surkhandarya: {
    names: ['Surxondaryo viloyati', 'Сурхандарьинская область', 'Surkhandarya Region'],
    short: ['Surxondaryo', 'Сурхандарья', 'Surkhandarya'],
    center: [37.22, 67.28],
    prefix: true,
    rows: [
      ['angor', 'Angor', 'Ангор', 'Angor', 37.47, 67.15],
      ['bandixon', 'Bandixon', 'Бандихан', 'Bandikhon', 37.88, 67.4],
      ['boysun', 'Boysun', 'Байсун', 'Boysun', 38.2, 67.2],
      ['denov', 'Denov', 'Денау', 'Denov', 38.27, 67.9],
      ['jarqorgon', 'Jarqo‘rg‘on', 'Джаркурган', 'Jarqorgon', 37.5, 67.42],
      ['qiziriq', 'Qiziriq', 'Кизирик', 'Qiziriq', 37.65, 67.2],
      ['qumqorgon', 'Qumqo‘rg‘on', 'Кумкурган', 'Qumqorgon', 37.83, 67.58],
      ['muzrabot', 'Muzrabot', 'Музрабад', 'Muzrabot', 37.3, 66.8],
      ['oltinsoy', 'Oltinsoy', 'Алтынсай', 'Oltinsoy', 38.05, 67.55],
      ['sariosiyo', 'Sariosiyo', 'Сариасия', 'Sariosiyo', 38.41, 67.96],
      ['sherobod', 'Sherobod', 'Шерабад', 'Sherobod', 37.66, 67.0],
      ['shorchi', 'Sho‘rchi', 'Шурчи', 'Shorchi', 38.0, 67.78],
      ['termiz', 'Termiz', 'Термезский', 'Termez', 37.33, 67.25],
      ['uzun', 'Uzun', 'Узун', 'Uzun', 38.37, 68.0],
      ['termiz-city', 'Termiz', 'Термез', 'Termez', 37.22, 67.28, 'c'],
    ],
  },
} satisfies Record<string, { names: Tuple; short: Tuple; center: [number, number]; prefix: boolean; rows: Row[] }>;

type Tuple = [string, string, string];

export type RegionSlug = keyof typeof REGION_DATA;

const names = ([uz, ru, en]: readonly [string, string, string]): Names => ({ uz, ru, en });

export const REGIONS: Region[] = (Object.entries(REGION_DATA) as [RegionSlug, (typeof REGION_DATA)[RegionSlug]][]).map(
  ([slug, data]) => ({
    slug,
    names: names(data.names),
    short: names(data.short),
    center: { lat: data.center[0], lng: data.center[1] },
    districts: (data.rows as readonly Row[]).map(([key, uz, ru, en, lat, lng, kind]) => ({
      slug: data.prefix ? `${slug}-${key}` : key,
      region: slug,
      kind: kind === 'c' ? 'city' : 'district',
      names: { uz, ru, en },
      center: { lat, lng },
    })),
  }),
);

export const REGION_SLUGS = REGIONS.map((region) => region.slug);

export const DISTRICTS: District[] = REGIONS.flatMap((region) => region.districts);

const DISTRICT_BY_SLUG = new Map(DISTRICTS.map((district) => [district.slug, district]));
const REGION_BY_SLUG = new Map(REGIONS.map((region) => [region.slug, region]));

/** "Anywhere in the region" — the filter's reset value and a master's whole-region coverage. */
export const ALL_DISTRICTS = 'all';

export const DEFAULT_REGION: RegionSlug = 'tashkent';

/** Cookie keeps its historical name so existing visitors keep their choice. */
export const REGION_COOKIE = 'em-city';

/** The visitor's district inside that region; 'all' or missing = the whole region. */
export const DISTRICT_COOKIE = 'em-district';

/** Values the old flat city picker stored → the region they belong to. */
const LEGACY_REGION: Record<string, RegionSlug> = {
  termez: 'surkhandarya',
  margilan: 'fergana',
  kokand: 'fergana',
  nukus: 'karakalpakstan',
  khiva: 'khorezm',
  keles: 'tashkent-region',
  gazalkent: 'tashkent-region',
};

export const isRegion = (value: string): value is RegionSlug => REGION_BY_SLUG.has(value as RegionSlug);

export const resolveRegion = (value: string | null | undefined): RegionSlug => {
  if (!value) return DEFAULT_REGION;
  if (isRegion(value)) return value;
  return LEGACY_REGION[value] ?? DEFAULT_REGION;
};

export const getRegion = (slug: RegionSlug) => REGION_BY_SLUG.get(slug)!;

export const getDistrict = (slug: string) => DISTRICT_BY_SLUG.get(slug);

export const isDistrict = (value: string) => DISTRICT_BY_SLUG.has(value);

export const isDistrictIn = (region: RegionSlug, value: string) => DISTRICT_BY_SLUG.get(value)?.region === region;

export const districtsOf = (region: RegionSlug) => getRegion(region).districts;

export const regionOf = (districtSlug: string) => DISTRICT_BY_SLUG.get(districtSlug)?.region;

export const regionName = (slug: RegionSlug, locale: GeoLocale, variant: 'full' | 'short' = 'full') =>
  getRegion(slug)[variant === 'full' ? 'names' : 'short'][locale];

/** Bare name ("Chilonzor", "Marg‘ilon"); unknown slugs fall back to the slug itself. */
export const districtName = (slug: string, locale: GeoLocale) => DISTRICT_BY_SLUG.get(slug)?.names[locale] ?? slug;

export function nearestDistrict(point: GeoPoint, region?: RegionSlug) {
  const pool = region ? districtsOf(region) : DISTRICTS;
  const distance = (district: District) => Math.hypot(district.center.lat - point.lat, district.center.lng - point.lng);
  return pool.reduce((best, district) => (distance(district) < distance(best) ? district : best));
}
