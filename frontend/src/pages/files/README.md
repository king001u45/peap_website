# React Components - Separated JSX and CSS

This project contains React components separated into JSX files and standard CSS stylesheets.

## Project Structure

```
src/
├── App.jsx                 # Main application component
├── pages/                  # Page components
│   ├── About.jsx
│   ├── Contact.jsx
│   ├── Dashboard.jsx
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── NewRepair.jsx
│   ├── Profile.jsx
│   ├── Register.jsx
│   ├── RepairDetails.jsx
│   └── Services.jsx
└── styles/                 # CSS stylesheets
    ├── About.css
    ├── App.css
    ├── Contact.css
    ├── Dashboard.css
    ├── Home.css
    ├── Login.css
    ├── NewRepair.css
    ├── Profile.css
    ├── Register.css
    ├── RepairDetails.css
    ├── Services.css
    └── index.css
```

## Key Changes from Tailwind to CSS

### 1. **CSS Import Pattern**
Each component now imports its corresponding CSS file:

```javascript
import '../styles/ComponentName.css'
```

### 2. **CSS Variables**
The stylesheets use CSS variables for theming (defined in index.css or can be added to each CSS file):

```css
:root {
  --primary-50: #eff6ff;
  --primary-600: #2563eb;
  --primary-700: #1d4ed8;
  /* ... other colors */
}
```

### 3. **Semantic Class Names**
Tailwind utility classes have been replaced with semantic class names:

**Before (Tailwind):**
```jsx
<div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
```

**After (CSS):**
```jsx
<div className="login-container">
```

```css
.login-container {
  min-height: 100vh;
  background-color: #f9fafb;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 0;
}
```

## Installation & Usage

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **File Placement:**
   - Place all `.jsx` files in `src/pages/`
   - Place all `.css` files in `src/styles/`
   - Place `App.jsx` in `src/`

3. **Update Your Routes:**
   Make sure your routing configuration points to the correct component paths.

4. **Customize Colors:**
   Update the CSS variables in your stylesheets to match your brand colors:
   ```css
   :root {
     --primary-600: #your-color;
     --primary-700: #your-darker-color;
   }
   ```

## Component Breakdown

### Pages
- **Home.jsx** - Landing page with hero, features, and services
- **About.jsx** - Company information and values
- **Services.jsx** - Service listings with search and filters
- **Contact.jsx** - Contact form and information
- **Login.jsx** - User login form
- **Register.jsx** - User registration form
- **Dashboard.jsx** - User dashboard with repair listings
- **Profile.jsx** - User profile management
- **NewRepair.jsx** - Create new repair request
- **RepairDetails.jsx** - View specific repair details

### 🆕 Specialized Repair Pages (New!)
- **RepairMobiles.jsx** - Mobile phone repairs (Samsung, iPhone, OPPO, Xiaomi, Tecno, Infinix, etc.)
- **RepairLaptops.jsx** - Laptop repairs (Dell, HP, Lenovo, ASUS, Acer, MacBook, etc.)
- **RepairSpeakers.jsx** - Speaker & audio repairs (JBL, Sony, Bose, Harman Kardon, etc.)
- **RepairTablets.jsx** - Tablet repairs (iPad, Samsung Tab, Lenovo, Huawei)
- **RepairTVs.jsx** - Television repairs (Samsung, LG, Sony, Hisense, TCL)
- **RepairFans.jsx** - Fan repairs (Ceiling, Standing, Table, Wall, Exhaust)

### App Component
- **App.jsx** - Main application with routing

## Features

✅ Fully responsive design
✅ Clean, semantic CSS class names
✅ Organized file structure
✅ Easy to customize and maintain
✅ No Tailwind dependencies required
✅ Standard CSS with modern features
✅ **6 Detailed Repair Category Pages** with brand-specific information
✅ **Common problems & solutions** for each device type
✅ **Popular models** from all major brands
✅ **Estimated repair times & pricing** for transparency

## New Repair Pages Highlights

Each specialized repair page includes:

1. **Brand Filters** - Filter by specific manufacturers
2. **Common Issues** - Most frequent problems with severity indicators
3. **Popular Models** - Specific model coverage for each brand
4. **Repair Details** - Average time, pricing, and technical notes
5. **Process Overview** - Step-by-step repair workflow
6. **Expert Notes** - Brand-specific quirks and important details

### Example Content Coverage:

**Mobile Phones:**
- Samsung Galaxy (S & A Series)
- Apple iPhone (all models)
- OPPO (Reno & A Series)
- Xiaomi Redmi & Poco
- Tecno, Infinix, Huawei, OnePlus

**Laptops:**
- Dell (Latitude, Inspiron, XPS)
- HP (EliteBook, Pavilion, ProBook)
- Lenovo ThinkPad & IdeaPad
- ASUS (ROG Gaming, VivoBook)
- MacBook (Air & Pro)
- Acer, Toshiba, MSI

**Speakers:**
- JBL (Flip, Charge, Xtreme, Boombox)
- Sony, Harman Kardon, UE
- Bose, Edifier, Klipsch
- PA Speakers (Behringer, JBL Pro, Yamaha)
- Car Audio, Soundbars

**TVs:**
- Samsung (QLED, Crystal UHD, The Frame)
- LG (OLED, NanoCell, QNED)
- Sony Bravia, Hisense, TCL

**Tablets:**
- iPad (Pro, Air, Mini)
- Samsung Galaxy Tab
- Lenovo, Huawei MatePad

**Fans:**
- Ceiling, Standing/Pedestal
- Table/Desk, Wall-Mounted
- Box/Window, Exhaust/Ventilation

## Browser Support

The CSS uses modern features supported by all current browsers:
- CSS Grid
- Flexbox
- CSS Variables
- Media Queries
- CSS Animations

## Customization Tips

1. **Colors**: Update CSS variables for consistent theming
2. **Spacing**: Adjust padding/margin values in individual CSS files
3. **Typography**: Modify font sizes and weights in CSS
4. **Breakpoints**: Media queries are consistent across files (768px, 1024px)

## Notes

- All original Tailwind classes have been converted to standard CSS
- CSS files are organized to match their respective components
- The design is maintained to be pixel-perfect with the original Tailwind version
- Animations and transitions are preserved

## Need Help?

If you need to customize any component, simply:
1. Find the component in `src/pages/`
2. Locate the corresponding CSS file in `src/styles/`
3. Modify the CSS classes as needed

Enjoy your clean, maintainable React application! 🎉
