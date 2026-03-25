---
description: Clean Code - Boundaries. Üçüncü taraf kodu, harici API ve kütüphanelerle temiz sınır yönetimi.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Boundaries

Robert Martin'in "Clean Code" kitabının **Chapter 8: Boundaries** bölümünden türetilen kurallar.

> "Code at the boundaries needs clear separation and tests that define expectations."

---

## 1. Üçüncü Taraf Kodu Kullanımı (Using Third-Party Code)

Harici kütüphane API'leri genişletilmiş, esnek ve genel amaçlıdır. Senin uygulamana özgü değil — bu esnekliği doğrudan koduna sızma.

### Kötü — Map/Collection doğrudan kullanım ve dağıtım

```ts
// Kötü: Map'i tüm uygulamaya yayıyoruz
// Her yer Map'e bağımlı; clear() çağrılabilir, herhangi bir obje eklenebilir
const sensors = new Map<string, Sensor>();

// Başka modülde
sensors.set("s1", new Sensor());
sensors.get("s2")?.ping();
sensors.clear();  // yanlışlıkla tüm sensörleri siliyor!
```

### İyi — Wrapper ile kapsülle

```ts
class SensorRepository {
  private readonly sensors = new Map<string, Sensor>();

  add(id: string, sensor: Sensor): void {
    this.sensors.set(id, sensor);
  }

  findById(id: string): Sensor | undefined {
    return this.sensors.get(id);
  }

  getAll(): readonly Sensor[] {
    return [...this.sensors.values()];
  }

  // clear() dışarıya açık değil
}
```

**Kural:**
- Üçüncü taraf tip/sınıflarını doğrudan public API'da kullanma.
- Koleksiyonları (Map, Set, Array) doğrudan dışa çıkarma; domain nesnesine sar.
- Kütüphane API değiştiğinde tek bir yeri güncelliyorsun.

---

## 2. Sınırları Keşfet (Exploring and Learning Boundaries)

Yeni bir kütüphaneyi öğrenmek için **learning test** yaz.

### Learning Test Nedir?

- Üçüncü taraft API'yi **gerçek kodda kullanmadan önce** test et.
- API'nin beklediğin gibi davrandığını doğrula.
- Kütüphane versiyonu güncellediğinde davranış değişikliklerini yakala.

```ts
// log4js learning test örneği
describe("log4js learning tests", () => {
  test("logger logs to console", () => {
    const output: string[] = [];
    // Mock veya capture ile çıktıyı yakala
    const logger = log4js.getLogger();
    logger.level = "debug";
    // Beklediğimiz çıktıyı doğrula
    expect(() => logger.debug("hello")).not.toThrow();
  });

  test("appender configuration persists", () => {
    log4js.configure({ appenders: { out: { type: "stdout" } }, categories: { default: { appenders: ["out"], level: "info" } } });
    const logger1 = log4js.getLogger();
    const logger2 = log4js.getLogger();
    expect(logger1).toBe(logger2);  // singleton mi?
  });
});
```

**Kural:**
- Learning test'ler gerçek API'yi test eder; yatırımın karşılığı API güncellemelerinde kendini gösterir.
- Kütüphane yeni versiyona güncellenir → learning test'ler hâlâ geçiyorsa, davranış değişmemişti.

---

## 3. Henüz Bilinmeyeni Kullanmak (Using Code That Does Not Yet Exist)

Henüz implement edilmemiş veya tanımlanmamış modülleri nasıl kullanırsın?

**Adapter Pattern** ile belirsizliği ertele:

```ts
// Henüz RadioSystem API'sini bilmiyoruz
// Kendi interface'imizi tanımlıyoruz
interface Transmitter {
  transmit(frequency: number, dataStream: DataStream): void;
}

// Uygulamamız kendi interface'e bağımlı
class CommunicationsController {
  constructor(private readonly transmitter: Transmitter) {}

  sendMessage(message: Message): void {
    this.transmitter.transmit(message.frequency, message.data);
  }
}

// RadioSystem geldiğinde Adapter yazıyoruz
class RadioTransmitterAdapter implements Transmitter {
  constructor(private readonly radio: RadioSystem) {}

  transmit(frequency: number, dataStream: DataStream): void {
    this.radio.setFrequency(frequency);
    this.radio.send(dataStream.toBytes());
  }
}
```

**Kural:** Henüz var olmayan veya belirsiz dış sistemleri **kendi interface'ine** karşı kodla. Gerçek implementasyon geldiğinde Adapter yaz.

---

## 4. Temiz Sınırlar (Clean Boundaries)

### Sınır Noktalarında Yapılması Gerekenler

1. **Sınırı kapsülle:** Direct dependency yerine wrapper/adapter kullan.
2. **Interface tanımla:** Dış sisteme ne istediğini sen tanımla, onların API'sini değil.
3. **Test et:** Sınır davranışını learning test veya integration test ile doğrula.
4. **İzole et:** Üçüncü taraf kodu değiştiğinde etkinin yayılmaması için adapter layer izole tutulmalı.

```
Uygulama Katmanı
      |
      | (senin interface'in)
      |
Adapter / Wrapper Katmanı
      |
      | (kütüphane API'si)
      |
Üçüncü Taraf Kütüphane
```

---

## 5. TypeScript Projelerinde Sınır Yönetimi

### 5.1 API Client Wrapper

```ts
// Kötü: axios doğrudan her yerde kullanılıyor
async function getProduct(id: string) {
  const response = await axios.get(`/api/products/${id}`);
  return response.data;
}

// İyi: HTTP client wrapper
class HttpClient {
  private readonly client: AxiosInstance;

  constructor(baseURL: string) {
    this.client = axios.create({
      baseURL,
      timeout: 10_000,
    });
    this.setupInterceptors();
  }

  async get<T>(path: string): Promise<T> {
    try {
      const response = await this.client.get<T>(path);
      return response.data;
    } catch (error) {
      throw this.transformError(error);
    }
  }

  async post<T>(path: string, data: unknown): Promise<T> {
    try {
      const response = await this.client.post<T>(path, data);
      return response.data;
    } catch (error) {
      throw this.transformError(error);
    }
  }

  private transformError(error: unknown): AppError {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) return new NotFoundError(error.message);
      if (error.response?.status === 401) return new UnauthorizedError(error.message);
    }
    return new NetworkError("Network request failed");
  }

  private setupInterceptors(): void {
    this.client.interceptors.request.use(addAuthHeader);
  }
}
```

### 5.2 Local Storage / External Storage Wrapper

```ts
// Kötü: localStorage doğrudan her yerde
localStorage.setItem("cart", JSON.stringify(cart));
const cart = JSON.parse(localStorage.getItem("cart") ?? "[]");

// İyi: Storage abstraction
class StorageService {
  get<T>(key: string, fallback: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    localStorage.removeItem(key);
  }
}
```

### 5.3 Redux / State Management Sınırı

```ts
// Kötü: store.dispatch ve store.getState doğrudan component'te
import store from "@/store";
store.dispatch({ type: "products/setFilter", payload: filter });
const products = store.getState().products.items;

// İyi: typed hooks ile sarmala
// store/hooks.ts
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Component'te
const dispatch = useAppDispatch();
const products = useAppSelector(selectProducts);
dispatch(setFilter(filter));
```

---

## 6. Sınır Testleri (Boundary Tests)

Dış sistemlerin davranışını test eden testler, olası değişikliklere karşı erken uyarı sağlar:

```ts
// repository.boundary.test.ts
describe("ProductRepository boundary tests", () => {
  test("findById returns null for non-existent product", async () => {
    const repo = new ProductRepository(testDb);
    const result = await repo.findById("non-existent-id");
    expect(result).toBeNull();
  });

  test("save throws on duplicate id", async () => {
    const repo = new ProductRepository(testDb);
    const product = createTestProduct({ id: "dup-1" });
    await repo.save(product);
    await expect(repo.save(product)).rejects.toThrow(DuplicateKeyError);
  });
});
```

---

## Özet Kontrol Listesi

- [ ] Üçüncü taraf tipler doğrudan public API'de kullanılıyor mu? (Wrapper yaz)
- [ ] `Map`, `Set`, `Array` collection'ları doğrudan dışa çıkıyor mu? (Domain nesnesine sar)
- [ ] Yeni kütüphane öğrenilirken learning test yazıldı mı?
- [ ] Henüz var olmayan dış sistem için kendi interface'in mi var?
- [ ] Adapter katmanı izole ve tek bir yerde mi?
- [ ] API client sarmalandı mı, doğrudan kullanılıyor mu?
- [ ] localStorage/sessionStorage gibi web API'leri wrapper'dan mı geçiyor?
- [ ] Sınır noktalarında integration/boundary test var mı?
