---
description: Clean Code - Smells and Heuristics. Kod kokuları, kötü pratiklerin tespiti ve refactoring için buluşsal kurallar.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Smells and Heuristics

Robert Martin'in "Clean Code" kitabının **Chapter 17: Smells and Heuristics** bölümünden türetilen kurallar.

> "A 'code smell' is a surface indication that usually corresponds to a deeper problem in the system."

---

## C - Yorum Kokuları (Comment Smells)

### C1: Uygunsuz Bilgi

Versiyon geçmişi, yazar, tarih gibi bilgileri kod yorumuna yazma — VCS bunu tutar.

```ts
// Kötü
// Author: Alice, Created: 2024-01-10, Modified: 2024-03-05
// Bug fix: issue #234 çözüldü

// İyi: git blame / git log kullan
```

### C2: Kullanılmayan Yorum (Obsolete Comment)

Güncel olmayan, yanıltıcı yorum silinmeli.

```ts
// Kötü: kod değişti, yorum güncellenmedi
// Kullanıcıyı silinmiş olarak işaretle
function deactivateUser(userId: string): void {
  // Gerçekte silmiyor, sadece deaktive ediyor — yorum yanlış!
  userRepo.update(userId, { isActive: false });
}
```

### C3: Gereksiz Yorum (Redundant Comment)

Kod kendini anlatıyorsa yorum gereksiz.

```ts
// Kötü
/** i'yi artır */
i++;

// Kötü
// ProductService'i başlat
const productService = new ProductService();
```

### C4: Kötü Yazılmış Yorum

Yorum yazacaksan, doğru yaz. Kısa, öz ve tam cümle.

### C5: Yorum Satırına Alınmış Kod

```ts
// Kötü: kim koydu? neden? silinebilir mi?
// const oldPrice = product.price * 0.85;
// const result = applyLegacyDiscount(product);
const result = applyDiscount(product);
```

**Kural:** Yoruma alınmış kodu sil — git history koruyor.

---

## E - Ortam Kokuları (Environment Smells)

### E1: Build Tek Adım Olmalı

```bash
# Kötü: 5 farklı komut, sıra önemli
npm run generate-types
npm run compile
npm run bundle
npm run copy-assets
npm run start

# İyi: tek komut
npm run build
```

### E2: Testler Tek Adım Olmalı

```bash
# İyi
npm test
# veya
npm run test:all
```

---

## F - Fonksiyon Kokuları (Function Smells)

### F1: Çok Fazla Argüman

```ts
// Kötü: 5 argüman
function createReport(title: string, author: string, date: Date, format: string, includeCharts: boolean): Report

// İyi: nesne parametresi
function createReport(options: CreateReportOptions): Report
```

### F2: Output Argümanları

Fonksiyon argümanı üzerinden çıktı vermek — sezgisel değil.

```ts
// Kötü: appendFooter, hayati soruyu doğurur — s değişiyor mu?
appendFooter(s);

// İyi: metodun üzerinde çağır
report.appendFooter();
```

### F3: Flag Argümanları

Boolean argümanı, fonksiyonun iki şey yaptığını gösterir.

```ts
// Kötü
renderHtml(page, true);   // true ne?

// İyi
renderHtmlWithSetup(page);
renderHtmlWithoutSetup(page);
```

### F4: Ölü Fonksiyon (Dead Function)

Hiçbir yerden çağrılmayan fonksiyon silinmeli.

```ts
// Kötü: hiçbir yerde kullanılmıyor
function legacyPriceCalculator(price: number): number {
  return price * 0.85 + 3.5;
}
```

---

## G - Genel Kodlama Kokuları (General Smells)

### G1: Birden Fazla Dil Tek Dosyada

```ts
// Kötü: TypeScript içinde inline SQL, HTML, regex, JSON string iç içe
const html = `<div class="product">
  <span>${product.name}</span>
  <!-- TODO: add price -->
</div>`;

const sql = `
  SELECT * FROM products
  WHERE category = '${category}'  -- SQL injection riski!
`;

// İyi: her dil kendi yerde
// HTML → JSX/component
// SQL → repository/query builder
// Template → template dosyası
```

### G2: Açık/Kapalı Davranış Implementasyonu (Obvious Behavior Not Implemented)

Sezgisel beklentiyi karşıla:

```ts
// Kötü: Day enum'u "Monday" → DayOfWeek.MONDAY dönmeli ama dönmüyor
function toDayOfWeek(day: string): DayOfWeek {
  // Sadece İngilizce, büyük-küçük harf hassas
  if (day === "Monday") return DayOfWeek.MONDAY;
  throw new Error("Unknown day");
}

// İyi
function toDayOfWeek(day: string): DayOfWeek {
  const normalized = day.trim().toLowerCase();
  const map: Record<string, DayOfWeek> = {
    monday: DayOfWeek.MONDAY,
    tuesday: DayOfWeek.TUESDAY,
    // ...
  };
  const result = map[normalized];
  if (!result) throw new Error(`Unknown day: "${day}"`);
  return result;
}
```

### G3: Sınır Davranışları (Incorrect Behavior at the Boundaries)

Her sınır ve köşe durumu için test yaz:
- Boş liste / null / undefined
- Negatif sayılar / sıfır
- Min/max değerler
- Tek elemanlı koleksiyon

```ts
test("returns empty array for empty input", () => {
  expect(sortProducts([])).toEqual([]);
});

test("handles single product", () => {
  expect(sortProducts([product])).toEqual([product]);
});

test("handles products with same price", () => {
  const result = sortProducts([productB, productA]);  // aynı fiyat
  expect(result).toHaveLength(2);
});
```

### G4: Güvenlik Mekanizmalarını Geçersiz Kılma (Overridden Safeties)

```ts
// Kötü: TypeScript type safety'yi kır
const user = response.data as any;   // any casting — güvenliği kapatır
// @ts-ignore  — hata var ama görmezden geliyoruz

// İyi
const user = parseUser(response.data);  // runtime validation

function parseUser(data: unknown): User {
  if (!isUser(data)) throw new ValidationError("Invalid user data");
  return data;
}
```

### G5: Tekrar (Duplication — DRY)

Her tekrar, **soyutlama fırsatıdır**. En yaygın tekrar türleri:

- Aynı kod klonları → `extract function`
- Aynı koşul zincirleri → `polymorphism`
- Aynı algoritma, farklı veri → `template method` veya `strategy`

### G6: Yanlış Soyutlama Seviyesi (Wrong Level of Abstraction)

```ts
// Kötü: base class'ta çok spesifik detay
abstract class Stack<T> {
  abstract push(item: T): void;
  abstract pop(): T;
  // Bu çok spesifik — tüm Stack implementasyonları percentFull üretemez
  abstract percentFull(): number;
}

// İyi: spesifik detay doğru seviyede
abstract class Stack<T> {
  abstract push(item: T): void;
  abstract pop(): T;
  abstract isEmpty(): boolean;
}

class BoundedStack<T> extends Stack<T> {
  percentFull(): number { ... }  // BoundedStack'e özgü
}
```

### G7: Base Class Alt Sınıfa Bağımlı (Base Classes Depending on Their Derivatives)

Base class, alt sınıfı bilmemeli.

```ts
// Kötü
class Employee {
  // Base class, subclass'ı kontrol ediyor — bağımlılık ters
  getHours(): number {
    if (this instanceof PartTimeEmployee) {
      return this.partTimeHours;
    }
    return 40;
  }
}

// İyi: polymorphism
abstract class Employee {
  abstract getHours(): number;
}
class FullTimeEmployee extends Employee {
  getHours(): number { return 40; }
}
class PartTimeEmployee extends Employee {
  getHours(): number { return this.scheduledHours; }
}
```

### G8: Çok Fazla Bilgi (Too Much Information)

Sınıf/modülün public yüzeyi küçük olmalı.

```ts
// Kötü: her şey public
class ProductUtils {
  public parseProduct() { ... }
  public validateProduct() { ... }
  public normalizeName() { ... }        // sadece parseProduct kullanıyor
  public trimWhitespace() { ... }       // sadece normalizeName kullanıyor
  public stripSpecialChars() { ... }    // sadece normalizeName kullanıyor
}

// İyi: sadece dışarıya gereken public
class ProductParser {
  parse(raw: unknown): Product { ... }      // sadece bu public

  private validate(data: unknown): void { ... }
  private normalizeName(name: string): string { ... }
  private trim(s: string): string { ... }
}
```

### G9: Ölü Kod (Dead Code)

Çağrılmayan, ulaşılamayan, kullanılmayan kod silinmeli.

```ts
// Kötü
function processOrder(order: Order): void {
  if (false) {
    legacyProcess(order);  // asla çalışmaz
  }
  newProcess(order);
}

// Kötü: export edilmiş ama hiçbir yerde import edilmeyen fonksiyon
export function unusedHelper(s: string): string { ... }
```

### G10: Dikey Ayrım (Vertical Separation)

Değişkenler ve fonksiyonlar kullanıldıkları yere yakın bildirilmeli.

```ts
// Kötü: tanımlama kullanımdan çok uzakta
function processReport(): void {
  const formatter = new ReportFormatter();  // ← burada tanımlandı

  // ... 50 satır kod ...

  const output = formatter.format(data);   // ← burada kullanıldı
}
```

### G11: Tutarsızlık (Inconsistency)

Bir yerde `getById`, başka yerde `fetchById`, başka yerde `retrieve` — tutarsız.

**Kural:** Bir sözcük seç ve tüm projede kullan.

### G12: Karmaşa (Clutter)

Kullanılmayan değişkenler, çağrılmayan fonksiyonlar, gereksiz yorumlar, gereksiz default constructor — silinmeli.

### G13: Yapay Bağlantı (Artificial Coupling)

Birbirine gerçekten bağımlı olmayan şeyleri birbirine bağlama.

```ts
// Kötü: genel `enum`'ları sınıf içine koyma
class DriveTransaction {
  static readonly IDLE = 0;      // Bu sınıfa özel değil, dışarıya çıkar
  static readonly DRIVING = 1;
}

// İyi
enum TransactionStatus {
  IDLE = 0,
  DRIVING = 1,
}
```

### G14: Feature Envy

Bir metodun başka bir sınıfın verilerini çok sık kullanması → o metod yanlış sınıfta.

```ts
// Kötü: HourlyPayCalculator, Employee verilerini kullanıyor
class HourlyPayCalculator {
  calculateWeeklyPay(employee: Employee): number {
    const tenPercent = employee.hourlyRate * 0.1;
    const hourlyRate = employee.hourlyRate;
    const straightTime = Math.min(employee.hoursWorked, 40);
    const overTime = Math.max(0, employee.hoursWorked - 40);
    return straightTime * hourlyRate + overTime * hourlyRate * 1.5;
  }
}

// İyi: mantık Employee'ye taşındı
class Employee {
  calculateWeeklyPay(): number {
    const straightTime = Math.min(this.hoursWorked, 40);
    const overTime = Math.max(0, this.hoursWorked - 40);
    return straightTime * this.hourlyRate + overTime * this.hourlyRate * 1.5;
  }
}
```

### G15: Sihirli Sayılar (Magic Numbers)

```ts
// Kötü
if (employee.daysWorked > 10) { ... }
const tax = price * 0.18;

// İyi
const PROBATION_PERIOD_DAYS = 10;
const VAT_RATE = 0.18;

if (employee.daysWorked > PROBATION_PERIOD_DAYS) { ... }
const tax = price * VAT_RATE;
```

### G16: Yanlış Davranış (Inaccurate Behavior)

Belirsizlikten kaçın — ya tam doğru yap ya da yapma.

### G17: Koşulları Kapsülle (Encapsulate Conditionals)

```ts
// Kötü
if (timer.hasExpired() && !timer.isRecurrent()) { ... }

// İyi
if (shouldBeDeleted(timer)) { ... }

function shouldBeDeleted(timer: Timer): boolean {
  return timer.hasExpired() && !timer.isRecurrent();
}
```

### G18: Negatif Koşullardan Kaçın (Avoid Negative Conditionals)

```ts
// Kötü: çift negasyon kafayı karıştırıyor
if (!buffer.shouldNotBeCompacted()) { ... }

// İyi
if (buffer.shouldBeCompacted()) { ... }
```

### G19: Fonksiyonlar Tek Şey Yapmalı

→ Bkz. [002-clean-code-functions.instructions.md](002-clean-code-functions.instructions.md)

### G20: Selektor Argümanlarından Kaçın (Hidden Temporal Coupling)

```ts
// Kötü: boolean selector argümanı
class FunctionCaller {
  call(method: string, evenOrOdd: boolean): void {
    if (evenOrOdd) this.doEven(method);
    else this.doOdd(method);
  }
}

// İyi: açık fonksiyonlar
callEven(method: string): void { ... }
callOdd(method: string): void { ... }
```

---

## N - İsimlendirme Kokuları (Naming Smells)

### N1: Açıklayıcı İsim Kullan

→ Bkz. [001-clean-code-meaningful-names.instructions.md](001-clean-code-meaningful-names.instructions.md)

### N2: Uygun Soyutlama Seviyesinde İsimlendir

```ts
// Kötü: implementasyon detayı isme sızdı
interface PhoneNumber {
  getAreaCode(): string;    // sadece telefon nummarasına özgü
}

// İyi: soyut
interface PhoneNumber {
  getCountryCode(): string;  // area code → country code (daha soyut, doğru seviye)
}
```

### N3: Mümkünse Standart Terminoloji Kullan

Pattern, algoritma ve domain terimleri:
- `Visitor`, `Strategy`, `Factory`, `Decorator`, `Observer`
- `Queue`, `Stack`, `Tree`, `Graph`
- `Repository`, `Service`, `Controller`, `Mapper`

### N4: Belirsiz İsimlerden Kaçın

```ts
// Kötü
const processor = new DataProcessor();
const manager = new AccountManager();
const handler = new RequestHandler();  // handler ne hallediyor?

// İyi
const invoiceGenerator = new InvoiceGenerator();
const passwordHasher = new BcryptPasswordHasher();
const orderEmailSender = new OrderConfirmationEmailSender();
```

### N5: Büyük Kapsam → Uzun İsim

```ts
// Lokal değişken — kısa ok
const i = 0;  // döngü içi

// Sınıf değişkeni / module export — uzun, açık
const maximumNumberOfRetryAttempts = 3;
```

### N6: Encoding Kullanma

→ Bkz. [001-clean-code-meaningful-names.instructions.md](001-clean-code-meaningful-names.instructions.md)

### N7: İsimler Yan Etkiyi Açıklamamalı

```ts
// Kötü: isim sadece döndürülen değeri söylüyor, yan etkiyi değil
getSession(): Session {  // aslında session oluşturuyor da!
  if (!this.testSession) {
    this.testSession = new Session();
  }
  return this.testSession;
}

// İyi
getOrCreateSession(): Session { ... }
```

---

## Özet: Kod İncelemesinde Hızlı Kontrol

**En sık karşılaşılan ve kritik kokular:**

| # | Koku | Çözüm |
|---|------|-------|
| G5 | DRY ihlali | Extract function/method |
| G14 | Feature envy | Move method |
| G15 | Magic numbers | Named constant |
| G17 | Karmaşık koşul | Encapsulate conditional |
| G9 | Ölü kod | Sil |
| C5 | Yorum satırı kod | Sil |
| F1 | Çok argüman | Parameter object |
| F3 | Flag argümanı | Fonksiyonu böl |
| N4 | Belirsiz isim | Rename |
| G11 | Tutarsız isimlendirme | Standartlaştır |
