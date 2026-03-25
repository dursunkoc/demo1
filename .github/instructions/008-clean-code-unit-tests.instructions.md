---
description: Clean Code - Unit Tests. Temiz, sürdürülebilir birim testleri ve TDD ilkeleri.
applyTo: "**/*.test.ts, **/*.test.tsx, **/*.spec.ts, **/*.spec.tsx"
---

# Clean Code: Unit Tests

Robert Martin'in "Clean Code" kitabının **Chapter 9: Unit Tests** bölümünden türetilen kurallar.

> "Test code is just as important as production code."

Test kodu bakım gerektirir, tasarım kalitesi önemlidir ve production kodu ile aynı standartlarda yazılmalıdır.

---

## 1. TDD'nin Üç Yasası (The Three Laws of TDD)

1. **Birinci Yasa:** Başarısız birim test yazmadan production kodu yazma.
2. **İkinci Yasa:** Bir testi başarısız yapacak kadarından fazla test kodu yazma. (Derleme hatası da başarısızlıktır.)
3. **İkinci Yasa:** Mevcut başarısız testi geçirecek kadarından fazla production kodu yazma.

Bu döngü → **Kırmızı → Yeşil → Refactor**

---

## 2. Testleri Temiz Tut (Keep Tests Clean)

"Sadece çalışıyor olsun" mantığıyla yazılan kirli testler, bakım yükü oluşturur ve değişime direnir.

### Kirli Test Neden Tehlikelidir?
- Production kodu değiştiğinde kirli testler güncellenmesi zor olur.
- Testler yeşil tutmak için ya silinir ya da yoruma alınır.
- Test coverage düşer → production kodu güvensizleşir.

**Kural:** Test kodu, production kodu ile aynı kalite standartlarında yazılmalı.

---

## 3. Test Okunabilirliği (Tests Enable the -ilities)

Temiz testler, production kodunu herhangi bir korku olmadan **refactor etmene** izin verir.

Test coverage → güven → refactoring özgürlüğü → temiz production kodu

---

## 4. Temiz Test: Okunabilirlik (Clean Tests: Readability)

Bir testin en önemli özelliği **okunabilirlik**tir.

### Kötü

```ts
test("dashboard", async () => {
  const p1 = await db.createPage("FrontPage");
  await db.updatePage(p1, "root", "child");
  await db.createPage("PageOne");
  const r = crawler.getPageWithSetup(p1, false);
  const c = r.getContent();
  expect(c).toContain("!include -setup");
  expect(c).toContain("PageOne");
});
```

### İyi

```ts
test("page with child setup includes setup content", async () => {
  // Arrange
  const parentPage = await buildParentPageWithChild("FrontPage");
  const childPage = buildPageWithContent("PageOne", setupContent);

  // Act
  const renderedContent = renderPage(parentPage, { includeSuiteSetup: false });

  // Assert
  expect(renderedContent).toContain(setupContent);
});
```

**Pattern:** **Arrange → Act → Assert (AAA)**

```ts
test("discount reduces product price by given percentage", () => {
  // Arrange
  const product = createProduct({ price: 100 });
  const discountPercentage = 20;

  // Act
  const discountedProduct = applyDiscount(product, discountPercentage);

  // Assert
  expect(discountedProduct.price).toBe(80);
});
```

---

## 5. Domain-Specific Testing Language (Test DSL)

Tekrarlayan test setup'ını **builder** veya **helper fonksiyon** ile kapsülle:

### Kötü — tekrar eden setup

```ts
test("adds product to cart", () => {
  const product = {
    id: "p001",
    name: "Test Product",
    price: 99.99,
    stock: 10,
    categoryId: "cat1",
    isActive: true
  };
  const cart = { items: [], userId: "u001" };
  // ...
});

test("removes product from cart", () => {
  const product = {  // aynı boilerplate
    id: "p001",
    name: "Test Product",
    price: 99.99,
    stock: 10,
    categoryId: "cat1",
    isActive: true
  };
  // ...
});
```

### İyi — builder/factory helper

```ts
// test/helpers/builders.ts
function createProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "test-product-001",
    name: "Test Product",
    price: 99.99,
    stock: 10,
    categoryId: "cat1",
    isActive: true,
    ...overrides,
  };
}

function createCart(overrides: Partial<Cart> = {}): Cart {
  return {
    items: [],
    userId: "test-user-001",
    ...overrides,
  };
}

// Test dosyasında
test("adds product to cart", () => {
  const product = createProduct({ price: 50 });
  const cart = createCart();
  // ...
});
```

---

## 6. Test Başına Tek Assert (One Assert Per Test / One Concept Per Test)

Her test tek bir kavramı doğrulamalı.

### Kötü

```ts
test("getPageWithSetup", () => {
  // Test 1: XML olduğunda
  const xmlPage = renderPage(page, { asXml: true });
  expect(xmlPage).toContain(XML_HEADER);
  expect(xmlPage).toContain("<page>");

  // Test 2: Normal HTML olduğunda
  const htmlPage = renderPage(page, { asXml: false });
  expect(htmlPage).not.toContain(XML_HEADER);
  expect(htmlPage).toContain(setupContent);  // farklı kavram!
});
```

### İyi

```ts
test("renders XML header when asXml is true", () => {
  const xmlPage = renderPage(page, { asXml: true });
  expect(xmlPage).toContain(XML_HEADER);
});

test("includes page tag when asXml is true", () => {
  const xmlPage = renderPage(page, { asXml: true });
  expect(xmlPage).toContain("<page>");
});

test("omits XML header when asXml is false", () => {
  const htmlPage = renderPage(page, { asXml: false });
  expect(htmlPage).not.toContain(XML_HEADER);
});

test("includes setup content in normal render", () => {
  const htmlPage = renderPage(page, { asXml: false });
  expect(htmlPage).toContain(setupContent);
});
```

**Not:** "Test başına tek assert" katı kural değil, "test başına tek **kavram**" esastır. İlgili assertler bir arada olabilir:

```ts
test("created product has all required fields", () => {
  const product = createProduct({ name: "Widget", price: 10 });
  // Birden fazla assert ama hepsi aynı kavram: "fields doğru mu?"
  expect(product.id).toBeDefined();
  expect(product.name).toBe("Widget");
  expect(product.price).toBe(10);
  expect(product.createdAt).toBeInstanceOf(Date);
});
```

---

## 7. F.I.R.S.T. Prensipleri

### Fast (Hızlı)
Testler hızlı koşmalı. Yavaş testler çalıştırılmaz.

```ts
// Kötü: gerçek DB çağrısı → yavaş
test("saves product to database", async () => {
  const result = await productRepository.save(product);  // gerçek DB
  expect(result.id).toBeDefined();
});

// İyi: mock/stub → hızlı
test("saves product via repository", async () => {
  const mockRepo = { save: jest.fn().mockResolvedValue({ ...product, id: "new-id" }) };
  const service = new ProductService(mockRepo);
  const result = await service.createProduct(productData);
  expect(mockRepo.save).toHaveBeenCalledWith(expect.objectContaining(productData));
});
```

### Independent (Bağımsız)
Testler birbirine bağımlı olmamalı; herhangi bir sırada çalışabilmeli.

```ts
// Kötü: test 2 test 1'in state'ine bağımlı
let sharedCart: Cart;

test("1 - creates cart", () => {
  sharedCart = new Cart();  // paylaşılan state
  expect(sharedCart).toBeDefined();
});

test("2 - adds item to cart", () => {
  sharedCart.add(product);  // test 1 çalışmadıysa crash!
  expect(sharedCart.items).toHaveLength(1);
});

// İyi: her test kendi state'ini kuruyor
test("adds item to newly created cart", () => {
  const cart = new Cart();  // her testte taze
  cart.add(product);
  expect(cart.items).toHaveLength(1);
});
```

### Repeatable (Tekrarlanabilir)
Her ortamda (local, CI, prod) aynı sonucu vermeli.

```ts
// Kötü: gerçek zamana bağımlı
test("subscription expires after 30 days", () => {
  const subscription = new Subscription();
  expect(subscription.isExpired()).toBe(false);  // bugün hangi gün?
});

// İyi: zaman inject ediliyor
test("subscription expires after 30 days", () => {
  const thirtyOneDaysAgo = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000);
  const subscription = new Subscription({ createdAt: thirtyOneDaysAgo });
  expect(subscription.isExpired()).toBe(true);
});
```

### Self-Validating (Kendi Kendini Doğrulayan)
Test ya geçer ya başarısız olur — elle log okuma gerekmemeli.

```ts
// Kötü: elle doğrulama gerekiyor
test("product serialization", () => {
  const json = productToJson(product);
  console.log(json);  // elle bakmak gerekiyor!
});

// İyi: assertion ile otomatik doğrulama
test("product serialization includes all required fields", () => {
  const json = JSON.parse(productToJson(product));
  expect(json).toMatchObject({
    id: product.id,
    name: product.name,
    price: product.price,
  });
});
```

### Timely (Zamanında)
Test, production kodundan **önce** veya **birlikte** yazılmalı.

---

## 8. Test İsimlendirme

```ts
// Pattern: [birim]_[koşul]_[beklenen sonuç]
test("applyDiscount_whenPercentageIsZero_returnsSamePrice", () => { ... });

// Veya daha okunabilir forma:
test("returns same price when discount percentage is zero", () => { ... });

// describe + test bloğu ile gruplama
describe("ShoppingCart", () => {
  describe("addItem", () => {
    test("increases item count by one", () => { ... });
    test("throws when product is out of stock", () => { ... });
    test("merges quantity for duplicate products", () => { ... });
  });

  describe("removeItem", () => {
    test("decreases item count by one", () => { ... });
    test("throws when item not in cart", () => { ... });
  });
});
```

---

## 9. Mock ve Stub Kullanımı

```ts
// Sıkıştır: dış bağımlılıkları mock'la, iş mantığını gerçekten test et
describe("ProductService", () => {
  let productService: ProductService;
  let mockRepository: jest.Mocked<ProductRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    } as jest.Mocked<ProductRepository>;

    productService = new ProductService(mockRepository);
  });

  test("getProduct throws NotFoundError when product does not exist", async () => {
    mockRepository.findById.mockResolvedValue(null);

    await expect(productService.getProduct("nonexistent")).rejects.toThrow(NotFoundError);
    expect(mockRepository.findById).toHaveBeenCalledWith("nonexistent");
  });
});
```

---

## Özet Kontrol Listesi

- [ ] Test kodu production kodu kalitesinde mi yazıldı?
- [ ] Her test tek bir kavramı mı doğruluyor?
- [ ] AAA (Arrange-Act-Assert) pattern'i kullanıldı mı?
- [ ] Tekrar eden setup helper/builder ile sarmalandı mı?
- [ ] Testler bağımsız (birbirinin state'ine bağımlı değil) mi?
- [ ] Testler hızlı mı (gerçek DB/ağ yerine mock kullanıyor)?
- [ ] Testler deterministik mi (zaman/rastgelelik bağımlılığı yok)?
- [ ] Test isimleri neyi test ettiğini açıkça anlatıyor mu?
- [ ] `describe/test` blokları mantıksal gruptama yapıyor mu?
- [ ] `console.log` içeren testler var mı? (Kaldır, assertion ekle)
