---
description: Clean Code - Classes. Sınıf tasarımı, SOLID prensipleri ve nesne yönelimli temiz kod kuralları.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Classes

Robert Martin'in "Clean Code" kitabının **Chapter 10: Classes** bölümünden türetilen kurallar.

> "Classes should be small! And then smaller still."

---

## 1. Sınıf Organizasyonu (Class Organization)

### Standart Sıralama (TypeScript)

```ts
class MyClass {
  // 1. Static public constants
  static readonly MAX_ITEMS = 100;

  // 2. Static private fields
  private static _instance: MyClass;

  // 3. Instance public readonly fields
  readonly id: string;

  // 4. Instance private fields
  private _items: Item[];
  private _name: string;

  // 5. Constructor
  constructor(id: string, name: string) {
    this.id = id;
    this._name = name;
    this._items = [];
  }

  // 6. Public methods
  getName(): string { return this._name; }
  addItem(item: Item): void { ... }

  // 7. Private methods (kullandıkları public metodun hemen altında)
  private validateItem(item: Item): void { ... }
}
```

**Kural:** Public interface üstte, private detaylar altta. Gazete metaforu: en önemli şey önce görülür.

---

## 2. Küçük Sınıflar (Small Classes)

Sınıf küçüklüğü **satır sayısı** ile değil, **sorumluluk sayısı** ile ölçülür.

### Kötü — Çok fazla sorumluluk

```ts
class SuperDashboard {
  getLastFocusedSubpanel(): Component { ... }
  setLastFocused(component: Component): void { ... }
  getMajorVersionNumber(): number { ... }
  getMinorVersionNumber(): number { ... }
  getBuildNumber(): number { ... }
  // ... 70 metod daha
}
```

### İyi — Ayrılmış sorumluluklar

```ts
class Dashboard {
  getLastFocusedSubpanel(): Component { ... }
  setLastFocused(component: Component): void { ... }
}

class Version {
  getMajor(): number { ... }
  getMinor(): number { ... }
  getBuild(): number { ... }
  toString(): string { return `${this.getMajor()}.${this.getMinor()}.${this.getBuild()}`; }
}
```

**Test:** Sınıfı 25 kelimeden kısa, "and", "or", "but" **kullanmadan** tanımlayabilmeli:
- Kötü: "SuperDashboard son odaklanılan componenti yönetir **ve** versiyon numarasını takip eder."
- İyi: "Version, uygulamanın versiyon bilgisini yönetir."

---

## 3. Tek Sorumluluk Prensibi (Single Responsibility Principle — SRP)

Bir sınıfın değişmesi için **yalnızca bir neden** olmalıdır.

### Kötü

```ts
class Employee {
  calculatePay(): number { ... }        // İK/Muhasebe bölümü değiştiriyor
  reportHours(): string { ... }         // İK bölümü değiştiriyor
  save(): Promise<void> { ... }         // DBA değiştiriyor — 3 farklı neden!
}
```

### İyi

```ts
class PayCalculator {
  calculatePay(employee: EmployeeData): number { ... }
}

class HourReporter {
  reportHours(employee: EmployeeData): string { ... }
}

class EmployeeRepository {
  save(employee: EmployeeData): Promise<void> { ... }
  findById(id: string): Promise<EmployeeData | null> { ... }
}
```

---

## 4. Uyum (Cohesion)

Sınıf **yüksek uyumlu (high cohesion)** olmalıdır: metodların çoğu, instance değişkenlerinin çoğunu kullanmalı.

### Düşük Uyum — Bölünme Sinyali

```ts
class LowCohesion {
  private _name: string;
  private _address: string;
  private _orderCount: number;
  private _totalRevenue: number;
  private _productCatalog: Product[];

  // Bu metodlar birbirinden bağımsız field'ları kullanıyor
  getName(): string { return this._name; }
  getAddress(): string { return this._address; }
  getTotalRevenue(): number { return this._totalRevenue / this._orderCount; }
  getProductCount(): number { return this._productCatalog.length; }
}
// _name/_address → Customer; _orderCount/_totalRevenue → SalesReport; _productCatalog → Catalog
```

### Yüksek Uyum

```ts
class Stack<T> {
  private _size: number = 0;
  private _elements: T[] = [];

  push(element: T): void {
    this._elements[this._size++] = element;  // her iki field kullanılıyor
  }

  pop(): T {
    if (this._size === 0) throw new Error("Stack underflow");
    return this._elements[--this._size];  // her iki field kullanılıyor
  }

  isEmpty(): boolean {
    return this._size === 0;  // _size kullanılıyor
  }
}
```

---

## 5. Değişim İçin Düzenle (Organizing for Change)

Gereksinimlerin değişeceğini bilerek tasarla. Her değişim, mevcut kodu bozmadan gerçekleşmelidir.

### Kötü — Değişime kapalı

```ts
class Sql {
  private table: string;

  select(fields: string[], conditions: string[]): string { ... }
  insert(fields: string[], values: string[]): string { ... }
  update(fields: string[], values: string[], conditions: string[]): string { ... }
  // Yeni SQL ekleme → mevcut sınıf değişmek zorunda → test riskli
}
```

### İyi — Open/Closed Principle

```ts
abstract class SqlStatement {
  protected table: string;
  constructor(table: string) { this.table = table; }
  abstract generate(): string;
}

class SelectSql extends SqlStatement {
  private fields: string[];
  private conditions: string[];

  generate(): string {
    return `SELECT ${this.fields.join(", ")} FROM ${this.table} WHERE ${this.conditions.join(" AND ")}`;
  }
}

class InsertSql extends SqlStatement {
  private fields: string[];
  private values: string[];

  generate(): string {
    return `INSERT INTO ${this.table} (${this.fields.join(", ")}) VALUES (${this.values.join(", ")})`;
  }
}

// Yeni SQL türü → yeni sınıf, mevcut sınıflar değişmez
class CreateTableSql extends SqlStatement {
  generate(): string { ... }
}
```

---

## 6. Bağımlılık Tersine Çevirme Prensibi (Dependency Inversion Principle — DIP)

Somut implementasyona değil, **soyutlamaya (interface/abstract)** bağımlı ol.

### Kötü

```ts
class ProductService {
  private repository = new PostgreSQLProductRepository();  // somut bağımlılık
  private logger = new ConsoleLogger();                    // somut bağımlılık

  async getProduct(id: string): Promise<Product> {
    this.logger.log(`Fetching product ${id}`);
    return this.repository.findById(id);
  }
}
```

### İyi

```ts
interface IProductRepository {
  findById(id: string): Promise<Product | null>;
  save(product: Product): Promise<Product>;
}

interface ILogger {
  log(message: string): void;
  error(message: string, error?: unknown): void;
}

class ProductService {
  constructor(
    private readonly repository: IProductRepository,  // interface bağımlılığı
    private readonly logger: ILogger                  // interface bağımlılığı
  ) {}

  async getProduct(id: string): Promise<Product> {
    this.logger.log(`Fetching product ${id}`);
    const product = await this.repository.findById(id);
    if (!product) throw new NotFoundError(`Product ${id} not found`);
    return product;
  }
}
```

---

## 7. İzolasyon İçin Interface Kullan (Isolating from Change)

```ts
// Dış servise doğrudan bağımlılık
class Portfolio {
  private stockExchange: TokyoStockExchange;  // değişirse Portfolio değişmek zorunda

  getValueFor(ticker: string): number {
    return this.stockExchange.getPrice(ticker);
  }
}

// Interface ile izolasyon
interface StockExchange {
  getPrice(ticker: string): number;
}

class Portfolio {
  constructor(private readonly exchange: StockExchange) {}

  getValueFor(ticker: string): number {
    return this.exchange.getPrice(ticker);
  }
}

// Test için sahte implementasyon
class FixedStockExchange implements StockExchange {
  private prices = new Map<string, number>();

  addPrice(ticker: string, price: number): void {
    this.prices.set(ticker, price);
  }

  getPrice(ticker: string): number {
    return this.prices.get(ticker) ?? 0;
  }
}
```

---

## 8. React Context Özelinde Sınıf/Servis Tasarımı

React projelerinde sınıflar çoğunlukla **servis katmanında** kullanılır:

```ts
// Service sınıfı — UI'dan bağımsız, test edilebilir
class CartService {
  addItem(cart: Cart, product: Product, quantity: number): Cart {
    const existingItem = cart.items.find(i => i.productId === product.id);
    if (existingItem) {
      return this.updateItemQuantity(cart, product.id, existingItem.quantity + quantity);
    }
    return {
      ...cart,
      items: [...cart.items, { productId: product.id, quantity, unitPrice: product.price }],
    };
  }

  removeItem(cart: Cart, productId: string): Cart {
    return {
      ...cart,
      items: cart.items.filter(i => i.productId !== productId),
    };
  }

  calculateTotal(cart: Cart): number {
    return cart.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  }

  private updateItemQuantity(cart: Cart, productId: string, newQuantity: number): Cart {
    return {
      ...cart,
      items: cart.items.map(i =>
        i.productId === productId ? { ...i, quantity: newQuantity } : i
      ),
    };
  }
}
```

---

## Özet Kontrol Listesi

- [ ] Sınıf 25 kelimeden kısa, "and/or/but" olmadan tanımlanabiliyor mu? (SRP)
- [ ] Tek bir değişim nedeni mi var?
- [ ] Metodların çoğu instance field'larının çoğunu kullanıyor mu? (High Cohesion)
- [ ] Sınıf genişleme için açık, değişim için kapalı mı? (OCP)
- [ ] Somut sınıfa değil interface'e bağımlılık var mı? (DIP)
- [ ] Constructor injection kullanılıyor mu?
- [ ] Private metodlar kullandıkları public metodun hemen altında mı?
- [ ] Sınıftan mock/stub üretmek kolay mı? (test edilebilirlik)
