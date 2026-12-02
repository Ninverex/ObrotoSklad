# ObrotoSkład

**ObrotoSkład** to aplikacja webowa wspierająca zarządzanie sprzedażą i gospodarką magazynową w przedsiębiorstwie. System umożliwia kompleksową obsługę produktów, klientów, stanów magazynowych, zamówień i faktur, łącząc te obszary w jeden spójny proces biznesowy.

Aplikacja obejmuje cały cykl obsługi sprzedaży: od zdefiniowania asortymentu i przyjęcia dostawy do magazynu, przez złożenie i potwierdzenie zamówienia, aż po wydanie towaru i automatyczne wygenerowanie faktury. Dzięki temu informacje o produktach, dostępności towaru i realizowanych zamówieniach są ze sobą powiązane.

Projekt składa się z backendu zrealizowanego w **ASP.NET Core 10** oraz frontendu opartego na **Angular 22**. Dane przechowywane są w relacyjnej bazie **PostgreSQL**, a komunikacja między warstwami odbywa się za pośrednictwem **REST API**.

## Spis treści

1. [Cel projektu](#cel-projektu)
2. [Funkcjonalności](#funkcjonalności)
3. [Technologie](#technologie)
4. [Architektura aplikacji](#architektura-aplikacji)
5. [Struktura repozytorium](#struktura-repozytorium)
6. [Model danych](#model-danych)
7. [Role użytkowników](#role-użytkowników)
8. [Proces obsługi zamówienia](#proces-obsługi-zamówienia)
9. [Reguły biznesowe](#reguły-biznesowe)
10. [Podsumowanie](#podsumowanie)

## Cel projektu

Głównym celem projektu jest stworzenie systemu, który integruje podstawowe procesy sprzedażowe i magazynowe w jednej aplikacji. ObrotoSkład pozwala uporządkować ewidencję asortymentu oraz klientów, kontrolować ilości towarów i obsługiwać zamówienia zgodnie z ich kolejnymi etapami realizacji.

System wspiera w szczególności:

- Centralne zarządzanie informacjami o produktach i klientach.
- Ewidencję stanów magazynowych i wykonywanych operacji.
- Rozróżnienie stanów całkowitych, zarezerwowanych i dostępnych.
- Rezerwowanie produktów na potrzeby potwierdzonych zamówień.
- Kontrolę procesu realizacji i anulowania zamówień.
- Automatyczne tworzenie faktur po zakończeniu realizacji zamówień.
- Podział operacji między użytkowników o różnych rolach.

## Funkcjonalności

### Użytkownicy i autoryzacja

Moduł użytkowników odpowiada za obsługę kont oraz dostęp do funkcji systemu.

- Rejestracja nowego użytkownika za pomocą adresu e-mail i hasła.
- Logowanie do istniejącego konta.
- Uwierzytelnianie żądań za pomocą tokenów **JWT**.
- Obsługa ról `Admin`, `Handlowiec` i `Magazynier`.
- Automatyczne przypisywanie roli `Handlowiec` podczas rejestracji.
- Przechowywanie informacji o zalogowanej sesji po stronie przeglądarki.
- Powiązanie uprawnień użytkownika z wybranymi operacjami biznesowymi.

### Produkty

Moduł produktów umożliwia prowadzenie katalogu asortymentu wykorzystywanego w zamówieniach i operacjach magazynowych.

- Dodawanie nowych produktów.
- Wyświetlanie listy produktów i ich danych.
- Aktualizacja informacji o istniejących produktach.
- Usuwanie produktów.
- Przechowywanie identyfikatora **SKU**.
- Ewidencja nazwy, opisu, jednostki miary i ceny produktu.
- Wykorzystanie produktów jako pozycji zamówień oraz obiektów operacji magazynowych.

### Klienci

Moduł klientów gromadzi informacje o odbiorcach zamówień.

- Dodawanie klientów do bazy.
- Przeglądanie danych klientów.
- Edycja danych klienta.
- Usuwanie klientów.
- Przechowywanie danych identyfikacyjnych, w tym numeru **NIP**.
- Powiązanie klienta z tworzonymi zamówieniami i dokumentami sprzedażowymi.

### Gospodarka magazynowa

Moduł magazynowy pozwala zarządzać ilościami produktów oraz śledzić zmiany w stanach towarowych.

- Podgląd stanu magazynowego dla produktów.
- Rozróżnianie ilości **na stanie**, **zarezerwowanej** i **dostępnej**.
- Przyjmowanie dostaw i zwiększanie stanów magazynowych.
- Rezerwowanie towaru na potrzeby zamówień.
- Zwalnianie rezerwacji produktów.
- Wydawanie towaru w związku z realizacją zamówień.
- Rejestrowanie historii ruchów magazynowych.
- Przeglądanie dat, typów operacji oraz powiązań ruchów z zamówieniami.

Rozdzielenie fizycznego stanu magazynowego i rezerwacji pozwala rozróżnić towary znajdujące się w magazynie od ilości dostępnej do przypisania kolejnym zamówieniom.

### Zamówienia

Moduł zamówień odpowiada za realizację procesu sprzedażowego i jego powiązanie z magazynem.

- Tworzenie zamówień dla wybranych klientów.
- Dodawanie produktów i określanie zamawianych ilości.
- Przeglądanie zamówień i ich szczegółów.
- Potwierdzanie zamówień.
- Rezerwowanie wymaganych produktów podczas potwierdzania.
- Realizacja zamówień i wydawanie przypisanego towaru z magazynu.
- Anulowanie zamówień z uwzględnieniem zasad ich obsługi.
- Powiązanie operacji magazynowych z konkretnymi zamówieniami.

### Faktury

Moduł faktur stanowi końcowy etap procesu obsługi zamówienia.

- Automatyczne generowanie faktury po realizacji zamówienia.
- Powiązanie faktury z zamówieniem, którego dotyczy.
- Przechowywanie informacji o fakturze oraz jej pozycjach.
- Wyświetlanie listy faktur.
- Przeglądanie szczegółów pojedynczej faktury.

## Technologie

| Warstwa / obszar | Wykorzystane technologie |
| --- | --- |
| Frontend | Angular 22, TypeScript 6, RxJS |
| Nawigacja i formularze | Angular Router, Angular Forms |
| Interfejs użytkownika | CSS, Tailwind CSS 4 |
| Backend | C#, ASP.NET Core 10 Web API |
| Baza danych | PostgreSQL |
| Dostęp do danych | Entity Framework Core 10, Npgsql |
| Uwierzytelnianie i konta | ASP.NET Core Identity, JWT Bearer Authentication |
| Walidacja danych | FluentValidation |
| Testowanie frontendu | Vitest, Angular test builder |
| Narzędzia programistyczne | .NET SDK, Node.js, npm, Git |

### Frontend

Warstwa prezentacji została przygotowana z użyciem **Angulara**. Odpowiada za wyświetlanie danych, obsługę formularzy oraz interakcję użytkownika z modułami systemu. Poszczególne widoki komunikują się z serwerem przez żądania HTTP. Stylowanie interfejsu wykorzystuje CSS i Tailwind CSS.

### Backend

Warstwa serwerowa jest zbudowana w technologii **ASP.NET Core Web API**. Udostępnia operacje dotyczące kont użytkowników, produktów, klientów, magazynu, zamówień i faktur. Odpowiada za wykonywanie logiki biznesowej oraz pośredniczy w dostępie do danych.

### Baza danych

Dane aplikacji przechowywane są w bazie **PostgreSQL**. Do mapowania encji na strukturę relacyjną oraz obsługi operacji na danych wykorzystano **Entity Framework Core** wraz z dostawcą **Npgsql**.

## Architektura aplikacji

Aplikacja wykorzystuje architekturę warstwową. Rozdziela interfejs użytkownika, obsługę żądań HTTP, logikę aplikacyjną, model domenowy i mechanizmy przechowywania danych.

Backend składa się z czterech głównych projektów:

| Projekt | Odpowiedzialność |
| --- | --- |
| `ObrotoSklad.Api` | Udostępnianie endpointów HTTP, konfiguracja aplikacji i obsługa żądań |
| `ObrotoSklad.Application` | Usługi aplikacyjne, obiekty DTO i przebieg operacji biznesowych |
| `ObrotoSklad.Domain` | Model domenowy i encje reprezentujące podstawowe pojęcia systemu |
| `ObrotoSklad.Infrastructure` | Dostęp do bazy danych, Entity Framework Core i integracja z PostgreSQL |

### Przepływ komunikacji

```text
┌──────────────────────────────┐
│      Frontend (Angular)      │
│    Widoki i formularze       │
└──────────────┬───────────────┘
               │ HTTP / JSON
               ▼
┌──────────────────────────────┐
│   Backend (ASP.NET Core)     │
│           REST API           │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│      Application Layer       │
│   Usługi i logika operacji   │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│        Domain Layer          │
│        Model domenowy        │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│      Infrastructure          │
│       Entity Framework       │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│         PostgreSQL           │
│         Baza danych          │
└──────────────────────────────┘
```

Frontend przesyła żądanie do backendu, gdzie zostaje ono obsłużone przez odpowiednią część aplikacji. Operacje wymagające odczytu lub zapisu danych wykorzystują warstwę infrastruktury i bazę PostgreSQL. Wynik jest następnie zwracany do klienta w odpowiedzi HTTP.

## Struktura repozytorium

```text
ObrotoSklad/
├── backend/
│   └── src/
│       ├── ObrotoSklad.Api/             # API i konfiguracja serwera
│       ├── ObrotoSklad.Application/     # Usługi, DTO i obsługa operacji
│       ├── ObrotoSklad.Domain/          # Encje i model domenowy
│       └── ObrotoSklad.Infrastructure/  # Baza danych i EF Core
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── core/                    # Uwierzytelnianie i elementy wspólne
│   │       └── features/                # Moduły funkcjonalne aplikacji
│   ├── angular.json
│   └── package.json
└── .gitignore
```

Podział repozytorium pozwala rozwijać frontend i backend jako osobne części aplikacji. Warstwa serwerowa przechowuje logikę obsługi procesów sprzedażowych i magazynowych, natomiast warstwa kliencka odpowiada za prezentowanie danych i interakcję z użytkownikiem.

## Model danych

Model danych odwzorowuje najważniejsze obiekty występujące w procesie sprzedaży i zarządzania magazynem.

| Encja | Znaczenie w systemie |
| --- | --- |
| `Product` | Produkt dostępny w katalogu asortymentu |
| `Customer` | Klient, dla którego tworzone są zamówienia |
| `StockItem` | Informacje o stanie magazynowym produktu |
| `StockMovement` | Zapis operacji zmieniającej lub rejestrującej ruch towaru |
| `Order` | Zamówienie powiązane z klientem |
| `OrderItem` | Pozycja zamówienia określająca produkt i jego ilość |
| `Invoice` | Faktura powiązana z realizacją zamówienia |
| `InvoiceItem` | Pozycja faktury odpowiadająca sprzedawanemu produktowi |

System korzysta również z mechanizmów **ASP.NET Core Identity** do przechowywania kont użytkowników i informacji o ich rolach.

### Powiązania między danymi

- **Produkt — stan magazynowy:** produkt posiada informacje dotyczące ilości dostępnych i zarezerwowanych.
- **Produkt — ruch magazynowy:** operacje przyjęcia, rezerwacji, zwolnienia i wydania odnoszą się do określonego produktu.
- **Klient — zamówienie:** zamówienie jest tworzone dla konkretnego klienta.
- **Zamówienie — pozycje zamówienia:** jedno zamówienie może obejmować wiele produktów i ilości.
- **Zamówienie — faktura:** po realizacji zamówienia tworzony jest powiązany z nim dokument sprzedażowy.
- **Faktura — pozycje faktury:** dokument zawiera szczegóły sprzedawanych pozycji.

## Role użytkowników

W systemie wyróżniono trzy role odpowiadające różnym obszarom pracy.

| Rola | Przeznaczenie |
| --- | --- |
| `Admin` | Operacje wymagające uprawnień administracyjnych oraz obsługa procesów biznesowych |
| `Handlowiec` | Tworzenie i potwierdzanie zamówień klientów |
| `Magazynier` | Realizacja zamówień oraz obsługa operacji związanych z wydawaniem towaru |

Tworzenie i potwierdzanie zamówień jest powiązane z rolami `Handlowiec` i `Admin`, natomiast realizacja zamówień z rolami `Magazynier` i `Admin`. Podgląd zamówień i faktur wymaga uwierzytelnienia.

Podział ról odzwierciedla rozdzielenie obowiązków w procesie sprzedaży: handlowiec zajmuje się przygotowaniem zamówienia, a magazynier jego fizyczną realizacją.

## Proces obsługi zamówienia

Obsługa zamówienia łączy zarządzanie klientami, katalogiem produktów, magazynem oraz fakturowaniem.

### 1. Przygotowanie danych

Do systemu dodawane są produkty oraz informacje o klientach. Dla produktów określane są podstawowe dane, takie jak nazwa, SKU, jednostka i cena.

### 2. Przyjęcie towaru

Towar jest przyjmowany do magazynu. Operacja zwiększa stan magazynowy odpowiednich produktów i zostaje odnotowana w historii ruchów.

### 3. Utworzenie zamówienia

Handlowiec wybiera klienta i tworzy zamówienie zawierające określone produkty oraz ich ilości.

### 4. Potwierdzenie zamówienia

Podczas potwierdzania system rezerwuje ilości produktów potrzebne do realizacji zamówienia. Zarezerwowany towar pozostaje fizycznie w magazynie, ale nie jest traktowany jako dostępny dla kolejnych rezerwacji.

### 5. Realizacja zamówienia

Magazynier realizuje potwierdzone zamówienie. Zarezerwowane produkty są wydawane, a dane magazynowe zostają odpowiednio zaktualizowane.

### 6. Wygenerowanie faktury

Po zakończeniu realizacji system automatycznie generuje fakturę powiązaną z zamówieniem. Dane dokumentu można następnie przeglądać w module faktur.

### Schemat procesu

```text
Dodanie produktów i klientów
             │
             ▼
   Przyjęcie towaru
             │
             ▼
    Utworzenie zamówienia
             │
             ▼
   Potwierdzenie zamówienia
             │
             ▼
     Rezerwacja towaru
             │
             ▼
    Realizacja zamówienia
             │
             ▼
     Wydanie z magazynu
             │
             ▼
     Generowanie faktury
```

## Reguły biznesowe

Najważniejsze zasady łączące moduły systemu dotyczą dostępności towarów, rezerwacji i etapów obsługi zamówień.

### Stan dostępny i rezerwacje

System rozróżnia:

- **Stan magazynowy** — ilość towaru znajdująca się w magazynie.
- **Ilość zarezerwowaną** — część stanu przypisana do potwierdzonych zamówień.
- **Ilość dostępną** — ilość, którą można przeznaczyć na kolejne zamówienia.

Zależność między tymi wartościami można przedstawić wzorem:

```text
Ilość dostępna = Stan magazynowy - Ilość zarezerwowana
```

### Potwierdzenie zamówienia

Potwierdzenie zamówienia wiąże się z rezerwacją potrzebnego towaru. Pozwala to odzwierciedlić planowane wydanie produktów jeszcze przed ich fizycznym opuszczeniem magazynu.

### Realizacja zamówienia

Realizacja zamówienia oznacza wydanie wcześniej zarezerwowanych produktów i aktualizację danych magazynowych. Jest również zdarzeniem uruchamiającym utworzenie faktury.

### Anulowanie zamówienia

Anulowanie potwierdzonego zamówienia prowadzi do zwolnienia jego rezerwacji. Zamówienia już zrealizowanego lub wcześniej anulowanego nie można anulować ponownie.

### Historia operacji magazynowych

Ruchy magazynowe przechowują informacje o wykonywanych operacjach, umożliwiając powiązanie zmian stanów magazynowych z procesem realizacji zamówień.

## Podsumowanie

**ObrotoSkład** integruje w jednej aplikacji podstawowe elementy obsługi sprzedaży i magazynu: katalog produktów, bazę klientów, ewidencję stanów towarowych, zarządzanie zamówieniami i fakturowanie.

Projekt łączy **Angular 22**, **ASP.NET Core 10** i **PostgreSQL** oraz wykorzystuje architekturę warstwową do rozdzielenia interfejsu użytkownika, logiki biznesowej i dostępu do danych. Kluczowym elementem systemu jest spójny przepływ informacji pomiędzy procesem sprzedaży i gospodarką magazynową, w którym potwierdzenie zamówienia powoduje rezerwację towaru, jego realizacja aktualizuje magazyn, a zakończenie sprzedaży prowadzi do wygenerowania faktury.
