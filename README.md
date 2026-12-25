<div dir="rtl">

# מערכת לניהול מוסך

‏Web API ב-‎.NET 8 עם SQLite, וממשק משתמש בעברית ב-React 18 ‏(Vite, TypeScript).

**מערכת פעילה:** https://garage-service-system-red.vercel.app (הכניסה הראשונה עשויה לקחת כדקה, כי השרת החינמי נרדם)

## הרצה מקומית

נדרשים ‎.NET SDK בגרסה 8 ומעלה (כולל סביבת הריצה של ‎.NET 8) ו-Node.js בגרסה 22.12 ומעלה.

מסוף 1, ה-API:

<div dir="ltr">

```powershell
cd backend
dotnet run        # http://localhost:5142, Swagger at /swagger
```

</div>

מסוף 2, ה-Frontend:

<div dir="ltr">

```powershell
cd frontend
npm install
npm run dev       # http://localhost:5173
```

</div>

יש לפתוח את http://localhost:5173 ולהתחבר עם אחד ממשתמשי הבדיקה שבהמשך. Vite מעביר את הבקשות ל-<code dir="ltr">/api</code> אל ה-API, ולכן שניהם צריכים לרוץ.

## משתמשי בדיקה

| שם משתמש | סיסמה | תפקיד | הרשאה למחיקת טיפולים |
| --- | --- | --- | --- |
| `admin` | <code dir="ltr">Garage@2026!</code> | מנהל (Manager) | כן |
| `tech` | <code dir="ltr">Tech@2026!</code> | טכנאי (Technician) | לא |

מסד הנתונים `backend/garage.db` נשמר ב-repository עם המשתמשים האלה ועם ארבע רשומות טיפול בדויות.
בעת ההפעלה ה-API מריץ את המיגרציות, יוצר את `admin` ואת הרשומות אם אין משתמשים כלל, ומוסיף את `tech` אם הוא חסר.

## הוספה למסך הבית בטלפון

אפשר להוסיף את המערכת למסך הבית ולפתוח אותה כמו אפליקציה, עם סמל משלה ובלי שורת הכתובת של הדפדפן:

1. פותחים בטלפון את https://garage-service-system-red.vercel.app
2. **אייפון (Safari):** לוחצים על כפתור השיתוף, בוחרים "הוספה למסך הבית" ואז "הוספה".
   **אנדרואיד (Chrome):** פותחים את תפריט שלוש הנקודות, בוחרים "הוספה למסך הבית" או "התקנת אפליקציה" ומאשרים.
3. פותחים את המערכת מהסמל החדש ומתחברים.

נוסח התפריטים משתנה מעט בין גרסאות. אין צורך בחנות אפליקציות, אבל נדרש חיבור לאינטרנט.

## הגדרות

| הגדרה | משתנה סביבה | מיקום הערך המקומי |
| --- | --- | --- |
| מפתח החתימה של ה-JWT (לפחות 32 בתים) | `Jwt__Key` | `appsettings.Development.json` |
| הסיסמה של משתמש הבדיקה `admin` | `Seed__AdminPassword` | `appsettings.Development.json` |
| הסיסמה של משתמש הבדיקה `tech` (לא חובה; בלעדיה המשתמש לא נוצר) | `Seed__TechnicianPassword` | `appsettings.Development.json` |
| כתובת ה-Frontend המורשית (CORS) | `Cors__FrontendOrigin` | `appsettings.json` |
| עוגיית הזדהות כשה-Frontend וה-API באתרים שונים (ברירת מחדל: `false`) | `Auth__UseCrossSiteCookies` | `appsettings.json` |
| כתובת ה-API המלאה, כולל <code dir="ltr">/api</code>, בזמן בניית ה-Frontend (לא חובה) | `VITE_API_URL` | לא מוגדר: <code dir="ltr">/api</code> באותו אתר |
| מאגר משרד התחבורה (data.gov.il, ללא צורך במפתח) | `VehicleRegistry__SearchUrl`, `VehicleRegistry__ResourceId`, `VehicleRegistry__TimeoutSeconds` | `appsettings.json` |
| מחרוזת החיבור ל-SQLite | `ConnectionStrings__Default` | `appsettings.json` |

המפתח והסיסמאות ב-`appsettings.Development.json` מיועדים לפיתוח מקומי בלבד, והם גלויים לכול ב-repository.
מחוץ לסביבת הפיתוח יש להגדיר ערכים משלכם במשתני סביבה. ה-API אינו עולה ללא מפתח חתימה.
מסד הנתונים שב-repository כבר מכיל את משתמשי הבדיקה, ולכן אין להשתמש בו בסביבת ייצור.

## API

כל נקודות הקצה דורשות התחברות, מלבד ההתחברות וההתנתקות עצמן.

| מתודה | נתיב | תיאור |
| --- | --- | --- |
| POST | <code dir="ltr">/api/auth/login</code> | בדיקת פרטי ההתחברות ושמירת עוגיית ההזדהות (HttpOnly). מוגבל ל-10 ניסיונות בדקה לכל כתובת IP (429) |
| POST | <code dir="ltr">/api/auth/logout</code> | מחיקת עוגיית ההזדהות |
| GET | <code dir="ltr">/api/auth/me</code> | המשתמש המחובר |
| GET | <code dir="ltr">/api/services</code> | רשימת הטיפולים, מהחדש לישן. מסננים אופציונליים: `licensePlate`, `manufacturer`, `fault` |
| GET | <code dir="ltr">/api/services/{id}</code> | טיפול יחיד, כולל החתימה |
| POST | <code dir="ltr">/api/services</code> | יצירת טיפול, לאחר אימות הרכב מול המאגר |
| DELETE | <code dir="ltr">/api/services/{id}</code> | מחיקה רכה. למנהלים בלבד (403 לאחרים) |
| GET | <code dir="ltr">/api/vehicles/{licensePlate}</code> | פרטי הרכב ממאגר משרד התחבורה |

### מחיקה רכה

מחיקת טיפול רק מעדכנת את השדות `IsDeleted`, `DeletedAt` ו-`DeletedByUserId`. השורה נשארת במסד הנתונים לצורכי ביקורת,
ומסנן שאילתות גלובלי של EF Core מסתיר אותה מכל השאילתות. הממשק מסתיר את כפתור המחיקה מטכנאים,
אך ההרשאה עצמה נאכפת ב-API.

### הגבלת קצב להתחברות

הניסיונות נספרים בזיכרון לפי כתובת ה-IP שמתחברת אל ה-API, כולל התחברויות מוצלחות.
מאחורי פרוקסי (כמו שרת הפיתוח של Vite) זוהי הכתובת של הפרוקסי, ולכן כל המשתמשים שלו חולקים מכסה אחת.
בסביבת ייצור יש להגדיר Forwarded Headers עבור הפרוקסי המהימן.

### רכבים שלא אומתו

פרטי הרכב מגיעים מהמאגר. הממשק מאפשר להזין אותם ידנית רק כשהמאגר אינו זמין (502 או 504),
ולא כשמספר הרישוי לא נמצא (404). רשומות כאלה נשמרות עם `isManuallyEntered: true` ומסומנות בממשק.

השרת אינו סומך על הממשק, ובודק את הרכב מול המאגר שוב בזמן השמירה:

- הרכב נמצא: נשמרים הפרטים מהמאגר, ולא אלה שנשלחו בבקשה.
- הרכב לא נמצא, או שחסרים בו פרטים: הטיפול לא נשמר (422).
- המאגר אינו זמין: נשמרת רק רשומה שסומנה כהזנה ידנית. אחרת הטיפול לא נשמר (502 או 504).

## פריסה לענן (הדגמה)

**API ב-Render:** יוצרים Web Service מסוג Docker עם `Root Directory` = `backend`, ומגדירים ב-`Jwt__Key` מפתח אקראי חדש, לא מפתח הפיתוח.

**Frontend ב-Vercel:** מייבאים את ה-repository עם `Root Directory` = `frontend`. הקובץ `frontend/vercel.json` מעביר את <code dir="ltr">/api</code> לשרת ב-Render, ולכן הדפדפן פונה לאתר אחד בלבד והעוגייה נשארת `SameSite=Lax`. בפריסה אחרת יש לעדכן בו את כתובת השרת.

**חלופה ללא העברה דרך Vercel:** מגדירים את `VITE_API_URL` ב-Vercel, ואת `Auth__UseCrossSiteCookies=true` ו-`Cors__FrontendOrigin` ב-Render. דפדפנים שחוסמים עוגיות בין אתרים עלולים למנוע אז את ההתחברות.

בשירות ללא דיסק קבוע מסד הנתונים חוזר לנתוני הדוגמה בכל הפעלה מחדש. סיסמאות הבדיקה גלויות לכול, ולכן אין להזין נתונים אמיתיים.

## מיגרציות של מסד הנתונים

<div dir="ltr">

```powershell
dotnet tool restore
cd backend
dotnet ef migrations add <Name> -o Data/Migrations
```

</div>

</div>
