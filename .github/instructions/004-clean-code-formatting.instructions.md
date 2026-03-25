---
description: Clean Code - Formatting. Kod formatlama kuralları; dikey ve yatay düzenleme standartları.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Formatting

Robert Martin'in "Clean Code" kitabının **Chapter 5: Formatting** bölümünden türetilen kurallar.

> "Code formatting is about communication, and communication is the professional developer's first order of business."

Formatlama bir tercih değil, **profesyonellik standardıdır**. Formatlanmamış kod, sahiplenilmeyen bir alan izlenimi verir.

---

## 1. Dikey Formatlama (Vertical Formatting)

### 1.1 Küçük Dosyalar Tercih Edilir (Vertical Size Matters)

- **200–500 satır** çoğu dosya için yeterlidir.
- **1000 satır üzeri** dosya, refactor sinyalidir.
- Büyük ve başarılı açık kaynak projeler (JUnit, FitNesse) dosya başına 200–500 satır ile çalışır.

### 1.2 Gazete Metaforu (The Newspaper Metaphor)

Dosyayı bir gazete makalesi gibi yaz:
- **Üst:** En yüksek seviye (isim, amaç, genel bakış)
- **Orta:** Detaylar kademeli artar
- **Alt:** En düşük seviye implementasyon detayları

```ts
// Yukarıda: dışa açık ana fonksiyon
export function processOrder(order: Order): ProcessedOrder {
  validateOrder(order);
  const items = enrichItems(order.items);
  return buildProcessedOrder(order, items);
}

// Aşağıda: yardımcı/private detaylar
function validateOrder(order: Order): void { ... }
function enrichItems(items: OrderItem[]): EnrichedItem[] { ... }
function buildProcessedOrder(order: Order, items: EnrichedItem[]): ProcessedOrder { ... }
```

### 1.3 Dikey Açıklık (Vertical Openness Between Concepts)

Farklı kavramlar arasında **boş satır** kullan:

```ts
// Kötü: sıkışık
import { useSelector } from "react-redux";
import { selectProducts } from "../store/features/product";
const products = useSelector(selectProducts);
const [filter, setFilter] = useState("");
const filtered = products.filter(p => p.name.includes(filter));

// İyi: boş satır ile kavramlar ayrılmış
import { useSelector } from "react-redux";
import { selectProducts } from "../store/features/product";

const products = useSelector(selectProducts);
const [filter, setFilter] = useState("");

const filtered = products.filter(p => p.name.includes(filter));
```

### 1.4 Dikey Yoğunluk (Vertical Density)

Yakın ilişkili satırlar **bitişik** olmalı (araya boş satır girdirilmemeli):

```ts
// Kötü: ilişkili satırlar arasına gereksiz boş satır
class ReporterConfig {
  private className: string;

  private properties: Property[] = [];
}

// İyi
class ReporterConfig {
  private className: string;
  private properties: Property[] = [];
}
```

### 1.5 Dikey Mesafe (Vertical Distance)

Birbirine yakın ilişkili kavramlar, dosyada birbirine yakın olmalıdır.

#### Değişken Bildirimleri (Variable Declarations)
Kullanıldığı yere mümkün olduğunca yakın declare et:

```ts
// Kötü
function process(): void {
  let result: string;
  let count: number;
  // ... 20 satır sonra
  result = compute();
  count = result.length;
}

// İyi
function process(): void {
  // ... 20 satır iş mantığı
  const result = compute();
  const count = result.length;
}
```

#### Instance Değişkenleri (Instance Variables)
TypeScript/React'te sınıf değişkenleri **üste**, React bileşenlerinde `useState` hook'ları **en tepede** bildirilmeli:

```ts
// İyi: useState'ler en tepede
function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // derived state
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(filter.toLowerCase())
  );

  // effects
  useEffect(() => { ... }, []);

  // handlers
  function handleFilterChange(value: string) { ... }

  // render
  return ( ... );
}
```

#### Bağımlı Fonksiyonlar (Dependent Functions)
Çağıran fonksiyon, çağrılan fonksiyonun **üzerinde** olmalı (yukarıdan aşağıya okuma akışı):

```ts
// İyi: fetchProducts, parseProducts'ı çağırıyor → fetchProducts üstte
async function fetchProducts(): Promise<Product[]> {
  const raw = await api.get("/products");
  return parseProducts(raw);
}

function parseProducts(raw: unknown[]): Product[] {
  return raw.map(parseProduct);
}

function parseProduct(raw: unknown): Product { ... }
```

#### Kavramsal Yakınlık (Conceptual Affinity)
Benzer işler yapan fonksiyonlar birbirine yakın olmalı:

```ts
// İyi: assert fonksiyonları bir arada
function assertExpectedEqualsActual(expected: string, actual: string): void { ... }
function assertExpectedContainsActual(expected: string, actual: string): void { ... }
function assertNotNull(value: unknown, name: string): void { ... }
```

---

## 2. Yatay Formatlama (Horizontal Formatting)

### 2.1 Satır Uzunluğu (Line Length)

- **Maksimum 120 karakter** (bazı ekipler 80 tercih eder).
- Uzun satır → bölünmeli.

```ts
// Kötü: çok uzun satır
const result = someObject.someMethod(firstArgument, secondArgument, thirdArgument, fourthArgument, fifthArgument);

// İyi: bölünmüş
const result = someObject.someMethod(
  firstArgument,
  secondArgument,
  thirdArgument,
  fourthArgument,
  fifthArgument
);
```

### 2.2 Yatay Açıklık & Yoğunluk (Horizontal Openness and Density)

Boşluk, kavramların güçlü veya zayıf ilişkisini gösterir:

```ts
// Operatörler etrafında boşluk → ilişki vurgusu
const result = a * b + c * d;   // çarpma daha sıkı bağlı, toplama daha gevşek

// Fonksiyon argümanları arasında boşluk
function add(a: number, b: number): number {
  return a + b;   // return ifadesinde operatör etrafında boşluk
}

// Virgülden sonra boşluk
const arr = [1, 2, 3];
```

### 2.3 Yatay Hizalama (Horizontal Alignment)

Sütun hizalaması **yapma** — değişiklik difflerini karmaşıklaştırır:

```ts
// Kötü: dikey hizalama
const firstName  = "Alice";
const lastName   = "Smith";
const age        = 30;
const isActive   = true;

// İyi: sade
const firstName = "Alice";
const lastName = "Smith";
const age = 30;
const isActive = true;
```

### 2.4 Girintileme (Indentation)

- **2 boşluk** (TypeScript/JavaScript topluluğu standardı).
- Her blok bir seviye içe girer.
- Tek satırlık if/for/while blokları bile `{}` ve girintilemeyle yaz:

```ts
// Kötü
if (condition) doSomething();

// İyi
if (condition) {
  doSomething();
}
```

#### Sahte Kapsam (Dummy Scopes)
Gövdesiz döngüler açıkça işaretlenmeli:

```ts
// Kötü: while sonunda noktalı virgül — gözden kaçar
while (readLine() !== null);

// İyi
while (readLine() !== null) {
  // intentionally empty — kayıt boşaltılıyor
}
```

---

## 3. Ekip Kuralları (Team Rules)

Bireysel tercihlerden önce **ekip standardı** gelir. Ekip hangi formatlama standardını kullanıyorsa, o uygulanır.

### TypeScript/React Projelerinde Önerilen Araçlar

```jsonc
// .prettierrc
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "es5",
  "printWidth": 120,
  "tabWidth": 2,
  "useTabs": false
}
```

```jsonc
// .eslintrc veya eslint.config.js
{
  "rules": {
    "max-len": ["warn", { "code": 120 }],
    "no-trailing-spaces": "error",
    "eol-last": ["error", "always"]
  }
}
```

**Kural:** Formatter (Prettier) ve linter (ESLint) konfigürasyonu projeye eklenmeli ve CI'da zorunlu koşulmalı. Manuel formatlama tartışması yaşatmaz.

---

## 4. React/TSX'e Özgü Formatlama Kuralları

### 4.1 JSX Prop Düzeni

Props çok fazlaysa her satırda bir prop:

```tsx
// Kötü
<Button variant="primary" size="large" onClick={handleClick} disabled={isLoading} className="submit-btn">

// İyi
<Button
  variant="primary"
  size="large"
  onClick={handleClick}
  disabled={isLoading}
  className="submit-btn"
>
  Submit
</Button>
```

### 4.2 Import Sıralaması

```ts
// 1. React/framework
import React, { useState, useEffect } from "react";

// 2. Üçüncü taraf kütüphaneler
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";

// 3. İç modüller (store, utils, services)
import { selectProducts } from "@/store/features/product";
import { formatPrice } from "@/utils/format";

// 4. Bileşenler
import { ProductCard } from "@/components/ProductCard";

// 5. Tipler
import type { Product } from "@/store/features/product/product.types";

// 6. Stiller
import styles from "./ProductList.module.css";
```

### 4.3 Bileşen İçi Sıralama

```tsx
function ProductCard({ product }: ProductCardProps) {
  // 1. Store/context
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);

  // 2. Local state
  const [isExpanded, setIsExpanded] = useState(false);

  // 3. Derived / computed
  const isInCart = cartItems.some(item => item.id === product.id);

  // 4. Effects
  useEffect(() => { ... }, [product.id]);

  // 5. Handlers
  function handleAddToCart() { ... }
  function handleToggleExpand() { ... }

  // 6. Render
  return (
    <div className={styles.card}>
      ...
    </div>
  );
}
```

---

## Özet Kontrol Listesi

- [ ] Dosya 500 satırı aşıyor mu? (Aşıyorsa bölme sinyali)
- [ ] Farklı kavramlar arasında boş satır var mı?
- [ ] Yakın ilişkili satırlar arasında gereksiz boş satır yok mu?
- [ ] Satır uzunluğu 120 karakteri aşmıyor mu?
- [ ] Bağımlı fonksiyon çağıranın altında mı? (Yukarıdan aşağıya akış)
- [ ] Girintileme tutarlı mı (2 boşluk)?
- [ ] Import'lar gruplandırılmış mı?
- [ ] Prettier/ESLint konfigürasyonu uygulanmış mı?
- [ ] Sütun hizalaması yapılmış mı? (Yapılmamış olmalı)
- [ ] Formatlamayı CI'da zorunlu kılıyor musun?
