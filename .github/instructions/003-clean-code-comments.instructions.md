---
description: Clean Code - Comments. Ne zaman yorum yazılır, ne zaman yazılmaz; iyi ve kötü yorum örnekleri.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Comments

Robert Martin'in "Clean Code" kitabının **Chapter 4: Comments** bölümünden türetilen kurallar.

> "The proper use of comments is to compensate for our failure to express ourselves in code."

Yorumlar koda başarısızlığın itirafıdır. Her yorum yazmadan önce önce kodu daha iyi ifade edip edemeyeceğini sor.

---

## 1. Yorumlar Kötü Kodun Telafisi Değildir

### Kötü

```ts
// Aktif kullanıcıları kontrol et, rol admin ise ve oluşturulma tarihi 30 günden eski değilse
if (user.isActive && user.role === "admin" && daysSince(user.createdAt) < 30) { ... }
```

### İyi

```ts
if (isNewActiveAdmin(user)) { ... }

function isNewActiveAdmin(user: User): boolean {
  return user.isActive
    && user.role === "admin"
    && daysSince(user.createdAt) < 30;
}
```

**Kural:** Yorum yazmak yerine kodu yeniden adlandır.

---

## 2. İyi Yorumlar (Good Comments)

Aşağıdaki yorum türleri meşrudur ve kullanılabilir.

### 2.1 Yasal Yorumlar (Legal Comments)

```ts
// Copyright (c) 2024 MyCompany. All rights reserved.
// See LICENSE for details.
```

### 2.2 Bilgilendirici Yorumlar (Informative Comments)

Bazen bir regex'in ne yaptığını açıklamak, rename'den daha nettir:

```ts
// kk:mm:ss EEE, MMM dd, yyyy formatını karşılar
const timeMatcher = /\d{1,2}:\d{2}:\d{2} \w+, \w+ \d{1,2}, \d{4}/;
```

### 2.3 Niyet Açıklaması (Explanation of Intent)

Kod ne yaptığını değil, neden öyle yapıldığını açıklar:

```ts
// Performans için kullanıcıları önce cache'ten, yoksa DB'den çekiyoruz
const user = cache.get(userId) ?? await db.users.findById(userId);
```

### 2.4 Açıklama (Clarification)

Standart kütüphane veya değiştirilemez kodun anlaşılması için:

```ts
// compareTo(x) negatif döndürüyorsa this, x'ten küçük demektir
assert(a.compareTo(b) === -1);  // a < b
assert(a.compareTo(b) === 0);   // a == b
assert(a.compareTo(b) === 1);   // a > b
```

### 2.5 Uyarı Yorumları (Warning of Consequences)

```ts
// Bu test çok uzun sürer, CI'da devre dışı bırakılmış
// @jest.skip
test("loads all 10k products from DB", async () => { ... });
```

### 2.6 TODO Yorumları

Yapılacak işleri işaretle, ama borcu gör ve öde:

```ts
// TODO: pagination eklenmeli — şu an max 100 kayıt dönüyor
async function getAllProducts(): Promise<Product[]> {
  return db.products.findAll({ limit: 100 });
}
```

**Kural:** `TODO` yorumları teknik borç; biriktirilmemeli, sprint'e alınmalı.

### 2.7 Güçlendirme Yorumları (Amplification)

Önemsiz görünen ama kritik olan detayı vurgular:

```ts
const trimmedName = name.trim();
// Trim ÇOK önemli: UI'dan gelen değerlerde fazladan boşluk olabilir
// ve bu duplicate kayıt oluşturur
```

### 2.8 JSDoc / Kamu API Yorumları

Public API'larda JSDoc kullan:

```ts
/**
 * Verilen ürünün stok durumunu günceller.
 * @param productId - Güncellenecek ürünün kimliği
 * @param quantity - Yeni stok miktarı (negatif olamaz)
 * @throws {StockError} Miktar negatifse fırlatılır
 */
function updateStock(productId: string, quantity: number): void { ... }
```

---

## 3. Kötü Yorumlar (Bad Comments)

### 3.1 Gevezelik Yorumları (Mumbling)

Hiçbir bilgi katmayan yorumlar:

```ts
// Kötü: yorum kodun kendisinden bilgilendirici değil
// Ürünü siler
function deleteProduct(id: string): void {
  products = products.filter(p => p.id !== id);
}
```

### 3.2 Gereksiz Yorumlar (Redundant Comments)

```ts
// Kötü: isim her şeyi söylüyor, yorum eklemiyor
/** The day of the month. */
private dayOfMonth: number;

/** Returns the day of the month. */
getDayOfMonth(): number {
  return this.dayOfMonth;
}
```

### 3.3 Yanıltıcı Yorumlar (Misleading Comments)

```ts
// Kötü: yorum "kapatmak için" diyor ama kod kapatmıyor, sadece işaret fırlatıyor
// this.closed true ise stream'i kapat
if (!this.closed) {
  throw new Error("Not closed");
}
```

### 3.4 Zorunlu Yorumlar (Mandated Comments)

"Her fonksiyon JSDoc olmalı" gibi katı kurallar, anlamsız gürültüye yol açar:

```ts
// Kötü: otomatik araçla üretilmiş, bilgi katmıyor
/**
 * @param name the name
 * @param age the age
 * @returns the user
 */
function createUser(name: string, age: number): User { ... }
```

### 3.5 Günlük Yorumları (Journal Comments)

Versiyon kontrolü günlüğü tutmak için kullanılan yorumlar:

```ts
// Kötü: git log zaten bunu tutuyor
// 2024-01-15 Alice: bug fix eklendi
// 2024-01-10 Bob: initial implementation
function processOrder(order: Order): void { ... }
```

**Kural:** Git history kullan; kodda tarih/kişi yorumu bırakma.

### 3.6 Gürültü Yorumları (Noise Comments)

```ts
// Kötü: hiçbir şey söylemeyen yorumlar
/** Default constructor */
constructor() { }

/** The day. */
day: number;
```

### 3.7 Yorum Yerine Fonksiyon/Değişken Kullan

```ts
// Kötü
// global listede module'e ait parça olup olmadığını kontrol et
if (smodule.getDependSubsystems().includes(subSysMod.getSubSystem())) { ... }

// İyi
const moduleDependencies = smodule.getDependSubsystems();
const isSubsystemDependent = moduleDependencies.includes(subSysMod.getSubSystem());
if (isSubsystemDependent) { ... }
```

### 3.8 Konum İşaretleyici Yorumları (Position Markers)

```ts
// Kötü: /////// Actions /////// gibi bölüm ayırıcılar
// Eğer böyle bir ihtiyaç varsa, ayrı dosya/modüle bölme zamanıdır

// /////// Actions ///////
function createUser() { ... }
function deleteUser() { ... }
```

### 3.9 Kapanış Etiketi Yorumları (Closing Brace Comments)

```ts
// Kötü: uzun fonksiyonlarda hangi bloğun kapandığını göstermek için
function process(): void {
  if (condition) {
    while (running) {
      // ...
    } // while (running) — bu yorum, fonksiyonun çok uzun olduğunun işareti
  } // if (condition)
} // process
```

**Kural:** Kapanış yorumu yazma ihtiyacı duyuyorsan fonksiyonu böl.

### 3.10 Atıf ve Yazarlık Yorumları (Attributions and Bylines)

```ts
// Kötü
// Added by Alice — VCS zaten bunu takip ediyor
```

### 3.11 Yorum Satırına Alınmış Kod (Commented-Out Code)

```ts
// Kötü: yorum satırına alınmış kod gürültüdür, kimse silmeye korktuğu için birikir
// const result = oldCalculate(value);
// const result = calculateV2(value);
const result = calculateV3(value);
```

**Kural:** Yorum satırındaki kodu sil — git history'de her zaman geri alabilirsin.

### 3.12 HTML Yorumları

```ts
// Kötü: yorum içinde HTML sözdizimi IDE dışında okunaksız
/**
 * <p>This method processes the <b>order</b></p>
 * <ul><li>validates</li><li>saves</li></ul>
 */
```

### 3.13 Yerel Olmayan Bilgi (Nonlocal Information)

```ts
// Kötü: port bilgisini burada tanımlamak yerine, gerçekten tanımlandığı yerde yaz
// Default port: 8080 (bkz. ServerConfig)
function startServer(port: number = 8080): void { ... }
```

### 3.14 Çok Fazla Bilgi (Too Much Information)

Yorumlara RFC detayları, tarihsel bağlam gibi uzun açıklamalar koyma.

### 3.15 Bariz Bağlantılar (Inobvious Connection)

Yorum ile açıkladığı kod arasındaki ilişki net olmalı:

```ts
// Kötü: '+1' neyin için?
// "filter" byte'ı ve satır sonu için +1
const size = (content.length + 1) * BYTES_PER_CHAR + HEADER_SIZE * 4;
```

---

## Özet Kontrol Listesi

Yorum yazmadan önce sor:

- [ ] Kodu yeniden adlandırarak veya refactor ederek yorumdan kurtulabilir miyim?
- [ ] Yorum kodun **neden** öyle olduğunu mu, yoksa **ne** yaptığını mı açıklıyor? (neden → meşru, ne → genellikle gereksiz)
- [ ] Yorum hâlâ doğru mu? (Kod değiştiyse yorum güncellendi mi?)
- [ ] TODO ise, takip sistemi'ne (Jira, sprint) alındı mı?
- [ ] Yorum satırına alınmış kod var mı? (Sil.)
- [ ] Tarih/yazar yorumu var mı? (Sil, git history kullan.)
- [ ] Kapanış brace yorumu var mı? (Sil, fonksiyonu böl.)
