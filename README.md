# 🛒 Trendyol Auto Translator & Currency Converter

Google Chrome გაფართოება (Extension), რომელიც ავტომატურად თარგმნის **Trendyol.com**-ს თურქულიდან ინგლისურ ენაზე და აკონვერტირებს ფასებს თურქული ლირიდან (TRY) აშშ დოლარსა ($) და ქართულ ლარში (GEL).

---

## 🚀 ძირითადი შესაძლებლობები

1. **ავტომატური თარგმანი**:
   - Trendyol-ის პროდუქტების სათაურები, აღწერები, კატეგორიები და მენიუები ავტომატურად ითარგმნება ინგლისურად.
   - მუშაობს დინამიურ კონტენტზე და უსასრულო სქროლზე (Infinite Scroll / MutationObserver).
2. **ფასების კონვერტაცია**:
   - გვერდზე არსებული ლირის (TRY / ₺) ფასების ამოცნობა და იქვე დოლარისა ($) და ლარის (GEL) ექვივალენტის ასახვა.
   - ვალუტის კურსების ავტომატური განახლება და 24-საათიანი ქეშირება.

---

## 📦 ინსტალაცია Google Chrome-ში

1. გახსენით Chrome და გადადით მისამართზე: `chrome://extensions/`
2. ზედა მარჯვენა კუთხეში ჩართეთ **Developer mode**.
3. დააჭირეთ **Load unpacked** ღილაკს.
4. აირჩიეთ ამ რეპოზიტორიის საქაღალდე.
5. ექსტენშენი მზად არის გამოსაყენებლად!

---

## 🔢 ვერსიის ნომერი და ავტომატური განახლება

ექსტენშენს მინიჭებული აქვს სემანტიკური ვერსია (Semantic Versioning), საწყისი ვერსია: **`1.2.0`**.

### როგორ მუშაობს ვერსიის ავტომატური შეცვლა ყოველ განახლებაზე?

1. **ავტომატური Pre-commit Hook (`.githooks/pre-commit`)**:
   - ყოველ ჯერზე, როდესაც პროექტში რამეს შეცვლით და გააკეთებთ `git commit`-ს, Git ჰუკი ავტომატურად გაზრდის `patch` ვერსიის ნომერს (მაგ. `1.2.0` ➡️ `1.2.1`).
   - ვერსიის ნომერი ავტომატურად სინქრონიზდება როგორც [`manifest.json`](manifest.json)-ში, ასევე [`package.json`](package.json)-ში.
   - თუ კონკრეტულ კომიტში ვერსია ხელით შეცვალეთ (მაგ. `minor` ან `major`), ჰუკი პატივს სცემს თქვენს მითითებულ ვერსიას და მას აღარ გადააწერს.

2. **ხელით ვერსიის გაზრდის ბრძანებები**:
   - Patch განახლება (1.2.0 -> 1.2.1): `npm run bump:patch`
   - Minor განახლება (1.2.0 -> 1.3.0): `npm run bump:minor`
   - Major განახლება (1.2.0 -> 2.0.0): `npm run bump:major`

3. **ექსტენშენის დაარქივება (ZIP)**:
   - `npm run package` ქმნის `dist/trendyol-auto-translator-vX.Y.Z.zip` ფაილს, რომელიც მზად არის Chrome Web Store-ში ასატვირთად ან გასავრცელებლად.

4. **GitHub Actions CI/CD**:
   - `main` შტოზე push-ისას ავტომატურად ეშვება GitHub Actions workflow, რომელიც ქმნის შესაბამის Git Tag-ს (`vX.Y.Z`) და GitHub Release-ს მიმაგრებული ZIP არქივით.

---

## 📂 ფაილების სტრუქტურა

```text
├── manifest.json              # Chrome Extension Manifest V3 კონფიგურაცია და ვერსია
├── background.js              # Service Worker (Google Translate & Currency API fetcher)
├── content.js                 # DOM პარსინგი, თარგმანი და ფასების კონვერტაცია
├── USER_MANUAL.md             # მომხმარებლის დეტალური სახელმძღვანელო
├── package.json               # პროექტის მეტამონაცემები და npm სკრიპტები
├── scripts/
│   ├── auto-bump.js          # Git hook ავტომატური ვერსიის გაზრდის ლოგიკა
│   ├── bump-version.js       # CLI ვერსიის გაზრდის სკრიპტი
│   └── package-extension.js  # ZIP არქივის შექმნის სკრიპტი
├── .githooks/
│   └── pre-commit             # Git pre-commit hook
└── .github/
    └── workflows/
        └── release.yml        # GitHub Actions ავტომატური Tagging და Release
```
