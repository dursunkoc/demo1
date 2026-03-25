---
description: Clean Code - Error Handling. Temiz, sağlam ve okunabilir hata yönetimi prensipleri.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Error Handling

Robert Martin'in "Clean Code" kitabının **Chapter 7: Error Handling** bölümünden türetilen kurallar.

> "Error handling is important, but if it obscures logic, it's wrong."

---

## 1. Hata Kodu Yerine Exception Fırlat (Use Exceptions Rather Than Return Codes)

### Kötü

```ts
const result = deviceController.sendShutdown();
if (result === DeviceResponse.OK) {
  const status = deviceController.getStatus();
  if (status === DeviceStatus.OK) {
    // ...
  } else {
    logger.error("Device suspended abnormally");
    // ...
  }
} else {
  logger.error("Invalid response from device");
  // ...
}
```

### İyi

```ts
try {
  deviceController.sendShutdown();
  const status = deviceController.getStatus();
  // ...
} catch (error) {
  logger.error("Device communication failed", error);
}
```

**Kural:** Hata kodu döndürmek, çağıranın kontrolü unterminated nested if zincirine dönüştürür. Exception, hata işleme mantığını iş mantığından ayırır.

---

## 2. Try/Catch ile Kapsamı Tanımla (Write Your Try-Catch-Finally Statement First)

`try` bloğu bir **transaction** gibi davranır. Exception durumunda program tutarlı bir state'te kalmalıdır.

```ts
// Önce try/catch yaz, sonra iş mantığını doldur
async function loadUserData(userId: string): Promise<UserData> {
  try {
    const user = await userRepository.findById(userId);
    const preferences = await preferencesRepository.findByUserId(userId);
    return buildUserData(user, preferences);
  } catch (error) {
    if (error instanceof UserNotFoundError) {
      throw new UserNotFoundError(`User ${userId} not found`);
    }
    throw new DataLoadError(`Failed to load user data for ${userId}`, { cause: error });
  }
}
```

---

## 3. Checked Exception Kullanma (Don't Use Checked Exceptions)

TypeScript'te checked exception yoktur, ama bazı pattern'ler benzer sorun yaratır.

### Kural
Hata tiplerini metod imzasına sızmama bırak:

```ts
// Kötü: tüm çağrı zinciri hata tipini bilmek zorunda
function processOrder(order: Order): Result<ProcessedOrder, OrderValidationError | PaymentError | StockError> {
  // ...
}

// İyi: wrapper exception veya genel Error kullan
function processOrder(order: Order): ProcessedOrder {
  try {
    validateOrder(order);
    chargePayment(order);
    reserveStock(order);
    return buildProcessedOrder(order);
  } catch (error) {
    throw new OrderProcessingError("Order processing failed", { cause: error });
  }
}
```

---

## 4. Bağlam Sağla (Provide Context with Exceptions)

Her exception; neyin başarısız olduğunu, nereden geldiğini ve nerede olduğunu yansıtmalı.

```ts
// Kötü
throw new Error("Not found");

// İyi
throw new ProductNotFoundError(`Product with id "${productId}" not found in catalog`);

// Daha iyi: neden, ne, bağlam
class ProductNotFoundError extends Error {
  constructor(productId: string, context?: string) {
    super(`Product "${productId}" not found${context ? ` (${context})` : ""}`);
    this.name = "ProductNotFoundError";
  }
}

throw new ProductNotFoundError(productId, "during checkout validation");
```

---

## 5. Exception Hiyerarşisi Tanımla (Define Exception Classes in Terms of Caller's Needs)

Çağıranın ihtiyacına göre exception sınıflandır.

### Kötü — Üçüncü taraf hataları olduğu gibi fırlat

```ts
// Kötü: çağıran hangi hata türlerini bilmek zorunda?
async function fetchProduct(id: string): Promise<Product> {
  return axios.get(`/products/${id}`);
  // AxiosError, NetworkError, TimeoutError — her biri farklı
}
```

### İyi — Wrapper ile sarmala

```ts
// İyi: tek bir domain exception → çağıranın bilmesi gereken tek şey
class ProductRepositoryError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = "ProductRepositoryError";
  }
}

async function fetchProduct(id: string): Promise<Product> {
  try {
    const response = await axios.get(`/products/${id}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      throw new ProductNotFoundError(id);
    }
    throw new ProductRepositoryError(`Failed to fetch product ${id}`, error);
  }
}
```

**Kural:** Çoğu zaman tek bir exception class yeterlidir; mesaj ve bağlam ile zenginleştir.

---

## 6. Normal Akışı Tanımla (Define the Normal Flow)

Exception ile normal akışı karıştırma — **Special Case Pattern** kullan.

### Kötü

```ts
try {
  const expense = expenseReportDAO.getMeals(employee.id);
  total += expense.getTotal();
} catch (error) {
  if (error instanceof MealExpensesNotFound) {
    total += getMealPerDiem();  // exception'dan normal değer üretmek
  }
}
```

### İyi — Special Case Object

```ts
// Yemek masrafı yoksa per diem dönsün — exception yok
const expense = expenseReportDAO.getMeals(employee.id);
total += expense.getTotal();  // her zaman çalışır

// Repository tarafında:
class ExpenseReportDAO {
  getMeals(employeeId: string): MealExpenses {
    const meals = db.findMeals(employeeId);
    return meals ?? new PerDiemMealExpenses();  // null yerine özel nesne
  }
}

class PerDiemMealExpenses implements MealExpenses {
  getTotal(): number { return PER_DIEM_MEAL_RATE; }
}
```

---

## 7. Null Döndürme (Don't Return Null)

`null` döndürmek çağıranı `null check` yapmaya zorlar; bir tane unutmak NPE'ye yol açar.

### Kötü

```ts
async function getEmployee(name: string): Promise<Employee | null> {
  return db.employees.findOne({ name }) ?? null;
}

// Çağıran her seferinde null kontrol etmek zorunda
const employee = await getEmployee("Alice");
if (employee !== null) {
  const dept = employee.getDepartment();
  if (dept !== null) {
    const manager = dept.getManager();
    // ...
  }
}
```

### İyi — Exception veya Special Case

```ts
// Seçenek 1: exception fırlat
async function getEmployee(name: string): Promise<Employee> {
  const employee = await db.employees.findOne({ name });
  if (!employee) throw new EmployeeNotFoundError(name);
  return employee;
}

// Seçenek 2: boş koleksiyon dön (liste bağlamında)
async function getEmployeesByDepartment(deptId: string): Promise<Employee[]> {
  return db.employees.findAll({ deptId }) ?? [];  // asla null değil
}
```

**Kural:**
- **Tekil nesne:** `null` yerine exception fırlat.
- **Koleksiyon:** `null` yerine boş array/collection dön.

---

## 8. Null Geçme (Don't Pass Null)

Metoda `null` argümanı geçmek, `null` döndürmekten bile kötüdür.

### Kötü

```ts
calculator.xProjection(null, new Point(12, 13));
// xProjection içinde mutlaka null kontrol gerekiyor
```

### İyi

```ts
// TypeScript strict null checks ile derleme zamanında yakala
function xProjection(p1: Point, p2: Point): number {
  return p2.x - p1.x;
}
// null geçilirse TypeScript compile error verir — test bile yazmaya gerek kalmaz
```

**Kural:** `tsconfig.json`'da `"strictNullChecks": true` ve `"strict": true` kullan.

---

## 9. Custom Error Sınıfları

TypeScript'te domain-specific error hierarchy oluştur:

```ts
// Base domain error
abstract class AppError extends Error {
  abstract readonly statusCode: number;
  abstract readonly code: string;

  constructor(message: string, public readonly context?: Record<string, unknown>) {
    super(message);
    this.name = this.constructor.name;
    // Stack trace düzeltme
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

// Domain errors
class ValidationError extends AppError {
  readonly statusCode = 400;
  readonly code = "VALIDATION_ERROR";
}

class NotFoundError extends AppError {
  readonly statusCode = 404;
  readonly code = "NOT_FOUND";
}

class UnauthorizedError extends AppError {
  readonly statusCode = 401;
  readonly code = "UNAUTHORIZED";
}

// Kullanım
throw new NotFoundError(`Product "${productId}" not found`, { productId });
```

---

## 10. React / Async Bağlamında Hata Yönetimi

### Async/Await ile

```ts
// Kötü: Promise'i unhandled bırakma
async function loadProducts() {
  setProducts(await productService.getAll());  // hata handle edilmedi
}

// İyi
async function loadProducts() {
  try {
    setIsLoading(true);
    const products = await productService.getAll();
    setProducts(products);
  } catch (error) {
    setError(error instanceof AppError ? error.message : "Ürünler yüklenemedi");
  } finally {
    setIsLoading(false);
  }
}
```

### React Error Boundary

```tsx
// Kritik UI bileşenlerini Error Boundary ile sar
function ProductsPage() {
  return (
    <ErrorBoundary fallback={<ErrorMessage />}>
      <ProductList />
    </ErrorBoundary>
  );
}
```

---

## Özet Kontrol Listesi

- [ ] Hata kodu döndürmek yerine exception fırlatılıyor mu?
- [ ] Exception mesajı yeterli bağlam içeriyor mu? (ne, nerede, neden)
- [ ] Custom exception sınıfları domain ihtiyacına göre tanımlanmış mı?
- [ ] `null` döndüren fonksiyon var mı? (exception veya boş koleksiyon ile değiştir)
- [ ] `null` parametre geçilen yer var mı? (`strict: true` ile önle)
- [ ] `try/catch` iş mantığını gizliyor mu? (ayrı fonksiyona al)
- [ ] Third-party library hataları wrapper ile sarmalandı mı?
- [ ] Special Case Pattern ile exception'dan kaçınılabilecek yer var mı?
- [ ] `tsconfig.json`'da `"strict": true` var mı?
- [ ] Async fonksiyonlarda unhandled promise var mı?
