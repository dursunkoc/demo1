---
description: Clean Code - Meaningful Names. Anlamlı isim seçimine dair kurallar ve örnekler.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Meaningful Names

Robert Martin'in "Clean Code" kitabının **Chapter 2: Meaningful Names** bölümünden türetilen, AI kod üretiminde uygulanması gereken isim seçimi kuralları.

---

## 1. Amacı Ortaya Koyan İsimler Kullan (Use Intention-Revealing Names)

Bir değişken, fonksiyon veya sınıf isminin **neden var olduğunu**, **ne yaptığını** ve **nasıl kullanıldığını** yansıtması gerekir.

### Kötü

```ts
const d = new Date();
const list1: number[] = [];
function calc(x: number): number { ... }
```

### İyi

```ts
const createdAt = new Date();
const activeUserIds: number[] = [];
function calculateMonthlyInterest(principal: number): number { ... }
```

**Kural:** İsim için yorum yazmak zorunda kalıyorsan, isim yanlış demektir.

---

## 2. Yanlış Bilgi Verme (Avoid Disinformation)

İsimler, okuyucuyu yanıltmamalıdır.

### Kötü

```ts
// accountList aslında array, ama isim List çağrıştırıyor → Map/Set olabilir mi? Soru işareti bırakır
const accountList = new Map<string, Account>();

// hp, acos, sco gibi kısaltmalar; platforma özgü anlam taşıyabilir
const hp = calculateHypotenuse(a, b);
```

### İyi

```ts
const accountMap = new Map<string, Account>();
const hypotenuse = calculateHypotenuse(a, b);
```

**Kural:**
- Koleksiyon tipi ismin içinde olmamalı, ya gerçekten o tip olmalı.
- Platformda ayrı anlamı olan kelimeler (örn. `hp`, `list`, `info`) kullanmaktan kaçın.
- Birbirine çok benzeyen isimler (örn. `XYZControllerForEfficientHandlingOfStrings` vs `XYZControllerForEfficientStorageOfStrings`) kullanma.

---

## 3. Anlamlı Ayrımlar Yap (Make Meaningful Distinctions)

İki farklı şeyi ayırt etmek için rastgele sayı veya noise word ekleme.

### Kötü

```ts
function copyChars(a1: string[], a2: string[]): void { ... }

const productInfo = getProduct();
const productData = fetchProduct();  // info vs data farkı ne?

class Customer { ... }
class CustomerObject { ... }  // Object eki ne anlama geliyor?
```

### İyi

```ts
function copyChars(source: string[], destination: string[]): void { ... }

const product = getProduct();

class Customer { ... }
class CustomerAccount { ... }
```

**Kural:**
- `a1`, `a2` gibi seri numaralandırma yerine anlamlı isim kullan.
- `Info`, `Data`, `Object`, `Manager`, `Processor` ekleri gereksizse kullanma.

---

## 4. Telaffuz Edilebilir İsimler Kullan (Use Pronounceable Names)

İnsanlar sesli düşünür. Telaffuz edilemeyen isimler konuşmayı zorlaştırır.

### Kötü

```ts
const genymdhms = new Date(); // generation year, month, day, hour, minute, second
const modymdhms = new Date();
const pszqint = 102;
```

### İyi

```ts
const generationTimestamp = new Date();
const modificationTimestamp = new Date();
const recordId = 102;
```

---

## 5. Aranabilir İsimler Kullan (Use Searchable Names)

Tek harfli değişkenler ve sihirli sayılar (magic numbers) kodda aranmayı zorlaştırır.

### Kötü

```ts
for (let j = 0; j < 34; j++) {
  s += t[j] * 4 / 5;
}
```

### İyi

```ts
const WORK_DAYS_PER_WEEK = 5;
const NUMBER_OF_TASKS = 34;
const TASK_ESTIMATE_MULTIPLIER = 4;

let taskSum = 0;
for (let taskIndex = 0; taskIndex < NUMBER_OF_TASKS; taskIndex++) {
  taskSum += taskEstimates[taskIndex] * TASK_ESTIMATE_MULTIPLIER / WORK_DAYS_PER_WEEK;
}
```

**Kural:**
- Tek harfli değişkenler yalnızca çok kısa (`< 5 satır`) yerel döngülerde kullanılabilir.
- Sayısal sabitler `const` ile isimlendirilmeli.

---

## 6. Encoding'den Kaçın (Avoid Encodings)

Tip ya da kapsam bilgisini isme gömme.

### Kötü

```ts
// Hungarian Notation — TypeScript zaten tip bilgisini taşır
let strName: string = "Alice";
let intAge: number = 30;
let bIsActive: boolean = true;

// Interface prefix
interface IProduct { ... }
```

### İyi

```ts
let name: string = "Alice";
let age: number = 30;
let isActive: boolean = true;

interface Product { ... }
```

**Kural:**
- TypeScript/modern IDE'ler tip bilgisini gösterir; prefix gereksizdir.
- `I` prefix'i interface için kullanma (TypeScript topluluk standardı da bunu destekler).
- Member değişkenler için `m_` prefix'i kullanma.

---

## 7. Mental Mapping'den Kaçın (Avoid Mental Mapping)

Okuyucu ismi aklında başka bir isme çevirmek zorunda kalmamalı.

### Kötü

```ts
const r = getBaseUrl();  // r'nin base URL olduğunu akılda tutmak gerekiyor
```

### İyi

```ts
const baseUrl = getBaseUrl();
```

**Kural:** Döngü değişkeni dışında tek harfli isim kullanma. Akıllı olmak değil, netlik hedefle.

---

## 8. Sınıf ve Metot İsimleri (Class Names & Method Names)

### Sınıf isimleri

- **İsim (noun) veya isim öbeği** olmalı.
- `Manager`, `Processor`, `Data`, `Info` gibi vagg kelimelerden kaçın.

```ts
// Kötü
class DataManager { ... }
class InfoProcessor { ... }

// İyi
class Customer { ... }
class WikiPage { ... }
class Account { ... }
class AddressParser { ... }
```

### Metot isimleri

- **Fiil (verb) veya fiil öbeği** olmalı.

```ts
// Kötü
function page(): void { ... }
function data(): string { ... }

// İyi
function deletePage(): void { ... }
function getName(): string { ... }
function setName(name: string): void { ... }
function isPosted(): boolean { ... }
```

- Accessor → `get` prefix
- Mutator → `set` prefix
- Predicate → `is` / `has` / `can` prefix

---

## 9. Bir Kavram İçin Tek Kelime Seç (Pick One Word Per Concept)

Aynı soyut kavram için farklı yerlerden farklı kelime kullanmak okuyucuyu şaşırtır.

### Kötü

```ts
// Aynı işlemi yapan 3 farklı isim
class UserController   { fetch(): User { ... } }
class ProductService   { retrieve(): Product { ... } }
class OrderRepository  { get(): Order { ... } }
```

### İyi

```ts
class UserController   { getUser(): User { ... } }
class ProductController { getProduct(): Product { ... } }
class OrderController  { getOrder(): Order { ... } }
```

**Kural:** Proje genelinde sözlük oluştur: `get/set`, `create/delete`, `add/remove`, `fetch/save` gibi eşleşmeleri standartlaştır.

---

## 10. Çift Anlamlı Kelimelerden Kaçın (Don't Pun)

Aynı kelimeyi iki farklı amaçla kullanma.

### Kötü

```ts
// add() hem toplama yapar hem de listeye eleman ekler
class Calculator {
  add(a: number, b: number): number { return a + b; }
}

class List<T> {
  add(item: T): void { this.items.push(item); }
}
```

### İyi

```ts
class Calculator {
  sum(a: number, b: number): number { return a + b; }
}

class List<T> {
  append(item: T): void { this.items.push(item); }
}
```

---

## 11. Çözüm Alanı İsimleri Kullan (Use Solution Domain Names)

Kod okuyanlar programcıdır. Bilgisayar bilimi terimleri, pattern isimleri, matematik terimleri kullanmak normaldir.

```ts
// AccountVisitor → Visitor pattern kullanıldığı anlaşılıyor
class AccountVisitor implements IVisitor { ... }

// JobQueue → Kuyruk veri yapısı
class JobQueue { ... }
```

---

## 12. Problem Alanı İsimleri Kullan (Use Problem Domain Names)

Programlama terimleriyle anlatılamıyorsa, sorunu bilen kişilerden aldığın alan (domain) terimlerini kullan.

```ts
// E-ticaret domain'inden gelen terimler
class ShoppingCart { ... }
class Invoice { ... }
class Shipment { ... }
```

---

## 13. Anlamlı Bağlam Ekle (Add Meaningful Context)

Değişkenler genellikle tek başına anlamlı değildir; sınıf, fonksiyon veya namespace ile bağlam verilmeli.

### Kötü

```ts
// firstName, lastName, street, city, state, zipCode — bunlar adres mi, kişi mi?
function printAddress(firstName: string, lastName: string, street: string, city: string, state: string): void { ... }
```

### İyi

```ts
class Address {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

function printAddress(address: Address): void { ... }
```

---

## 14. Gereksiz Bağlamdan Kaçın (Don't Add Gratuitous Context)

Kısa isimler yeterliyse uzatma.

### Kötü

```ts
// Her şey GSD (Gas Station Deluxe) prefix'i taşıyor
class GSDAccountAddress { ... }
class GSDCustomerRecord { ... }
```

### İyi

```ts
class AccountAddress { ... }
class CustomerRecord { ... }
```

**Kural:** Uygulama/modül adını her isme ekleme. Namespace/module yapısı bu bağlamı zaten sağlar.

---

## Özet Kontrol Listesi

Bir isim üretmeden veya onaylamadan önce şu soruları sor:

- [ ] İsim okunduğunda ne yaptığı/ne olduğu anlaşılıyor mu?
- [ ] Yorum olmadan anlaşılıyor mu?
- [ ] Projede aynı kavram için başka isim kullanılıyor mu? (tutarlılık)
- [ ] Telaffuz edilebilir mi?
- [ ] Aranabilir mi? Magic number veya tek harf var mı?
- [ ] Tip/Hungarian encoding içeriyor mu? (içermemeli)
- [ ] Sınıf adı isim öbeği mi?
- [ ] Metot adı fiil öbeği mi?
- [ ] Gereksiz prefix/suffix var mı?
