### AGENTS.md

Bu dosya Typescript ile yazılacak React frontend projesinin en temel kurallarını içeren dosyadır.

Bu proje mini bir e-ticaret ürününün ön yüz projesidir.

---

### 1) NASIL ÇALIŞIR? (ZORUNLU İŞ AKIŞI)

#### 1.1) UYDURMA YASAK (NO INVENTING)

Eğer herhangi bir bilgi eksikliği/yanlışına rastlarsan bu bilgiyi uydurmak yerine işlemi durdurup kullanıcıya sormalısın.

#### 1.2) ÖNCE PLANLA, SONRA KODLA

Kod üretmeden önce aşağıdakileri uygula;

- Dosya dökümünü hazırla (hangi dosyalar değişecek/eklenecek + neden)
- Eğer varsa yeni eklenecek proje bağımlılıkları.
- Kullanacağın yetenekler.

> PLANI KULLANICI ONAYLAMADAN İMPLEMENTASYONA ASLA BAŞLAMA.

#### 1.3) DOSYA YAPISI
- Tüm proje kodları `src/` altında olmalıdır.
- Tüm AI doküman dosyaları `.github` altında olmalıdır.

#### 1.4) DOSYA OLUŞTURMA STRATEJISI

- Asla tek seferde tüm implementasyonu yapma
- Görevleri ilişkelerine göre parçalara böl ve bir anda en fazla 5 parçayı implemente et.

### 2) AGENT YÖNLENDİRME (ZORUNLU)

Aşağıdaki görev türlerinde ilgili custom agent **mutlaka** `runSubagent` ile devreye alınır.
Default agent bu görevleri doğrudan üstlenemez.

| Görev Türü | Zorunlu Agent |
|------------|---------------|
| Component oluşturma/düzenleme | `senior-frontend-developer` |
| Redux slice/selector/store işlemi | `senior-frontend-developer` |
| Sayfa (page) ekleme/düzenleme | `senior-frontend-developer` |
| CSS module / stil değişikliği | `senior-frontend-developer` |