---
description: Clean Code - Objects and Data Structures. Nesne ve veri yapısı tasarım prensipleri; veri gizleme ve Law of Demeter.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Objects and Data Structures

Robert Martin'in "Clean Code" kitabının **Chapter 6: Objects and Data Structures** bölümünden türetilen kurallar.

---

## 1. Veri Soyutlama (Data Abstraction)

Değişkenleri `private` yapmak yeterli değildir. Asıl mesele, değişkenlere bağımlılığı **gizlemektir**.

### Kötü — Somut (Concrete)

```ts
// İç yapı tamamen açık; koordinatların nokta olarak saklandığı belli
class Point {
  public x: number;
  public y: number;
}
```

### İyi — Soyut (Abstract)

```ts
// İç temsil saklı; polar veya Kartezyen olabileceğini bilemeyiz
interface Point {
  getX(): number;
  getY(): number;
  setCartesian(x: number, y: number): void;
  getR(): number;
  getTheta(): number;
  setPolar(r: number, theta: number): void;
}
```

### Kötü — Gereksiz getter/setter

```ts
class Vehicle {
  private fuelTankCapacityInGallons: number;
  private gallonsOfGasoline: number;

  getFuelTankCapacityInGallons(): number { return this.fuelTankCapacityInGallons; }
  getGallonsOfGasoline(): number { return this.gallonsOfGasoline; }
}
```

### İyi — Anlamlı soyutlama

```ts
interface Vehicle {
  getPercentFuelRemaining(): number;  // İç detayı gizliyor, anlamlı bilgi sunuyor
}
```

**Kural:** Getter/setter otomatik oluşturmak soyutlama değildir. Veriyi **hangi formda** sunduğunu düşün.

---

## 2. Veri/Nesne Anti-Simetri (Data/Object Anti-Symmetry)

Nesne ve veri yapısı karşıt amaçlara hizmet eder:

| | **Nesne (Object)** | **Veri Yapısı (Data Structure)** |
|---|---|---|
| Veri | Gizli | Açık |
| Davranış | Açık (metodlar) | Yok / minimal |
| Yeni tip ekleme | Kolay (yeni class) | Zor (tüm metodlar güncellenir) |
| Yeni davranış ekleme | Zor (tüm class'lar güncellenir) | Kolay (yeni fonksiyon) |

### Veri Yapısı Yaklaşımı (Prosedürel)

Yeni fonksiyon eklemek kolayken yeni tip eklemek tüm fonksiyonları günceller:

```ts
interface Square { topLeft: Point; side: number; }
interface Rectangle { topLeft: Point; height: number; width: number; }
interface Circle { center: Point; radius: number; }

// Yeni fonksiyon eklemek kolay — mevcut tipler değişmez
function area(shape: Square | Rectangle | Circle): number {
  if ("side" in shape) return shape.side ** 2;
  if ("height" in shape) return shape.height * shape.width;
  return Math.PI * shape.radius ** 2;
}
```

### Nesne Yaklaşımı (OOP / Polimorfik)

Yeni tip eklemek kolayken yeni metod eklemek tüm sınıfları günceller:

```ts
interface Shape {
  area(): number;
}

class Square implements Shape {
  area(): number { return this.side ** 2; }
}

class Rectangle implements Shape {
  area(): number { return this.height * this.width; }
}

class Circle implements Shape {
  area(): number { return Math.PI * this.radius ** 2; }
}
```

**Kural:**
- Davranış sabit, tip çeşidi artacaksa → **OOP/polimorfizm** kullan.
- Tipler sabit, davranış çeşidi artacaksa → **veri yapısı + fonksiyon** kullan.

---

## 3. Demeter Yasası (The Law of Demeter)

> "Talk to friends, not strangers."

Bir modül, işlediği nesnelerin iç yapısını bilmemelidir.

### Kural
`f` metodu yalnızca şunları çağırabilir:
1. Kendi sınıfının metodları
2. `f`'ye parametre olarak geçilen nesneler
3. `f` içinde oluşturulan nesneler
4. Bileşen instance değişkenleri

### Kötü — Method Chaining (Train Wreck)

```ts
// Kötü: her nokta, başka bir nesneye "kavrama" uzanıyor
const outputDir = ctxt.getOptions().getScratchDir().getAbsolutePath();
```

### İyi — Veriyi delegate et

```ts
// İyi: ctxt kendi işini biliyor
const outputDir = ctxt.getScratchDirectoryOption().getAbsolutePath();

// Veya daha iyisi: ctxt amacı doğrudan destekliyor
const outputFile = ctxt.createScratchFileStream(className);
```

### Hybrid Nesnelerden Kaçın

Hem public field hem davranış içeren "yarı nesne yarı veri" yapıları en kötüsüdür:

```ts
// Kötü: hem veri açık hem davranış var
class Address {
  public street: string;   // açık veri
  public city: string;     // açık veri

  validate(): boolean { ... }   // davranış
  format(): string { ... }      // davranış
}

// İyi: ikisini ayrı tut
interface AddressData {
  street: string;
  city: string;
  zipCode: string;
}

class AddressService {
  validate(address: AddressData): boolean { ... }
  format(address: AddressData): string { ... }
}
```

---

## 4. Data Transfer Object (DTO)

Yalnızca public field'lardan oluşan, davranışsız yapılar — veri transferi ve persistence için idealdir:

```ts
// DTO — davranış yok, sadece veri
interface ProductDTO {
  id: string;
  name: string;
  price: number;
  categoryId: string;
}
```

### Active Record Anti-Pattern'den Kaçın

Active Record; DTO'ya `save()`, `find()` gibi navigational metodlar ekler. Bu, veri yapısı ile nesneyi karıştırır:

```ts
// Kötü: Active Record — DTO'ya iş mantığı ekleme
class Product {
  id: string;
  name: string;
  price: number;

  save(): Promise<void> { ... }           // persistence
  validate(): boolean { ... }             // iş mantığı
  applyDiscount(pct: number): void { ... } // iş mantığı
}

// İyi: Ayrıştır
interface ProductDTO {
  id: string;
  name: string;
  price: number;
}

class ProductRepository {
  save(product: ProductDTO): Promise<void> { ... }
}

class ProductService {
  applyDiscount(product: ProductDTO, percentage: number): ProductDTO { ... }
}
```

---

## 5. TypeScript'e Özgü Pratikler

### 5.1 `readonly` ile Değişmezliği Garanti Et

```ts
// İç yapıyı gizle ve değiştirilemez yap
class ProductCatalog {
  private readonly _products: readonly Product[];

  constructor(products: Product[]) {
    this._products = Object.freeze([...products]);
  }

  getProducts(): readonly Product[] {
    return this._products;
  }

  findById(id: string): Product | undefined {
    return this._products.find(p => p.id === id);
  }
}
```

### 5.2 `type` vs `interface` Tercihi

```ts
// Veri yapısı için type (extension gerekmiyorsa)
type CartItem = {
  productId: string;
  quantity: number;
  unitPrice: number;
};

// Davranış sözleşmesi için interface
interface Repository<T> {
  findById(id: string): Promise<T | null>;
  save(entity: T): Promise<T>;
  delete(id: string): Promise<void>;
}
```

### 5.3 Mapper Fonksiyonları ile Katmanlar Arası Dönüşüm

```ts
// Domain model ile DTO arasında dönüşüm — her katman kendi tipini bilmeli
function toProductDTO(product: Product): ProductDTO {
  return {
    id: product.id,
    name: product.name,
    price: product.price,
    categoryId: product.category.id,
  };
}

function toDomainProduct(dto: ProductDTO): Product {
  return new Product(dto.id, dto.name, dto.price, dto.categoryId);
}
```

---

## Özet Kontrol Listesi

- [ ] Getter/setter oluşturmadan önce: "hangi soyutlamayı sunuyorum?" sorusu soruldu mu?
- [ ] Nesne mi, veri yapısı mı: karar net mi? (Hybrid varsa refactor et)
- [ ] Method chaining var mı? (A.getB().getC().doD() → Demeter ihlali)
- [ ] DTO'ya iş mantığı veya persistence metodu eklendi mi? (Eklenmemeli)
- [ ] `readonly` ile değişmezlik sağlandı mı?
- [ ] Katmanlar arası dönüşüm için mapper var mı?
