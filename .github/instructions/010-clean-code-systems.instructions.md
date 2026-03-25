---
description: Clean Code - Systems. Sistem düzeyinde tasarım, bağımlılık yönetimi, Separation of Concerns ve büyüme stratejileri.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Systems

Robert Martin'in "Clean Code" kitabının **Chapter 11: Systems** bölümünden türetilen kurallar.

> "Complexity kills. It sucks the life out of developers, it makes products difficult to plan, build, and test." — Ray Ozzie

---

## 1. İnşa ve Kullanımı Ayır (Separate Constructing a System from Using It)

**Başlatma mantığı (construction)** ile **çalışma mantığı (runtime use)** ayrı tutulmalıdır.

### Kötü — Lazy initialization doğrudan sınıf içinde

```ts
class MyService {
  private logger?: Logger;

  getLogger(): Logger {
    if (!this.logger) {
      // İnşa mantığı kullanım zamanında — hard-coded bağımlılık
      this.logger = new FileLogger("/var/log/app.log");
    }
    return this.logger;
  }
}
```

**Sorunlar:**
- `FileLogger`'a hard-coded bağımlılık → test izolasyonu imkânsız
- Lazy init yazan her sınıf, bağımlılığın config'ini bilmek zorunda

### İyi — Dependency Injection

```ts
// main.ts / DI container (bileşenlerden uzak, başlangıç noktasında)
const logger = new FileLogger("/var/log/app.log");
const productRepo = new PostgresProductRepository(db);
const productService = new ProductService(productRepo, logger);
const productController = new ProductController(productService);

// Sınıf — ne log'un nerede tutulduğunu ne de repo'nun hangi DB kullandığını biliyor
class ProductService {
  constructor(
    private readonly repo: IProductRepository,
    private readonly logger: ILogger
  ) {}
}
```

---

## 2. Main-Separation Pattern

Uygulamanın **main** fonksiyonu tüm bağımlılıkları oluşturur ve sisteme enjekte eder. Sistem, main'in nesneleri nasıl oluşturduğunu bilmez.

```
main()
  │
  ├─ creates: DbConnection, Logger, Config
  ├─ creates: ProductRepository(db)
  ├─ creates: ProductService(repo, logger)
  ├─ creates: ProductController(service)
  └─ starts: Server(controller)

Server / Controller / Service → hiçbiri nasıl oluşturulduğunu bilmiyor
```

```ts
// main.ts — tek inşa noktası
async function bootstrap(): Promise<void> {
  const config = loadConfig();
  const db = await createDatabaseConnection(config.databaseUrl);
  const logger = createLogger(config.logLevel);

  const productRepo = new ProductRepository(db);
  const productService = new ProductService(productRepo, logger);

  const app = createExpressApp({ productService });
  app.listen(config.port, () => logger.info(`Server started on port ${config.port}`));
}

bootstrap().catch(console.error);
```

---

## 3. Fabrikalar (Factories)

Nesne oluşturma zamanını kontrol etmen gerektiğinde **Abstract Factory** kullan — ama implementasyon detayı main'de kalır:

```ts
// Interface — uygulama katmanı bu kadarını biliyor
interface OrderFactory {
  createOrder(items: CartItem[]): Order;
}

// Uygulama — fabrikayı kullanıyor, nasıl oluşturulduğunu bilmiyor
class CheckoutService {
  constructor(private readonly orderFactory: OrderFactory) {}

  checkout(cart: Cart): Order {
    return this.orderFactory.createOrder(cart.items);
  }
}

// Main — gerçek fabrika burada oluşturuluyor
const orderFactory = new StandardOrderFactory(idGenerator, taxCalculator);
const checkoutService = new CheckoutService(orderFactory);
```

---

## 4. Aspect-Oriented Programming (AOP) Benzeri Yaklaşımlar

Kesişen konuları (cross-cutting concerns) — loglama, güvenlik, transaction — iş mantığından ayır.

### Kötü — Kesişen konular iş mantığına karışmış

```ts
async function transferMoney(from: string, to: string, amount: number): Promise<void> {
  if (!currentUser.hasPermission("TRANSFER")) throw new UnauthorizedError();  // güvenlik
  logger.info(`Transfer started: ${from} -> ${to}, amount: ${amount}`);        // loglama

  await db.beginTransaction();  // transaction yönetimi
  try {
    await debitAccount(from, amount);
    await creditAccount(to, amount);
    await db.commit();
  } catch (error) {
    await db.rollback();
    logger.error("Transfer failed", error);
    throw error;
  }

  logger.info(`Transfer completed: ${from} -> ${to}`);  // loglama
}
```

### İyi — Middleware / Decorator ile ayır

```ts
// İş mantığı temiz
async function transferMoney(from: string, to: string, amount: number): Promise<void> {
  await debitAccount(from, amount);
  await creditAccount(to, amount);
}

// Middleware ile kesişen konular
const securedTransfer = withAuth("TRANSFER")(transferMoney);
const loggedTransfer = withLogging(securedTransfer);
const transactionalTransfer = withTransaction(loggedTransfer);

// TypeScript Decorator versiyonu (NestJS tarzı)
@Injectable()
class TransferService {
  @RequirePermission("TRANSFER")
  @Transactional()
  @Log("Transfer executed")
  async transfer(from: string, to: string, amount: number): Promise<void> {
    await this.debitAccount(from, amount);
    await this.creditAccount(to, amount);
  }
}
```

---

## 5. Sistemleri Büyütmek (Scaling Up)

> "It is a myth that we can get systems 'right' the first time. Instead, we should implement only today's stories, then refactor and expand the system to implement new stories tomorrow."

### Sadelikle Başla — YAGNI (You Aren't Gonna Need It)

```ts
// Kötü: ilk günden aşırı mühendislik
class ProductService {
  constructor(
    private readonly primaryRepo: IProductRepository,
    private readonly fallbackRepo: IProductRepository,    // belki gerekecek?
    private readonly cacheLayer: ICacheLayer,              // belki gerekecek?
    private readonly eventBus: IEventBus,                  // belki gerekecek?
    private readonly circuitBreaker: ICircuitBreaker,      // belki gerekecek?
    private readonly rateLimiter: IRateLimiter,            // belki gerekecek?
  ) {}
}

// İyi: sadece şu an gereken
class ProductService {
  constructor(
    private readonly repo: IProductRepository,
    private readonly logger: ILogger
  ) {}
}
```

**Kural:** Bugünün hikayelerini implement et. Mimari ihtiyaç ortaya çıktığında genişlet.

---

## 6. Sistemlerin Test Edilebilirliği (Test-Driven Architecture)

İyi bir mimari, testi kolaylaştırır:

```ts
// Test edilebilir mimari özellikleri:

// 1. Constructor injection → mock kolay
const service = new ProductService(mockRepo, mockLogger);

// 2. Interface bağımlılıkları → stub edilebilir
const mockRepo: IProductRepository = {
  findById: jest.fn().mockResolvedValue(testProduct),
  save: jest.fn(),
};

// 3. Yan etkisiz fonksiyonlar → tahmin edilebilir
function applyDiscount(product: Product, percentage: number): Product {
  return { ...product, price: product.price * (1 - percentage / 100) };
}
test("applies 20% discount", () => {
  const result = applyDiscount(product, 20);
  expect(result.price).toBe(80);
});
```

---

## 7. Domain-Specific Language (DSL) ile Expressive Sistemler

Sistem API'lerini domain dilini yansıtacak şekilde tasarla:

```ts
// Kötü: teknik terimler, domain kavramları yok
const r = dbHelper.exec("product", "select", { active: true, cat: "electronics" });

// İyi: domain dili yansıyan API
const products = await productCatalog
  .inCategory("electronics")
  .onlyActive()
  .sortedBy("price")
  .fetch();
```

Builder pattern ile fluent API:

```ts
class ProductQuery {
  private _category?: string;
  private _activeOnly = false;
  private _sortField = "name";

  inCategory(category: string): this {
    this._category = category;
    return this;
  }

  onlyActive(): this {
    this._activeOnly = true;
    return this;
  }

  sortedBy(field: string): this {
    this._sortField = field;
    return this;
  }

  async fetch(): Promise<Product[]> {
    return productRepository.query({
      category: this._category,
      isActive: this._activeOnly,
      sortBy: this._sortField,
    });
  }
}
```

---

## 8. Frontend Mimarisi: Katman Ayrımı

React uygulamasında katmanları net ayır:

```
UI Layer (components, pages)
      ↕ hooks
Application Layer (use cases, services)
      ↕ interfaces
Domain Layer (models, business rules)
      ↕ interfaces
Infrastructure Layer (API, DB, Storage)
```

```ts
// Infrastructure: dış dünya ile konuşur
class ProductApiRepository implements IProductRepository {
  async findById(id: string): Promise<Product | null> {
    const response = await httpClient.get<ProductDTO>(`/products/${id}`);
    return response ? toDomainProduct(response) : null;
  }
}

// Application: iş kuralları
class GetProductUseCase {
  constructor(private readonly repo: IProductRepository) {}

  async execute(id: string): Promise<Product> {
    const product = await this.repo.findById(id);
    if (!product) throw new NotFoundError(`Product ${id}`);
    if (!product.isActive) throw new BusinessError("Product is inactive");
    return product;
  }
}

// UI: sadece gösterim
function ProductDetailPage({ productId }: Props) {
  const { data: product, isLoading, error } = useProduct(productId);
  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  return <ProductDetail product={product} />;
}
```

---

## Özet Kontrol Listesi

- [ ] İnşa (construction) ve kullanım (use) ayrılmış mı?
- [ ] Bağımlılıklar constructor injection ile sağlanıyor mu?
- [ ] main / bootstrap noktası tüm bağımlılıkları mı oluşturuyor?
- [ ] Kesişen konular (loglama, auth, transaction) iş mantığından ayrı mı?
- [ ] YAGNI: şu an gerekmeyen mimariler eklendi mi?
- [ ] DI ile test anında mock kolayca inject edilebiliyor mu?
- [ ] Katman sınırları açık ve net mi? (UI → App → Domain → Infra)
- [ ] Domain dili kodu yansıtıyor mu?
