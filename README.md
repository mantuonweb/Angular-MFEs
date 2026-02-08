# Angular Micro Frontends with Module Federation

Complete guide to building Micro Frontend Architecture using Angular and Webpack 5 Module Federation.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Configuration](#configuration)
- [Running the Applications](#running-the-applications)
- [How It Works](#how-it-works)
- [Troubleshooting](#troubleshooting)
- [Advanced Topics](#advanced-topics)
- [Best Practices](#best-practices)
- [Resources](#resources)

## 🎯 Overview

This project demonstrates a Micro Frontend (MFE) architecture using:
- **Angular 19**
- **Webpack 5 Module Federation**
- **@angular-architects/module-federation**
- **Standalone Components** (Modern Angular approach)

### What is Module Federation?

Module Federation allows multiple independent builds to form a single application. These builds act like containers and can share code between each other at runtime.

### Key Benefits

✅ **Independent Deployment** - Deploy micro frontends separately  
✅ **Team Autonomy** - Different teams own different features  
✅ **Technology Flexibility** - Mix different framework versions  
✅ **Lazy Loading** - Load features on demand  
✅ **Shared Dependencies** - Avoid code duplication  
✅ **Scalability** - Scale development across teams  

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (Client)                     │
│  ┌───────────────────────────────────────────────────┐  │
│  │           Shell App (Host) - Port 4200            │  │
│  │  ┌─────────────┐         ┌──────────────────┐    │  │
│  │  │    Home     │         │  Remote Feature  │    │  │
│  │  │ (Standalone)│         │  (Loaded from    │    │  │
│  │  │             │         │   Remote App)    │    │  │
│  │  └─────────────┘         └──────────────────┘    │  │
│  │                                  ▲                │  │
│  │                                  │                │  │
│  └──────────────────────────────────┼────────────────┘  │
│                                     │                   │
│                    Loads via Module Federation         │
│                                     │                   │
│  ┌──────────────────────────────────▼────────────────┐  │
│  │        Remote App (MFE) - Port 4201               │  │
│  │  Exposes: MyFeatureModule                         │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 📦 Prerequisites

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **Angular CLI**: v19.x

```bash
node --version  # v18+
npm --version   # v9+
ng version      # v19+
```

## 📁 Project Structure

```
Angular-MFES/
├── shell-app/                    # Host Application (Port 4200)
│   ├── src/
│   │   ├── app/
│   │   │   ├── home/            # Local home component (standalone)
│   │   │   │   ├── home.component.ts
│   │   │   │   ├── home.component.html
│   │   │   │   └── home.component.css
│   │   │   ├── app.component.ts
│   │   │   ├── app.config.ts    # App configuration
│   │   │   └── app.routes.ts    # Routing configuration
│   │   └── main.ts
│   ├── webpack.config.js         # Module Federation config
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   └── package.json
│
└── remote-app/                   # Remote Application (Port 4201)
    ├── src/
    │   ├── app/
    │   │   ├── features/
    │   │   │   └── my-feature/  # Exposed feature module
    │   │   │       ├── my-feature.component.ts
    │   │   │       ├── my-feature.component.html
    │   │   │       ├── my-feature.component.css
    │   │   │       └── my-feature.module.ts
    │   │   ├── app.component.ts
    │   │   ├── app.module.ts
    │   │   └── app-routing.module.ts
    │   └── main.ts
    ├── webpack.config.js         # Module Federation config
    ├── tsconfig.json
    ├── tsconfig.app.json
    └── package.json
```

## 🚀 Installation & Setup

### Step 1: Create Shell Application (Standalone)

```bash
# Create new Angular app with standalone components
ng new shell-app --routing --standalone

# Navigate to project
cd shell-app

# Install Module Federation
npm install @angular-architects/module-federation@^19.0.0 --save-dev --legacy-peer-deps

# Initialize Module Federation
npx ng g @angular-architects/module-federation:init --project shell-app --port 4200 --type host
```

### Step 2: Create Remote Application

```bash
# Navigate back to root
cd ..

# Create remote app
ng new remote-app --routing

# Navigate to project
cd remote-app

# Install Module Federation
npm install @angular-architects/module-federation@^19.0.0 --save-dev --legacy-peer-deps

# Initialize Module Federation
npx ng g @angular-architects/module-federation:init --project remote-app --port 4201 --type remote
```

### Step 3: Create Feature Module in Remote App

```bash
# Generate feature module
ng generate module features/my-feature --routing

# Generate component
ng generate component features/my-feature
```

## ⚙️ Configuration

### Remote App Configuration

#### 1. webpack.config.js

```javascript:remote-app/webpack.config.js
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  name: 'remoteApp',
  
  filename: 'remoteEntry.js',
  
  exposes: {
    './MyFeatureModule': './src/app/features/my-feature/my-feature.module.ts',
  },

  shared: {
    ...shareAll({ 
      singleton: true, 
      strictVersion: true, 
      requiredVersion: 'auto' 
    }),
  },
});
```

#### 2. my-feature.module.ts

```typescript:remote-app/src/app/features/my-feature/my-feature.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { MyFeatureComponent } from './my-feature.component';

const routes: Routes = [
  { path: '', component: MyFeatureComponent }
];

@NgModule({
  declarations: [
    MyFeatureComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ]
})
export class MyFeatureModule { }
```

#### 3. my-feature.component.ts

```typescript:remote-app/src/app/features/my-feature/my-feature.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-my-feature',
  templateUrl: './my-feature.component.html',
  styleUrls: ['./my-feature.component.css']
})
export class MyFeatureComponent {
  title = 'Remote Micro Frontend';
  port = '4201';
}
```

#### 4. my-feature.component.html

```html:remote-app/src/app/features/my-feature/my-feature.component.html
<div class="feature-container">
  <h2>{{ title }}</h2>
  <p>This component is loaded from the remote application!</p>
  <p>Port: {{ port }}</p>
  <div class="info-box">
    <h3>Features:</h3>
    <ul>
      <li>✅ Loaded dynamically at runtime</li>
      <li>✅ Independent deployment</li>
      <li>✅ Shared dependencies with host</li>
    </ul>
  </div>
</div>
```

#### 5. my-feature.component.css

```css:remote-app/src/app/features/my-feature/my-feature.component.css
.feature-container {
  padding: 20px;
  border: 2px solid #1976d2;
  border-radius: 8px;
  background-color: #f5f5f5;
  margin: 20px;
}

h2 {
  color: #1976d2;
  margin-bottom: 10px;
}

p {
  margin: 5px 0;
  color: #333;
}

.info-box {
  background-color: white;
  padding: 15px;
  border-radius: 4px;
  margin-top: 15px;
}

.info-box h3 {
  color: #1976d2;
  margin-top: 0;
}

.info-box ul {
  list-style-type: none;
  padding-left: 0;
}

.info-box li {
  padding: 5px 0;
  color: #555;
}
```

#### 6. tsconfig.app.json

```json:remote-app/tsconfig.app.json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts",
    "src/**/*.ts"
  ],
  "exclude": [
    "src/test.ts",
    "src/**/*.spec.ts"
  ]
}
```

### Shell App Configuration

#### 1. webpack.config.js

```javascript:shell-app/webpack.config.js
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  remotes: {
    "remoteApp": "http://localhost:4201/remoteEntry.js",
  },

  shared: {
    ...shareAll({ 
      singleton: true, 
      strictVersion: true, 
      requiredVersion: 'auto' 
    }),
  },
});
```

#### 2. app.config.ts

```typescript:shell-app/src/app/app.config.ts
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }), 
    provideRouter(routes)
  ]
};
```

#### 3. app.routes.ts

```typescript:shell-app/src/app/app.routes.ts
import { loadRemoteModule } from '@angular-architects/module-federation';
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./home/home.component').then((c) => c.HomeComponent),
  },
  {
    path: 'remote-feature',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4201/remoteEntry.js',
        exposedModule: './MyFeatureModule',
      }).then((m) => m.MyFeatureModule),
  },
];
```

#### 4. Create Home Component (Standalone)

```bash
ng generate component home --standalone
```

#### 5. home.component.ts

```typescript:shell-app/src/app/home/home.component.ts
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  title = 'Shell Application (Host)';
  microFrontends = [
    { name: 'Remote Feature', port: 4201, route: '/remote-feature' }
  ];
}
```

#### 6. home.component.html

```html:shell-app/src/app/home/home.component.html
<div class="home-container">
  <h1>{{ title }}</h1>
  <p>Welcome to the Micro Frontend Architecture</p>
  
  <div class="info-box">
    <h3>🚀 Available Micro Frontends:</h3>
    <ul>
      <li *ngFor="let mfe of microFrontends">
        {{ mfe.name }} (Port {{ mfe.port }})
      </li>
    </ul>
  </div>

  <div class="features-box">
    <h3>✨ Architecture Features:</h3>
    <ul>
      <li>✅ Standalone Components (Modern Angular)</li>
      <li>✅ Module Federation (Webpack 5)</li>
      <li>✅ Runtime Module Loading</li>
      <li>✅ Independent Deployments</li>
      <li>✅ Shared Dependencies</li>
    </ul>
  </div>
  
  <nav class="navigation">
    <a 
      routerLink="/home" 
      routerLinkActive="active" 
      [routerLinkActiveOptions]="{exact: true}"
      class="nav-button">
      🏠 Home
    </a>
    <a 
      routerLink="/remote-feature" 
      routerLinkActive="active"
      class="nav-button">
      🔌 Remote Feature
    </a>
  </nav>
</div>
```

#### 7. home.component.css

```css:shell-app/src/app/home/home.component.css
.home-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

h1 {
  color: #1976d2;
  margin-bottom: 10px;
}

p {
  color: #666;
  font-size: 1.1em;
  margin-bottom: 30px;
}

.info-box,
.features-box {
  background-color: #f0f0f0;
  padding: 20px;
  border-radius: 8px;
  margin: 20px 0;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.info-box h3,
.features-box h3 {
  margin-top: 0;
  color: #1976d2;
  font-size: 1.2em;
}

.info-box ul,
.features-box ul {
  list-style-type: none;
  padding-left: 0;
}

.info-box li,
.features-box li {
  padding: 8px 0;
  color: #333;
  font-size: 1em;
}

.navigation {
  margin-top: 30px;
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.nav-button {
  padding: 12px 24px;
  text-decoration: none;
  background-color: #1976d2;
  color: white;
  border-radius: 4px;
  transition: all 0.3s ease;
  font-weight: 500;
  display: inline-block;
}

.nav-button:hover {
  background-color: #1565c0;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.nav-button.active {
  background-color: #0d47a1;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
}
```

#### 8. app.component.ts

```typescript:shell-app/src/app/app.component.ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Micro Frontend Shell';
  currentYear = new Date().getFullYear();
}
```

#### 9. app.component.html

```html:shell-app/src/app/app.component.html
<div class="app-container">
  <header>
    <h1>🚀 {{ title }}</h1>
    <p>Module Federation with Angular 19</p>
  </header>
  
  <main>
    <router-outlet></router-outlet>
  </main>
  
  <footer>
    <p>Shell App (Port 4200) | Remote App (Port 4201)</p>
    <p>&copy; {{ currentYear }} - Micro Frontend Architecture</p>
  </footer>
</div>
```

#### 10. app.component.css

```css:shell-app/src/app/app.component.css
.app-container {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

header {
  background: linear-gradient(135deg, #1976d2 0%, #0d47a1 100%);
  color: white;
  padding: 30px 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

header h1 {
  margin: 0 0 10px 0;
  font-size: 2.5em;
  font-weight: 600;
}

header p {
  margin: 0;
  opacity: 0.95;
  font-size: 1.1em;
}

main {
  flex: 1;
  padding: 20px;
  background-color: #fafafa;
}

footer {
  background-color: #f5f5f5;
  padding: 20px;
  text-align: center;
  color: #666;
  border-top: 1px solid #ddd;
}

footer p {
  margin: 5px 0;
  font-size: 0.9em;
}

footer p:first-child {
  font-weight: 500;
  color: #333;
}
```

## 🏃 Running the Applications

### Start Remote App (Terminal 1)

```bash
cd remote-app
ng serve --port 4201
```

Wait for: `✔ Compiled successfully.`

### Start Shell App (Terminal 2)

```bash
cd shell-app
ng serve --port 4200
```

Wait for: `✔ Compiled successfully.`

### Access the Applications

- **Shell App**: http://localhost:4200
- **Remote App**: http://localhost:4201
- **Remote Feature in Shell**: http://localhost:4200/remote-feature

## 🔍 How It Works

### 1. Module Federation Setup

```javascript
// Remote exposes modules
exposes: {
  './MyFeatureModule': './src/app/features/my-feature/my-feature.module.ts'
}

// Shell consumes modules
remotes: {
  "remoteApp": "http://localhost:4201/remoteEntry.js"
}
```

### 2. Runtime Loading with Standalone Components

```typescript
// Shell loads remote module at runtime using app.routes.ts
export const routes: Routes = [
  {
    path: 'remote-feature',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4201/remoteEntry.js',
        exposedModule: './MyFeatureModule',
      }).then((m) => m.MyFeatureModule),
  },
];
```

### 3. Shared Dependencies

```javascript
shared: {
  ...shareAll({ 
    singleton: true,      // Only one instance
    strictVersion: true,  // Enforce version matching
    requiredVersion: 'auto' // Use package.json version
  })
}
```

### 4. Lazy Loading

The remote module is only loaded when the user navigates to `/remote-feature`, not on initial page load.

### 5. Standalone Components Architecture

```typescript
// Modern Angular approach with standalone components
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  // ...
})
export class HomeComponent { }
```

## 🐛 Troubleshooting

### Issue 1: TypeScript Compilation Error

**Error:**
```
Error: /path/to/my-feature.module.ts is missing from the TypeScript compilation
```

**Why it happens:**
- TypeScript compiler hasn't indexed the new files yet
- `tsconfig.app.json` has restrictive include patterns
- Build cache is out of sync

**Solution:**

Update `tsconfig.app.json`:

```json
{
  "include": [
    "src/**/*.d.ts",
    "src/**/*.ts"
  ]
}
```

Then restart the dev server:

```bash
# Stop current server (Ctrl+C)
ng serve --port 4201
```

Or clear cache:

```bash
rm -rf .angular/cache
ng serve --port 4201
```

### Issue 2: Module Federation Installation Error

**Error:**
```
npm error ERESOLVE unable to resolve dependency tree
```

**Why it happens:**
- Version mismatch between Angular packages
- Peer dependency conflicts

**Solution:**

```bash
npm install @angular-architects/module-federation@^19.0.0 --save-dev --legacy-peer-deps
```

### Issue 3: Remote Module Not Loading

**Error in Console:**
```
Error loading remote module
```

**Why it happens:**
- Remote app not running
- CORS issues
- Wrong URL in configuration
- Network/firewall blocking

**Solutions:**

1. Ensure remote app is running on port 4201:
```bash
cd remote-app
ng serve --port 4201
```

2. Check browser console for CORS errors

3. Verify `remoteEntry.js` is accessible: http://localhost:4201/remoteEntry.js

4. Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R)

5. Check webpack.config.js has correct URL:
```javascript
remotes: {
  "remoteApp": "http://localhost:4201/remoteEntry.js",
}
```

### Issue 4: Version Mismatch

**Error:**
```
Shared module is not available for eager consumption
```

**Why it happens:**
- Different Angular versions between shell and remote
- Incompatible dependency versions

**Solution:**

Ensure both apps use the same Angular version:

```bash
# In both shell-app and remote-app
npm list @angular/core
```

Update if needed:

```bash
ng update @angular/core @angular/cli
```

### Issue 5: Port Already in Use

**Error:**
```
Port 4200 is already in use
```

**Why it happens:**
- Previous dev server still running
- Another application using the port

**Solution:**

```bash
# Kill process on port (Mac/Linux)
lsof -ti:4200 | xargs kill -9

# Kill process on port (Windows)
netstat -ano | findstr :4200
taskkill /PID <PID> /F

# Or use different port
ng serve --port 4300
```

### Issue 6: Build Cache Issues

**Error:**
```
Module not found or compilation errors after changes
```

**Why it happens:**
- Stale Angular build cache
- Webpack cache corruption

**Solution:**

```bash
# Clear Angular cache
rm -rf .angular

# Clear node modules cache
rm -rf node_modules/.cache

# Full clean
rm -rf .angular node_modules/.cache dist
npm install
ng serve
```