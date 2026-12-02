# E-Book delivery + Password reset — setup (Hinglish)

## A. E-Book (asli PDF) chalu karne ke steps
1. **Backup lein** (Control Panel → Backup, ya Supabase backup).
2. Supabase → SQL Editor → `supabase/migrations/030_ebook_delivery.sql` run karein. (Dobara run karna safe hai.)
   - Isse books table mein 3 naye column aate hain: `ebook_price`, `ebook_file_path`, `ebook_preview_pages`.
   - Private storage bucket `ebooks` banta hai (public NAHI).
   - Order functions e-book ko physical stock se alag karte hain. (Saath mein cancel function ka ek chhota bug bhi theek hota hai.)
3. Netlify build/deploy karein (naye packages: `pdf-lib`, `pdfjs-dist`).
4. Control Panel → Books → book edit → **"Paid E-Book (asli PDF)"**:
   E-Book ka daam daalein, free preview pages (default 6) tay karein, poori PDF upload karein (max 50 MB).
5. Test (sirf test mode Razorpay se): e-book kharidein → Dashboard → My E-Library → "Download PDF".

### Kaise kaam karta hai
- Visitor "Free preview" dabata hai → server asli PDF ke pehle N pages kaat kar dikhata hai.
- Daam sirf server se aata hai (`books.ebook_price`). Browser ka daam kabhi nahi mana jata.
- Download tabhi milta hai jab server ko Paid + non-cancelled order milta hai. Link 5 minute mein expire hota hai.
- E-book ke order mein address/courier/COD nahi hota. Same e-book dobara khareedne se rokta hai.

### Abhi bhi baaki (dhyan dein)
- E-book-only order ka status "Processing" hi rehta hai (admin chahe to manually Delivered kar de). Ise automatic karna ek chhota agla kaam hai.
- Refund hone par access turant band ho jata hai (order Cancelled/Refunded).
- 50 MB se badi PDF ke liye Supabase ki storage limit badhani padegi.

## B. Password reset theek karna (Supabase dashboard — code se nahi hota)
1. Supabase → Authentication → **URL Configuration**
   - Site URL: `https://shaktiseshantitak.com`
   - Redirect URLs mein add karein: `https://shaktiseshantitak.com/reset-password`
2. Authentication → **Email Templates → Reset Password**: Source mein ye link rakhein
   (isse "ajib" supabase.co wala link nahi aata aur email scanner token kharab nahi karta):
   ```html
   <h2>Password reset</h2>
   <p>Naya password set karne ke liye neeche ka link kholein:</p>
   <p><a href="{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery">Naya password set karein</a></p>
   ```
3. Authentication → Logs mein dekhein ki email ka koi error to nahi (SMTP/Resend).
4. Test: Forgot password → email → link usi browser mein kholein → naya password → Login.

### Code mein kya badla
- Agar link galti se home page par khule, to ab app khud `/reset-password` par bhej deta hai.
- Reset page ab expired/used link ka saaf message dikhata hai aur naya link mangne ko kehta hai.
- Naya password kam se kam 8 characters; success ke baad user ko sign out karke Login par bheja jata hai.
