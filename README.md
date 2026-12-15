# Smart Energy Consumption Monitoring System

## Project Description

The Smart Energy Consumption Monitoring System is a frontend web application that helps users monitor and understand their electricity usage. Users can view energy consumption summaries, manage smart devices, and analyse usage with charts and downloadable reports — all using realistic sample data stored in the browser.

This is a **frontend-only** project built with HTML, CSS and JavaScript. There is no backend, no MySQL database and no real IoT hardware involved. Device data is saved in browser `localStorage`, so it remains available after refreshing the page.

## Features

### Feature 1: Login and Registration

- Modern Login page with username/email and password fields
- Show/hide password option on Login and Registration pages
- Form validation with inline error messages
- Error message for incorrect credentials
- Registration page with full name, username, email, password and confirm password fields
- Switch easily between the Login and Registration pages
- Newly registered users can login with their registered username/email and password
- Demo authentication handled in the browser (localStorage / sessionStorage)

### Feature 2: Energy Monitoring Dashboard

- Welcome message with the logged-in user's name
- Total Energy Consumption (kWh) card
- Today's Energy Consumption (kWh) card
- Monthly Energy Consumption (kWh) card
- Current Power Usage (W) card — calculated live from devices that are ON
- Weekly energy consumption chart (Monday to Sunday)
- Appliance-wise energy consumption cards (lights, fans, AC, refrigerator and more), generated from the device data
- Recent energy readings table with date, time, consumption (kWh), power (W) and status
- Energy-saving tips
- Clear navigation to Dashboard, Devices and Analytics pages, plus Logout

### Feature 3: Smart Device Management

- List of smart devices shown as cards with name, type, room/location, wattage, monthly usage and status
- Sample devices on first visit: Living Room Lights, Ceiling Fan, Air Conditioner, Refrigerator, Television and Washing Machine
- **Add** a new device using the device form (name, type, room, status, watts, monthly usage)
- **Edit** device details — clicking Edit fills the form, then Update saves the changes
- **Delete** a device (with a confirmation prompt)
- Turn devices **ON/OFF** using working toggle switches
- Summary cards: total devices, devices ON, devices OFF and current power draw (W)
- All device information is saved in **localStorage** and remains after page refresh

### Feature 4: Energy Analytics and Reports

- Daily energy consumption chart (hourly, 12 AM – 11 PM)
- Weekly energy consumption chart (Monday – Sunday)
- Monthly energy consumption chart (January – December)
- Daily / Weekly / Monthly filter buttons to switch the report period
- Period comparison: current period total vs previous period (yesterday / last week / last year) with percentage change
- Total consumption and average consumption for the selected period
- Highest and lowest consumption values with their labels (hour, day or month)
- Data table showing every value in the selected period with its share of the total
- Energy-saving suggestions generated from the sample data (peak period, highest-consumption appliance, seasonal tips)
- **Downloadable CSV report** — downloads the currently selected period's data and summary as `energy-report-<period>.csv`

## Demo Login

Use these demo credentials on the Login page:

| Field    | Value   |
|----------|---------|
| Username | `admin` |
| Password | `123456` |

Enter the demo credentials and click **Login** to open the Smart Energy Dashboard. You can also register your own account on the Registration page and login with it.

Protected pages (Dashboard, Devices, Analytics) redirect automatically to the Login page when you are not logged in. Use the **Logout** button in the top navigation to log out.

## Project Structure

The code is organised **feature-wise** so each team member owns one feature. Files prefixed with `common` (and `js/data.js`) are shared by all features; the remaining files belong exclusively to one feature.

```
Git_Project/
├── index.html          (redirects to login.html)
├── login.html          (Feature 1 — Login page)
├── register.html       (Feature 1 — Registration page)
├── dashboard.html      (Feature 2 — Energy Monitoring Dashboard)
├── devices.html        (Feature 3 — Smart Device Management)
├── analytics.html      (Feature 4 — Energy Analytics and Reports)
├── css/
│   ├── common.css      (COMMON — variables, reset, topbar/navigation, buttons,
│   │                    stat cards, panels, charts, tables, cards, responsive base)
│   ├── auth.css        (Feature 1 only — login/registration layout and forms)
│   ├── dashboard.css   (Feature 2 only — live badge and welcome accent)
│   ├── devices.css     (Feature 3 only — device form, toggle switches, edit/delete)
│   └── analytics.css   (Feature 4 only — filter tabs, period comparison, data bars)
├── js/
│   ├── common.js       (COMMON — session key, current-user/logout layout guard,
│   │                    field errors, alerts, live validation, HTML escaping, icons)
│   ├── data.js         (COMMON — sample energy data, device storage in localStorage,
│   │                    stats, chart HTML builder, CSV builder, recent readings)
│   ├── auth.js         (Feature 1 only — demo login, registration, password visibility)
│   ├── dashboard.js    (Feature 2 only — dashboard cards, weekly chart, readings)
│   ├── devices.js      (Feature 3 only — device add/edit/delete and ON/OFF toggles)
│   └── analytics.js    (Feature 4 only — period filters, comparison, CSV download)
└── README.md
```

Every protected page loads the common files plus only its own feature file, for example `dashboard.html` loads `css/common.css` + `css/dashboard.css` and `js/data.js` + `js/common.js` + `js/dashboard.js`.

## Technologies Used

- HTML5
- CSS3 (responsive design with Flexbox and CSS Grid)
- JavaScript (ES6, vanilla — no framework or build step)
- Inline SVG icons
- Browser localStorage for device data and demo accounts

No backend, MySQL database, npm packages or IoT hardware are required.

## Installation Instructions

No installation is required. This is a plain HTML/CSS/JavaScript project with no dependencies.

1. Clone the repository and switch to this branch:

   ```bash
   git clone <repository-url>
   cd Git_Project
   git checkout Shweta-P-G
   ```

2. (Optional) Open the folder in VS Code:

   ```bash
   code .
   ```

## How to Run the Project

### Option 1: Open directly in the browser

Double-click `index.html` (or right-click → Open With → your browser). You will be redirected to the Login page. All page links, charts and device saving work when pages are opened this way.

### Option 2: Using VS Code Live Server (recommended)

1. Install the **Live Server** extension in VS Code.
2. Right-click `index.html` and choose **Open with Live Server**.

### Option 3: Using a local web server

From the project folder, run one of:

```bash
# Node.js (if installed)
npx serve .

# Python 3 (if installed)
python -m http.server 8000
```

Then open the printed URL in your browser (for example, http://localhost:8000 or the port shown by `npx serve`).

> Note: Running through a local server is recommended so browser storage behaves exactly as it would when hosted.

## How to Use Each Feature

1. **Login / Register** — Login with `admin` / `123456`, or create an account on the Registration page first. Wrong credentials show an error message.
2. **Dashboard** — View total, today, monthly and current power usage, the weekly chart, appliance-wise consumption and recent readings. Cards and current power update based on your devices.
3. **Devices** — Add devices with the form, switch them ON/OFF with the toggle buttons, edit details, or delete devices. Refresh the page — everything stays saved.
4. **Analytics** — Choose Daily, Weekly or Monthly to see charts, totals, averages, highest/lowest values and the comparison with the previous period. Click **Download CSV Report** to save the selected period's data.
5. **Logout** — Click Logout in the top-right to return to the Login page.

## Current Developer Branch

**Shweta-P-G**

## Note

All energy values, devices and readings are realistic sample/demo data for presentation purposes. A real backend with a database and actual meter/IoT data collection would be added in later stages of the project.
