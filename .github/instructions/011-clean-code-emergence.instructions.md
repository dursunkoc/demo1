---
description: Clean Code - Emergence. Kent Beck'in 4 Tasarım Kuralı ile basit, ortaya çıkan (emergent) tasarım prensipleri.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Emergence

Robert Martin'in "Clean Code" kitabının **Chapter 12: Emergence** bölümünden türetilen kurallar.

> "A design is 'simple' if it follows these rules: runs all the tests, no duplication, expresses the intent of the programmer, and minimizes the number of classes and methods."
> — Kent Beck

---

## Kent Beck'in 4 Tasarım Kuralı (The Four Rules of Simple Design)

Öncelik sırasıyla:

1. **Tüm testleri geçir** (Runs All the Tests)
2. **Tekrarı ortadan kaldır** (Contains No Duplication)
3. **Programcının niyetini ifade eder** (Expresses the Intent of the Programmer)
4. **Sınıf ve metod sayısını minimize eder** (Minimizes the Number of Classes and Methods)

---

## Kural 1: Tüm Testleri Geçir

Test geçen sistemler **doğrulanabilir**dir. Doğrulanamayan bir sistem canlıya alınmamalıdır.

### Testler Tasarımı İyileştirir

- Test yazmak sınıfları **küçük** ve **tek amaçlı** tutar — test edilmesi kolay olsun diye.
- Test yazmak **coupling**'i azaltır — tightly coupled kod test edilmesi zordur.
- Testler olmadan refactoring güvensizdir; hence kod bozulmaya başlar.

```ts
// Test edilmesi zor → tasarım sorunu
class OrderProcessor {
  process(order: Order): void {
    // DB çağrısı, e-posta gönderme, loglama hepsi burada karışık
    const db = new PostgresDB();           // hard-coded dep
    const mailer = new SMTPMailer();       // hard-coded dep
    db.save(order);
    mailer.send(order.userEmail, "Order confirmed");
  }
}

// Test edilmesi kolay → iyi tasarım
class OrderProcessor {
  constructor(
    private readonly repo: IOrderRepository,
    private readonly mailer: IMailer
  ) {}

  process(order: Order): void {
    this.repo.save(order);
    this.mailer.send(order.userEmail, "Order confirmed");
  }
}
// Her bağımlılık mock edilebilir → her senaryo test edilebilir
```

---

## Kural 2: Tekrarı Ortadan Kaldır (No Duplication)

Tekrar; ek iş, ek risk, gereksiz karmaşıklık demektir.

### Satır Seviyesi Tekrar

```ts
// Kötü: aynı mantık 3 yerde
function processCredit(amount: number): void {
  if (amount <= 0) throw new Error("Amount must be positive");
  // ...
}
function processDebit(amount: number): void {
  if (amount <= 0) throw new Error("Amount must be positive");
  // ...
}
function processRefund(amount: number): void {
  if (amount <= 0) throw new Error("Amount must be positive");
  // ...
}

// İyi: ortak mantık çıkartıldı
function assertPositiveAmount(amount: number): void {
  if (amount <= 0) throw new Error("Amount must be positive");
}
```

### Yapısal Tekrar — Template Method Pattern

```ts
// Kötü: aynı algoritma iskeleti farklı yerlerde
class VacationPolicy {
  accrueUSDivisionVacation(): void {
    // hesaplama adımları...
    const legalMinimum = 10;
    if (vacationDays < legalMinimum) vacationDays = legalMinimum;
    // uygulamaadımları...
  }

  accrueEUDivisionVacation(): void {
    // hesaplama adımları... (aynı)
    const legalMinimum = 14; // sadece bu farklı
    if (vacationDays < legalMinimum) vacationDays = legalMinimum;
    // uygulama adımları... (aynı)
  }
}

// İyi: Template Method
abstract class VacationPolicy {
  // Ortak iskelet
  accrueVacation(): void {
    this.calculateBaseVacationHours();
    this.alterForLegalMinimums();    // polymorphic kısım
    this.applyToPayroll();
  }

  protected abstract alterForLegalMinimums(): void;

  private calculateBaseVacationHours(): void { ... }
  private applyToPayroll(): void { ... }
}

class USVacationPolicy extends VacationPolicy {
  protected alterForLegalMinimums(): void {
    if (this.vacationDays < 10) this.vacationDays = 10;
  }
}

class EUVacationPolicy extends VacationPolicy {
  protected alterForLegalMinimums(): void {
    if (this.vacationDays < 14) this.vacationDays = 14;
  }
}
```

---

## Kural 3: Niyeti İfade Et (Expressive)

Kod, yazarın niyetini açıkça ifade etmelidir. Çoğu bakım maliyeti kodu anlamamaktan kaynaklanır.

### 3.1 İyi İsimler Seç

```ts
// Kötü: ne yaptığı belli değil
const d = new Date();
const r = x * y + z;
function calc(a: number, b: number): number { return a * b * 0.9; }

// İyi
const orderDate = new Date();
const grossRevenue = unitCount * unitPrice + shippingFee;
function calculateDiscountedPrice(basePrice: number, discountRate: number): number {
  return basePrice * (1 - discountRate);
}
```

### 3.2 Küçük Fonksiyonlar ve Sınıflar

```ts
// Kötü: tek büyük blok — niyet gömülü
async function handleCheckout(userId: string, cartId: string): Promise<void> {
  const cart = await db.carts.findOne({ id: cartId, userId });
  if (!cart) throw new Error("Cart not found");
  for (const item of cart.items) {
    const product = await db.products.findOne({ id: item.productId });
    if (!product || product.stock < item.quantity) throw new Error("Insufficient stock");
    await db.products.updateOne({ id: item.productId }, { $inc: { stock: -item.quantity } });
  }
  const order = await db.orders.create({ userId, items: cart.items, status: "confirmed" });
  await db.carts.deleteOne({ id: cartId });
  await emailService.sendOrderConfirmation(userId, order.id);
}

// İyi: her adım isimlendirilmiş
async function handleCheckout(userId: string, cartId: string): Promise<void> {
  const cart = await getValidatedCart(cartId, userId);
  await reserveStockForItems(cart.items);
  const order = await createOrder(userId, cart.items);
  await clearCart(cartId);
  await notifyUserOfOrder(userId, order.id);
}
```

### 3.3 Standart Terminoloji Kullan

Bilinen pattern isimlerini kullan — okuyucu hemen anlar:

```ts
// Tasarım patternleri: Command, Visitor, Strategy, Decorator, Factory
class FetchProductsCommand implements Command {
  execute(): Promise<Product[]> { ... }
}

class ProductPriceVisitor implements ProductVisitor {
  visit(product: Product): number { ... }
}

interface SortStrategy<T> {
  sort(items: T[]): T[];
}
```

### 3.4 Birim Testleri ile Niyet Belgele

Test isimleri, kodun niyetini belgeler:

```ts
describe("ShoppingCart", () => {
  test("calculateTotal returns sum of all item prices times quantities", () => {
    const cart = new ShoppingCart([
      { product: productA, quantity: 2 },  // 2 × 10 = 20
      { product: productB, quantity: 3 },  // 3 × 5 = 15
    ]);
    expect(cart.calculateTotal()).toBe(35);
  });
});
```

---

## Kural 4: Sınıf ve Metod Sayısını Minimize Et

SRP, DIP, no-duplication uğruna **gereksiz soyutlama** yapma.

### Aşırı Soyutlama Kötüdür

```ts
// Kötü: her sınıf için interface + class + factory + builder?
interface IEmailValidator { validate(email: string): boolean; }
interface IEmailValidatorFactory { create(): IEmailValidator; }
class EmailValidator implements IEmailValidator { validate(email: string): boolean { ... } }
class EmailValidatorFactory implements IEmailValidatorFactory { create(): IEmailValidator { ... } }

// İyi: basit yeterli
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
```

### Dogmatizm Değil, Pragmatizm

- Kural 4 en düşük önceliklidir — 1, 2, 3'ün gölgesinde kalır.
- Testleri geçir, tekrarı kaldır, niyeti ifade et — bunlar sınıf sayısını düşürmekten önce gelir.
- **"Basit ne kadar basit?"** sorusuna pragmatik cevap: var olan problemi çözen en az yapı.

---

## Emergent Design'ın Özeti

Emergent design; büyük ön tasarım yerine, sürekli refactoring ve bu 4 kural ile organik olarak ortaya çıkan (emergent) tasarımdır.

```
Döngü:
1. Kırmızı → başarısız test yaz
2. Yeşil → testi geçirecek en basit kodu yaz
3. Refactor → tekrarı kaldır, niyeti ifade et, gereksiz yapıyı sil
4. Tüm testler hâlâ yeşil → sonraki hikayeye geç
```

---

## Özet Kontrol Listesi

- [ ] Tüm testler geçiyor mu?
- [ ] Test coverage yeterli mi? (önemli yollar test edilmiş mi?)
- [ ] Tekrarlayan kod bloğu var mı? (Çıkar)
- [ ] Tekrarlayan algoritma iskeleti var mı? (Template Method veya Strategy)
- [ ] İsimler niyeti açık ifade ediyor mu?
- [ ] Büyük fonksiyon/bloklar isimlendirilmiş daha küçük parçalara mı ayrıldı?
- [ ] Standart tasarım pattern terminolojisi kullanıldı mı?
- [ ] Gereksiz soyutlama katmanları var mı? (Kaldır)
- [ ] Sınıf/metot sayısı minimumda mı tutuldu?
