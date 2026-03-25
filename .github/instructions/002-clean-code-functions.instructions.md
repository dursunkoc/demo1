---
description: Clean Code - Functions. Küçük, tek sorumlu, okunabilir fonksiyon yazma kuralları.
applyTo: "**/*.ts, **/*.tsx, **/*.js, **/*.jsx"
---

# Clean Code: Functions

Robert Martin'in "Clean Code" kitabının **Chapter 3: Functions** bölümünden türetilen, AI kod üretiminde uygulanması gereken fonksiyon yazma kuralları.

---

## 1. Küçük Ol (Small!)

Fonksiyonlar küçük olmalıdır — ve daha da küçük olmalıdır.

### Kural
- **Maksimum 20 satır** idealdir.
- **5–10 satır** çoğu fonksiyon için mükemmeldir.
- Uzun fonksiyon görürsen, bölünebilir mi diye sorgula.

### Kötü

```ts
function renderPage(pageData: PageData, includeSuiteSetup: boolean): string {
  const isTestPage = pageData.hasAttribute("Test");
  if (isTestPage) {
    const testPage = pageData.getWikiPage();
    const pagePath = testPage.getPageCrawler().getFullPath(testPage);
    const pagePathName = PathParser.render(pagePath);
    const buffer = new StringBuffer();
    if (includeSuiteSetup) {
      const suiteSetupPage = PageCrawlerImpl.getInheritedPage(SuiteResponder.SUITE_SETUP_NAME, testPage);
      if (suiteSetupPage !== null) {
        const setupPath = suiteSetupPage.getPageCrawler().getFullPath(suiteSetupPage);
        const setupPathName = PathParser.render(setupPath);
        buffer.append("\n!include -setup .").append(setupPathName).append("\n");
      }
    }
    // ... devam ediyor
  }
  // ...
  return pageData.getHtml();
}
```

### İyi

```ts
function renderPage(pageData: PageData, includeSuiteSetup: boolean): string {
  if (isTestPage(pageData)) {
    includeSetupAndTeardownPages(pageData, includeSuiteSetup);
  }
  return pageData.getHtml();
}
```

---

## 2. Tek Şey Yap (Do One Thing)

> "Functions should do one thing. They should do it well. They should do it only."

### Kural
- Fonksiyon sadece **bir soyutlama seviyesindeki** işlemi gerçekleştirmeli.
- Fonksiyonun "bir şey mi yapıyor?" testi: Anlamlı başka bir fonksiyona **bölünemiyorsa**, tek şey yapıyordur.
- Fonksiyonu bölümlere (section) ayırmak zorunda kalıyorsan, o fonksiyon birden fazla şey yapıyordur.

### Kötü

```ts
async function processUserRegistration(email: string, password: string): Promise<void> {
  // Bölüm 1: Validasyon
  if (!email.includes("@")) throw new Error("Invalid email");
  if (password.length < 8) throw new Error("Password too short");

  // Bölüm 2: Kullanıcı oluştur
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await db.users.create({ email, password: hashedPassword });

  // Bölüm 3: E-posta gönder
  await emailService.sendWelcomeEmail(user.email);

  // Bölüm 4: Log
  logger.info(`User registered: ${user.id}`);
}
```

### İyi

```ts
async function processUserRegistration(email: string, password: string): Promise<void> {
  validateRegistrationInput(email, password);
  const user = await createUser(email, password);
  await sendWelcomeEmail(user.email);
  logUserRegistration(user.id);
}

function validateRegistrationInput(email: string, password: string): void { ... }
async function createUser(email: string, password: string): Promise<User> { ... }
async function sendWelcomeEmail(email: string): Promise<void> { ... }
function logUserRegistration(userId: string): void { ... }
```

---

## 3. Tek Soyutlama Seviyesi (One Level of Abstraction Per Function)

Her fonksiyon içindeki ifadeler **aynı soyutlama seviyesinde** olmalıdır.

### Kural
- Yüksek seviye: `includeSetupAndTeardownPages()`
- Orta seviye: `includeSuiteSetupPage()`
- Düşük seviye: `buffer.append("\n!include -setup .\n")`

Bu üçü aynı fonksiyonda bulunmamalı.

### Kötü

```ts
async function checkout(cart: Cart): Promise<void> {
  // Yüksek seviye
  validateCart(cart);

  // Düşük seviye (ham SQL veya string manipülasyonu burada olmamalı)
  const sql = `INSERT INTO orders (user_id, total) VALUES (${cart.userId}, ${cart.total})`;
  await db.query(sql);

  // Yüksek seviye
  await sendOrderConfirmation(cart.userId);
}
```

### İyi

```ts
async function checkout(cart: Cart): Promise<void> {
  validateCart(cart);
  const order = await saveOrder(cart);
  await sendOrderConfirmation(order);
}
```

---

## 4. Switch İfadelerini Göm (Bury Switch Statements)

`switch` ifadeleri doğası gereği "birden fazla şey yapar". Bunları **Abstract Factory** veya **polymorphism** ile gizle.

### Kötü

```ts
function calculatePay(employee: Employee): number {
  switch (employee.type) {
    case EmployeeType.COMMISSIONED:
      return calculateCommissionedPay(employee);
    case EmployeeType.HOURLY:
      return calculateHourlyPay(employee);
    case EmployeeType.SALARIED:
      return calculateSalariedPay(employee);
    default:
      throw new Error(`Invalid employee type: ${employee.type}`);
  }
}
```

### İyi

```ts
interface Employee {
  calculatePay(): number;
}

class CommissionedEmployee implements Employee {
  calculatePay(): number { ... }
}

class HourlyEmployee implements Employee {
  calculatePay(): number { ... }
}

class SalariedEmployee implements Employee {
  calculatePay(): number { ... }
}

// switch sadece factory'de, bir kez
class EmployeeFactory {
  static create(record: EmployeeRecord): Employee {
    switch (record.type) {
      case EmployeeType.COMMISSIONED: return new CommissionedEmployee(record);
      case EmployeeType.HOURLY: return new HourlyEmployee(record);
      case EmployeeType.SALARIED: return new SalariedEmployee(record);
      default: throw new Error(`Invalid type`);
    }
  }
}
```

---

## 5. Açıklayıcı İsimler Kullan (Use Descriptive Names)

Uzun ama açık bir isim, kısa ama belirsiz bir isimden daha iyidir.

### Kural
- `isTestable`, `includeSetupAndTeardownPages`, `renderPageWithSetupsAndTeardowns` → iyi
- `testFunction`, `render`, `process` → kötü (ne test ediyor? ne render ediyor?)
- İsim seçmek için zaman harca — sonradan anlaşılabilirliği çok artırır.

---

## 6. Fonksiyon Argümanları (Function Arguments)

İdeal argüman sayısı: **sıfır (niladic)**. Sonra bir (monadic), sonra iki (dyadic). Üç (triadic) kaçınılmalı, üçten fazla (polyadic) asla.

### Kural

| Argüman sayısı | Değerlendirme |
|----------------|---------------|
| 0 | İdeal |
| 1 | Kabul edilebilir |
| 2 | Dikkatli ol |
| 3 | Kaçın |
| 4+ | Asla — nesneye dönüştür |

### Kötü

```ts
function createUser(
  firstName: string,
  lastName: string,
  email: string,
  age: number,
  role: string,
  isActive: boolean
): User { ... }
```

### İyi

```ts
interface CreateUserParams {
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  role: string;
  isActive: boolean;
}

function createUser(params: CreateUserParams): User { ... }
```

### Tekli Argüman Formları (Monadic)
- Soru sormak: `isFileExists(path: string): boolean`
- Dönüştürmek: `parseDate(raw: string): Date`
- Olay tetiklemek: `onPasswordAttemptFailed(attempts: number): void`

### Flag Argümanları Geçme

`true/false` flag argümanı, fonksiyonun iki şey yaptığının işaretidir.

```ts
// Kötü
renderPage(page, true);   // true ne anlama geliyor?

// İyi
renderPageWithSetup(page);
renderPageWithoutSetup(page);
```

---

## 7. Yan Etkilerden Kaçın (Have No Side Effects)

Fonksiyon yalnızca söylediğini yapmalı; gizli başka işlemler yapmamalı.

### Kötü

```ts
function checkPassword(username: string, password: string): boolean {
  const user = users.find(u => u.name === username);
  if (user && user.password === password) {
    // Yan etki: session başlatıyor — fonksiyon adından belli değil!
    Session.initialize();
    return true;
  }
  return false;
}
```

### İyi

```ts
function isPasswordValid(username: string, password: string): boolean {
  const user = users.find(u => u.name === username);
  return user !== undefined && user.password === password;
}

function loginUser(username: string, password: string): void {
  if (!isPasswordValid(username, password)) throw new Error("Invalid credentials");
  Session.initialize();
}
```

---

## 8. Komut-Sorgu Ayrımı (Command Query Separation)

Bir fonksiyon ya **bir şey yapar (komut)** ya da **bir şey döner (sorgu)** — ikisini birden yapmamalı.

### Kötü

```ts
// set() hem bir şey ayarlıyor hem de boolean döndürüyor
if (set("username", "alice")) { ... }
```

### İyi

```ts
if (attributeExists("username")) {
  setAttribute("username", "alice");
}
```

---

## 9. Exception Kullan, Hata Kodu Döndürme (Prefer Exceptions to Error Codes)

### Kötü

```ts
if (deletePage(page) === ErrorCode.OK) {
  if (registry.deleteReference(page.name) === ErrorCode.OK) {
    if (configKeys.deleteKey(page.name.makeKey()) === ErrorCode.OK) {
      logger.log("page deleted");
    } else {
      logger.log("configKey not deleted");
    }
  } else {
    logger.log("deleteReference from registry failed");
  }
} else {
  logger.log("delete failed");
}
```

### İyi

```ts
try {
  deletePage(page);
  registry.deleteReference(page.name);
  configKeys.deleteKey(page.name.makeKey());
} catch (error) {
  logger.error(error);
}
```

### Try/Catch Ayrımı

`try/catch` bloğunu kendi fonksiyonuna dönüştür:

```ts
async function deletePageAndAllReferences(page: Page): Promise<void> {
  deletePage(page);
  registry.deleteReference(page.name);
  configKeys.deleteKey(page.name.makeKey());
}

async function safeDelete(page: Page): Promise<void> {
  try {
    await deletePageAndAllReferences(page);
  } catch (error) {
    logError(error);
  }
}
```

---

## 10. Kendini Tekrarlama (Don't Repeat Yourself — DRY)

Tekrarlayan kod, değişiklik gerektiğinde tüm kopyaları güncellemeyi zorunlu kılar ve hata kaynağıdır.

```ts
// Kötü: aynı validasyon mantığı birden fazla yerde
function createProduct(name: string, price: number): Product {
  if (!name || name.trim() === "") throw new Error("Name required");
  if (price <= 0) throw new Error("Price must be positive");
  ...
}

function updateProduct(id: string, name: string, price: number): Product {
  if (!name || name.trim() === "") throw new Error("Name required");
  if (price <= 0) throw new Error("Price must be positive");
  ...
}

// İyi: ortak validasyon ayrı fonksiyonda
function validateProductInput(name: string, price: number): void {
  if (!name || name.trim() === "") throw new Error("Name required");
  if (price <= 0) throw new Error("Price must be positive");
}
```

---

## 11. Yapısal Programlama (Structured Programming)

- Her fonksiyonda **tek giriş, tek çıkış** tercih edilmeli.
- `return` küçük fonksiyonlarda birden fazla olabilir, büyük fonksiyonlarda `continue`, `break`, `goto` kaçınılmalı.

```ts
// Kötü: erken return + karmaşık akış
function getActiveUser(id: string): User | null {
  if (!id) return null;
  const user = users.find(u => u.id === id);
  if (!user) return null;
  if (!user.isActive) return null;
  return user;
}

// İyi: guard clause pattern (erken return kabul edilebilir ve okunabilir)
function getActiveUser(id: string): User | null {
  if (!id) return null;
  const user = findUserById(id);
  if (!user?.isActive) return null;
  return user;
}
```

---

## Özet Kontrol Listesi

Bir fonksiyon üretmeden veya onaylamadan önce:

- [ ] 20 satırdan kısa mı?
- [ ] Tek şey mi yapıyor?
- [ ] Tüm ifadeler aynı soyutlama seviyesinde mi?
- [ ] İsim, fonksiyonun ne yaptığını tam anlatıyor mu?
- [ ] Argüman sayısı ≤ 2 mi? (3+: nesneye al)
- [ ] Flag (boolean) argümanı var mı? (varsa böl)
- [ ] Yan etkisi var mı ve isimsiz mi? (yan etki varsa isme yansıt veya ayır)
- [ ] Hata kodu mu dönüyor, exception mi fırlatıyor?
- [ ] Tekrarlayan mantık var mı?
